# Этап 3: последовательное обновление Angular

Результат подготовлен 5 декабря 2026 года и принят пользователем с разрешением на слияние.
Этапы 1 и 2 приняты ранее;
база этапа 3 — `45f6d524fa910c0c072e1288e52d33d9b5da5ec7`. Этап 4 не начат.

## Версии и контрольные точки

| Контрольная точка        | Angular | CDK     | Nx      | TypeScript | Unit / Chromium     |
| ------------------------ | ------- | ------- | ------- | ---------- | ------------------- |
| 18.2                     | 18.2.14 | 18.2.14 | 19.8.13 | 5.5.4      | 337 / не запускался |
| 19                       | 19.2.25 | 19.2.19 | 20.8.4  | 5.8.3      | 342 / 7             |
| Taiga UI 4 на Angular 19 | 19.2.25 | 19.2.19 | 20.8.4  | 5.8.3      | 343 / 9             |
| 20                       | 20.3.36 | 20.2.14 | 21.6.11 | 5.9.3      | 343 / 9             |
| 21                       | 21.2.27 | 21.2.14 | 22.7.12 | 5.9.3      | 347 / 10            |
| 22                       | 22.3.2  | 22.3.2  | 24.1.1  | 6.0.3      | 348 / 10            |

Числа подтверждаются JSON в [checkpoints](checkpoints). Node 22.22.3 и npm 11.19.0 закреплены в Volta.
Переходы выполнялись последовательно, официальные планы и выбранные миграции сохранены в
[migrations](migrations). Полные production-сборки 16 проектов и lint 20 проектов выполнялись начиная
с Angular 19, включая отдельную контрольную точку Taiga UI 4. На 18.2 выполнены установка, unit и ngc;
полная сборка и браузерные тесты на этой промежуточной minor-версии не заявляются.

## Изменения

- Angular 19: явно сохранено `standalone: false` для существующих NgModule declarations. Обновлены
  NgxMaskConfig и совместимые типы; сохранено поведение paginator и generic значения input.
- Документация: Taiga UI 3 → 4.111.0 и связанные Polymorpheus, DOMpurify, Markdown и Highlight.js.
  Локализация адаптирована к новым API. Темы, код примеров, интерактивные свойства и перетаскивание
  границы демо проверяются браузерными сценариями; полный обзор локализации остаётся на этапе 5.
- Angular 20: `afterRender` заменён на `afterEveryRender`. Jest 30 и jest-preset-angular 17 используют
  `setupZoneTestEnv`; прежняя настройка teardown сохранена. AST использует VM modules только в своём target.
- Angular 21: bootstrap документации явно подключает `provideZoneChangeDetection()`. Строгая проверка
  host bindings сохранена: обработчики имеют совместимые типы и protected-доступ, нативные события
  адаптируются без изменения публичных методов. Невалидная привязка `disabled` у div заменена управляемой
  записью свойства через Renderer2; проверены input и div, переключение disabled и события checked.
  Градиент сегментированного progress связан с CSS-переменной через signal; проверены resize и cleanup.
  Query builder получает зависимости CDK через DI вместо чтения внутренних полей DragDrop; проверены
  создание и освобождение пользовательского DropListRef.
- Angular 22: официальная миграция явно сохраняет Eager там, где раньше использовалось стандартное
  обнаружение изменений; существующий OnPush сохранён. Дополнительный AST-аудит сравнил 722 класса
  компонентов с контрольной точкой 21 и нашёл один пропущенный тестовый класс, исправленный вручную.
  Скрипт проверки: `node tools/angular-migration/audit-change-detection.cjs <коммит Angular 21>`.
  `$safeNavigationMigration()` из официальной миграции сохраняет прежний `null` в значимых выражениях
  optional chaining; отдельный unit-тест проверяет переходы null → значение → null.
  Удалены deprecated настройки TypeScript `baseUrl` и Node10 resolution, пути сохранены явно, применяется
  bundler resolution без `ignoreDeprecations`. Jest сохранил проверку типов: временный отрицательный
  контроль дал ожидаемую TS2322, после чего временный тест удалён.
  ESLint переведён на flat config, удалённые executors Nx — на inferred tasks; graph содержит прежние
  16 build, 18 test и 20 lint targets. Настройки запуска сервера Cypress сохранены через nxE2EPreset,
  включая production configuration. Типы EJS, локальная декларация используемого API SVGFixer,
  webpack-merge и Markdown extension объявлены явно.

Не включены массовые изменения шаблонов на `@if`/`@for`/`@switch`, анимаций, signals или constructor DI.
Набор правил lint сохранён относительно проверенной точки Angular 21. Новые рекомендации про OnPush,
control flow и constructor DI отложены по согласованному плану. Новые accessibility-проверки шаблонов
из preset Nx 24 и три новых правила ESLint требуют отдельного разбора на этапе 5. Старые правила
banana-in-box, eqeqeq и no-negated-async сохранены. Сравнение выполнено с фактически разрешённой
конфигурацией ESLint контрольной точки 21. Проверки типов, strictTemplates и прежние правила не отключались.

## Установка и проверки

Из корня репозитория с Node/npm из Volta:

```sh
npm ci --strict-peer-deps --no-audit --no-fund
npx nx run-many --target=build --all --parallel=2 --skip-nx-cache
npm test -- --skip-nx-cache
npx nx run-many --target=lint --all --parallel=2 --skip-nx-cache
npx nx ts-check doc-pw-e2e --skip-nx-cache
npx nx ts-check doc-e2e --skip-nx-cache
npx playwright install chromium
npm run doc:e2e:pw
```

Итоговый прогон после чистой установки: **16 production build targets, 348 unit-тестов в 107 suites,
20 lint targets, 10 Chromium-сценариев и проверки типов обоих браузерных проектов — успешно**.
18 test targets включают 9 проектов с тестами и 9 пока пустых проектов. Initial bundle документации
составляет 5.91 MB при прежнем maximumError 6 MB; запас до порога небольшой, бюджет не увеличен.
Прежние 17 пропусков тестов сохранены; новых пропусков нет. Пустые test targets не считаются покрытием.
Браузерные проверки выполнялись на production-сборке Chromium: текстовый input и очистка, дата,
маска и неполное значение, number input и клавиши/clipboard, Escape/focus/удаление overlay, таблица
и навигация, Live_demo inputs, загрузка исходника и подсветка, обе темы, resize демо и остановка после mouseup.
Каждый сценарий также проверяет отсутствие console.error и pageerror.

Остались предупреждения о бюджетах отдельных старых CSS и initial bundle, CommonJS-зависимостях графиков,
неиспользуемых standalone imports и избыточном optional chaining. Бюджеты и диагностика не ослаблялись.
Предупреждения npm о deprecated транзитивных пакетах не выдаются за отсутствие технического долга.

### Особенности дерева зависимостей

Jest 30 использует Babel 7, закреплённый отдельной devDependency; Angular 22 устанавливает свой Babel 8.
Опциональный SWC CLI не используется ни одной целью проекта и удалён из manifest: его peer chokidar 5
несовместим с chokidar 6 инструментов Angular 22. SWC core/register сохранены для Nx.

В опубликованном WASM fallback OXC 0.158.0 зависимости @emnapi/core/runtime 2.0.0-alpha.6 конфликтуют
с peer-диапазоном @napi-rs/wasm-runtime 1.2.7. Узкий override только для этого пакета закрепляет обе
зависимости на поддерживаемой runtime версии 2.0.0-beta.3. Это не отключает проверку peers: чистый
`npm ci --strict-peer-deps` проходит. Помимо нативного parser на macOS проверен принудительный WASM
fallback (`NAPI_RS_FORCE_WASI=error`): TypeScript разобран без ошибок, тип узла AST подтверждён,
загружен именно `wasm32-wasi`. Другие ОС и полный build через WASM требуют CI-проверки на этапе 6.

## Deprecated и приватные API после этапа 3

| API                                                      | Фактический статус в Angular 22.3.2                        | Дальнейшая работа                                                                                     |
| -------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| NgIf / NgFor / NgSwitch                                  | Есть в экспортируемых типах @angular/common, deprecated    | Этап 4, контроль идентичности строк, focus, projection и форм                                         |
| @angular/animations, BrowserAnimationsModule             | Пакет доступен, deprecated                                 | Этап 4, миграция поведения enter/leave                                                                |
| ɵAnimationEngine                                         | Экспортируется, приватный API                              | Этап 4; прежний optional fallback сохранён, overlay проверен                                          |
| Чтение ɵdir и hostDirectives                             | Приватные metadata, изоляция в документации                | Проверка reflection и устранение на следующем этапе при наличии публичной замены                      |
| ComponentFactoryResolver / ComponentFactory, InjectFlags | Собственные production вызовы заменены на этапе 2          | Новых зависимостей от этих API нет                                                                    |
| afterRender                                              | Удалён                                                     | Заменён на afterEveryRender на этапе 3                                                                |
| platformBrowserDynamic                                   | Deprecated, доступен                                       | Замена bootstrap в рамках этапа 4                                                                     |
| DragDrop service и внутренние методы DropListRef         | Доступны; сервис deprecated, внутренние методы нестабильны | Приватные поля сервиса больше не читаются; переработка вложенного DnD требует отдельной проверки      |
| Webpack browser builder                                  | Доступен и deprecated в Angular 22                         | Сохранён для raw-source loader; переход на application builder требует отдельной адаптации загрузчика |

Срок удаления не выводится из старых оценок: проверены фактические exports и schematics установленных
пакетов. Основные источники: [Angular versions](https://angular.dev/reference/versions),
[Angular update guide](https://angular.dev/update-guide), [Nx matrix](https://nx.dev/docs/kb/angular-nx-version-matrix),
[Taiga UI migration](https://taiga-ui.dev/migration-guide/).

## Границы результата и ручная проверка

Новая линия предназначена для Angular 22. Старая линия Angular 14–18 сохранена без изменений в ветке
`codex/legacy-angular14-18` от `46ea28acebd3a3cd3850a7cc7042107683930210`; повторная проверка всех старых
версий в этот этап не входит. Версии пакетов Prizm 5.8.0 не означают, что Angular 22 уже опубликован в npm.

До завершения следующих этапов не заявляются: CI новой линии, публикация или deploy, установка tarball
в отдельное приложение, `ng add`, полная проверка старых Cypress suites, zoneless потребитель и внешние
StackBlitz exports. Экспорт StackBlitz пока сопоставляет опубликованные Prizm 1–5 с Angular 14–18 и
не умеет устанавливать неопубликованную новую линию; его metadata standalone также требуют адаптации.
Старые nxmv presets и workflow остаются предметом этапа 6, consumer-проверка — этапа 7, полное руководство — этапа 8.

Для проверки пользователем: открыть документацию (`npm start`), проверить свои основные формы, overlay,
таблицы, темы и примеры; изучить дифф ручных изменений и контрольные точки. После проверки этапа 3
пользователь отдельно разрешает этап 4. Для отката — предыдущий проверенный коммит вместе с его lock-файлом.

После разрешения пользователя результат ветки `codex/angular-upgrade-stage3` включён в `main`
прямым fast-forward с сохранением всех семи проверенных коммитов и отдельным коммитом статуса.
PR не создавался: активный workflow `pr-ng18.yml` на `pull_request_target` автоматически запускает
deploy документации. Сохранённая линия Angular 14–18 не изменена; этап 4 не начат.
