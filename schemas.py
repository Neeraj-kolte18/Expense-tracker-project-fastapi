

from pydantic import BaseModel,Field
from typing import Optional, List

class ExpenseCreate(BaseModel):
    title: str
    amount: float
    category: Optional[str] = None
    user_id: int

class ExpenseResponse(BaseModel):
    id: int
    title: str
    amount: float
    category: Optional[str] = None
    user_id: int
    class Config:
        from_attributes = True

class UserCreate(BaseModel):
    username: str
    password: str 

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    class Config:
        from_attributes = True