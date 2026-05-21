from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
import jwt
from passlib.context import CryptContext
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from database import get_db, engine
import models
import schemas

# Ensure tables are created
models.Base.metadata.create_all(bind=engine)

# Security Configurations
SECRET_KEY = "BiteDash_Secret_Key_Super_Secure_For_Production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 120

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    token = credentials.credentials
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        role: str = payload.get("role")
        if email is None:
            raise credentials_exception
        token_data = schemas.TokenData(email=email, role=role)
    except Exception:
        raise credentials_exception
    
    user = db.query(models.User).filter(models.User.email == token_data.email).first()
    if user is None:
        raise credentials_exception
    return user

app = FastAPI(
    title="BiteDash API",
    description="Backend API for the BiteDash Food Delivery Platform",
    version="1.0.0"
)

# Enable CORS for frontend accessibility (Vite dev server)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for dev flexibility
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------- AUTHENTICATION -----------------

@app.post("/api/auth/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    """
    Register a new user (customer or restaurant partner) with a securely hashed password.
    """
    # Check if user already exists
    db_user = db.query(models.User).filter(models.User.email == user_in.email).first()
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )
    
    hashed_pwd = get_password_hash(user_in.password)
    new_user = models.User(
        email=user_in.email,
        hashed_password=hashed_pwd,
        full_name=user_in.full_name,
        role=user_in.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/api/auth/login", response_model=schemas.Token)
def login_user(user_in: schemas.UserLogin, db: Session = Depends(get_db)):
    """
    Authenticate a user and return a JWT access token.
    """
    user = db.query(models.User).filter(models.User.email == user_in.email).first()
    if not user or not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(
        data={"sub": user.email, "role": user.role}
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/restaurants", response_model=List[schemas.RestaurantResponse])
def read_restaurants(db: Session = Depends(get_db)):
    """
    Fetch a list of all active restaurants in the database.
    """
    restaurants = db.query(models.Restaurant).all()
    return restaurants

@app.get("/api/restaurants/{id}", response_model=schemas.RestaurantResponse)
def read_restaurant(id: int, db: Session = Depends(get_db)):
    """
    Fetch details of a single restaurant by ID.
    """
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant

@app.get("/api/restaurants/{id}/menu", response_model=List[schemas.MenuItemResponse])
def read_restaurant_menu(id: int, db: Session = Depends(get_db)):
    """
    Fetch the list of menu items for a specific restaurant ID.
    """
    # Verify restaurant exists first
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    menu_items = db.query(models.MenuItem).filter(models.MenuItem.restaurant_id == id).all()
    return menu_items

# ----------------- ORDER MANAGEMENT -----------------

@app.post("/api/orders", response_model=schemas.OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(order_in: schemas.OrderCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """
    Store order details in MySQL database.
    """
    # Verify restaurant exists
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == order_in.restaurant_id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    try:
        # Create Order header record
        db_order = models.Order(
            restaurant_id=order_in.restaurant_id,
            customer_name=order_in.customer_name,
            customer_email=order_in.customer_email,
            delivery_address=order_in.delivery_address,
            total_price=order_in.total_price,
            status="Pending"
        )
        db.add(db_order)
        db.flush()  # Generate db_order.id

        # Create OrderItem records
        for item in order_in.items:
            db_order_item = models.OrderItem(
                order_id=db_order.id,
                menu_item_id=item.menu_item_id,
                name=item.name,
                price=item.price,
                quantity=item.quantity
            )
            db.add(db_order_item)

        db.commit()
        db.refresh(db_order)
        return db_order
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to place order: {str(e)}")

# ----------------- RESTAURANT MENU CRUD -----------------

@app.post("/api/restaurants/{id}/menu", response_model=schemas.MenuItemResponse, status_code=status.HTTP_201_CREATED)
def add_menu_item(id: int, item_in: schemas.MenuItemCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """
    Add a new menu item to a restaurant.
    """
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    db_item = models.MenuItem(
        restaurant_id=id,
        name=item_in.name,
        description=item_in.description,
        price=item_in.price,
        image=item_in.image,
        category=item_in.category
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

@app.put("/api/menu_items/{item_id}", response_model=schemas.MenuItemResponse)
def update_menu_item(item_id: int, item_in: schemas.MenuItemUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """
    Edit details of an existing menu item.
    """
    db_item = db.query(models.MenuItem).filter(models.MenuItem.id == item_id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    update_data = item_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_item, key, value)

    db.commit()
    db.refresh(db_item)
    return db_item

@app.delete("/api/menu_items/{item_id}")
def delete_menu_item(item_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """
    Delete a menu item from a restaurant.
    """
    db_item = db.query(models.MenuItem).filter(models.MenuItem.id == item_id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    db.delete(db_item)
    db.commit()
    return {"message": "Menu item deleted successfully", "id": item_id}

# ----------------- RESTAURANT ORDER MANAGEMENT -----------------

@app.get("/api/restaurant/orders")
def get_restaurant_orders_query(restaurant_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """
    Retrieve all orders placed for a specific restaurant by query parameter.
    """
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == restaurant_id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
        
    orders = db.query(models.Order).filter(models.Order.restaurant_id == restaurant_id).order_by(models.Order.created_at.desc()).all()
    
    result = []
    for order in orders:
        items = db.query(models.OrderItem).filter(models.OrderItem.order_id == order.id).all()
        result.append({
            "id": order.id,
            "customer_name": order.customer_name,
            "customer_email": order.customer_email,
            "delivery_address": order.delivery_address,
            "total_price": order.total_price,
            "status": order.status,
            "created_at": order.created_at,
            "items": [{
                "name": item.name,
                "price": item.price,
                "quantity": item.quantity
            } for item in items]
        })
    return result

@app.get("/api/restaurants/{id}/orders")
def get_restaurant_orders(id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """
    Retrieve all orders placed for a specific restaurant.
    """
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
        
    orders = db.query(models.Order).filter(models.Order.restaurant_id == id).order_by(models.Order.created_at.desc()).all()
    
    # Render with associated items snapshots
    result = []
    for order in orders:
        items = db.query(models.OrderItem).filter(models.OrderItem.order_id == order.id).all()
        result.append({
            "id": order.id,
            "customer_name": order.customer_name,
            "customer_email": order.customer_email,
            "delivery_address": order.delivery_address,
            "total_price": order.total_price,
            "status": order.status,
            "created_at": order.created_at,
            "items": [{
                "name": item.name,
                "price": item.price,
                "quantity": item.quantity
            } for item in items]
        })
    return result

@app.put("/api/orders/{order_id}/status")
def update_order_status(order_id: int, status_update: dict, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """
    Update the status of an existing order.
    """
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    new_status = status_update.get("status")
    if not new_status:
        raise HTTPException(status_code=400, detail="Status field is required")
        
    order.status = new_status
    db.commit()
    return {"message": "Order status updated successfully", "id": order_id, "status": new_status}

@app.get("/api/orders/{order_id}")
def get_order(order_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """
    Retrieve details of a single order by ID.
    """
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    items = db.query(models.OrderItem).filter(models.OrderItem.order_id == order.id).all()
    
    # Get restaurant name
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == order.restaurant_id).first()
    restaurant_name = restaurant.name if restaurant else "Bella Italia Bistro"

    return {
        "id": order.id,
        "restaurant_id": order.restaurant_id,
        "restaurant_name": restaurant_name,
        "customer_name": order.customer_name,
        "customer_email": order.customer_email,
        "delivery_address": order.delivery_address,
        "total_price": order.total_price,
        "status": order.status,
        "created_at": order.created_at,
        "items": [{
            "name": item.name,
            "price": item.price,
            "quantity": item.quantity
        } for item in items]
    }

@app.get("/api/orders")
def get_orders(customer_email: str = None, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """
    Retrieve all orders, optionally filtered by customer email.
    """
    query = db.query(models.Order)
    if customer_email:
        query = query.filter(models.Order.customer_email == customer_email)
    orders = query.order_by(models.Order.created_at.desc()).all()
    
    result = []
    for order in orders:
        items = db.query(models.OrderItem).filter(models.OrderItem.order_id == order.id).all()
        
        # Get restaurant name
        restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == order.restaurant_id).first()
        restaurant_name = restaurant.name if restaurant else "Bella Italia Bistro"
        
        result.append({
            "id": order.id,
            "restaurant_id": order.restaurant_id,
            "restaurant_name": restaurant_name,
            "customer_name": order.customer_name,
            "customer_email": order.customer_email,
            "delivery_address": order.delivery_address,
            "total_price": order.total_price,
            "status": order.status,
            "created_at": order.created_at,
            "items": [{
                "name": item.name,
                "price": item.price,
                "quantity": item.quantity
            } for item in items]
        })
    return result

@app.get("/api/health")
def health_check():
    """
    Simple health check endpoint.
    """
    return {"status": "healthy", "service": "BiteDash API"}

