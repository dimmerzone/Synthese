# Деплой сайта и бэкенда на хостинг (Fornex WEB-50 / VPS)

Бэкенд уже полностью готов и входит в этот архив (`server.ts`, база данных SQLite `data/studio.db`, потоковая загрузка видео до 5 ГБ в `data/uploads/`, CRM заявок, админка `/admin`, SEO `robots.txt` и `sitemap.xml`). Писать отдельный сервер не нужно.

---

## 1. Требования к серверу

- **Node.js 22.5+** (рекомендуется **Node.js 22 LTS / 24 LTS** — используется встроенный быстрый драйвер `node:sqlite` без нативной компиляции).
- Минимум 1–2 ГБ RAM (на Fornex WEB-50 используется 2 ГБ RAM — загрузка тяжёлых 4K-видео до 5 ГБ работает чанками по 8 МБ прямо на диск без нагрузки на память).

---

## 2. Как скачать и загрузить на сервер

1. В AI Studio нажмите **Download App** (скачать ZIP-архив проекта).
2. На локальном компьютере или сразу на сервере распакуйте архив (папку `node_modules` и `dist` при необходимости можно пересобрать прямо на сервере).
3. Создайте файл `.env` в корне проекта (на основе `.env.example`):

```env
PORT=3000
NODE_ENV=production
ADMIN_PASSCODE=ваш_надежный_пароль_админа
```

*(Если оставить `ADMIN_PASSCODE=` пустым, при первом заходе на `https://ваш-домен/admin` откроется экран первичной установки пароля с сохранением в SQLite).*

---

## 3. Сборка и запуск

В корне проекта выполните:

```bash
npm install
npm run build
npm start
```

Команда `npm run build` собирает клиентскую часть (Vite → `dist/`) и сервер (`server.ts` → `dist/server.cjs`).
Команда `npm start` запускает `node dist/server.cjs`.

### Если на Fornex используется панель cPanel (Setup Node.js App)
- **Node.js version:** выберите `22.x`
- **Application mode:** `Production`
- **Application startup file:** `dist/server.cjs`
- После `npm install` и `npm run build` нажмите **Restart** в панели Node.js App.

### Если используется VPS + PM2 + Nginx
Запуск в фоне через PM2:

```bash
npm install -g pm2
pm2 start dist/server.cjs --name synthese-studio
pm2 save
pm2 startup
```

Пример конфига Nginx перед Node.js (с поддержкой загрузки видео чанками до 5 ГБ и range-стриминга видеоплееру):

```nginx
server {
    listen 80;
    server_name ваш-домен.ru www.ваш-домен.ru;

    client_max_body_size 25M;
    proxy_read_timeout 300s;
    proxy_send_timeout 300s;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
    }
}
```

После настройки Nginx выпустите бесплатный SSL-сертификат: `certbot --nginx -d ваш-домен.ru -d www.ваш-домен.ru`.

---

## 4. Что важно сохранять при обновлениях (бэкапы)

Все данные сайта, заявки и загруженные фото/видео лежат в папке `data/`:
- `data/studio.db` — база SQLite (контент, кейсы, услуги, настройки SEO и счётчиков, заявки CRM, аналитика).
- `data/uploads/` — все фото и 4K-видео, загруженные через админку.

Перед любым обновлением кода сохраняйте папку `data/` (а также в админке `/admin` → «Калькулятор и Бэкап» можно в любой момент скачать полный JSON-бэкап настроек и заявок).
