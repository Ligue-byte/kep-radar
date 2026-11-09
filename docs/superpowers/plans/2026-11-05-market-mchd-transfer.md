# Перенос согласованного блока МЧД на Market

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Перенести согласованный пользователем макет без изменения содержания и оформления.

**Architecture:** `src/data/market-mchd.js` формируется из проверенных исходных наблюдений. `src/market-mchd.js` содержит контроллер с локальным состоянием, общими tooltip-helper и XLSX-export. `src/main.js` монтирует блок при открытии Market. Экспортёры включают новые модули в автономные страницы.

**Tech Stack:** JavaScript ESM, CSS, node:test, статический HTML.

**Spec:** `docs/MARKET_PAGE_METHOD.md`, §5.6, согласованный `reviews/mchd` и прямое задание пользователя о переносе.

## Global Constraints

- Два подтверждённых периода 2026 года, без подстановки отсутствующих значений 2025 года.
- Маркер актуальности, два столбца динамики, исходные даты в тултипе, без технического вступления.
- Данные не равны уникальным доверенностям/клиентам; доля относится к представленному объёму.
- Без изменения прочих секций и общей даты обновления сайта.
- Не удалять корневой dist с сохранёнными reviews: сборку проверять в изолированной staging-папке.

## Review Focus

Повторный вход на Market не дублирует обработчики; май не получает вымышленную базу сравнения; XLSX сохраняет сравнение после доли; Контур объединён один раз; все автономные страницы продолжают открываться.

### Task 1: Модули и подключение

Files: `src/market-mchd.js`, `src/data/market-mchd.js`, `scripts/build-market-mchd-data.mjs`, `src/main.js`, `src/styles.css`, `tests/market-mchd.test.mjs`.

Interface: `createMarketMchd(data, {info, infoTip, inlineInfo, nodes, download}).mount(root)`.

- [x] Добавить проверки начального периода, отсутствующей базы мая, порядка XLSX и повторного mount; увидеть падение без модуля.
- [x] Перенести renderer из согласованного макета, исключить global DOM-listeners и прокрутку preview; монтировать внутри секции Market.
- [x] Перенести CSS с локальной областью `.market-mchd`; выполнить проверки.

### Task 2: Сборка и документация

Files: семь `scripts/export-*-standalone.mjs`, `tmp/verify-market-signals-pages.mjs`, `package.json`, `docs/MARKET_PAGE_METHOD.md`, `docs/BLOCK_CONTRACTS.md`.

- [x] Включить новые модули во все автономные страницы и staging-проверку.
- [x] Прогнать тесты Market, staging Pages build и автономные экспорты; синхронизировать проверенные файлы в dist, сохранив reviews.
- [x] Зафиксировать перенос в методологии; проверить в браузере период, tooltip, плотность строк и навигацию; сохранить снимок основной страницы.

Проверено: 19 тестов Market, Pages build в staging и 7 автономных HTML/переходов. Финальный read-only review: существенных замечаний нет. Браузер: май/июнь, независимость КЭП, источники, одинаковая высота строк, возврат с Контура. Сохранён снимок основной страницы.
