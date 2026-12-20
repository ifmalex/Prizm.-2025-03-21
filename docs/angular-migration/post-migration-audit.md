# Аудит после принятия восьми этапов

**Исторический аудит от 5 декабря.** Последующие исправления и опубликованный prerelease
учтены в [итоговом статусе](STATUS.md); открытые на дату аудита замечания ниже не являются
списком текущих неисправностей.

5 декабря 2026 года. Этап 8 принят пользователем, [PR №3](https://github.com/ifmalex/Prizm.-2025-03-21/pull/3)
слит в main: `fe1b10773b7a94f2017bda8dca749c30383536aa`. Tree
`b9eea212f3ff5af1ebc155c11ea573a3936fdf80` совпадает с проверенным head этапа 8
`dd01413c65eaabb8a62a22470c36b400c35cc981`.
[Angular 22 CI этого head](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/47535540921) успешен.

Это аудит отчётов и адресных участков кода, не полная повторная проверка каждого компонента.
Прочитаны все восемь stage reports и GUIDE, сверены migration followups и ключевые контрольные точки.
Исходные сбои, уже закрытые следующими этапами, не объявляются новыми ошибками.
Новые функциональные исправления в рамках этого аудита не выполняются.
План, варианты и критерии приёмки: [compatibility-plan.md](compatibility-plan.md).

## Сверка этапов

| Этап                          | Что действительно закрыто                                                 | Что остаётся после всех восьми этапов                                                            |
| ----------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [1](stage-1-baseline.md)      | Зафиксированы baseline и реальные сбои                                    | Первоначальные nwsapi, browser scripts и отсутствующий runner исправлены позднее                 |
| [2](stage-2-readiness.md)     | Восстановлены тесты, заменены фабрики и DI flags                          | Private directive reflection и прежние skipped suites сохранились                                |
| [3](stage-3-upgrade.md)       | Последовательные major-переходы, Angular 22, Jest/Nx/TypeScript           | StackBlitz, новые lint rules, Webpack и WASM workaround требуют дальнейшей работы                |
| [4](stage-4-modernization.md) | Собственные активные старые bindings/animations заменены                  | 20 compatibility triggers, Taiga animations, reflection/CDK internals                            |
| [5](stage-5-validation.md)    | Исправлены projection/colspan/CVA; проверены взаимодействия, DnD, графики | Полный a11y-аудит и новые lint rules не закрыты; Chromium и выборка visual comparisons           |
| [6](stage-6-tooling-ci.md)    | Installer, package dependencies, legacy separation, основной CI           | Служебные workflow и часть root npm shortcuts остались старыми                                   |
| [7](stage-7-consumers.md)     | Исправлены styles exports, AST ESM, eager root import; настоящий consumer | Одна проверенная patch-матрица, scoped WASM override; registry release отсутствует               |
| [8](stage-8-handoff.md)       | Руководство, quick start, changelog, PR; рецепт реально выполнен          | Неточность состава build targets; старый version menu/online export; release подготовка отдельно |

Разница счётчиков между этапами сама по себе не ошибка: 1835 → 1839 exports отражает четыре styles
wildcards, 348 → 362 → 366 → 370 Jest — добавленные проверки. Переход baseline skipped 1 → 17
объяснён в этапе 2: первоначально suites падали до регистрации тестов.
163 browser executions документации включают 125 route smoke checks, а не полную проверку каждой
страницы. Ещё 38 consumer executions повторяют сценарии в двух режимах и до/после ng add.
Нельзя превращать общий счётчик 201 в обещание 201 разных пользовательских функций.

## Подтверждённые ошибки и несовместимости

### A1 — StackBlitz использует старую Angular-линию, P1

В [code-demo/util.ts](../../apps/doc/src/app/code-demo/util.ts) `getPrizmNgDeps('5')` возвращает
Angular 18.x, `getPrizmDeps('5')` — опубликованный Prizm 5.x. При этом exporter получает исходник
нынешнего Angular 22 примера, например [Cron](../../apps/doc/src/app/components/cron/examples/base/cron-base-example.component.ts)
с `ChangeDetectionStrategy.Eager`.

Адресная компиляция этого обращения против настоящих Angular 18 declarations из контрольного
окружения дала **TS2339: Property 'Eager' does not exist on type 'typeof ChangeDetectionStrategy'**.
Это подтверждённая API-несовместимость генерируемого проекта. Сам внешний StackBlitz online не запускался;
не утверждается, что проверена каждая ссылка или каждый его сетевой сбой.

Дополнительно regex `isStandaloneComponent` признаёт только явное standalone:true, а raw templates
сохраняют старый bootstrap/HTTP/animations setup. Исправление номера версии без изменения генератора
и без доступных пакетов Angular 22 недостаточно. Проблема уже отмечалась в этапе 3 и не закрыта этапами 7–8.

### A2 — неработающие штатные npm scripts, P2

В [package.json](../../package.json) сохранены обращения к отсутствующим `next` и `sdk`.
На проверенном коде выполнены:

| Команда             | Фактический результат              |
| ------------------- | ---------------------------------- |
| npm run lint:next   | exit 1, Cannot find project 'next' |
| npm run build:stats | exit 1, Cannot find project 'next' |
| npm run lint:sdk    | exit 1, Cannot find project 'sdk'  |

Также статически требуют правки `test:next`, `check-next-doc` и старый путь analyzer.
`npm run lint` через `lint:libs` проверяет только schematics; он не эквивалентен lint 20 проектов
в ci:verify. Основной CI использует корректные команды и не обнаруживает неиспользуемые shortcuts.
Происхождение этой проблемы до миграции не отменяет её наличия в текущей линии.

### A3 — версия в оболочке документации, P2

[versions.constants.ts](../../apps/doc/src/app/version-manager/versions.constants.ts) содержит
`5.8.0 (ng18)`, current.const.ts — 5.8.0. На localhost initByVersion выбирает именно эту запись.
Новая Angular 22 линия неверно обозначена как Angular 18 и предлагает старый StackBlitz demo.
Smoke route checks не проверяют точность этой подписи. Нужна отдельная development-запись Angular 22
без притворного registry release; ссылки старых релизов можно сохранить отдельно.

### A4 — обе служебные автоматизации не запускаются, P2

`notify-on-pr-updated.yml` и `notify-on-pr-merged.yml` используют pull_request_target.
[Обновление PR](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/47535540829)
и [слияние PR](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/47540642223)
завершились startup_failure до jobs. Это ограничение Actions event policy, не ошибка Angular.

Дополнительный долг старой автоматизации: указанный
[action v1](https://github.com/actions-cool/pr-extract-issues/blob/v1/action.yml) объявляет Node 12.
У workflow нет явных job permissions; tag v1 не закреплён SHA. Запрашиваемые ready/in_progress/merged/released
не найдены среди текущих 9 repository labels. Отсутствие labels не выдаётся за уже доказанный runtime-сбой
самого action: он ещё не запускался. Его пригодность после разблокирования не подтверждена.

### A5 — ошибка описания build targets в отчёте 8, P2

[Отчёт 8](stage-8-handoff.md) называет дополнительными targets документацию и внутреннюю doc-библиотеку.
`nx show projects --with-target=build --json` подтвердил 16 targets: **14 распространяемых пакетов,
приложение doc и local**. У doc-base нет отдельного build target; его исходники компилируются вместе
с приложением. Число 16 и успешный результат верны, ошибочна расшифровка состава.

## Долг и пробелы проверки, которые нельзя назвать доказанными поломками

| ID  | Подтверждённый факт                                                                                                               | Что он означает                                                                                                                        |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| G1  | Шесть новых template accessibility rules остаются off в doc/components; три новых core ESLint rules также off                     | Обещанный отдельный разбор из этапа 3 полностью не завершён на этапе 5                                                                 |
| G2  | Диагностический lint с шестью a11y rules на 656 HTML doc/components: 253 срабатывания в 96 файлах                                 | Это очередь triage, не 253 доказанных дефекта/WCAG нарушения; часть правил не понимает проекцию и custom controls                      |
| G3  | 17 прежних skipped tests: четыре suites components и один ast test; один AST spec содержит @ts-nocheck; восемь test targets пусты | Whole-program Jest typechecking включён, но не гарантирует проверку файла с локальным opt-out; зелёный запуск не даёт полного покрытия |
| G4  | 20 публичных legacy triggers и @angular/animations/Taiga UI 4                                                                     | Deprecated, но совместимы с текущей проверенной версией; удаление экспортов будет отдельным breaking change                            |
| G5  | ɵcmp/ɵdir и CDK DropListRef internals сохраняются                                                                                 | Будущие версии могут изменить контракт; на текущей версии regression checks проходят                                                   |
| G6  | Документация остаётся на custom Webpack builder и raw resourceQuery loader                                                        | Работает, но builder deprecated; одной смены executor недостаточно                                                                     |
| G7  | Scoped OXC WASM peer override остаётся необходимым для зафиксированного дерева                                                    | Есть внешний dependency conflict; npm strict peers проходит с узким workaround                                                         |
| G8  | Chromium проверен; Firefox/WebKit, SSR/hydration, все screen readers и полный Cypress runtime не подтверждены                     | Это граница обещаний, а не доказанная несовместимость каждого такого окружения                                                         |
| G9  | Prizm source version остаётся 5.8.0, новая линия не опубликована                                                                  | Готовность исходников не равна готовому registry release; версию/peers/dist-tag надо выбрать до публикации                             |
| G10 | Bundle документации около 5.87 MB при maximumError 6 MB, CommonJS G2 и CSS warnings остаются                                      | Работоспособность подтверждена, запас бюджета мал; suppress warnings не решает причину                                                 |

В a11y диагностике: elements-content 167, click-events-have-key-events 22, interactive-supports-focus 24,
label-has-associated-control 35, alt-text 5, valid-aria 0. Примеры отсутствующего alt:
logo, version manager, tooltip example и file-upload image. Для декоративных картинок нужно решить,
достаточно ли alt=""/aria-hidden; для содержательных — добавить осмысленное описание.
Inline templates, другие библиотеки, screen readers и полный WCAG аудит этим пробным lint не охвачены.

## Доказательства и границы текущего аудита

[Машиночитаемая сводка](checkpoints/post-migration-audit.json) содержит базу, SHA отчётов,
результаты команд, граф сборки, диагностические счётчики и список labels.
Основной CI не запускался повторно вручную: принятый merge имеет то же дерево, что проверенный head.
GitHub автоматически запускает отдельный main run после merge; его статус не подменяется статусом PR run.
Новые source/runtime incompatibility fixes, изменение Actions policy, публикация npm и Deploy
в рамках составления плана не выполнялись.
