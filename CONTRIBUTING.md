# Contributing

1. Fork the repository: https://github.com/thebrefix/ocrweb
2. Clone your fork:

```bash
git clone https://github.com/YOUR_USERNAME/ocrweb
cd ocrweb
```

3. Follow `README.md` to set up the project and create `.env`.
4. Create a branch:

```bash
git checkout -b feat/your-change
```

5. Make and test your changes. Make sure `.env` and `.venv/` are not staged:

```bash
git status
```

6. Commit and push:

```bash
git add .
git commit -m "Describe your change"
git push -u origin feat/your-change
```

7. Open a pull request against `main`.

## Rules

- Do not add a `/` route in `main.py`; Vercel serves `public/index.html` at `/`.
- Keep OCR API calls in `services/ocr.py` and configuration in `config.py`.
- Use plain HTML, CSS, and JavaScript in `public/`.
- Never commit API keys or `.env`.
