from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.database import get_db
from app.models.models import Order, Product, User, OrderStatus
from app.schemas.schemas import OrderOut, PaginatedOrders, OrderStatusUpdate, AdminStats, UserOut
from app.core.security import get_current_admin

router = APIRouter()


@router.get("/stats", response_model=AdminStats)
def get_admin_stats(
    db: Session = Depends(get_db),
    _=Depends(get_current_admin)
):
    total_orders = db.query(Order).count()
    total_revenue = db.query(func.sum(Order.total_amount)).filter(
        Order.status != OrderStatus.cancelled
    ).scalar() or 0
    total_products = db.query(Product).count()
    total_users = db.query(User).filter(User.role == "customer").count()
    pending_orders = db.query(Order).filter(Order.status == OrderStatus.pending).count()
    delivered_orders = db.query(Order).filter(Order.status == OrderStatus.delivered).count()

    return AdminStats(
        total_orders=total_orders,
        total_revenue=float(total_revenue),
        total_products=total_products,
        total_users=total_users,
        pending_orders=pending_orders,
        delivered_orders=delivered_orders,
    )


@router.get("/orders", response_model=PaginatedOrders)
def get_all_orders(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    _=Depends(get_current_admin)
):
    query = db.query(Order)
    if status:
        try:
            status_enum = OrderStatus(status)
            query = query.filter(Order.status == status_enum)
        except ValueError:
            pass
    total = query.count()
    orders = query.order_by(Order.created_at.desc()).offset((page - 1) * limit).limit(limit).all()
    return PaginatedOrders(items=orders, total=total, page=page, limit=limit)


@router.put("/orders/{order_id}/status", response_model=OrderOut)
def update_order_status(
    order_id: int,
    data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    _=Depends(get_current_admin)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    try:
        order.status = OrderStatus(data.status)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid status: {data.status}")
    if data.status == "delivered":
        from app.models.models import PaymentStatus
        if order.payment_method == "cod":
            order.payment_status = PaymentStatus.paid
    db.commit()
    db.refresh(order)
    return order


@router.get("/users", response_model=List[UserOut])
def get_all_users(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    _=Depends(get_current_admin)
):
    users = db.query(User).order_by(User.created_at.desc()).offset((page - 1) * limit).limit(limit).all()
    return users


@router.put("/users/{user_id}/toggle-active")
def toggle_user_active(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == current_admin.id:
        raise HTTPException(status_code=400, detail="Cannot modify your own account")
    user.is_active = not user.is_active
    db.commit()
    return {"is_active": user.is_active}


@router.post("/seed")
def seed_database(
    db: Session = Depends(get_db),
    _=Depends(get_current_admin)
):
    """Seed the database with initial data for demo"""
    from app.models.models import Category, Product
    from app.core.security import get_password_hash

    # Seed categories
    categories_data = [
        {"name": "Vegetables", "slug": "vegetables", "emoji": "🥦", "description": "Fresh farm vegetables"},
        {"name": "Fruits", "slug": "fruits", "emoji": "🍎", "description": "Naturally ripened fruits"},
        {"name": "Grains", "slug": "grains", "emoji": "🌾", "description": "Desi grain varieties"},
        {"name": "Pulses", "slug": "pulses", "emoji": "🫘", "description": "Organic pulses and lentils"},
        {"name": "Homemade", "slug": "homemade", "emoji": "🏺", "description": "Artisanal homemade products"},
        {"name": "Oils", "slug": "oils", "emoji": "🫙", "description": "Cold pressed natural oils"},
    ]

    category_map = {}
    for cat_data in categories_data:
        cat = db.query(Category).filter(Category.slug == cat_data["slug"]).first()
        if not cat:
            cat = Category(**cat_data)
            db.add(cat)
            db.flush()
        category_map[cat_data["slug"]] = cat.id

    # Seed admin user
    admin = db.query(User).filter(User.email == "admin@mittifresh.com").first()
    if not admin:
        admin = User(
            name="Admin User",
            email="admin@mittifresh.com",
            hashed_password=get_password_hash("admin123"),
            role="admin",
        )
        db.add(admin)

    # Seed demo user
    demo_user = db.query(User).filter(User.email == "user@mittifresh.com").first()
    if not demo_user:
        demo_user = User(
            name="Demo User",
            email="user@mittifresh.com",
            hashed_password=get_password_hash("user123"),
            phone="+91 98765 00000",
        )
        db.add(demo_user)

    # Seed products
    products_data = [
        {"name": "Fresh Organic Tomatoes", "slug": "fresh-organic-tomatoes", "price": 60, "original_price": 80, "category_slug": "vegetables", "weight": "1 kg", "is_organic": True, "is_featured": True, "in_stock": True, "stock_quantity": 100, "short_description": "Farm-fresh naturally grown tomatoes", "description": "Our tomatoes are grown using traditional desi farming methods without any chemical pesticides.", "farm_name": "MittiFresh Farm", "farm_location": "Rajasthan, India", "rating_avg": 4.5, "review_count": 23},
        {"name": "Desi Spinach (Palak)", "slug": "desi-spinach-palak", "price": 30, "category_slug": "vegetables", "weight": "500g", "is_organic": True, "is_featured": True, "in_stock": True, "stock_quantity": 80, "description": "Fresh spinach leaves directly from farm.", "farm_name": "MittiFresh Farm", "rating_avg": 4.8, "review_count": 15},
        {"name": "Natural Red Apples", "slug": "natural-red-apples", "price": 120, "original_price": 150, "category_slug": "fruits", "weight": "1 kg", "is_organic": False, "is_featured": True, "in_stock": True, "stock_quantity": 60, "description": "Crispy and sweet red apples.", "rating_avg": 4.3, "review_count": 8},
        {"name": "Ancient Wheat (Gehun)", "slug": "ancient-wheat-gehun", "price": 80, "category_slug": "grains", "weight": "2 kg", "is_organic": True, "is_featured": True, "in_stock": True, "stock_quantity": 200, "description": "Heritage desi wheat varieties grown without chemicals.", "farm_name": "MittiFresh Farm", "rating_avg": 5.0, "review_count": 31},
        {"name": "Organic Toor Dal", "slug": "organic-toor-dal", "price": 140, "category_slug": "pulses", "weight": "1 kg", "is_organic": True, "is_featured": True, "in_stock": True, "stock_quantity": 75, "description": "High protein organic toor dal.", "rating_avg": 4.7, "review_count": 19},
        {"name": "Cold Pressed Mustard Oil", "slug": "cold-pressed-mustard-oil", "price": 250, "category_slug": "oils", "weight": "1 L", "is_organic": True, "is_featured": True, "in_stock": True, "stock_quantity": 30, "description": "Traditional cold pressed mustard oil retaining full nutrition.", "farm_name": "MittiFresh Farm", "rating_avg": 4.9, "review_count": 42},
        {"name": "Homemade Mango Pickle", "slug": "homemade-mango-pickle", "price": 180, "category_slug": "homemade", "weight": "400g", "is_organic": True, "is_featured": True, "in_stock": True, "stock_quantity": 40, "description": "Traditional homemade mango pickle with desi spices.", "rating_avg": 4.6, "review_count": 28},
        {"name": "Fresh Carrots (Gajar)", "slug": "fresh-carrots-gajar", "price": 45, "category_slug": "vegetables", "weight": "1 kg", "is_organic": True, "is_featured": False, "in_stock": True, "stock_quantity": 50, "description": "Sweet and crunchy desi carrots.", "rating_avg": 4.1, "review_count": 7},
        {"name": "Organic Moong Dal", "slug": "organic-moong-dal", "price": 120, "category_slug": "pulses", "weight": "1 kg", "is_organic": True, "is_featured": True, "in_stock": True, "stock_quantity": 90, "description": "Green moong dal packed with protein.", "rating_avg": 4.8, "review_count": 35},
        {"name": "Desi Pomegranate", "slug": "desi-pomegranate", "price": 160, "category_slug": "fruits", "weight": "1 kg", "is_organic": False, "is_featured": True, "in_stock": True, "stock_quantity": 45, "description": "Ruby red pomegranates bursting with flavor.", "rating_avg": 4.4, "review_count": 12},
    ]

    for p_data in products_data:
        if not db.query(Product).filter(Product.slug == p_data["slug"]).first():
            cat_slug = p_data.pop("category_slug")
            p_data["category_id"] = category_map.get(cat_slug)
            product = Product(**p_data)
            db.add(product)

    db.commit()
    return {"message": "Database seeded successfully"}
