# Настройка Supabase для SpecGame

## 1. Создайте проект в Supabase

1. Откройте [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. **New project** → задайте имя и пароль БД
3. Дождитесь инициализации проекта

## 2. Email-авторизация без подтверждения почты

Для платформы с большим числом пользователей подтверждение email не нужно — аккаунт создаётся и сразу входит в игру.

1. **Authentication** → **Sign In / Providers** → **Email**
2. Убедитесь, что провайдер **включён**
3. **Обязательно отключите** переключатель **Confirm email**

После этого регистрация работает так: email + пароль → аккаунт в `auth.users` → профиль в `profiles` → сразу игра.

> Если **Confirm email** оставить включённым, вход после регистрации не сработает, пока пользователь не перейдёт по ссылке из письма.

## 3. Создайте таблицу `profiles`

1. **SQL Editor** → **New query**
2. Скопируйте содержимое файла `supabase/schema.sql` и нажмите **Run**

## 4. Вставьте ключи в проект

Откройте файл:

```
src/config/supabase-config.js
```

Замените placeholder-значения:

| Поле | Где взять в Supabase |
|------|----------------------|
| `url` | **Project Settings** → **API** → **Project URL** |
| `anonKey` | **Project Settings** → **API** → **anon public** |

Пример:

```javascript
window.SUPABASE_CONFIG = {
  url: "https://abcdefgh.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
};
```

> **Важно:** используйте только **anon public** ключ на фронтенде. **service_role** никогда не вставляйте в клиентский код.

## 5. Запустите игру

Откройте `index.html` через локальный сервер (не `file://`):

```bash
npx serve .
```

или Live Server в VS Code.

## Структура таблицы `profiles`

| Колонка | Тип | Описание |
|---------|-----|----------|
| `id` | uuid (PK) | ID пользователя из `auth.users` |
| `email` | text | Email для удобства |
| `skills` | jsonb | Все игровые статы (trust, intel, recon и т.д.) |
| `game_progress` | jsonb | Позиция в сценарии (nodeId, lineIndex, scenario) |
| `updated_at` | timestamptz | Время последнего сохранения |

## API в коде игры

```javascript
// Загрузить навыки и позицию (вызывается автоматически после входа)
await window.loadProgress();

// Сохранить навыки вручную
await window.saveProgress(window.GAME_STATE.stats);
```

Автосохранение срабатывает при каждом изменении статов через `GAME_STATE.applyEffects()` и при смене узла сценария.
