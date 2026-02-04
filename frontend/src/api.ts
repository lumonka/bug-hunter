const API_URL = "https://bug-hunter-ntho.onrender.com/api";

export async function fetchQuests() {
  const res = await fetch(`${API_URL}/quests`);
  return res.json();
}

export async function checkAnswer(questId: number, code: string) {
  const res = await fetch(`${API_URL}/check`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quest_id: questId, code })
  });
  return res.json();
}

