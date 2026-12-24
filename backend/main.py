from typing import Optional
import datetime
import os

from dotenv import load_dotenv

# Load backend/.env before importing database/vision modules so DATABASE_URL
# and GEMINI_API_KEY are available in local dev. Does not override existing
# environment variables (e.g. those injected by Render).
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

from fastapi import FastAPI, Depends, HTTPException, status

from fastapi.middleware.cors import CORSMiddleware
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session
# pyrefly: ignore [missing-import]
import bcrypt
from database import engine, Base, get_db, SessionLocal
import models
import schemas
import seed as seed_module
from vision_service import analyze_meal_image, data_url_to_image

# Read allowed origins from environment; falls back to localhost:5173 for local dev.
# In production, set ALLOWED_ORIGINS to a comma-separated list of your frontend
# origins, e.g. "https://my-app.vercel.app".
_allowed_origins_env = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173")
ALLOWED_ORIGINS: list[str] = (
    [o.strip().rstrip("/") for o in _allowed_origins_env.split(",") if o.strip().rstrip("/")]
)

# Setup password hashing
def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

def get_password_hash(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

app = FastAPI(title="Macro Tracker API")

# Create all database tables on startup (idempotent — safe to run every boot).
# On Postgres/Neon this issues CREATE TABLE IF NOT EXISTS statements.
@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    # Insert demo data when the database is brand new (idempotent — no-ops if
    # any user already exists).  Use SessionLocal directly so the session is
    # properly closed even if seeding raises.
    db = SessionLocal()
    try:
        seed_module.run_seed(db)
    finally:
        db.close()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/signup", response_model=schemas.User)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user.password)
    db_user = models.User(
        email=user.email,
        full_name=user.full_name,
        hashed_password=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/login", response_model=schemas.User)
def login_user(user_credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user_credentials.email).first()
    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(user_credentials.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
        
    return db_user

@app.get("/")
def read_root():
    return {"message": "Welcome to the Macro Tracker API"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/scan", response_model=schemas.MealAnalysis)
def scan_meal(request: schemas.MealScanRequest):
    try:
        image_data, mime_type = data_url_to_image(request.image_data_url)
        return analyze_meal_image(image_data, mime_type)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

@app.post("/logs", response_model=schemas.MealLogEntry, status_code=status.HTTP_201_CREATED)
def create_meal_log(log: schemas.MealLogEntryCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == log.user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    db_log = models.MealLog(
        user_id=log.user_id,
        meal_name=log.name,
        image_url=log.image_url,
    )
    db.add(db_log)
    db.flush()

    db_nutrition = models.NutritionalData(
        meal_log_id=db_log.id,
        calories=log.calories,
        protein_g=log.protein_g,
        carbs_g=log.carbs_g,
        fats_g=log.fats_g,
    )
    db.add(db_nutrition)
    db.commit()
    db.refresh(db_log)
    return serialize_meal_log(db_log)

@app.get("/logs", response_model=list[schemas.MealLogEntry])
def get_meal_logs(user_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(models.MealLog)
    if user_id is not None:
        query = query.filter(models.MealLog.user_id == user_id)
    logs = query.order_by(models.MealLog.timestamp.desc()).all()
    return [serialize_meal_log(log) for log in logs]

@app.post("/water", response_model=schemas.WaterLogEntry, status_code=status.HTTP_201_CREATED)
def create_water_log(water: schemas.WaterLogCreate, db: Session = Depends(get_db)):
    ensure_user_exists(water.user_id, db)
    if water.ml <= 0:
        raise HTTPException(status_code=400, detail="Water amount must be greater than 0")

    db_water = models.WaterLog(user_id=water.user_id, ml=water.ml)
    db.add(db_water)
    db.commit()
    db.refresh(db_water)
    return serialize_water_log(db_water)

@app.get("/water", response_model=schemas.WaterSummary)
def get_water_logs(user_id: int, db: Session = Depends(get_db)):
    ensure_user_exists(user_id, db)
    start, end = today_bounds()
    entries = (
        db.query(models.WaterLog)
        .filter(
            models.WaterLog.user_id == user_id,
            models.WaterLog.timestamp >= start,
            models.WaterLog.timestamp < end,
        )
        .order_by(models.WaterLog.timestamp.desc())
        .all()
    )

    return {
        "user_id": user_id,
        "total_ml": sum(entry.ml or 0 for entry in entries),
        "entries": [serialize_water_log(entry) for entry in entries],
    }

@app.post("/weight-logs", response_model=schemas.WeightLogEntry, status_code=status.HTTP_201_CREATED)
def create_weight_log(weight: schemas.WeightLogCreate, db: Session = Depends(get_db)):
    ensure_user_exists(weight.user_id, db)
    if weight.weight_kg <= 0:
        raise HTTPException(status_code=400, detail="Weight must be greater than 0")

    db_weight = models.WeightLog(user_id=weight.user_id, weight_kg=weight.weight_kg)
    db.add(db_weight)
    db.commit()
    db.refresh(db_weight)
    return serialize_weight_log(db_weight)

@app.get("/weight-logs", response_model=list[schemas.WeightLogEntry])
def get_weight_logs(user_id: int, db: Session = Depends(get_db)):
    ensure_user_exists(user_id, db)
    logs = (
        db.query(models.WeightLog)
        .filter(models.WeightLog.user_id == user_id)
        .order_by(models.WeightLog.timestamp.asc())
        .limit(180)
        .all()
    )
    return [serialize_weight_log(log) for log in logs]

@app.get("/settings", response_model=schemas.UserSettings)
def get_settings(user_id: int, db: Session = Depends(get_db)):
    ensure_user_exists(user_id, db)
    settings = get_or_create_settings(user_id, db)
    return serialize_settings(settings)

@app.put("/settings", response_model=schemas.UserSettings)
def update_settings(settings: schemas.UserSettingsUpdate, db: Session = Depends(get_db)):
    ensure_user_exists(settings.user_id, db)
    for value in [
        settings.tdee,
        settings.calorie_goal,
        settings.protein_goal_g,
        settings.carbs_goal_g,
        settings.fats_goal_g,
    ]:
        if value <= 0:
            raise HTTPException(status_code=400, detail="Goals must be greater than 0")

    db_settings = get_or_create_settings(settings.user_id, db)
    db_settings.tdee = settings.tdee
    db_settings.calorie_goal = settings.calorie_goal
    db_settings.protein_goal_g = settings.protein_goal_g
    db_settings.carbs_goal_g = settings.carbs_goal_g
    db_settings.fats_goal_g = settings.fats_goal_g
    db.commit()
    db.refresh(db_settings)
    return serialize_settings(db_settings)

def serialize_meal_log(log: models.MealLog):
    nutrition = log.nutritional_data
    return {
        "id": log.id,
        "user_id": log.user_id,
        "name": log.meal_name,
        "calories": nutrition.calories if nutrition else 0,
        "protein_g": nutrition.protein_g if nutrition else 0,
        "carbs_g": nutrition.carbs_g if nutrition else 0,
        "fats_g": nutrition.fats_g if nutrition else 0,
        "image_url": log.image_url,
        "log_date": log.timestamp,
    }

def serialize_water_log(log: models.WaterLog):
    return {
        "id": log.id,
        "user_id": log.user_id,
        "ml": log.ml,
        "log_date": log.timestamp,
    }

def serialize_weight_log(log: models.WeightLog):
    return {
        "id": log.id,
        "user_id": log.user_id,
        "log_date": log.timestamp.date().isoformat(),
        "weight_kg": log.weight_kg,
    }

def serialize_settings(settings: models.UserSettings):
    return {
        "user_id": settings.user_id,
        "tdee": settings.tdee,
        "calorie_goal": settings.calorie_goal,
        "protein_goal_g": settings.protein_goal_g,
        "carbs_goal_g": settings.carbs_goal_g,
        "fats_goal_g": settings.fats_goal_g,
    }

def ensure_user_exists(user_id: int, db: Session):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user

def get_or_create_settings(user_id: int, db: Session):
    settings = db.query(models.UserSettings).filter(models.UserSettings.user_id == user_id).first()
    if settings:
        return settings

    settings = models.UserSettings(user_id=user_id)
    db.add(settings)
    db.commit()
    db.refresh(settings)
    return settings

def today_bounds():
    today = datetime.date.today()
    start = datetime.datetime.combine(today, datetime.time.min)
    end = start + datetime.timedelta(days=1)
    return start, end
