# План устранения оставшихся несовместимостей

**Исторический план от 5 декабря.** R1–R7 реализованы; hosting и первый GitHub Release также завершены.
Текущий результат и дальнейшие задачи — [STATUS](STATUS.md). Исходные критерии и варианты ниже
сохранены для истории; npm не выбран каналом этого выпуска.

База — принятый main `fe1b10773b7a94f2017bda8dca749c30383536aa`, 5 декабря 2026 года.
Статус реализации и проверок: [remediation-progress.md](remediation-progress.md).
Пользователь поручил выполнить R1–R7 без отдельных остановок на согласование каждого пункта.
Исходные критерии ниже остаются контрольным списком; публикация npm и удаление публичного API
требуют отдельного release-решения.

## Порядок работ и критерии приёмки

| Шаг                                                 | Что сделать                                                                                                                                                     | Критерий готовности и зависимости                                                                                                                                                                                                                                     |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1. Исправить текущие команды и обозначение линии   | A2/A3/A5: убрать обращения к next/sdk, согласовать lint shortcuts, поправить development version menu и состав build targets в отчёте                           | Все оставленные shortcuts ссылаются на настоящий Nx graph; целевые команды выполняются; localhost явно показывает Angular 22/unreleased; старые релизы обозначены отдельно                                                                                            |
| R2. Убрать вводящий в заблуждение online export     | A1: до registry release отключить экспорт нынешнего кода в Angular 14–18 и предложить проверенный локальный consumer; затем подготовить version-aware генератор | Пример с Eager не направляется в Angular 18. Проверяются generated manifest, bootstrap, standalone metadata и сборка вне монорепозитория. Legacy export работает только со старым исходником, а не кодом Angular 22                                                   |
| R3. Адаптировать уведомления                        | A4: выбрать вариант ниже, заменить старый action/описать permissions и labels, обработать дубликаты/устаревший head и foreign issue references                  | Проверены same-repo и fork events, PR без issue, повторный запуск и merge. API tests могут использовать mocks; реальные комментарии к тестовому issue — отдельное согласованное действие. CI не получает write token ради уведомления                                 |
| R4. Восстановить качество проверок                  | G1–G3: разобрать 17 skips и @ts-nocheck, отдельно triage a11y diagnostics и три новых core ESLint rules                                                         | Каждому skip — исправление или конкретное объяснение. Включать rules группами после реальных исправлений, не blanket suppress. Проверять доступное имя, focus/keyboard, значение/touched/disabled и нужные edge cases; пустые targets не заполнять фиктивными тестами |
| R5. Снять привязку документации к Webpack           | G6/G10: spike raw-source loading для application builder, затем перенос build/dev server/test runner paths                                                      | Исходники/Markdown/LESS/templates загружаются как текст; 125 routes и взаимодействия проходят; live demo, syntax highlight и watch rebuild работают; сравнение bundle/visual без увеличения budgets                                                                   |
| R6. Сократить нестабильные и deprecated зависимости | G4/G5/G7: metadata registry для docs, DnD adapter/public CDK APIs, кандидат обновления Taiga, перепроверка OXC override                                         | Сохраняются aliases/signals/host directives и nested DnD/focus/cleanup; strict clean install и native/WASM validation; 20 exports не удаляются молча. Крупные части этого шага разделяются на самостоятельные PR                                                      |
| R7. Зафиксировать матрицу и подготовить release     | G8/G9: добавить нужные browsers/OS/SSR, затем отдельный release PR с новой версией/peers/dist-tag                                                               | Обещанная матрица совпадает с реально пройденными тестами; pack/install из release artifacts проходит без aliases; canary/release только по отдельному поручению                                                                                                      |

R1–R3 — ближайшие исправления и решения. R4 можно вести независимо от builder spike; R5 не требует
удаления compatibility exports. R6 разбивается минимум на metadata, DnD, Taiga/animations и dependency
workaround. R7 начинается с выбора поддерживаемой матрицы; его публикационная часть зависит от результатов
предыдущих шагов. Точный объём R5–R7 уточняется после коротких spikes, а не выдаётся за точную оценку заранее.

## Что блокирует выпуск, а что можно оставить с явным контрактом

До registry release обязательно выбрать новую версию Prizm, согласовать internal peers/dist-tag
и проверить именно release archives. Нельзя рекламировать неработающий online export или подпись ng18
как Angular 22: это исправляется либо реализацией, либо честным отключением/разделением интерфейса.
Новые подтверждённые нарушения форм, focus или установки в выбранной матрице блокируют выпуск.

Deprecated exports, закреплённые private adapters, Webpack и ограниченная browser/SSR матрица могут
временно оставаться при явном описании и regression coverage. Они не требуют притворного обещания
полного устранения долга до первого canary. Неработающие issue notifications не блокируют сборку
или использование SDK; сначала нужно решить, нужен ли этот процесс именно форку.
R7 не означает обязательное предварительное удаление всех compatibility exports: выбор варианта
из таблиц ниже определяет фактические release gates.

## Служебные workflow: варианты

GitHub ввёл блокировку pull_request_target для затронутых публичных репозиториев с 2 декабря 2026 года.
[Официальное описание политики](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target#default-policy-for-pull_request_target).
Startup_failure возникает до jobs: continue-on-error, новый token и добавление permissions сами по себе
эту политику не обходят. Ограничение относится к событию уведомлений, а не к Angular CI.

| Вариант                                                 | Когда подходит                                                   | Ограничения                                                                                                                                 |
| ------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Удалить/отключить два notify workflow                   | В форке не нужен собственный процесс статусов issues             | Уведомлений и автоматических labels не будет; build/test pipeline продолжит работать                                                        |
| pull_request с минимальными permissions                 | Нужны уведомления только для веток внутри своего репозитория     | У внешних fork PR token read-only; простая замена имени события не сохраняет возможность писать комментарии для всех контрибьюторов         |
| Отдельный workflow_run после Angular 22 checks          | Нужны уведомления о результате CI, в том числе для fork PR       | Событие приходит после CI, а не при каждом редактировании PR. Merge уведомление требует отдельной логики по main run и связанному merged PR |
| Явно разрешить pull_request_target узкой Actions policy | Нужно точно сохранить opened/edited/synchronize/closed поведение | Решение администратора. Затем обновить action, permissions и labels; старый Node 12 action не считается автоматически проверенным           |

**Рекомендация:** если собственные issue-уведомления форку не нужны — убрать эти workflow. Если нужны
уведомления о готовности/слиянии — отдельный metadata-only workflow_run. Если важна реакция именно на opened
или edited без ожидания CI, подходит узкое разрешение pull_request_target с современным metadata-only кодом.

workflow_run тоже может получать write token и не является безопасным автоматически. Он должен читать
проверенные API metadata, не checkout/run кода PR, не выполнять scripts/artifacts PR, сверять repository,
run/head SHA, актуальный PR, conclusion и допустимые локальные issues. Для main run отдельно установить
связанный merged PR; обновлять/дедуплицировать одно уведомление, а не спамить на каждую попытку.
[Семантика workflow_run](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run).

Для разрешения старого события используется Settings → Actions → Policies с областью конкретных
notify workflow и нужных actors/events. Изменять общую политику всех репозиториев не требуется.
[Настройка Actions policies](https://docs.github.com/en/actions/how-tos/administer/control-workflow-execution).
После выбора нужно явно задать job permissions (например issues:write и нужные read permissions),
закрепить используемые actions SHA либо перейти на API-вызовы, согласовать labels. Реальное изменение
политики и отправка комментариев сейчас не выполнялись.

## Варианты по остальным ограничениям

| Ограничение                                             | Сохранить совместимость сейчас                                                      | Устранить глубже                                                                                                                                                                           |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| StackBlitz и отсутствие опубликованной Angular 22 линии | Отключить неверный export, дать локальный tarball demo/скачиваемый consumer         | Выпустить согласованный canary, сделать generator Angular 22 и проверить настоящий online export. Нельзя просто заменить 18 на 22 в старом manifest                                        |
| 20 legacy animation exports                             | Оставить deprecated API и явно описать нужный provider                              | Добавить migration path/compat entrypoint; в следующем согласованном major убрать root legacy exports. Сохранение root re-exports продолжит связывать пакет с animations                   |
| Taiga UI animations                                     | Сохранить Taiga 4 на закреплённой версии                                            | Оценить Taiga 5 или заменить нужные expand/animation wrappers. Миграция есть, но совместимость всего doc UI надо подтвердить, не обещать по одному peer range                              |
| Private Angular metadata                                | Оставить изолированный adapter и regression tests                                   | Явный registry inputs/outputs/host directives для live demo, публичный reflectComponentType там, где он достаточен; не выдавать перенос private reads в другой файл за устранение риска    |
| Private CDK DnD hooks                                   | Закрепить CDK и тесты реального nested drag/drop                                    | Spike публичного enterPredicate/связей drop lists, затем замена adapter. При отсутствии эквивалентного поведения оставить ограниченный bridge с контрактными тестами                       |
| Webpack raw loader                                      | Временно поддерживать работающий custom builder                                     | Application builder: per-import text loader/import attributes либо генерация raw-source modules. Глобальный text loader для всех .ts сломает компиляцию исходников                         |
| OXC WASM peer conflict                                  | Сохранить узкий override, strict peers и проверку WASM                              | Найти совместимый patch toolchain с исправленным деревом; убрать override только после clean install, native/WASI parse и build. Исправленная upstream версия этим аудитом не подтверждена |
| Firefox/WebKit, Windows/Linux/macOS                     | Официально ограничить обещания реально проверенной матрицей                         | Добавить браузеры и OS jobs для critical smoke/consumer scenarios; стабилизировать различия до объявления поддержки                                                                        |
| SSR/hydration                                           | Официально заявить client-side rendering                                            | Начать с отдельного SSR consumer spike, проверить DOM/global access, overlays/charts и hydration. Полная совместимость пока неизвестна; это не автоматически быстрый фикс                  |
| Cypress                                                 | Перенести уникальные необходимые сценарии в Playwright и архивировать legacy runner | Либо восстановить отдельный Cypress runtime job. Один typecheck не заменяет выполнение тестов                                                                                              |
| a11y и screen readers                                   | Явно описать нынешний объём проверок                                                | Triage lint + keyboard/focus + axe/проверки accessible name и ручные screen reader проверки. Ни lint, ни axe отдельно не доказывают полное WCAG соответствие                               |
| npm release/version                                     | Использовать локальные tarball                                                      | Отдельный release PR: выбрать новую версию, internal peers и dist-tag, проверить release artifacts; публикация 5.8.0 поверх старого релиза не допускается                                  |

Кандидат Taiga 5: [официальный migration guide](https://taiga-ui.dev/migration-guide/).
Переход builder: [официальное руководство Angular](https://angular.dev/tools/cli/build-system-migration).

## Общий критерий завершения каждого шага

Конкретная воспроизводимая проблема → проверка поведения до изменения → исправление → адресные проверки.
После source/package/toolchain изменений — соответствующий ci:verify, package audit, consumer/browser tests
и hosted CI финального коммита. Документальные исправления требуют сверки фактов/ссылок, а не бессмысленного
повторения неизменённого полного build. Не повышать budgets, не включать force/legacy-peer-deps, не скрывать
новые failures. Results are handed over together after full verification; release decisions remain separate.
