from fastapi import WebSocket


class Hub:
    def __init__(self):
        self.rooms = {}

    async def connect(self, key, websocket: WebSocket):
        await websocket.accept()
        self.rooms.setdefault(key, []).append(websocket)

    def disconnect(self, key, websocket: WebSocket):
        room = self.rooms.get(key, [])
        if websocket in room:
            room.remove(websocket)

    async def send(self, key, message: dict):
        dead = []
        for websocket in self.rooms.get(key, []):
            try:
                await websocket.send_json(message)
            except:
                dead.append(websocket)
        for websocket in dead:
            self.disconnect(key, websocket)


lots_hub = Hub()
notes_hub = Hub()
