

from sqlalchemy.orm import Session
from sqlalchemy import func
import models, schemas
from security import get_password_hash

def create_user(db: Session, user: schemas.UserCreate):
    hashed_pass = get_password_hash(user.password)
    db_user = models.User(username=user.username, password=hashed_pass)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def create_expense(db: Session, expense: schemas.ExpenseCreate):
    db_expense = models.Expense(
        title=expense.title,
        amount=expense.amount,
        user_id=expense.user_id
    )
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    return db_expense

def get_balances(db: Session):
    users = db.query(models.User).all()

    total_spent = db.query(func.sum(models.Expense.amount)).scalar() or 0
    num_users = len(users)
    
    if num_users == 0:
        return {"total_spent": 0, "share_per_person": 0, "balances": []}

    share_per_person = total_spent / num_users
    
    results = []
    for user in users:
        
        user_paid = db.query(func.sum(models.Expense.amount)).filter(models.Expense.user_id == user.id).scalar() or 0
        
        balance = user_paid - share_per_person
        results.append({
            "username": user.username,
            "total_spent": user_paid,
            "balance": round(balance, 2)
        })
    
    return {
        "total_spent": round(total_spent, 2),
        "share_per_person": round(share_per_person, 2),
        "balances": results
    }


def delete_expense(db:Session,expense_id: int):
    db_expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if db_expense:
        db.delete(db_expense)
        db.commit()
        return True
    return False