import asyncio
import json

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from models.memory import (
    bids,
    lots,
    next_bid_id,
    next_lot_id,
    next_note_id,
    notifications,
    subscribers,
    users,
)
from models.schemas import BidCreate, LotCreate
from realtime import lots_hub, notes_hub

router = APIRouter(tags=["lots"])


async def publish_lot(lot):
    for queue in list(subscribers):
        await queue.put(lot)


@router.get("/lots")
def get_lots():
    rows = list(lots.values())
    rows.sort(key=lambda item: item["id"], reverse=True)
    return rows


@router.post("/lots")
async def create_lot(payload: LotCreate):
    lot_id = next_lot_id()
    lot = {
        "id": lot_id,
        "title": payload.title,
        "description": payload.description,
        "photo": payload.photo,
        "start_price": payload.start_price,
        "current_price": payload.start_price,
        "status": "active",
        "creator_id": payload.creator_id,
        "leader_name": None,
    }
    lots[lot_id] = lot
    await publish_lot(lot)
    return lot


@router.get("/lots/stream")
async def stream_lots():
    queue = asyncio.Queue()
    subscribers.append(queue)

    async def events():
        while True:
            try:
                lot = await asyncio.wait_for(queue.get(), timeout=25)
            except asyncio.TimeoutError:
                yield ": keep\n\n"
                continue
            yield f"data: {json.dumps(lot, ensure_ascii=False)}\n\n"

    return StreamingResponse(
        events(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive"},
    )


@router.get("/lots/{lot_id}")
def get_lot(lot_id: int):
    lot = lots.get(lot_id)
    if not lot:
        raise HTTPException(status_code=404, detail="Лот не найден")
    return lot


@router.get("/lots/{lot_id}/bids")
def get_lot_bids(lot_id: int):
    if lot_id not in lots:
        raise HTTPException(status_code=404, detail="Лот не найден")
    rows = [item for item in bids.values() if item["lot_id"] == lot_id]
    rows.sort(key=lambda item: item["id"], reverse=True)
    return rows


@router.post("/lots/{lot_id}/bids")
async def create_bid(lot_id: int, payload: BidCreate):
    lot = lots.get(lot_id)
    if not lot:
        raise HTTPException(status_code=404, detail="Лот не найден")
    if lot["status"] != "active":
        raise HTTPException(status_code=400, detail="Аукцион уже закрыт")
    if payload.amount <= lot["current_price"]:
        raise HTTPException(status_code=400, detail="Ставка должна быть выше текущей цены")

    user = users.get(payload.user_id)
    bid = {
        "id": next_bid_id(),
        "amount": payload.amount,
        "user_id": payload.user_id,
        "user_name": user["name"] if user else "Участник",
        "lot_id": lot_id,
        "created_at": __import__("datetime").datetime.now().isoformat(),
    }
    bids[bid["id"]] = bid
    lot["current_price"] = payload.amount
    lot["leader_name"] = bid["user_name"]

    await lots_hub.send(lot_id, {"type": "bid", "lot": lot, "bid": bid})
    return bid


@router.post("/lots/{lot_id}/close")
async def close_lot(lot_id: int):
    lot = lots.get(lot_id)
    if not lot:
        raise HTTPException(status_code=404, detail="Лот не найден")
    if lot["status"] == "closed":
        return {"lot": lot, "winner_id": None}

    lot["status"] = "closed"
    lot_bids = [item for item in bids.values() if item["lot_id"] == lot_id]
    winner_id = None

    if lot_bids:
        winner = max(lot_bids, key=lambda item: item["amount"])
        winner_id = winner["user_id"]
        note = {
            "id": next_note_id(),
            "text": f"Вы выиграли «{lot['title']}»  — ставка {int(winner['amount'])} ₽",
            "user_id": winner_id,
            "is_read": False,
        }
        notifications[note["id"]] = note
        await notes_hub.send(winner_id, {"type": "win", "text": note["text"], "notification": note})

    await lots_hub.send(lot_id, {"type": "closed", "lot": lot, "winner_id": winner_id})
    return {"lot": lot, "winner_id": winner_id}
