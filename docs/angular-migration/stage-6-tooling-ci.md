# Этап 6: установка, инструменты и CI

**Принят:** повторно проверен hosted CI на финальном коммите `d1a7320`,
[run 47510086633](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/47510086633)
успешен: 370 Jest, 6 native и 163 браузерных теста. Проверка не публикует npm и не выполняет Deploy.
Этап 6 включён в main; [контрольная точка](checkpoints/stage-6-hosted-ci.json).
Текст ниже сохраняет снимок передачи этапа 6. Последующие проверки потребителя и исправления —
в [этапе 7](stage-7-consumers.md).

Подготовлено 5 декабря 2026 года. Этап 5 принят пользователем и включён в `main`
fast-forward до `14a1490c606c7fa12b1749ca271d57145f6f70b7`.
Ветка этапа 6 — `codex/angular-upgrade-stage6`; она передаётся на проверку без слияния.
Этап 7 не начинался. Angular/CDK 22.3.2, CLI 22.3.0, Nx 24.1.1, TypeScript 6.0.3,
Node 22.22.3 и npm 11.19.0 сохранены.

## Установщик

`@prizm-ui/install` теперь собирается как Node/CommonJS пакет через `@nx/js:tsc`.
Удалены Angular APF-заготовка и дублирующая postbuild-компиляция. Collection, factory и schema
находятся по путям, указанным в собранном package.json. Установщик использует Angular 22 utilities
вместо `ng-morph` старой линии.

- Настраиваются standalone bootstrap с отдельным app.config.ts и NgModule bootstrap.
  Используется `addRootImport`, без правки node_modules и обращения к Angular ɵ API.
- Версии устанавливаемых пакетов берутся из установленного package.json самого установщика,
  включая возможную prerelease-версию. Добавляются core, components, helpers, i18n, theme и icons,
  требуемые прямыми peerDependencies компонентов.
- Сохранён порядок setup → npm install: конфигурация меняется до удаления временного installer
  из dependencies. Это предотвращает попытку загрузить private schematic из уже удалённого пакета.
- Подключаются theme и component styles. Шрифты копируются из существующего каталога theme,
  а не отсутствующего каталога components. Повторный запуск не дублирует styles/assets.
- Удалён старый `@ts-ignore` над неверным вызовом updateWorkspace; изменения записываются через
  writeWorkspace. При единственном приложении не требуется устаревший defaultProject.

Шесть тестов выполняют настоящие схемы **собранного пакета** через SchematicTestRunner:
зависимости и очередь задач, standalone, NgModule, browser builder/повторная настройка,
выбор единственного проекта и отказ для неизвестного проекта. Они подключены к `nx test schematics`
с обязательной зависимостью от build.

Тесты установщика используют встроенный Node test runner: Angular Devkit 22 загружает ESM ora,
а Jest 30 на закреплённом Node 22 не поддерживает эту цепочку require(esm). Native Node 22
выполняет её напрямую. Проверки не заменены моками, пропусками или ослаблением типов;
VM modules не включены глобально для Angular/Jest.

## Nx, AST и политика версий

- Root-конфигурация новой линии — Angular 22. Из неё удалены старые `.ng14`–`.ng18` overlays
  и workflow старой матрицы. Всего удалены 74 legacy-файла; полный перечень сохранён в checkpoint.
  Они доступны в неизменённой ветке `codex/legacy-angular14-18` на
  `46ea28acebd3a3cd3850a7cc7042107683930210`.
- В nxmv.json остаётся v22. Для этой линии overlay не нужен: build использует root manifests.
  Применение отсутствующего v18 завершается ошибкой до изменения файлов. JSON-конфигурация nxmv
  читается из виртуального Nx Tree, включая ещё не записанные изменения. JS-конфиги сохраняют
  прежний файловый способ загрузки.
- Nx 24 использует верхнеуровневый defaultBase main вместо устаревшего affected.defaultBase master.
  Старые @nrwl generator defaults удалены. Новая CI-команда проверяет все проекты, поэтому
  ошибочная база affected не может незаметно исключить часть общей миграции.
- Nx plugin проверен реальным изменением версии выбранного publishable-проекта с сохранением
  версии соседнего проекта. AST helper проверен миграцией виртуального HTML, в том числе
  буквального текста с `$()` и обратными кавычками.
- Удалён shell formatter, получавший исходный текст как команду/имя файла. Используется
  formatFiles для виртуального дерева с учётом runPrettier=false. Сравнение AST использует
  Node util; Node-инструменту больше не нужен импорт Angular helpers ради deep equality.
- Старый scaffold build executor nxmv не является сборщиком SDK и не используется как
  доказательство сборки. Проверяемые build targets используют реальные компиляторы.

## Распространяемые пакеты

Декларации зависимостей приведены к фактическим imports: Angular forms/animations/platform-browser,
RxJS, связи между Prizm-пакетами, Nx/TypeScript для инструментов; ejs и uuid объявлены runtime
зависимостями там, где действительно используются. Добавлены точечные разрешения ng-packagr
для uuid и @ng-web-apis/common. Широкого отключения dependency checks не добавлено.

Аудит `npm run audit:packages` проверил 14 собранных пакетов и 1835 export entries:
существование main/types/exports, совместимость declared dependencies/peers с закреплёнными
версиями, отсутствие необъявленных imports и корректность внутренних secondary exports.
Также проверены collection/generator/executor paths и выбранные styles, CSS, шрифты.
Новые прямые runtime imports должны быть объявлены в manifest.

Это проверка структуры собранных пакетов. Установка tarball без aliases, ng add в отдельном
реальном приложении, lazy loading потребителя и стандартный zoneless-режим остаются этапом 7.
Версия пакетов 5.8.0 не выдаётся за новый опубликованный Angular 22 release.

## CI и browser runner

Новый [angular22.yml](../../.github/workflows/angular22.yml) запускается для PR в main,
push в main/ветку этапа 6 и вручную. Он использует Node 22.22.3/npm 11.19.0,
`npm ci --strict-peer-deps`, npm cache по действующему lock-файлу и отдельную установку Chromium
с системными зависимостями. node_modules не восстанавливается из старого кеша другой Angular-линии.

Workflow имеет contents:read; credentials checkout не сохраняются. Он не использует
pull_request_target для выполнения кода PR, secrets, Firebase, npm publish или внешние
reusable workflow из zyfra/Prizm. Старые build/publish/deploy workflow сохранены в legacy-ветке.
Служебные уведомления issues оставлены без изменения. Автоматический mirror в GitLab
архивирован со старой автоматизацией: проверочный pipeline новой линии не отправляет код во внешний репозиторий.

Checkout и setup-node закреплены SHA проверенных официальных v7:
[checkout](https://github.com/actions/checkout), [setup-node](https://github.com/actions/setup-node).
Workflow проверен actionlint 1.7.12. Полученный официальный binary сверён с опубликованным SHA256.

Команды CI доступны локально:

```sh
npm ci --strict-peer-deps --no-audit --no-fund
npx playwright install chromium
npm run ci:verify
npm run ci:browser
```

ci:verify последовательно выполняет аудит шаблонов, 16 production builds, аудит пакетов,
все unit targets, lint и type checks обоих browser runners. ci:browser запускает Playwright
на полученной production-документации. Ошибка шага останавливает команду; cache не заменяет проверки.
Root packageManager согласован с npm, внутренний npx из doc:e2e:pw удалён.

## Результаты

| Проверка                             | Результат                                             |
| ------------------------------------ | ----------------------------------------------------- |
| Чистый npm ci, strict peers, offline | Успешно                                               |
| ci:verify                            | Успешно                                               |
| Production build                     | 16 проектов успешно                                   |
| Jest                                 | 370 успешно, 17 прежних пропусков; 119 suites успешно |
| Native schematic tests               | 6 успешно, без пропусков                              |
| Lint                                 | 20 проектов успешно                                   |
| Playwright                           | 163 сценария Chromium успешно                         |
| Type checks Playwright/Cypress       | Успешно                                               |
| Package audit                        | 14 пакетов, 1835 export entries, ошибок нет           |
| Workflow syntax                      | actionlint успешно                                    |

18 test targets включают девять Jest-проектов с тестами, один native target и восемь пока пустых.
passWithNoTests не считается покрытием. Новых skips нет. После уточнения порядка очистки installer
его build/шесть native tests и package audit выполнены повторно; lint установщика также прошёл.
Результаты команд и хеши логов: [stage-6.json](checkpoints/stage-6.json).
Инвентаризация: [stage-6-packages.json](checkpoints/stage-6-packages.json).

В таблице приведены **локальные** результаты исполнения CI-команд. Hosted GitHub Actions
проверяется при публикации ветки; его статус привязан к commit SHA и доступен в Actions.
Наличие workflow само по себе не считается успешным облачным прогоном.

Предупреждения deprecated Webpack builder, CSS/bundle budgets, CommonJS и старых standalone imports
сохраняются. Прежние остатки compatibility API описаны в отчёте этапа 4. CI не публикует пакеты
и не выполняет Deploy. Этап 7 начнётся только после проверки результата пользователем.
