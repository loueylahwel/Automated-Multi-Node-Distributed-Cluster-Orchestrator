#!/usr/bin/env python3
"""
Seed script - creates default admin user.
Run inside the backend container: python scripts/seed.py
"""
import sys
import os
sys.path.insert(0, '/app')

from app.core.database import SessionLocal
from app.models.user import User
from app.core.security import get_password_hash

def seed():
    db = SessionLocal()
    try:
        # Create admin
        if not db.query(User).filter(User.username == 'admin').first():
            admin = User(
                username='admin',
                email='admin@orchestrator.local',
                hashed_password=get_password_hash('admin123'),
                role='admin'
            )
            db.add(admin)
            print("✓ Created admin user (admin / admin123)")

        # Create demo user
        if not db.query(User).filter(User.username == 'demo').first():
            demo = User(
                username='demo',
                email='demo@orchestrator.local',
                hashed_password=get_password_hash('demo123'),
                role='user'
            )
            db.add(demo)
            print("✓ Created demo user (demo / demo123)")

        db.commit()
        print("✓ Seed complete")
    finally:
        db.close()

if __name__ == '__main__':
    seed()
