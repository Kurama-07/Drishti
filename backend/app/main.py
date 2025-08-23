
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import io

from .services.ocr import ocr_image
from .services.detect import detect_objects
from .services.caption import generate_caption

app = FastAPI(title="AI Accessibility Glasses API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"status": "ok"}

def read_image(file: UploadFile) -> Image.Image:
    content = file.file.read()
    try:
        img = Image.open(io.BytesIO(content)).convert("RGB")
        return img
    except Exception as e:
        raise HTTPException(400, f"Invalid image: {e}")

@app.post("/api/ocr")
async def api_ocr(image: UploadFile = File(...)):
    img = read_image(image)
    text = ocr_image(img)
    return {"text": text}

@app.post("/api/detect")
async def api_detect(image: UploadFile = File(...)):
    img = read_image(image)
    dets = detect_objects(img)
    return {"detections": dets}

@app.post("/api/caption")
async def api_caption(image: UploadFile = File(...)):
    img = read_image(image)
    cap = generate_caption(img)
    return {"caption": cap}
