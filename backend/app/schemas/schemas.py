from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, EmailStr, field_validator
import re


# --- User Schemas ---
class UserBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None


class UserCreate(UserBase):
    password: str

    @field_validator('password')
    @classmethod
    def password_min_length(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        return v


class UserUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None


class UserOut(UserBase):
    id: int
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class UserOutAdmin(UserOut):
    order_count: Optional[int] = 0


# --- Auth Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    password: str


# --- Category Schemas ---
class CategoryBase(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    emoji: Optional[str] = None
    image_url: Optional[str] = None


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    emoji: Optional[str] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None


class CategoryOut(CategoryBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# --- Product Schemas ---
class WeightOption(BaseModel):
    weight: str
    price: float


class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    short_description: Optional[str] = None
    price: float
    original_price: Optional[float] = None
    category_id: Optional[int] = None
    weight: Optional[str] = None
    weight_options: Optional[List[WeightOption]] = None
    stock_quantity: Optional[int] = 0
    in_stock: Optional[bool] = True
    is_organic: Optional[bool] = True
    is_featured: Optional[bool] = False
    farm_name: Optional[str] = None
    farm_location: Optional[str] = None
    farming_method: Optional[str] = None
    nutrition_info: Optional[dict] = None


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    short_description: Optional[str] = None
    price: Optional[float] = None
    original_price: Optional[float] = None
    category_id: Optional[int] = None
    weight: Optional[str] = None
    weight_options: Optional[List[WeightOption]] = None
    stock_quantity: Optional[int] = None
    in_stock: Optional[bool] = None
    is_organic: Optional[bool] = None
    is_featured: Optional[bool] = None
    farm_name: Optional[str] = None
    farm_location: Optional[str] = None
    farming_method: Optional[str] = None
    nutrition_info: Optional[dict] = None


class ProductOut(ProductBase):
    id: int
    slug: str
    image_url: Optional[str] = None
    images: Optional[List[str]] = None
    rating_avg: float
    review_count: int
    category: Optional[CategoryOut] = None
    created_at: datetime

    class Config:
        from_attributes = True


class PaginatedProducts(BaseModel):
    items: List[ProductOut]
    total: int
    page: int
    limit: int


# --- Review Schemas ---
class ReviewCreate(BaseModel):
    rating: int
    title: Optional[str] = None
    body: Optional[str] = None

    @field_validator('rating')
    @classmethod
    def rating_range(cls, v):
        if not 1 <= v <= 5:
            raise ValueError('Rating must be between 1 and 5')
        return v


class ReviewOut(BaseModel):
    id: int
    rating: int
    title: Optional[str] = None
    body: Optional[str] = None
    is_verified: bool
    created_at: datetime
    user: Optional[UserOut] = None

    class Config:
        from_attributes = True


# --- Address Schemas ---
class AddressBase(BaseModel):
    name: str
    phone: str
    address_line1: str
    address_line2: Optional[str] = None
    city: str
    state: str
    pincode: str


class AddressCreate(AddressBase):
    pass


class AddressOut(AddressBase):
    id: int
    is_default: bool
    created_at: datetime

    class Config:
        from_attributes = True


# --- Order Schemas ---
class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int
    price: float
    selected_weight: Optional[str] = None


class OrderCreate(BaseModel):
    address_id: Optional[int] = None
    payment_method: str = "cod"
    items: List[OrderItemCreate]
    delivery_charge: float = 0
    total_amount: float


class OrderItemOut(BaseModel):
    id: int
    quantity: int
    price: float
    selected_weight: Optional[str] = None
    product: Optional[ProductOut] = None

    class Config:
        from_attributes = True


class OrderOut(BaseModel):
    id: int
    status: str
    payment_method: str
    payment_status: str
    subtotal: float
    delivery_charge: float
    total_amount: float
    notes: Optional[str] = None
    created_at: datetime
    items: List[OrderItemOut] = []
    delivery_address: Optional[AddressOut] = None
    user: Optional[UserOut] = None

    class Config:
        from_attributes = True


class PaginatedOrders(BaseModel):
    items: List[OrderOut]
    total: int
    page: int
    limit: int


class OrderStatusUpdate(BaseModel):
    status: str


# --- Admin Stats ---
class AdminStats(BaseModel):
    total_orders: int
    total_revenue: float
    total_products: int
    total_users: int
    pending_orders: int
    delivered_orders: int
