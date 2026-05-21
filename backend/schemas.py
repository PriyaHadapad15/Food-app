from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# Restaurant Schemas
class RestaurantBase(BaseModel):
    name: str
    cuisine: str
    image: str
    rating: str
    delivery_time: str
    delivery_fee: str
    discount: Optional[str] = None
    is_verified: bool

class RestaurantCreate(RestaurantBase):
    pass

class RestaurantResponse(RestaurantBase):
    id: int

    class Config:
        orm_mode = True          # Support Pydantic v1
        from_attributes = True   # Support Pydantic v2

# MenuItem Schemas
class MenuItemBase(BaseModel):
    name: str
    description: str
    price: float
    image: str
    category: Optional[str] = None

class MenuItemCreate(MenuItemBase):
    pass

class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    image: Optional[str] = None
    category: Optional[str] = None

class MenuItemResponse(MenuItemBase):
    id: int
    restaurant_id: int

    class Config:
        orm_mode = True          # Support Pydantic v1
        from_attributes = True   # Support Pydantic v2

# OrderItem Schemas
class OrderItemBase(BaseModel):
    name: str
    price: float
    quantity: int

class OrderItemCreate(OrderItemBase):
    menu_item_id: int

class OrderItemResponse(OrderItemBase):
    id: int
    order_id: int
    menu_item_id: Optional[int] = None

    class Config:
        orm_mode = True
        from_attributes = True

# Order Schemas
class OrderBase(BaseModel):
    restaurant_id: int
    customer_name: str
    customer_email: str
    delivery_address: str
    total_price: float

class OrderCreate(OrderBase):
    items: List[OrderItemCreate]

class OrderResponse(OrderBase):
    id: int
    status: str
    created_at: datetime
    items: List[OrderItemResponse]

    class Config:
        orm_mode = True
        from_attributes = True

# User Schemas
class UserBase(BaseModel):
    email: str
    full_name: str
    role: str = "customer"

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(UserBase):
    id: int

    class Config:
        orm_mode = True
        from_attributes = True

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None


