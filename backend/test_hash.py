import sys
import traceback
sys.path.append('c:/Projects/meal-vision-quest-main/backend')
try:
    from passlib.context import CryptContext
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    print(pwd_context.hash("password"))
except Exception as e:
    traceback.print_exc()
