
from transformers import VisionEncoderDecoderModel, ViTImageProcessor, AutoTokenizer
import torch
from PIL import Image

_model = None
_feature_extractor = None
_tokenizer = None
_device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

def _load():
    global _model, _feature_extractor, _tokenizer
    if _model is None:
        name = "nlpconnect/vit-gpt2-image-captioning"
        _model = VisionEncoderDecoderModel.from_pretrained(name).to(_device)
        _feature_extractor = ViTImageProcessor.from_pretrained(name)
        _tokenizer = AutoTokenizer.from_pretrained(name)

def generate_caption(img: Image.Image) -> str:
    _load()
    pixel_values = _feature_extractor(images=[img], return_tensors="pt").pixel_values.to(_device)
    output_ids = _model.generate(pixel_values, max_length=20, num_beams=3)
    caption = _tokenizer.decode(output_ids[0], skip_special_tokens=True).strip()
    return caption
