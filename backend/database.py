# Пока не используем — прогресс в localStorage
# Но оставим заготовку
import aiosqlite

async def init_db():
    async with aiosqlite.connect("progress.db") as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS progress (
                session_id TEXT PRIMARY KEY,
                current_quest INTEGER DEFAULT 1
            )
        """)
        await db.commit()