# ПР-7. Регистрация

Команды выполняются из папки с package.json. Нужны Node.js 20 или новее, npm и Docker. Тесты используют выделенный Juice Shop v20.3.0 и синтетические адреса с новым UUID при каждом запуске.

```sh
docker run -d --rm --name pr7-registration-local -p 127.0.0.1:33007:3000 bkimminich/juice-shop:v20.3.0
```

Дождитесь открытия http://127.0.0.1:33007 в браузере. При уже запущенном экземпляре на этом порту переходите к установке зависимостей.

```sh
npm ci --cache .npm-cache
npx playwright install chromium
npm test
npm run report
```

HTML-отчёт находится в playwright-report/index.html. Каждый запуск обновляет каталог отчёта. После проверки остановите сервер просмотра через Ctrl+C. Чтобы завершить временный экземпляр магазина, выполните `docker stop pr7-registration-local`.
