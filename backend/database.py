import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Read DATABASE_URL from the environment; fall back to local SQLite for development.
# Neon (and many PaaS providers) issue "postgres://" URLs — SQLAlchemy requires
# "postgresql://" so we normalise the scheme here.
_raw_url: str = os.getenv("DATABASE_URL", "sqlite:///./meal_vision_quest.db")
DATABASE_URL: str = (
    _raw_url.replace("postgres://", "postgresql://", 1)
    if _raw_url.startswith("postgres://")
    else _raw_url
)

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
