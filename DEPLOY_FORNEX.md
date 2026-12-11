# Деплой сайта и бэкенда на хостинг (Fornex WEB-50 / cPanel / VPS)

Бэкенд уже полностью готов и входит в этот проект (`server.ts` → `dist/server.cjs`, корневая точка входа `app.js`, база данных SQLite/JSON в `data/`, потоковая загрузка видео до 5 ГБ в `data/uploads/`, CRM заявок, админка `/admin`, SEO `robots.txt` и `sitemap.xml`).

---

## 1. Требования к серверу

- **Node.js 18, 20, 22 или 24** (на Node 22.5+ используется встроенный SQLite `data/studio.db`; на Node 18/20 автоматически включается встроенное файловое хранилище `data/studio-store.json` — без нативной компиляции C++).

---

## 2. Настройка на виртуальном хостинге Fornex (cPanel → Setup Node.js App)

1. Загрузите файлы проекта в папку сайта (без `node_modules`).
2. В cPanel откройте **Setup Node.js App** → **Create Application**:
   - **Node.js version:** выберите самую свежую доступную (18.x / 20.x / 22.x).
   - **Application mode:** `Production`
   - **Application root:** папка, куда залили файлы сайта
   - **Application URL:** ваш домен
   - **Application startup file:** `app.js` (или `dist/server.cjs`)
   - **Environment variables:** при желании добавьте `ADMIN_PASSCODE` = ваш пароль (или оставьте пустым, чтобы задать при первом входе в `/admin`).
3. Нажмите **Create / Save**, затем нажмите **Run NPM Install** (или в терминале перейдите в папку проекта и выполните):

```bash
npm install
npm run build
```

4. После завершения сборки нажмите **Restart** в панели **Setup Node.js App**.
5. Проверьте работу по адресу `https://ваш-домен/api/health`.

---

## 3. Настройка на VPS (SSH + PM2 + Nginx)

1. В папке проекта выполните:

```bash
cp .env.example .env
nano .env
```

Укажите `PORT=3000`, `NODE_ENV=production` и нужный `ADMIN_PASSCODE=...`.

2. Соберите и запустите:

```bash
npm install
npm run build
npm install -g pm2
pm2 start dist/server.cjs --name synthese-studio
pm2 save
pm2 startup
```

3. В Nginx настройте проксирование на `127.0.0.1:3000` с `client_max_body_size 25M;` (видео до 5 ГБ передаются чанками по 8 МБ) и `proxy_read_timeout 300s;`.

---

## 4. Если запуск в панели/терминале не срабатывает

- **Команда запуска:** запускайте **только собранный файл** (`npm start` или `node app.js` / `node dist/server.cjs`) после `npm run build`, а не `npm run dev` (dev-сервер не предназначен для продакшена).
- **Если панель выдаёт ошибку при `npm install` на тарифе WEB-50 из-за памяти (LVE RAM):** соберите `npm run build` на локальном компьютере и залейте на сервер уже готовую папку `dist/` + выполните в панели **Run NPM Install** (либо залейте `node_modules` под Linux x64).
- **Если в cPanel нет кнопки «Setup Node.js App»:** значит на данном тарифе активен только PHP без запуска Node.js-процессов — для бэкенда нужен тариф с поддержкой Node.js App или минимальный VPS.
