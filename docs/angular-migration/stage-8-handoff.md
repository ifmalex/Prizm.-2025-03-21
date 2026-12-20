# Этап 8: руководство и передача результата

Текущий итог после исправлений, Pages и выпуска — [STATUS](STATUS.md).
Исторические значения 5.8.0, counts и ограничения ниже относятся к передаче этапа 8.

**Завершён и принят пользователем:** [PR №3](https://github.com/ifmalex/Prizm.-2025-03-21/pull/3)
слит в main (`fe1b10773b7a94f2017bda8dca749c30383536aa`).
[Облачный CI финального head](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/47535540921) успешен;
[контрольная точка](checkpoints/stage-8-hosted-ci.json). Дальнейший разбор ограничений —
[post-migration audit](post-migration-audit.md) и [план исправлений](compatibility-plan.md).
Текущие исправления и проверки — [в отчёте об устранении несовместимостей](remediation-progress.md).
Текст ниже сохраняет снимок передачи этапа 8, включая замечания, уточнённые последующим аудитом.

Подготовлено 5 декабря 2026 года. По поручению пользователя этап 8 начат от проверенного
этапа 7: `98dcfcc2b68b83edf57a63dca5a7efe5e15a3600`, tree
`47c14e270e73b604f56ff4b3424e03f7d3f254fa`. Его
[облачные проверки](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/47532883778)
успешны; [снимок hosted CI](checkpoints/stage-7-hosted-ci.json) хранит SHA и результаты.

Ветка `codex/angular-upgrade-stage8` содержит принятый этап 7 и документацию этапа 8.
Итоговый PR направляется в **main форка ifmalex/Prizm.-2025-03-21**. Ранее принятые этапы 1–6
уже находятся в main; их история не дублируется и не переписывается. Этот PR дополняет их
проверками реального потребителя и руководством. Main остаётся на `d1a7320` до отдельного
решения пользователя о слиянии. Upstream `zyfra/Prizm` и legacy branch не изменяются.

## Что передано

- [Руководство](GUIDE.md): точные версии, поддерживаемая линия, локальная установка tarball,
  ng add, ручные styles/assets, bootstrap до/после, change detection, deprecated/private API,
  ограничения и откат. Примеры опираются на реально проверенный consumer.
- README с действующими командами, ссылками и явной границей между локальной Angular 22
  линией и опубликованным релизом. Исправлены font source, webpack `~` и путь пакета icons.
- Страница «Быстрый старт»: фактический результат tarball/ng add/zoneless, команды проверок,
  ссылка на руководство, верный fonts asset из theme.
- Changelog: отдельный **Unreleased — Angular 22 line (fork)**, без вымышленного номера релиза.
- AGENTS.md и план: правила поддержания примеров, контрольные точки и состояние этапов.
- Итоговый PR с описанием конечного поведения, пакетов, доказательств и известных рисков.

Версии Prizm оставлены 5.8.0 только в исходных manifests/архивах. Выбор новой release version,
internal peer ranges и registry/dist-tag остаётся отдельной подготовкой выпуска. Публикация npm,
Deploy и отправка PR в upstream для передачи этапа 8 не требуются и не выполнялись.

## Пакеты и проверенные сценарии

| Пакет                                     | Проверка                                                                      |
| ----------------------------------------- | ----------------------------------------------------------------------------- |
| @prizm-ui/core, helpers, i18n             | Production compile, dependencies, installed tarball                           |
| @prizm-ui/components                      | Формы/CVA, даты, таблицы, navigation, overlay/focus, accordion, lazy routes   |
| @prizm-ui/theme                           | LESS exports, переключение темы, загруженные fonts и assets ng add            |
| @prizm-ui/icons, flag-icons, icons-loader | SVG, регистрация flags, lazy icon loading, styles exports                     |
| @prizm-ui/charts                          | Настоящая отрисовка canvas chart                                              |
| @prizm-ui/addon-query-builder             | Редактирование/добавление условий; вложенный DnD также в документации         |
| @prizm-ui/install                         | Native collection tests, настоящий ng add standalone и NgModule, clean npm ci |
| @prizm-ui/ast                             | Node TypeScript processing, template migration, ESM installed output          |
| @prizm-ui/nx-plugin, nx-mv                | Настоящий установленный Nx CLI, version generator и nx-mv с formatter         |

14 npm-пакетов собираются и устанавливаются как tarball. Дополнительные build targets —
приложение документации и local (локальные инструменты). Doc-base компилируется внутри приложения. Минимальный consumer проверен с новым
application builder; документация сохраняет custom Webpack builder и ZoneJS.

## Проверки и подтверждение

Чистая strict-установка, полный `ci:verify`, `ci:browser`, `ci:consumer` и отдельная проверка
рецепта установки из руководства выполняются на ветке этапа 8. Результаты команд и хеши логов
записываются в [stage-8.json](checkpoints/stage-8.json). Hosted CI итогового PR проверяется
отдельно по его **финальному head SHA**, доступному в Checks/Actions; локальный успех не
выдаётся за облачный. После публикации итоговый статус приводится в сообщении пользователю и PR.

Полный набор локально повторно прошёл на этапе 8: 16 builds, 14 audited packages /
1839 export entries, 370 Jest (17 прежних skips), 6 native installer tests, lint 20 проектов,
163 Chromium-сценария документации, 2 consumer unit и 38 consumer browser executions
(18 до ng add, 20 после). Отдельно проверены рецепт установки из руководства, 3 TypeScript-примера и ещё 2 production builds.
Восьми пустым root test targets не приписывается покрытие.
Проверки типов/strictTemplates и budgets не ослаблялись; новых skips нет.

## Остаточные ограничения и готовность

Новая линия Angular 22 работоспособна в указанной проверенной матрице. Это не заявление
полного удаления deprecated/private API или покрытия каждого компонента во всех браузерах.
[Реестр рисков](GUIDE.md#остаточные-риски-и-границы-проверки) перечисляет legacy animation exports,
Taiga UI animations, reflection fallback, CDK internals, Webpack builder, WASM peer override,
прежние warnings/skips, SSR и браузеры вне Chromium. Их статус и последствия не скрыты зелёным CI.

Все восемь этапов реализации подготовлены. Завершение текущего review gate — проверка пользователем
итогового PR и отдельное решение о слиянии. Публикация релиза не является автоматическим следствием
этой проверки; список необходимых release-действий и безопасный откат приведены в руководстве.
