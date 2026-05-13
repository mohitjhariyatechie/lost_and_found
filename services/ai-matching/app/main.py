import hashlib
import logging
import os
from typing import Any

import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel

try:
    from PIL import Image
except Exception:  # pragma: no cover
    Image = None

try:
    import torch
    import open_clip
except Exception:  # pragma: no cover
    torch = None
    open_clip = None

app = FastAPI(title='KhojAI AI Matching Service')
logging.basicConfig(level=os.getenv('LOG_LEVEL', 'INFO').upper())
logger = logging.getLogger('khojai.ai')

MODEL_NAME = os.getenv('MODEL_NAME', 'ViT-B-32')
IMAGE_SIZE = int(os.getenv('IMAGE_SIZE', '224'))
OPEN_CLIP_MODEL_NAME = 'open_clip_vit_b_32'
FALLBACK_MODEL_NAME = 'hash_fallback_sha256_v1'

_model: Any = None
_preprocess: Any = None
_runtime_mode = 'uninitialized'


class EmbeddingRequest(BaseModel):
    itemId: str
    imagePath: str


class CandidateEmbedding(BaseModel):
    itemId: str
    embedding: list[float]


class SearchRequest(BaseModel):
    sourceItemId: str
    sourceEmbedding: list[float]
    candidateItems: list[CandidateEmbedding]
    threshold: float = 0.72
    topK: int = 5


def _load_model() -> None:
    global _model, _preprocess, _runtime_mode
    if _model is not None:
        return

    if torch is None or open_clip is None or Image is None:
        _model = False
        _preprocess = False
        _runtime_mode = 'fallback'
        logger.warning(
            'OpenCLIP dependencies are unavailable. Falling back to hash-based embeddings.'
        )
        return

    try:
        model, _, preprocess = open_clip.create_model_and_transforms(
            MODEL_NAME,
            pretrained='laion2b_s34b_b79k'
        )
        model.eval()
        _model = model
        _preprocess = preprocess
        _runtime_mode = 'open_clip'
        logger.info('Loaded OpenCLIP model %s for AI matching', MODEL_NAME)
    except Exception as error:  # pragma: no cover
        _model = False
        _preprocess = False
        _runtime_mode = 'fallback'
        logger.warning(
            'Failed to initialize OpenCLIP model %s. Falling back to hash-based embeddings.',
            MODEL_NAME,
            exc_info=error,
        )


def _normalize(vector: np.ndarray) -> np.ndarray:
    norm = np.linalg.norm(vector)
    if norm == 0:
        return vector
    return vector / norm


def _fallback_embedding(image_path: str) -> list[float]:
    with open(image_path, 'rb') as source:
        digest = hashlib.sha256(source.read()).digest()

    raw = np.frombuffer(digest, dtype=np.uint8).astype(np.float32)
    tiled = np.tile(raw, 16)[:256]
    normalized = _normalize(tiled)
    return normalized.tolist()


def _current_model_name() -> str:
    return OPEN_CLIP_MODEL_NAME if _runtime_mode == 'open_clip' else FALLBACK_MODEL_NAME


def _create_embedding(image_path: str) -> tuple[list[float], str]:
    _load_model()

    if _model is False or _preprocess is False or Image is None or torch is None:
        return _fallback_embedding(image_path), FALLBACK_MODEL_NAME

    image = Image.open(image_path).convert('RGB')
    image_tensor = _preprocess(image).unsqueeze(0)
    with torch.no_grad():
        features = _model.encode_image(image_tensor)
        features = features / features.norm(dim=-1, keepdim=True)

    return (
        features.squeeze(0).cpu().numpy().astype(np.float32).tolist(),
        OPEN_CLIP_MODEL_NAME,
    )


@app.on_event('startup')
def startup() -> None:
    logger.info(
        'KhojAI AI matching service booted. Model initialization is lazy and will run on the first embedding request.'
    )


@app.get('/health/live')
def health() -> dict[str, str]:
    return {'status': 'ok'}


@app.post('/internal/v1/embeddings')
def embeddings(payload: EmbeddingRequest) -> dict[str, Any]:
    embedding, model_name = _create_embedding(payload.imagePath)
    logger.info('Generated embedding for item %s using %s', payload.itemId, model_name)
    return {
        'itemId': payload.itemId,
        'modelName': model_name,
        'embedding': embedding,
    }


@app.post('/internal/v1/search')
def search(payload: SearchRequest) -> dict[str, Any]:
    source = _normalize(np.array(payload.sourceEmbedding, dtype=np.float32))
    matches = []

    for candidate in payload.candidateItems:
        candidate_vector = _normalize(np.array(candidate.embedding, dtype=np.float32))
        score = float(np.dot(source, candidate_vector))
        if score >= payload.threshold:
            matches.append({'itemId': candidate.itemId, 'score': round(score, 4)})

    matches.sort(key=lambda item: item['score'], reverse=True)
    logger.info(
        'Computed search results for item %s with %s candidate embeddings and %s matches',
        payload.sourceItemId,
        len(payload.candidateItems),
        min(len(matches), payload.topK),
    )
    return {
        'sourceItemId': payload.sourceItemId,
        'matches': matches[: payload.topK],
    }
