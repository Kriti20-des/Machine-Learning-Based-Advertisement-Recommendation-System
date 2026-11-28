from app.database.db import engine
from app.database.base import Base

# Import all models here
from app.models.user import User

Base.metadata.create_all(bind=engine)

print("Tables created successfully!")