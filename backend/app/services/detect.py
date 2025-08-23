
from ultralytics import YOLO
import numpy as np
from PIL import Image

_model = None

def _get_model():
    global _model
    if _model is None:
        _model = YOLO('yolov8n.pt')
    return _model

def detect_objects(img: Image.Image):
    model = _get_model()
    results = model.predict(np.array(img), verbose=False)[0]
    dets = []
    for box in results.boxes:
        cls_id = int(box.cls[0].item())
        label = results.names[cls_id]
        conf = float(box.conf[0].item())
        xyxy = [float(x) for x in box.xyxy[0].tolist()]
        dets.append({"label": label, "confidence": conf, "box_xyxy": xyxy})
    return dets
