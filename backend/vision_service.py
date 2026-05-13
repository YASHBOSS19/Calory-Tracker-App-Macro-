import base64
import json
import os
import re
from typing import Any, Dict, Tuple

import requests
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")

MODEL_NAME = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")


def data_url_to_image(image_data_url: str) -> Tuple[bytes, str]:
    match = re.match(r"^data:(?P<mime>[-\w.+/]+);base64,(?P<data>.+)$", image_data_url, re.DOTALL)
    if not match:
        raise ValueError("Expected an image data URL.")

    mime_type = match.group("mime")
    if not mime_type.startswith("image/"):
        raise ValueError("Uploaded file must be an image.")

    try:
        return base64.b64decode(match.group("data"), validate=True), mime_type
    except ValueError as exc:
        raise ValueError("Image data is not valid base64.") from exc


def analyze_meal_image(image_data: bytes, mime_type: str) -> Dict[str, Any]:
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is not configured.")

    prompt = """
You are an expert nutritionist. Analyze this food photo, estimate portion size, and return realistic nutrition.
Return ONLY valid JSON with this exact shape:
{
  "name": "short meal name",
  "portion": "portion estimate, for example 1 plate (~350g)",
  "calories": 0,
  "protein_g": 0,
  "carbs_g": 0,
  "fats_g": 0,
  "confidence": "low | medium | high"
}
Use numbers for all nutrition fields. Be accurate, not optimistic.
"""

    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {
                        "inline_data": {
                            "mime_type": mime_type,
                            "data": base64.b64encode(image_data).decode("ascii"),
                        }
                    },
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.2,
            "responseMimeType": "application/json",
            "responseJsonSchema": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "portion": {"type": "string"},
                    "calories": {"type": "number"},
                    "protein_g": {"type": "number"},
                    "carbs_g": {"type": "number"},
                    "fats_g": {"type": "number"},
                    "confidence": {"type": "string", "enum": ["low", "medium", "high"]},
                },
                "required": [
                    "name",
                    "portion",
                    "calories",
                    "protein_g",
                    "carbs_g",
                    "fats_g",
                    "confidence",
                ],
            },
        },
    }

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL_NAME}:generateContent"
    response = requests.post(
        url,
        headers={"x-goog-api-key": GEMINI_API_KEY},
        json=payload,
        timeout=45,
    )

    if not response.ok:
        raise RuntimeError(f"Gemini analysis failed with status {response.status_code}.")

    response_json = response.json()
    text = _extract_response_text(response_json)
    if not text:
        raise RuntimeError("No analysis returned from Gemini.")

    parsed = _parse_json_text(text)
    return _normalize_analysis(parsed)


def _extract_response_text(response_json: Dict[str, Any]) -> str:
    parts = (
        response_json.get("candidates", [{}])[0]
        .get("content", {})
        .get("parts", [])
    )
    return "".join(part.get("text", "") for part in parts if isinstance(part, dict)).strip()


def _parse_json_text(text: str) -> Dict[str, Any]:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start == -1 or end == -1 or end <= start:
            raise RuntimeError("Gemini returned analysis in an unexpected format.")
        return json.loads(cleaned[start : end + 1])


def _normalize_analysis(data: Dict[str, Any]) -> Dict[str, Any]:
    confidence = str(data.get("confidence", "medium")).lower()
    if confidence not in {"low", "medium", "high"}:
        confidence = "medium"

    return {
        "name": str(data.get("name") or data.get("meal_name") or "Detected meal").strip(),
        "portion": str(data.get("portion") or "Estimated portion").strip(),
        "calories": _number(data.get("calories")),
        "protein_g": _number(data.get("protein_g")),
        "carbs_g": _number(data.get("carbs_g")),
        "fats_g": _number(data.get("fats_g")),
        "confidence": confidence,
    }


def _number(value: Any) -> float:
    try:
        return max(float(value), 0.0)
    except (TypeError, ValueError):
        return 0.0
