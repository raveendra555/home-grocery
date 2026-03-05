from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.models import Order, OrderItem, Product, User
from app.schemas.schemas import OrderCreate, OrderOut, PaginatedOrders
from app.core.security import get_current_user

router = APIRouter()


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(
    data: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Validate products and calculate subtotal
    subtotal = 0
    order_items_data = []
    for item in data.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
        if not product.in_stock:
            raise HTTPException(status_code=400, detail=f"{product.name} is out of stock")
        subtotal += item.price * item.quantity
        order_items_data.append({
            "product_id": item.product_id,
            "quantity": item.quantity,
            "price": item.price,
            "selected_weight": item.selected_weight,
        })
        # Decrease stock
        if product.stock_quantity is not None:
            product.stock_quantity = max(0, product.stock_quantity - item.quantity)
            if product.stock_quantity == 0:
                product.in_stock = False

    order = Order(
        user_id=current_user.id,
        address_id=data.address_id,
        payment_method=data.payment_method,
        subtotal=subtotal,
        delivery_charge=data.delivery_charge,
        total_amount=data.total_amount,
    )
    db.add(order)
    db.flush()

    for item_data in order_items_data:
        db.add(OrderItem(order_id=order.id, **item_data))

    db.commit()
    db.refresh(order)
    return order


@router.get("", response_model=List[OrderOut])
def get_my_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    orders = db.query(Order).filter(
        Order.user_id == current_user.id
    ).order_by(Order.created_at.desc()).all()
    return orders


@router.get("/{order_id}", response_model=OrderOut)
def get_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return order
