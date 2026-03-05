from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, func

from app.database.database import get_db
from app.models.models import Product, Category
from app.schemas.schemas import ProductCreate, ProductUpdate, ProductOut, PaginatedProducts
from app.core.security import get_current_admin

router = APIRouter()


def make_slug(name: str, db: Session) -> str:
    import re
    base_slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
    slug = base_slug
    counter = 1
    while db.query(Product).filter(Product.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1
    return slug


@router.get("/featured", response_model=PaginatedProducts)
def get_featured(db: Session = Depends(get_db)):
    products = db.query(Product).filter(
        Product.is_featured == True,
        Product.in_stock == True
    ).limit(10).all()
    return PaginatedProducts(items=products, total=len(products), page=1, limit=10)


@router.get("/search", response_model=PaginatedProducts)
def search_products(q: str = Query(..., min_length=1), db: Session = Depends(get_db)):
    products = db.query(Product).filter(
        or_(
            Product.name.ilike(f"%{q}%"),
            Product.description.ilike(f"%{q}%"),
        )
    ).limit(20).all()
    return PaginatedProducts(items=products, total=len(products), page=1, limit=20)


@router.get("", response_model=PaginatedProducts)
def get_products(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    category: Optional[str] = None,
    search: Optional[str] = None,
    sort: str = "popular",
    organic: Optional[bool] = None,
    in_stock: Optional[bool] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Product)

    if category:
        cat = db.query(Category).filter(Category.slug == category).first()
        if cat:
            query = query.filter(Product.category_id == cat.id)

    if search:
        query = query.filter(
            or_(Product.name.ilike(f"%{search}%"), Product.description.ilike(f"%{search}%"))
        )

    if organic is not None:
        query = query.filter(Product.is_organic == organic)

    if in_stock is not None:
        query = query.filter(Product.in_stock == in_stock)

    # Sorting
    if sort == "price_asc":
        query = query.order_by(Product.price.asc())
    elif sort == "price_desc":
        query = query.order_by(Product.price.desc())
    elif sort == "newest":
        query = query.order_by(Product.created_at.desc())
    elif sort == "rating":
        query = query.order_by(Product.rating_avg.desc())
    else:  # popular
        query = query.order_by(Product.review_count.desc())

    total = query.count()
    products = query.offset((page - 1) * limit).limit(limit).all()
    return PaginatedProducts(items=products, total=total, page=page, limit=limit)


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


# Admin endpoints
@router.post("", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    _: any = Depends(get_current_admin)
):
    slug = make_slug(data.name, db)
    product = Product(**data.model_dump(), slug=slug)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.put("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: int,
    data: ProductUpdate,
    db: Session = Depends(get_db),
    _: any = Depends(get_current_admin)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    for key, value in data.model_dump(exclude_none=True).items():
        setattr(product, key, value)
    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    _: any = Depends(get_current_admin)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()


@router.post("/{product_id}/image")
async def upload_product_image(
    product_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: any = Depends(get_current_admin)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # In production, upload to S3/Cloudflare R2
    # For now, save locally
    import os
    upload_dir = "static/products"
    os.makedirs(upload_dir, exist_ok=True)
    filename = f"{product_id}_{file.filename}"
    file_path = f"{upload_dir}/{filename}"
    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    product.image_url = f"/static/products/{filename}"
    db.commit()
    return {"image_url": product.image_url}
