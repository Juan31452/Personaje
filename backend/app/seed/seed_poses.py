"""Siembra el personaje Juan Salazar y sus poses desde el frontend.

Uso, desde la carpeta backend con el entorno activado:
    python -m app.seed.seed_poses

Es idempotente: si el personaje o una pose ya existen, actualiza sus
valores en vez de duplicarlos.
"""

from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.character import Character
from app.models.pose import Pose
from app.seed.poses_data import POSES

EXPRESSION_FIELDS = {"eyebrowRaise", "smileAmount", "mouthOpen"}
HAND_FIELDS = {"handScale", "handOffsetX", "handOffsetY"}


def split_pose(values: dict) -> tuple[dict, dict, dict]:
    parameters, hands, expression = {}, {}, {}
    for key, value in values.items():
        if key in EXPRESSION_FIELDS:
            expression[key] = value
        elif key in HAND_FIELDS:
            hands[key] = value
        else:
            parameters[key] = value
    return parameters, hands, expression


def seed() -> None:
    with SessionLocal() as db:
        character = db.scalar(
            select(Character).where(Character.name == "Juan Salazar")
        )
        if character is None:
            character = Character(
                name="Juan Salazar",
                description="Personaje animado 2D creado con Juan Animator",
            )
            db.add(character)
            db.flush()

        created = updated = 0
        for name, values in POSES.items():
            parameters, hands, expression = split_pose(values)
            pose = db.scalar(select(Pose).where(Pose.name == name))
            if pose is None:
                pose = Pose(name=name, character_id=character.id)
                db.add(pose)
                created += 1
            else:
                updated += 1
            pose.character_id = character.id
            pose.parameters = parameters
            pose.hands = hands
            pose.expression = expression
            pose.is_active = True

        db.commit()
        print(
            f"Personaje: {character.name} | poses creadas: {created} "
            f"| actualizadas: {updated} | total: {len(POSES)}"
        )


if __name__ == "__main__":
    seed()
