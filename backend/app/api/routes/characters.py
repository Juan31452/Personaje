from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.models.character import Character
from app.schemas.character import (
    CharacterCreate,
    CharacterResponse,
    CharacterUpdate,
)

router = APIRouter(prefix="/characters", tags=["characters"])


@router.get("", response_model=list[CharacterResponse])
def list_characters(db: Session = Depends(get_db)):
    return db.scalars(
        select(Character).where(Character.is_active).order_by(Character.name)
    ).all()


@router.post(
    "", response_model=CharacterResponse, status_code=status.HTTP_201_CREATED
)
def create_character(data: CharacterCreate, db: Session = Depends(get_db)):
    character = Character(**data.model_dump())
    db.add(character)
    db.commit()
    db.refresh(character)
    return character


@router.get("/{character_id}", response_model=CharacterResponse)
def get_character(character_id: UUID, db: Session = Depends(get_db)):
    character = db.get(Character, character_id)
    if character is None:
        raise HTTPException(status_code=404, detail="Personaje no encontrado")
    return character


@router.patch("/{character_id}", response_model=CharacterResponse)
def update_character(
    character_id: UUID, data: CharacterUpdate, db: Session = Depends(get_db)
):
    character = db.get(Character, character_id)
    if character is None:
        raise HTTPException(status_code=404, detail="Personaje no encontrado")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(character, field, value)
    db.commit()
    db.refresh(character)
    return character


@router.delete("/{character_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_character(character_id: UUID, db: Session = Depends(get_db)):
    character = db.get(Character, character_id)
    if character is None:
        raise HTTPException(status_code=404, detail="Personaje no encontrado")
    character.is_active = False
    db.commit()
