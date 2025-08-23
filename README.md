# AI Accessibility Glasses — Prototype

Web app + FastAPI backend that simulates "AI glasses": object detection (YOLOv8), OCR (EasyOCR), and image captioning (ViT-GPT2).
Speaks the result via Web Speech API.

## Quickstart
### Backend
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

### Frontend
cd frontend
npm install
npm run dev
