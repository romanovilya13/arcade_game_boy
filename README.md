# Аркада: Telegram-бот с Mini App

Игры: **2048**, **Тетрис**, **Реверси** (против бота), **Арканоид**.

## Структура
    bot/    бот на Python (aiogram 3)
    docs/   Mini App: статические HTML/CSS/JS, без сборки

## 1. Создать бота
Напишите [@BotFather](https://t.me/BotFather): `/newbot`, задайте имя и получите токен.

## 2. Опубликовать Mini App
Telegram открывает только HTTPS-адреса. Вариант с GitHub Pages:

1. Создайте репозиторий и загрузите в него содержимое архива.
2. Settings → Pages → Deploy from a branch → `main`, папка `/docs`.
3. Через пару минут появится адрес `https://USERNAME.github.io/REPO/`.

Подойдёт и любой другой статический хостинг (Netlify, свой nginx).

## 3. Запустить бота
Нужен Python 3.10+.

    cd bot
    python -m venv .venv
    source .venv/bin/activate        # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env             # впишите BOT_TOKEN и WEBAPP_URL
    python bot.py

Отправьте боту `/start` и нажмите «Играть». Кнопка «Игры» появится и в меню чата.
Mini App работает сам по себе, а чтобы бот отвечал на команды, `bot.py` должен быть запущен.

## Управление
| Игра | Телефон | Компьютер |
|---|---|---|
| 2048 | свайпы | стрелки |
| Тетрис | тап: поворот, свайп вниз: сброс, кнопки | стрелки |
| Реверси | тап по клетке | клик |
| Арканоид | вести пальцем, кнопка «Старт» | мышь или стрелки |

Рекорды 2048 и тетриса хранятся на устройстве игрока (localStorage).

## Как добавить игру
Создайте `docs/js/имя.js` по образцу и подключите в `index.html`:

    GAMES.name = {title: 'Название', about: 'Описание', color: '--a',
      start(root, signal) { /* рисуем игру; на signal 'abort' убираем таймеры */ }};

## Если что-то не так
- Белый экран: проверьте, открывается ли `WEBAPP_URL` в браузере.
- `KeyError: 'BOT_TOKEN'`: нет файла `bot/.env`.
- Изменения не видны: Telegram кеширует страницу, добавьте к `WEBAPP_URL` `?v=2`.

Не коммитьте `.env`: в нём токен бота.
