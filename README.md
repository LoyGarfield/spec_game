# SpecGame

Простой интерактивный симулятор, теперь разложенный по директориям как в нормальном статическом проекте.

## Структура
- `index.html` — точка входа, подключает все стили и скрипты.
- `assets/` — изображения и спрайты, сгруппированные по сценариям (`common`, `antiterror`, `corruption`).
- `src/styles/main.css` — оформление интерфейса.
- `src/core/` — игровая логика: состояние, мини-игры и движок.
- `src/data/characters.js` — описание персонажей.
- `src/data/nodes/` — сценарные узлы по модулям (`intro`, `antiterror`, `corruption`, `nabat`, `stub`) и их объединение `index.js`.

## Запуск
Откройте `index.html` в браузере или поднимите любой статический сервер из корня проекта (`python -m http.server` и т.п.).

## Натуральная озвучка (OpenAI TTS)
Озвучка в движке берётся из mp3-файлов:
- сначала `line.voice` (если прописан в узле),
- иначе авто-путь `assets/voices/generated/<nodeId>/lXXX_<speaker>.mp3`.

### Что нужно
1. Аккаунт OpenAI и API key: `https://platform.openai.com/api-keys`
2. Node.js 18+.

### Настройка
1. Установить зависимость:
   - `npm install`
2. Установить ключ в текущем терминале:
   - macOS/Linux: `export OPENAI_API_KEY=\"<ваш_ключ>\"`

### Генерация озвучки
1. Собрать манифест реплик без готовых mp3:
   - `npm run tts:manifest`
2. Проверить, что будет генерироваться (без API вызовов):
   - `node tools/generate-tts-audio.mjs --dry-run --scenario corruption --limit 10`
3. Сгенерировать озвучку (пример для коррупции):
   - `npm run tts:generate -- --scenario corruption`
4. Сгенерировать всё:
   - `npm run tts:generate`

Голоса и инструкции для каждого персонажа настраиваются в `tools/voice-profiles.json`.
