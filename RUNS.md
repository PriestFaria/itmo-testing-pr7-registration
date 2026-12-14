# Результаты прогонов

Команда: `npm test`. Окружение: macOS (arm64), Node.js 23.11.0, Playwright 1.55.1, Chromium 140.0.7339.186, Juice Shop 20.3.0 на `localhost:3000`.

| Локальный прогон | Прошло | Упало | Пропущено |
| --- | ---: | ---: | ---: |
| Первый | 8 | 0 | 0 |
| Второй | 8 | 0 | 0 |

Между прогонами магазин не перезапускали, базу не очищали. В обоих прошли [REG-01–REG-08](TEST-CASES.md).

[Отчёт Playwright](https://priestfaria.github.io/itmo-testing-pr7-registration/) показывает отдельный прогон в GitHub Actions.
