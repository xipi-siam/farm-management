from sqlalchemy import select

from app.database import SessionLocal
from app.models import User
from app.security import hash_password

DEMO_USERS = [
    ("Mina Manager", "manager@test.com", "manager123", "manager"),
    ("Olivia Officer", "officer@test.com", "officer123", "officer"),
    ("Wali Worker", "worker@test.com", "worker123", "worker"),
]

db = SessionLocal()
for name, email, password, role in DEMO_USERS:
    user = db.scalar(select(User).where(User.email == email))
    if user is None:
        db.add(User(name=name, email=email, role=role,
                    password_hash=hash_password(password)))
        print(f"Created  {email}  as {role}")
    else:
        user.password_hash = hash_password(password)
        user.role = role
        user.is_active = True
        print(f"Updated  {email}  as {role}")
db.commit()
db.close()