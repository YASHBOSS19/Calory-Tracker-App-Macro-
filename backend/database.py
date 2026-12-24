import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Read DATABASE_URL from the environment; fall back to local SQLite for development.
# Neon (and many PaaS providers) issue "postgres://" or "postgresql://" URLs.
# SQLAlchemy 2.1 defaults bare "postgresql://" to psycopg (v3), so we explicitly
# select the installed psycopg2-binary driver unless a driver is already specified.
_raw_url: str = (os.getenv("DATABASE_URL") or "").strip() or "sqlite:///./meal_vision_quest.db"
if _raw_url.startswith("postgres://"):
    DATABASE_URL: str = _raw_url.replace("postgres://", "postgresql+psycopg2://", 1)
elif _raw_url.startswith("postgresql://"):
    DATABASE_URL = _raw_url.replace("postgresql://", "postgresql+psycopg2://", 1)
else:
    DATABASE_URL = _raw_url

_is_sqlite = DATABASE_URL.startswith("sqlite")

if _is_sqlite:
    # check_same_thread is a SQLite-only option; it must not be passed to Postgres.
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
else:
    # pool_pre_ping validates connections before use (important for serverless Postgres
    # like Neon that may close idle connections); pool_recycle prevents stale sockets.
    engine = create_engine(DATABASE_URL, pool_pre_ping=True, pool_recycle=300)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
