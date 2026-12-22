# Этап 13. Совместимость OXC и WASI

В SDK, «Аккорднике» и [инструкции установки](GUIDE.md) сохраняем узкий override
для `@oxc-parser/binding-wasm32-wasi`. Он фиксирует `@emnapi/core` и
`@emnapi/runtime` на `2.0.0-beta.3`. Версии SDK и lock-файлы не меняются.

## Почему установка зависит от lock-файла

Angular Build 22.3.0 и 22.3.2 подключают `@oxc-parser/binding-wasm32-wasi@0.158.0`.
Эта сборка запрашивает `2.0.0-alpha.6` обоих пакетов emnapi. Peer-диапазон
`@napi-rs/wasm-runtime@1.2.7` допускает `^1.7.1`, `2.0.0-beta.2` и
`2.0.0-beta.3`. Запрошенная alpha в него не входит.

На macOS arm64 с Node 22.22.3 и npm 11.19.0 проверили отдельные копии
проектов с `--strict-peer-deps`. Для вариантов без override удаляли только
соответствующую настройку из копии package.json.

| Сценарий | Результат |
| --- | --- |
| SDK с исходным lock-файлом и override | Чистый npm ci прошёл, native и WASI работают |
| SDK без override с пересчётом существующего lock-файла | npm ci и npm ls прошли, оба парсера работают |
| SDK без override и без lock-файла | ERESOLVE при построении дерева |
| «Аккордник» с архивами 6.0.0 без override и без lock-файла | ERESOLVE при построении дерева |
| Новое приложение с архивами SDK без override | ERESOLVE при npm install |
| То же приложение с CLI, Build и SSR 22.3.2 без override | ERESOLVE при npm install |
| Исходное приложение с override | npm install прошёл |

При пересчёте старого дерева npm разместил alpha внутри зависимости OXC,
оставив beta на верхнем уровне. Такое размещение не воспроизводится при
установке нового приложения без lock-файла.

## Как повторить

В отдельном пустом каталоге с копией корневого package.json выполнить
`npm pkg delete overrides` и `npm install --package-lock-only --strict-peer-deps --ignore-scripts`.
Сравнить с каталогом, куда перед теми же командами скопирован также package-lock.json.
После успешного разрешения выполнить `npm ci --strict-peer-deps`.

В рабочей копии с установленными зависимостями выполнить следующие команды.

```sh
node tools/angular-migration/check-parser.mjs native
node tools/angular-migration/check-parser.mjs wasm32-wasi
```

Обе команды входят в `npm run ci:verify`. Каждый процесс проверяет выбранную
реализацию, дерево разбора TypeScript и диагностику некорректного кода.
Режим WASI проверяет только парсер OXC. Остальные инструменты сборки используют
штатные реализации.

## Этап 17. Повторная проверка WASM override

Проверить доступные версии Angular Build и OXC. На актуальном дереве повторить установку без lock-файла в SDK,
пилоте и новом приложении. Убирать override во всех трёх местах только после
успешной строгой установки, проверок обоих парсеров, сборок и тестов архивов.
