from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from realtime import lots_hub, notes_hub

router = APIRouter()


@router.websocket("/ws/lots/{lot_id}")
async def lot_ws(websocket: WebSocket, lot_id: int):
    await lots_hub.connect(lot_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        lots_hub.disconnect(lot_id, websocket)


@router.websocket("/ws/notifications/{user_id}")
async def notes_ws(websocket: WebSocket, user_id: int):
    await notes_hub.connect(user_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        notes_hub.disconnect(user_id, websocket)
