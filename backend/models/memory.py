import os
from datetime import datetime, timedelta

from PIL import Image, ImageDraw, ImageFont

from config import upload_dir

users = {}
lots = {}
bids = {}
notifications = {}
subscribers = []

lot_seq = 1
bid_seq = 1
note_seq = 1


def next_lot_id():
    global lot_seq
    value = lot_seq
    lot_seq += 1
    return value


def next_bid_id():
    global bid_seq
    value = bid_seq
    bid_seq += 1
    return value


def next_note_id():
    global note_seq
    value = note_seq
    note_seq += 1
    return value


def _font(size):
    for path in (
        "C:/Windows/Fonts/segoeuib.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ):
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def _poster(filename, bg, ink, caption, kind):
    image = Image.new("RGB", (1000, 760), bg)
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((40, 40, 960, 720), radius=36, outline=ink, width=3)
    if kind == "circle":
        draw.ellipse((180, 90, 820, 640), fill=ink)
        draw.ellipse((310, 200, 690, 540), fill=bg)
        draw.ellipse((420, 300, 580, 450), fill=ink)
    elif kind == "bars":
        draw.rectangle((120, 150, 280, 620), fill=ink)
        draw.rectangle((320, 250, 480, 620), fill=ink)
        draw.rectangle((520, 110, 680, 620), fill=ink)
        draw.rectangle((720, 320, 860, 620), fill=ink)
    elif kind == "diamond":
        draw.polygon([(500, 80), (860, 390), (500, 680), (140, 390)], fill=ink)
        draw.polygon([(500, 190), (730, 390), (500, 580), (270, 390)], fill=bg)
    elif kind == "ring":
        draw.ellipse((160, 70, 840, 670), outline=ink, width=36)
        draw.ellipse((330, 210, 670, 530), fill=ink)
    else:
        draw.pieslice((160, 40, 840, 620), 200, 340, fill=ink)
        draw.rectangle((455, 430, 545, 660), fill=ink)
        draw.ellipse((400, 620, 600, 700), fill=ink)
    draw.rectangle((40, 640, 960, 720), fill=bg)
    draw.text((72, 662), caption, font=_font(28), fill=ink)
    folder = upload_dir()
    folder.mkdir(parents=True, exist_ok=True)
    image.save(folder / filename, "JPEG", quality=90)


def seed():
    global lot_seq, bid_seq, note_seq
    if users:
        return

    users[1] = {
        "id": 1,
        "name": "Анна Волкова",
        "email": "anna@livebid.ru",
        "password": "anna123",
        "is_admin": True,
    }
    users[2] = {
        "id": 2,
        "name": "Кирилл Орлов",
        "email": "kirill@mail.ru",
        "password": "kirill123",
        "is_admin": False,
    }
    users[3] = {
        "id": 3,
        "name": "Ева Морозова",
        "email": "eva@mail.ru",
        "password": "eva123",
        "is_admin": False,
    }

    _poster("lot-1.jpg", (244, 236, 223), (90, 62, 36), "РАКЕТА  1974", "circle")
    _poster("lot-2.jpg", (92, 42, 40), (236, 220, 196), "ВЕЧЕР НА ВОЛГЕ", "bars")
    _poster("lot-3.jpg", (232, 226, 214), (31, 61, 52), "ЗЕНИТ-Е", "diamond")
    _poster("lot-4.jpg", (28, 36, 48), (212, 176, 122), "ЛФЗ  КОБАЛЬТ", "ring")
    _poster("lot-5.jpg", (236, 224, 204), (110, 52, 36), "ЛАМПА", "cross")

    lots[1] = {
        "id": 1,
        "title": "Часы «Ракета», 1974",
        "description": "Механические наручные часы, ход ровный, кожанный ремешок обновлён. Клеймо завода на крышке.",
        "photo": "/uploads/lot-1.jpg",
        "start_price": 12000,
        "current_price": 12000,
        "status": "active",
        "creator_id": 1,
        "leader_name": None,
    }
    lots[2] = {
        "id": 2,
        "title": "Этюд «Вечер на Волге»",
        "description": "Масло, картон, 40×30. Тёплый свет над водой, подпись в правом нижнем углу читается частично.",
        "photo": "/uploads/lot-2.jpg",
        "start_price": 45000,
        "current_price": 45000,
        "status": "active",
        "creator_id": 1,
        "leader_name": None,
    }
    lots[3] = {
        "id": 3,
        "title": "Зенит-Е и Гелиос-44",
        "description": "Плёночная камера в рабочем состоянии, затвор щёлкает по всем выдержкам, комплект с крышками.",
        "photo": "/uploads/lot-3.jpg",
        "start_price": 8000,
        "current_price": 9600,
        "status": "closed",
        "creator_id": 1,
        "leader_name": "Кирилл Орлов",
    }
    lots[4] = {
        "id": 4,
        "title": "Ваза ЛФЗ, кобальт",
        "description": "Фарфор, ручная роспись золотом. Небольшая потёртость у основания, в остальном чистая.",
        "photo": "/uploads/lot-4.jpg",
        "start_price": 7500,
        "current_price": 7500,
        "status": "active",
        "creator_id": 1,
        "leader_name": None,
    }
    lots[5] = {
        "id": 5,
        "title": "Настольная лампа 60-х",
        "description": "Латунь и молочное стекло. Провод заменён, включается сразу, свет тёплый.",
        "photo": "/uploads/lot-5.jpg",
        "start_price": 4200,
        "current_price": 4800,
        "status": "active",
        "creator_id": 1,
        "leader_name": "Ева Морозова",
    }

    bids[1] = {
        "id": 1,
        "amount": 9600,
        "user_id": 2,
        "user_name": "Кирилл Орлов",
        "lot_id": 3,
        "created_at": datetime.now().isoformat(),
    }
    bids[2] = {
        "id": 2,
        "amount": 4800,
        "user_id": 3,
        "user_name": "Ева Морозова",
        "lot_id": 5,
        "created_at": datetime.now().isoformat(),
    }
    notifications[1] = {
        "id": 1,
        "text": "Вы выиграли «Зенит-Е и Гелиос-44»  — ставка 9600 ₽",
        "user_id": 2,
        "is_read": False,
    }

    lot_seq = 6
    bid_seq = 3
    note_seq = 2


def public_user(user):
    data = dict(user)
    data.pop("password", None)
    return data
