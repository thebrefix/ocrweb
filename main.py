from pathlib import Path
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.staticfiles import StaticFiles
from config import ALLOWED_IMAGE_TYPES, MAX_FILE_SIZE
from services.ocr import extract_text

app = FastAPI(title="ocrweb")


@app.post("/api/ocr")
async def ocr_endpoint(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Please upload a valid image (PNG, JPG, WEBP, GIF, BMP, TIFF).",
        )

    file_bytes = await file.read()

    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File too large. Maximum allowed size is 1 MB.",
        )

    try:
        text = extract_text(
            file_bytes=file_bytes,
            filename=file.filename or "upload.png",
            content_type=file.content_type,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return {"text": text}


PUBLIC_DIR = Path(__file__).resolve().parent / "public"
if PUBLIC_DIR.is_dir():
    app.mount("/", StaticFiles(directory=PUBLIC_DIR, html=True), name="public")