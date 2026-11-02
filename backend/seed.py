"""
seed.py — Demo data seeding for the public deployment.

Called once from the FastAPI startup event.  The function is fully
idempotent: it checks whether the users table already has rows and exits
immediately if it does, so repeated restarts / deployments never duplicate
data.
"""

import datetime
import logging

import bcrypt
from sqlalchemy.orm import Session

import models

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Demo credentials — these are intentionally not secret; they exist only so
# visitors can explore the app without signing up.
# ---------------------------------------------------------------------------
DEMO_EMAIL = "demo@example.com"
DEMO_PASSWORD = "demo1234"
DEMO_FULL_NAME = "Demo User"

_MEAL_SEEDS = [
    {
        "meal_name": "Grilled Chicken & Rice",
        "days_ago": 0,
        "calories": 520.0,
        "protein_g": 48.0,
        "carbs_g": 52.0,
        "fats_g": 9.0,
    },
    {
        "meal_name": "Greek Yogurt with Berries",
        "days_ago": 0,
        "calories": 180.0,
        "protein_g": 14.0,
        "carbs_g": 22.0,
        "fats_g": 3.0,
    },
    {
        "meal_name": "Avocado Toast",
        "days_ago": 1,
        "calories": 310.0,
        "protein_g": 9.0,
        "carbs_g": 30.0,
        "fats_g": 18.0,
    },
    {
        "meal_name": "Salmon with Vegetables",
        "days_ago": 1,
        "calories": 460.0,
        "protein_g": 39.0,
        "carbs_g": 18.0,
        "fats_g": 24.0,
    },
    {
        "meal_name": "Overnight Oats",
        "days_ago": 2,
        "calories": 380.0,
        "protein_g": 15.0,
        "carbs_g": 58.0,
        "fats_g": 8.0,
    },
]

_WATER_SEEDS = [
    {"days_ago": 0, "ml": 500},
    {"days_ago": 0, "ml": 350},
    {"days_ago": 1, "ml": 600},
    {"days_ago": 1, "ml": 400},
]

_WEIGHT_SEEDS = [
    {"days_ago": 6, "weight_kg": 75.8},
    {"days_ago": 5, "weight_kg": 75.6},
    {"days_ago": 4, "weight_kg": 75.5},
    {"days_ago": 3, "weight_kg": 75.3},
    {"days_ago": 2, "weight_kg": 75.4},
    {"days_ago": 1, "weight_kg": 75.1},
    {"days_ago": 0, "weight_kg": 75.0},
]


def _days_ago(n: int) -> datetime.datetime:
    """Return a naive UTC datetime for n days before now (midnight-ish)."""
    base = datetime.datetime.utcnow().replace(hour=8, minute=0, second=0, microsecond=0)
    return base - datetime.timedelta(days=n)


def run_seed(db: Session) -> None:
    """Insert demo data if the users table is empty. Idempotent."""

    # Guard: if any user exists at all, skip — covers both fresh DBs and
    # re-deployments where real users may have signed up.
    if db.query(models.User).first() is not None:
        logger.info("seed: users table is non-empty — skipping demo data.")
        return

    logger.info("seed: users table is empty — inserting demo data.")

    # --- Demo user -----------------------------------------------------------
    hashed_pw = bcrypt.hashpw(DEMO_PASSWORD.encode(), bcrypt.gensalt()).decode()
    demo_user = models.User(
        email=DEMO_EMAIL,
        full_name=DEMO_FULL_NAME,
        hashed_password=hashed_pw,
    )
    db.add(demo_user)
    db.flush()  # obtain demo_user.id without committing yet

    # --- User settings -------------------------------------------------------
    db.add(models.UserSettings(
        user_id=demo_user.id,
        tdee=2200,
        calorie_goal=1900,
        protein_goal_g=150,
        carbs_goal_g=200,
        fats_goal_g=65,
    ))

    # --- Meal logs -----------------------------------------------------------
    for seed in _MEAL_SEEDS:
        log = models.MealLog(
            user_id=demo_user.id,
            meal_name=seed["meal_name"],
            image_url=None,
            timestamp=_days_ago(seed["days_ago"]),
        )
        db.add(log)
        db.flush()  # obtain log.id

        db.add(models.NutritionalData(
            meal_log_id=log.id,
            calories=seed["calories"],
            protein_g=seed["protein_g"],
            carbs_g=seed["carbs_g"],
            fats_g=seed["fats_g"],
        ))

    # --- Water logs ----------------------------------------------------------
    for seed in _WATER_SEEDS:
        db.add(models.WaterLog(
            user_id=demo_user.id,
            ml=seed["ml"],
            timestamp=_days_ago(seed["days_ago"]),
        ))

    # --- Weight logs ---------------------------------------------------------
    for seed in _WEIGHT_SEEDS:
        db.add(models.WeightLog(
            user_id=demo_user.id,
            weight_kg=seed["weight_kg"],
            timestamp=_days_ago(seed["days_ago"]),
        ))

    db.commit()
    logger.info("seed: demo data committed successfully (user id=%d).", demo_user.id)

