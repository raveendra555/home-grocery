from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.models import DeliveryAddress, User
from app.schemas.schemas import AddressCreate, AddressOut
from app.core.security import get_current_user

router = APIRouter()


@router.get("", response_model=List[AddressOut])
def get_addresses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(DeliveryAddress).filter(
        DeliveryAddress.user_id == current_user.id
    ).order_by(DeliveryAddress.is_default.desc()).all()


@router.post("", response_model=AddressOut, status_code=status.HTTP_201_CREATED)
def add_address(
    data: AddressCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Make first address default
    existing_count = db.query(DeliveryAddress).filter(
        DeliveryAddress.user_id == current_user.id
    ).count()

    address = DeliveryAddress(
        user_id=current_user.id,
        is_default=existing_count == 0,
        **data.model_dump()
    )
    db.add(address)
    db.commit()
    db.refresh(address)
    return address


@router.put("/{address_id}", response_model=AddressOut)
def update_address(
    address_id: int,
    data: AddressCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    address = db.query(DeliveryAddress).filter(
        DeliveryAddress.id == address_id,
        DeliveryAddress.user_id == current_user.id
    ).first()
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
    for key, value in data.model_dump().items():
        setattr(address, key, value)
    db.commit()
    db.refresh(address)
    return address


@router.delete("/{address_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_address(
    address_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    address = db.query(DeliveryAddress).filter(
        DeliveryAddress.id == address_id,
        DeliveryAddress.user_id == current_user.id
    ).first()
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
    db.delete(address)
    db.commit()
