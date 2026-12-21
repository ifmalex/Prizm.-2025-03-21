# Аккордник

[Открыть каталог](https://ifmalex.github.io/Prizm.-2025-03-21/accordnik/)

Самостоятельное Angular-приложение для обкатки пакетов Prizm Forge.
В каталоге 20 песен от 15 исполнителей. У 10 песен простые аккорды. Доступны фильтр простых
аккордов, аппликатуры, транспонирование ±6 полутонов, избранное, светлая/тёмная тема и мобильная вёрстка.
В карточках — базовые наборы аккордов учебных версий. У первых четырёх есть ссылки на источники. Остальные 16 — упрощённые примеры для практики.
Это справочник форм; порядок, ритм и тексты песен не включены. Обложки — собственный CSS, схемы — SVG.

## Запуск

Node 22.22.3, npm 11.19.0, Angular/CDK 22.3.2, CLI/build 22.3.0, TypeScript 6.0.3.
Приложение standalone/zoneless; hash routes позволяют reload без SPA fallback.
Версии Node/npm закреплены в Volta и .node-version.

```sh
npm run vendor:fetch
npm ci --strict-peer-deps --no-audit --no-fund
npm start -- --host 127.0.0.1 --port 4340
```

При первом создании lock-файла используется npm install --strict-peer-deps.
Vendor script работает на встроенных модулях Node до установки зависимостей. Он скачивает
публичные assets [6.0.0](https://github.com/ifmalex/Prizm.-2025-03-21/releases/tag/v6.0.0)
и сверяет size/SHA256 каждого с release-lock.json. Токены не требуются. Архивы релиза загружаются отдельно,
перед повторной установкой выполните vendor:fetch.

Все семь зависимостей Prizm Forge устанавливаются из одного набора архивов 6.0.0.
Манифест и package-lock.json проверяются по SHA-512. Диалог использует стандартный PrizmDialogService.

Устанавливаются 7 пакетов: components, core, helpers, i18n, theme, icons, icons-loader.
Все через относительные file: ссылки на настоящие архивы; source aliases и symlinks на SDK отсутствуют.
Точечный WASM peer override из проверенного SDK сохранён для того же Angular build dependency tree.
Strict peers, strict TypeScript/templates и skipLibCheck=false включены; CLI budgets не увеличивались.

## Проверки

```sh
npm run verify:packages
npm test
npm run build -- --stats-json
npm run verify:build
npx --no-install playwright install chromium firefox webkit
npm run e2e
```

E2E обслуживает production build на http://127.0.0.1:4341 и сам завершает сервер.
Для отдельного просмотра сборки — npm run preview; порт задаётся PILOT_PORT.
Отчёты: artifacts/; traces неуспешных сценариев: test-results/.
Browser checks строгие к pageerror/console.error, retries=0.
Prizm API: input/FormControl, checkbox/CVA, button/disabled, accordion/projection,
dialog/Escape/focus restore, theme service и SVG icon loader.
Unit-тесты проверяют поиск, транспонирование, ноты аппликатур и настройки.
В сборке GitHub Pages приложение размещено в подкаталоге accordnik/.

## Источники

- [Кино — Звезда по имени Солнце](https://guitaristy.com/chords/rus/k-akkordy/kino/kino-zvezda-po-imeni-solnce-akkordy-dlya-gitary/): упрощённый набор в Am.
- [Сплин — Выхода нет](https://www.youtube.com/watch?v=nPGAX3oqG14): урок AKKORDS.PRO.
- [Oasis — Wonderwall](https://www.fender.com/play/courses/wonderwall/lessons/wonderwall): базовые формы Fender Play.
- [Metallica — Nothing Else Matters](https://www.hooktheory.com/theorytab/view/metallica/nothing-else-matters): базовый словарь Hooktheory.

Избранное и тема хранятся в этом браузере. При запрете localStorage приложение продолжает работать
и показывает состояние сохранения; повреждённые или неизвестные ids отбрасываются.
Большой онлайн-каталог и проверка существующего production-приложения — отдельные дальнейшие задачи.
