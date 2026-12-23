from aiogram import Bot, Dispatcher
from aiogram.filters import CommandStart
from aiogram.types import Message
from dotenv import load_dotenv
import asyncio
import os

print("Запуск...")

TOKEN = os.getenv("BOT_TOKEN")
print(f"Токен найден: {bool(TOKEN)}")

load_dotenv()

TOKEN = os.getenv("BOT_TOKEN")

bot = Bot(TOKEN)
dp = Dispatcher()


@dp.message(CommandStart())
async def start(message: Message):
    await message.answer("🎁 Добро пожаловать в Satoshi Gifts!")


async def main():
    print("Начинаю polling...")
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())