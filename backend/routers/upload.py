import uuid

from fastapi import APIRouter, File, HTTPException, UploadFile
from PIL import Image

from config import upload_dir

router = APIRouter(tags=["upload"])


@router.post("/upload")
async def upload_photo(file: UploadFile = File(...)):
    folder = upload_dir()
    folder.mkdir(parents=True, exist_ok=True)
    name = f"{uuid.uuid4().hex}.jpg"
    path = folder / name

    try:
        image = Image.open(file.file)
        image = image.convert("RGB")
        image.thumbnail((960, 960))
        image.save(path, "JPEG", quality=86)
    except Exception:
        raise HTTPException(status_code=400, detail="Файл не похож на картинку")

    return {"url": f"/uploads/{name}"}
