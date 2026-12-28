from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.models.pose import Pose
from app.schemas.pose import PoseCreate, PoseResponse, PoseUpdate

router = APIRouter(prefix="/poses", tags=["poses"])


@router.get("", response_model=list[PoseResponse])
def list_poses(db: Session = Depends(get_db)):
    return db.scalars(
        select(Pose).where(Pose.is_active).order_by(Pose.name)
    ).all()


@router.get("/by-name/{name}", response_model=PoseResponse)
def get_pose_by_name(name: str, db: Session = Depends(get_db)):
    pose = db.scalar(select(Pose).where(Pose.name == name, Pose.is_active))
    if pose is None:
        raise HTTPException(status_code=404, detail="Pose no encontrada")
    return pose


@router.post("", response_model=PoseResponse, status_code=status.HTTP_201_CREATED)
def create_pose(data: PoseCreate, db: Session = Depends(get_db)):
    pose = Pose(**data.model_dump())
    db.add(pose)
    db.commit()
    db.refresh(pose)
    return pose


@router.get("/{pose_id}", response_model=PoseResponse)
def get_pose(pose_id: UUID, db: Session = Depends(get_db)):
    pose = db.get(Pose, pose_id)
    if pose is None:
        raise HTTPException(status_code=404, detail="Pose no encontrada")
    return pose


@router.patch("/{pose_id}", response_model=PoseResponse)
def update_pose(pose_id: UUID, data: PoseUpdate, db: Session = Depends(get_db)):
    pose = db.get(Pose, pose_id)
    if pose is None:
        raise HTTPException(status_code=404, detail="Pose no encontrada")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(pose, field, value)
    db.commit()
    db.refresh(pose)
    return pose


@router.delete("/{pose_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_pose(pose_id: UUID, db: Session = Depends(get_db)):
    pose = db.get(Pose, pose_id)
    if pose is None:
        raise HTTPException(status_code=404, detail="Pose no encontrada")
    pose.is_active = False
    db.commit()
