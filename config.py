import os
from dotenv import load_dotenv

load_dotenv()

OCR_SPACE_API_KEY = os.getenv("OCR_SPACE_API_KEY", "").strip()
if not OCR_SPACE_API_KEY:
    raise RuntimeError("Missing OCR_SPACE_API_KEY in environment variables.")

OCR_SPACE_URL = "https://api.ocr.space/parse/image"
MAX_FILE_SIZE = 1 * 1024 * 1024  # 1 MB
ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/bmp",
    "image/tiff",
}