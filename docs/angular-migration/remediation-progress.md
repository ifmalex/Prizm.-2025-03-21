# Устранение несовместимостей Angular 22

Поручение пользователя: выполнить весь план последовательно и затем полностью проверить результат.
Новые шаги выполняются без отдельной остановки на согласование каждого пункта.
База: принятый main fe1b1077 + опубликованный аудит bdf27907.
Текущая стабильная Angular проверена по npm registry: 22.3.2; версия проекта ей соответствует.

| Шаг | Статус |
| --- | --- |
| R1: команды, development identity, состав build targets | Исправлены реальные targets и Angular 22 development identity; команды проверяются полным CI |
| R2: корректный export примеров Angular 22 | Старый Angular 18 recipe отключён для новых исходников; предложен локальный consumer, standalone metadata разбирается AST |
| R3: служебные уведомления без старого trigger/action | Реализовано; 16 API-mock tests и actionlint passed |
| R4: skips, TypeScript, a11y и lint | 17 skips восстановлены; AST factory исправлен; шесть a11y и три core ESLint rules включены после исправлений |
| R5: application builder и raw-source loading | Application builder/dev-server/extract-i18n, типизированные raw modules, рабочий watch и stats/analyze; прямые Webpack зависимости удалены |
| R6: metadata/DnD/animations/toolchain | Source registry и публичный reflectComponentType, правильные владельцы outputs, публичные DnD связи/предикаты и DOM events; legacy API сохранён |
| R7: матрица/SSR/release preparation и полный прогон | Три браузера, два CSR bootstrap и SSR/hydration; CI Ubuntu/Windows/macOS; итоговый прогон выполняется |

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

Полный прогон и hosted CI ещё выполняются. Адресные успешные проверки не заменяют результат финального состояния.
Воспроизводимые команды: `npm ci --strict-peer-deps`, `npm run ci:verify`, `npm run ci:browser`,
`npm run ci:consumer`, `npm run build:stats`, `npm run analyze`.
Браузеры: `npx playwright install chromium firefox webkit`.
Consumer создаётся заново вне checkout, устанавливает 14 архивов, проверяет CSR/SSR, затем настоящий ng add,
чистую установку, повторные сборки и browser tests. Integrity сверяется с manifest, без source aliases/symlinks.
Нельзя пересобирать каталог работающего browser server или изменять его node_modules во время проверки.

## Сохранённые контракты

20 публичных deprecated animation exports и Taiga UI 4 сохраняют зависимость от `@angular/animations`.
Они совместимы с выбранной линией; удаление API и новый major Taiga не вводились молча.
Узкий OXC override остаётся: strict install и WASI parser проверены, совместимый upstream patch не подтверждён.
WASI parser не означает, что весь native toolchain может работать без своих native bindings.
Прежние CommonJS/lint/CSS/bundle warnings и пустые test targets видимы; полная WCAG-сертификация,
ручной screen reader review и все сочетания компонентов не заявляются.

Локальный номер 5.8.0 не является новым npm release. Новая версия/internal peers/dist-tag выбираются отдельно.
Проверочный workflow read-only, не публикует npm и не выполняет Deploy. Служебные уведомления используют
trusted script default branch и активируются после его merge; общую политику GitHub ослаблять не требуется.
