from sqlalchemy import select

from app.database import SessionLocal
from app.models import User
from app.security import hash_password

name = input("Admin name: ")
email = input("Admin email: ").lower()
password = input("Admin password (6-72 chars): ")

db = SessionLocal()
if db.scalar(select(User).where(User.email == email)):
    print("That email already exists.")
else:
    db.add(User(name=name, email=email,
                password_hash=hash_password(password), role="admin"))
    db.commit()
    print("Admin created.")
db.close()