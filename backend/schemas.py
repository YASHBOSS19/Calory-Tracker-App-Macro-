from pydantic import BaseModel
from typing import Optional, List
import datetime

class NutritionalDataBase(BaseModel):
    calories: float
    protein_g: float
    carbs_g: float
    fats_g: float

class NutritionalData(NutritionalDataBase):
    id: int
    meal_log_id: int

    class Config:
        from_attributes = True

class MealLogBase(BaseModel):
    meal_name: str
    image_url: Optional[str] = None

class MealLogCreate(MealLogBase):
    pass

class MealScanRequest(BaseModel):
    image_data_url: str

class MealAnalysis(BaseModel):
    name: str
    portion: str
    calories: float
    protein_g: float
    carbs_g: float
    fats_g: float
    confidence: str

class MealLogEntryCreate(BaseModel):
    user_id: int
    name: str
    portion: Optional[str] = None
    calories: float
    protein_g: float
    carbs_g: float
    fats_g: float
    image_url: Optional[str] = None

class MealLogEntry(BaseModel):
    id: int
    user_id: int
    name: str
    calories: float
    protein_g: float
    carbs_g: float
    fats_g: float
    image_url: Optional[str] = None
    log_date: datetime.datetime

class WaterLogCreate(BaseModel):
    user_id: int
    ml: int

class WaterLogEntry(BaseModel):
    id: int
    user_id: int
    ml: int
    log_date: datetime.datetime

class WaterSummary(BaseModel):
    user_id: int
    total_ml: int
    entries: List[WaterLogEntry] = []

class WeightLogCreate(BaseModel):
    user_id: int
    weight_kg: float

class WeightLogEntry(BaseModel):
    id: int
    user_id: int
    log_date: str
    weight_kg: float

class UserSettingsUpdate(BaseModel):
    user_id: int
    tdee: int
    calorie_goal: int
    protein_goal_g: int
    carbs_goal_g: int
    fats_goal_g: int

class UserSettings(BaseModel):
    user_id: int
    tdee: int
    calorie_goal: int
    protein_goal_g: int
    carbs_goal_g: int
    fats_goal_g: int

class MealLog(MealLogBase):
    id: int
    user_id: int
    timestamp: datetime.datetime
    nutritional_data: Optional[NutritionalData] = None

    class Config:
        from_attributes = True

class UserBase(BaseModel):
    email: str
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class User(UserBase):
    id: int
    logs: List[MealLog] = []

    class Config:
        from_attributes = True
