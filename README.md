# ocrweb

Extract text from images using FastAPI and the [OCR.space API](https://ocr.space/OCRAPI).

## Setup

```powershell
git clone https://github.com/thebrefix/ocrweb
cd ocrweb
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and add your API key:

```env
OCR_SPACE_API_KEY=your_api_key
```

## Run

```powershell
uvicorn main:app --reload
```

Open the app at http://127.0.0.1:8000 and API docs at http://127.0.0.1:8000/docs.

## API

Send an image to `POST /api/ocr` using the `file` field (`multipart/form-data`, max 1 MB). The response contains the extracted text:

```json
{"text": "Extracted text"}
```
