from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import json
import re

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

with open("quests.json", "r", encoding="utf-8") as f:
    QUESTS = json.load(f)

def normalize_code(code: str) -> str:
    # Удаляем все пробелы, переносы, табуляции
    return re.sub(r'\s+', '', code.strip())

@app.get("/api/quests")
async def get_quests():
    return QUESTS

@app.post("/api/check")
async def check_answer(payload: dict):
    quest_id = payload.get("quest_id")
    user_code = payload.get("code", "")
    
    if not quest_id or quest_id > len(QUESTS):
        return {"success": False, "message": "Неверный квест"}

    expected = QUESTS[quest_id - 1]["expected_answer"]
    if normalize_code(user_code) == normalize_code(expected):
        return {"success": True, "message": "✅ Верно! Молодец!"}
    else:
        return {"success": False, "message": "❌ Почти! Попробуй ещё раз."}