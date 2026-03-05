from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.database import get_db
from app.models.models import Review, Product, User, Order, OrderItem
from app.schemas.schemas import ReviewCreate, ReviewOut
from app.core.security import get_current_user

router = APIRouter()


@router.get("/products/{product_id}/reviews", response_model=List[ReviewOut])
def get_product_reviews(product_id: int, db: Session = Depends(get_db)):
    reviews = db.query(Review).filter(
        Review.product_id == product_id
    ).order_by(Review.created_at.desc()).all()
    return reviews


@router.post("/products/{product_id}/reviews", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def add_review(
    product_id: int,
    data: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Check if user already reviewed
    existing = db.query(Review).filter(
        Review.product_id == product_id,
        Review.user_id == current_user.id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="You already reviewed this product")

    # Check if user purchased the product (mark as verified)
    purchased = db.query(OrderItem).join(Order).filter(
        Order.user_id == current_user.id,
        OrderItem.product_id == product_id,
        Order.status == "delivered"
    ).first()

    review = Review(
        product_id=product_id,
        user_id=current_user.id,
        rating=data.rating,
        title=data.title,
        body=data.body,
        is_verified=bool(purchased),
    )
    db.add(review)

    # Update product rating
    reviews = db.query(Review).filter(Review.product_id == product_id).all()
    total_rating = sum(r.rating for r in reviews) + data.rating
    product.review_count = len(reviews) + 1
    product.rating_avg = round(total_rating / product.review_count, 1)

    db.commit()
    db.refresh(review)
    return review
