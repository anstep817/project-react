from fastapi import APIRouter, HTTPException

from models.memory import bids, lots, notifications, public_user, users

router = APIRouter(tags=["users"])


@router.get("/users")
def get_users():
    return [public_user(user) for user in users.values()]


@router.get("/users/{user_id}/bids")
def get_user_bids(user_id: int):
    if user_id not in users:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    rows = []
    for bid in bids.values():
        if bid["user_id"] != user_id:
            continue
        lot = lots.get(bid["lot_id"])
        rows.append({**bid, "lot_title": lot["title"] if lot else "Лот снят"})
    rows.sort(key=lambda item: item["id"], reverse=True)
    return rows


@router.get("/users/{user_id}/notifications")
def get_user_notifications(user_id: int):
    if user_id not in users:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    rows = [note for note in notifications.values() if note["user_id"] == user_id]
    rows.sort(key=lambda item: item["id"], reverse=True)
    return rows


@router.post("/users/{user_id}/notifications/{note_id}/read")
def mark_read(user_id: int, note_id: int):
    note = notifications.get(note_id)
    if not note or note["user_id"] != user_id:
        raise HTTPException(status_code=404, detail="Уведомление не найдено")
    note["is_read"] = True
    return note
