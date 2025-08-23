
import easyocr
import numpy as np
from PIL import Image

_reader = None

def _get_reader():
    global _reader
    if _reader is None:
        _reader = easyocr.Reader(['en'], gpu=False)
    return _reader

def ocr_image(img: Image.Image) -> str:
    reader = _get_reader()
    arr = np.array(img)
    results = reader.readtext(arr, detail=0)
    return "\n".join(results)
