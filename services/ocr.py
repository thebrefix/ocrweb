import requests
from config import OCR_SPACE_API_KEY, OCR_SPACE_URL


def extract_text(file_bytes: bytes, filename: str, content_type: str) -> str:
    files = {"file": (filename, file_bytes, content_type)}
    data = {
        "apikey": OCR_SPACE_API_KEY,
        "language": "eng",
        "OCREngine": "2",
        "isOverlayRequired": "false",
    }

    try:
        response = requests.post(OCR_SPACE_URL, files=files, data=data, timeout=25)
        response.raise_for_status()
        payload = response.json()
    except requests.RequestException as exc:
        raise RuntimeError(f"OCR service request failed: {exc}") from exc
    except ValueError as exc:
        raise RuntimeError("OCR service returned invalid JSON.") from exc

    if payload.get("IsErroredOnProcessing"):
        error_msg = payload.get("ErrorMessage") or "Unknown OCR processing error."
        if isinstance(error_msg, list):
            error_msg = " ".join(str(item) for item in error_msg)
        raise RuntimeError(error_msg)

    parsed_results = payload.get("ParsedResults") or []
    if not parsed_results:
        return ""

    return (parsed_results[0].get("ParsedText") or "").strip()