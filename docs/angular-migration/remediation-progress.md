# Устранение несовместимостей Angular 22

**R1–R7 и выбранная публикационная часть завершены.** Исправления приняты в PR №4,
Pages и первый GitHub Release — в PR №5–9. [STATUS](STATUS.md) содержит итоговые source/runs,
подтверждённое покрытие и отдельный список дальнейших задач. Далее сохранены детали исправлений
и локальные контрольные точки, предшествовавшие выпуску.

Поручение пользователя: выполнить весь план последовательно и затем полностью проверить результат.
Новые шаги выполняются без отдельной остановки на согласование каждого пункта.
База: принятый main fe1b1077 + опубликованный аудит bdf27907.
При подготовке исправлений по npm registry выбрана Angular 22.3.2; опубликованный выпуск использует эту версию.

Продолжение от 20 декабря: выбран GitHub Release с архивами `6.0.0-forge.0`, без npm.
Подготовка, проверки финальных архивов и условия публикации — [этап 10](stage-10-release.md).

| Шаг                                                     | Статус                                                                                                                                                |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1: команды, development identity, состав build targets | Исправлены реальные targets и Angular 22 development identity; команды проверяются полным CI                                                          |
| R2: корректный export примеров Angular 22               | Старый Angular 18 recipe отключён для новых исходников; предложен локальный consumer, standalone metadata разбирается AST                             |
| R3: служебные уведомления без старого trigger/action    | Реализовано; 16 API-mock tests и actionlint passed                                                                                                    |
| R4: skips, TypeScript, a11y и lint                      | 17 skips восстановлены; AST factory исправлен; шесть a11y и три core ESLint rules включены после исправлений                                          |
| R5: application builder и raw-source loading            | Application builder/dev-server/extract-i18n, типизированные raw modules, рабочий watch и stats/analyze; прямые Webpack зависимости удалены            |
| R6: metadata/DnD/animations/toolchain                   | Source registry и публичный reflectComponentType, правильные владельцы outputs, публичные DnD связи/предикаты и DOM events; legacy API сохранён       |
| R7: матрица/SSR/release preparation и полный прогон     | Завершён: три ОС и браузера, два CSR bootstrap, SSR/hydration; финальные архивы опубликованы как GitHub Release 6.0.0-forge.0 |

Публикация npm не заменяет проверку локальных release artifacts. Публичный API не удаляется молча;
изменения источников и совместимости сопровождаются проверками поведения.

## Исправления поведения и новые проверки

- 167 пустых native buttons получили явные названия действий; inline controls также подписаны.
  `PRIZM_ACTION_LABELS` поддерживает частичные переводы; custom widget/file actions — `iconLabels`/`ariaLabel`.
- Label ссылается на настоящий native input; существующий id сохраняется. Очистка работает с клавиатуры
  через click, mousedown сохраняет фокус. Закрытие вкладки вынесено в отдельный native button.
- Диалоги в восстановленных тестах действительно подписываются, передают данные и освобождают ресурсы.
  Файлы без расширения и dotfiles сохраняют имя; исправлена ошибочная сборка расширения.
- Live API использует source registry, aliases/signals и владельцев host outputs без ɵcmp/ɵdir.
  Повторный host snapshot заменяет подписки. Метаданные загружаются вместе с соответствующими lazy modules.
- DnD проверяет сортировку, перенос в дочернюю группу и обратно, запрет циклов и cleanup.
  Неиспользуемая в CDK 22 подмена DragDrop и private refs удалены.
- SSR исправляет document при импорте overlay, отсутствие observers/storage, раннюю инициализацию canvas
  и browser-only регистрацию switcher. Графики создаются после browser render с буферизацией inputs;
  `origin` нужно читать после первого рендера. Отложенное создание отменяется при destroy.
- Hydration тест запоминает серверный input, блокирует JavaScript, затем проверяет сохранение DOM и CVA.
  Серверные ошибки учитываются request-scoped диагностикой; DOM shims не используются.
- Реальные изменения/восстановление исходников в watch проверены для raw modules и metadata.
  Инструментальные imports исключаются из копируемых примеров, комментарии об авторстве сохраняются.
- Cypress toast id/placement перенесены в Playwright. Старый runner и шаблонные plugin-e2e сохранены
  в legacy-ветке/истории; настоящие генераторы проверяются unit/native tests и из установленных tarballs.
- Header/logo/source links, environments и package metadata указывают на текущий форк;
  исторические upstream releases и авторство сохранены. Windows npm запускается через Node/npm-cli.js.

## Итоговая проверка

Локальная контрольная точка от 6 декабря 2026 года: [JSON](checkpoints/remediation.json).

| Проверка                     | Результат                                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Чистая установка             | `npm ci --strict-peer-deps`; 2190 packages, без legacy peers/force                                                       |
| Общий `ci:verify`            | 16 build targets, audit 14 пакетов, 18 test targets, 19 lint targets, browser e2e typecheck                              |
| Unit / native tests          | 414 Jest, 16 issue-status, 5 generator/npm, 6 schematics; без skips                                                      |
| Документация, 3 браузера     | 528 сценариев в полном прогоне; retries=0                                                                                |
| Независимый tarball consumer | 21 шаг, 14 архивов, 2 Vitest; 87 browser checks до ng add и 96 после, все успешны                                        |
| SSR / hydration              | Три браузера: initial server HTML, отсутствие серверных ошибок, сохранение input DOM и рабочие CVA; без DOM shims        |
| Builder / developer tools    | build:stats, analyze и extract-i18n успешны; реальное изменение/восстановление исходников в raw и metadata watch успешно |
| Аудит шаблонов/API           | 682 HTML + 54 inline; нет активных legacy bindings/imports/animations и обращений к private Angular API                  |
| Размер документации          | Initial 5.50 MB при прежнем maximumError 6 MB; budgets не увеличивались                                                  |

Ссылки/текст quick start и удаление upstream Firebase конфигурации включены в проверенное состояние.
Новая конфигурация содержит 176 логических сценариев документации × 3 браузера = 528 executions.

`ci:consumer` создаёт новое приложение вне checkout, устанавливает 14 архивов, проверяет CSR/SSR,
затем настоящий ng add для standalone/NgModule, чистую установку, повторные сборки и browser tests.
Integrity сверяется с manifest, без source aliases/symlinks. Type checking и budgets сохранены.
Нельзя пересобирать каталог работающего browser server или изменять его node_modules во время проверки.

Hosted CI выпуска [50634901827](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/50634901827)
завершился успешно: Ubuntu, Windows и macOS, каждый с Chromium, Firefox и WebKit,
`ci:verify`, `ci:browser` и `ci:release` с consumer на финальных архивах.
Этот файл сохраняет локальные контрольные точки; итоговые доказательства собраны в STATUS.

Дополнительно исправлены отменяемая загрузка подсветки при навигации WebKit и формат module namespace
загрузчиков. Настоящий HighlightLoader проверен unit-тестом с TypeScript/HTML/LESS; браузеры проверяют
подсветку исходников и Markdown, навигацию и перезагрузки. Публичный CDK anchor сохраняет source grid gap при вложенном переносе и удаляется после drop.
Sort predicate следует отдельным коллекциям условий/групп ExpressionModel и удерживает вложенные
области на месте; unit test проверяет контракт. В browser test обе области DnD прокручиваются в видимую часть окна перед переносом: иначе
WebKit получал координату за нижней границей viewport. Перенос/возврат проверяется в трёх браузерах
и 10 последовательными повторами WebKit; сценарий не использует изменение модели напрямую.
Пути source registry корректно учитывают
slash-separated filenames TypeScript на Windows и не принимают соседний каталог за локальный.

Из активной линии удалены upstream Firebase project/targets и doc:deploy. Старые release PR templates
Angular 14–18 заменены шаблоном Angular 22 для текущего форка; инструкции и legacy config остаются в истории.
На контрольной точке этих исправлений hosting и выпуск ещё не выполнялись.
Впоследствии Pages и выбранный GitHub Release завершены на этапах 9–10; npm не публиковался.

## Уточнение после облачного прогона

Облачный Ubuntu run на `63300cc7` прошёл полностью. В PR-прогоне macOS один из 528 browser cases
обнаружил гонку проверки промежуточного состояния закрывающегося overlay: к моменту ответа Playwright
его короткая анимация и удаление DOM уже завершились. Независимый push-прогон этого же состояния
прошёл browser step; функциональная ошибка приложения в этом случае не подтверждена.

Тест фиксирует настоящие aria-hidden/inert и подключение DOM через MutationObserver в браузере,
затем проверяет, что Animation.finished наступил перед удалением overlay и фокус восстановлен.
Наблюдения читаются после удаления, поэтому задержка между runner и браузером не теряет состояние.
Изменений product code, увеличения per-test timeouts и retries нет. Проверка типов и lint успешны;
30 повторов в Chromium/Firefox/WebKit прошли. Контрольная точка содержит отдельный cloudFollowup.

Общий таймаут hosted job увеличен с 45 до 90 минут для полного холодного прогона Windows:
установка, 16 сборок, 528 browser cases и свежий CSR/SSR consumer выполняются последовательно.
Одна холодная установка consumer на Windows занимала больше пяти минут; таких установок две,
к ним добавляются шесть сборок и 183 browser checks. Увеличен общий запас job, а не таймаут тестов.
Полная облачная матрица повторяется на новом окончательном head; результат фиксируется в PR.

## Уточнение enter-наблюдения — 8 декабря 2026

На head `97b5df7f` [push-прогон](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/47617967106)
прошёл полностью на Ubuntu, Windows и macOS, включая независимые consumers.
В [PR-прогоне](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/47617973461)
Ubuntu и Windows также прошли полностью; macOS завершил 527/528 browser cases.
Оставшийся сбой — чтение кратковременного enter-класса после ответа click, когда класс уже снят.

Теперь MutationObserver устанавливается до click и сохраняет настоящий enter-класс, подключение DOM,
имя CSS-анимации и её ненулевую длительность. Снимок читается после завершения анимации и снятия класса;
проверки leave, Animation.finished перед удалением и возврата фокуса сохранены.
Product code, retries и per-test timeouts не менялись. Production build, typecheck и lint успешны;
30/30 повторов в Chromium/Firefox/WebKit прошли. Итоговый hosted run нового head фиксируется в PR.

## Сохранённые контракты

20 публичных deprecated animation exports и Taiga UI 4 сохраняют зависимость от `@angular/animations`.
Они совместимы с выбранной линией. Удаление публичных exports и переход на новый major Taiga
оформляются отдельным несовместимым обновлением.
Узкий OXC override остаётся: strict install и WASI parser проверены, совместимый upstream patch не подтверждён.
WASI parser не означает, что весь native toolchain может работать без своих native bindings.
Прежние CommonJS/lint/CSS/bundle/npm deprecation warnings и пустые test targets видимы; полная WCAG-сертификация,
ручной screen reader review и все сочетания компонентов не заявляются.

Опубликован GitHub Release prerelease `6.0.0-forge.0`; root/lock и все 14 версий/internal peers согласованы.
Исторический npm 5.8.0 не является новой линией; npm publishing и dist-tag не выбраны.
Проверочный workflow read-only, не публикует npm и не выполняет Deploy. Служебные уведомления используют
trusted script default branch и уже выполняются после merge; общую политику GitHub не ослабляли.
