# Правила работы с Prizm Forge

Название текущего форка — **Prizm Forge**. Публичные SDK prefixes `Prizm…`, `prizm…`,
`--prizm-…` и существующие package imports сохраняются; выбор бренда не переименовывает API.

## После устранения несовместимостей Angular 22

- Документация использует `@angular/build:application` и `@angular/build:dev-server`.
  `doc:prepare-raw` готовит типизированные raw modules и source metadata перед build/test.
  `npm start` также следит за изменениями исходников и метаданных. Webpack loaders больше не нужны.
- Добавляя SDK imports в документацию, выполните
  `node tools/angular-migration/generate-doc-metadata.cjs --wire`, затем проверьте добавленные imports.
  `.raw.generated.ts` и `.doc-metadata.generated.ts` не коммитятся; документационные imports
  автоматически исключаются из копируемых исходников примеров.
- Для внешних директив live API явно регистрируйте inputs/outputs через
  `prizmRegisterDocDirectiveMetadata`; компоненты имеют публичный `reflectComponentType` fallback.
  Не возвращайте чтение `ɵcmp`/`ɵdir` или private поля CDK.
- При изменениях DnD проверяйте сортировку, вложенный перенос, возврат из дочерней группы и запрет циклов.
  Связь drag/list устанавливается публичными `dropContainer`, `removeItem` и `addItem`.
  Публичный `cdkDropListHasAnchor` сохраняет source grid gap при вложенном переносе; проверяйте cleanup.
  Sort predicate следует отдельным коллекциям условий/групп модели; не сдвигайте дочернюю область
  родительской сортировкой. В browser test прокручивайте обе области в viewport до mouse down.
- Icon controls получают явное доступное имя: `prizmActionLabel`, `aria-label` или видимый текст.
  Для пользовательских действий используйте `iconLabels`/`ariaLabel`, переводы — `PRIZM_ACTION_LABELS`.
- Cypress и старый plugin-e2e архивированы в legacy-ветке. Toast id/placement проверяется Playwright,
  существующие генераторы — unit/native tests и установкой tarballs в независимый consumer.
- SSR consumer имеет отдельные entry points и tsconfig с типами Node; клиент включает hydration/event replay.
  Не подставляйте global DOM shims ради успешного SSR. Браузерные observers и storage должны иметь
  корректный серверный путь. Проверяйте сохранение DOM-элементов и живые CVA после hydration.
- Проверочный workflow остаётся read-only, не публикует npm и не выполняет Deploy.
  Upstream Firebase project/targets и doc:deploy удалены; hosting форка настраивается отдельно.
  Уведомления запускаются отдельно через `workflow_run` и используют только скрипт default branch.
  Выбран выпуск GitHub Release archives `6.0.0-forge.0`; npm publishing и dist-tag не используются.

Эти инструкции действуют во всём репозитории. Перед изменениями прочитайте
[CONTRIBUTING.md](CONTRIBUTING.md), [CODESTYLE.md](CODESTYLE.md), конфигурацию затронутого проекта и
инструкции `AGENTS.md` в его каталогах, если они есть. Прямые указания пользователя определяют объём задачи.

## Репозиторий и границы работы

- Рабочий форк: `ifmalex/Prizm.-2025-03-21`; основной проект: `zyfra/Prizm`.
- Проверяйте текущие remotes, ветку и рабочее дерево. Сохраняйте чужие и ранее подготовленные изменения.
- Выполняйте только запрошенную задачу. Запрос оценки или создание этого файла не запускают миграцию Angular.
- Изменения готовьте небольшими самостоятельными этапами. Не добавляйте несвязанные исправления и массовое
  форматирование; автоматически сгенерированные изменения отделяйте от ручных, когда это помогает проверке.
- Для новых рабочих веток в этом форке используйте префикс `codex/`. Upstream использует свои правила
  именования из `.husky/check_branch_naming.sh`; учитывайте их при подготовке изменений для основного проекта.
- Для upstream-вклада соблюдайте процесс issue и согласования из `CONTRIBUTING.md`. Это требование процесса
  upstream, а не повод останавливать уже порученную пользователем работу в его форке.

## Структура

- `libs/components` — компоненты, формы, overlay и общие UI-механизмы.
- `libs/core`, `libs/helpers`, `libs/i18n`, `libs/theme` — общие API, утилиты, локализация и темы.
- `libs/icons/{base,flags,loader}` — наборы и загрузка иконок.
- `libs/charts/base`, `libs/addons/query-builder` — графики и дополнительные компоненты.
- `apps/doc`, `libs/doc/base` — приложение документации, примеры и интерактивное описание API.
- `libs/plugin`, `libs/schematics`, `libs/ast`, `libs/nxmv`, `tools` — установщик, генераторы и инструменты.
- `apps/doc-pw-e2e` и `tools/angular-migration/consumer` — браузерные и интеграционные проверки.
- `nxmv.json`, файлы и каталоги `.ng*`, `.github/workflows` — варианты сборки и автоматизация.

## Окружение и команды

Версии берите из `package.json`, lock-файла и конфигурации выбранного варианта сборки. Менеджер пакетов —
npm; используйте локальные инструменты проекта. На момент добавления инструкций основная конфигурация
содержит Angular 18.1.3, Nx 19.5.6, TypeScript 5.5.4 и Volta Node 18.19.0. Это исходное состояние,
а не обещание совместимости или постоянное ограничение для будущих миграций.

После этапа 3 новая линия использует Angular/CDK 22.3.2, CLI 22.3.0, Nx 24.1.1, TypeScript 6.0.3,
Jest 30.5.2 и jest-preset-angular 17.0.3. В Volta закреплены Node 22.22.3 и npm 11.19.0.
Последовательные контрольные точки и ограничения описаны в `docs/angular-migration/stage-3-upgrade.md`.
Для AST-тестов VM modules включаются только в их target;
не добавляйте `--experimental-vm-modules` глобально для Angular/Jest.

Команды выполняются из корня репозитория:

```sh
npm ci --strict-peer-deps
npx playwright install chromium firefox webkit
npm start
npx nx build components --configuration=production
npx nx build doc --configuration=production
npx nx test components --runInBand --skip-nx-cache
npx nx test doc-base --runInBand --skip-nx-cache
npx nx lint components
npx nx lint doc
npx nx run-many --target=build --all
npx nx run-many --target=test --all --runInBand --skip-nx-cache
npx nx run-many --target=lint --all --skip-nx-cache
npx nx ts-check doc-pw-e2e --skip-nx-cache
npm run doc:e2e:pw
node tools/angular-migration/audit-templates.cjs
npm run audit:packages
npm run ci:verify
npm run ci:browser
npm run ci:consumer
npm run ci:release
```

- Для других библиотек выбирайте имя и существующую цель из их `project.json`, например `charts-base`,
  `query-builder`, `icons-loader`, `plugin`, `schematics`, `nxmv`.
- Сначала запускайте проверки затронутой функциональности; для общей миграции проверяйте все пакеты и
  документацию. После изменения Nx обновляйте команды в этом файле вместе с конфигурацией.
- Для `nx affected` используйте актуальную базу: в новой линии Nx defaultBase — main.
  Проверочный CI выполняет все targets и не зависит от ошибочно выбранной affected-базы.
- Браузерный target использует установленный Playwright через `nx:run-commands`, собирает документацию
  и проверяет production build на локальном сервере. Chromium, Firefox и WebKit устанавливаются отдельной командой выше.
- Некоторые проекты пока не имеют unit-тестов; прежние 17 skips восстановлены. `passWithNoTests` отражает
  отсутствие тестов и не считается покрытием; новые пропуски не добавляйте для получения зелёного запуска.
- Не запускайте цели `deploy` и публикацию npm как часть локальных проверок.
- Nx 24 использует inferred tasks для Jest и ESLint. Не возвращайте удалённые executors.
  ESLint настроен через `eslint.config.mjs`; TypeScript использует bundler resolution без baseUrl.
  Не включайте isolatedModules ради зелёного Jest: проверка типов сохранена и проверена отрицательным контролем.
  Документация сохраняет ZoneJS и явный Eager вместо смены поведения на стандартный OnPush Angular 22.
- После этапа 4 собственные компоненты используют встроенный control flow и нативные анимации.
  Новые NgIf/NgFor/NgSwitch и legacy animation bindings запрещены lint/audit guard.
  Публичные legacy trigger exports сохранены и помечены deprecated; их не удалять без отдельного
  решения о несовместимом API. Список остаточных зависимостей — в `docs/angular-migration/stage-4-modernization.md`.
  При изменении overlay проверяйте ожидание leave до удаления DOM, inert, возврат фокуса,
  NoopAnimations/reduced motion и освобождение MutationObserver/Animation.

- После этапа 5 Playwright использует общий `apps/doc-pw-e2e/src/fixtures.ts` со строгими
  pageerror/console.error checks. Сохраняйте его в новых сценариях.
- При переносе шаблонов с проекцией используйте один default ng-content, переиспользуя его через
  ngTemplateOutlet. Проверяйте видимый текст обеих веток: одна компиляция не выявляет потерю проекции.
- Вложенный DnD query-builder проверяется реальным переносом между контейнерами; учитывайте движение
  группы при сортировке родителя. Отчёт и границы покрытия — `docs/angular-migration/stage-5-validation.md`.

- После этапа 6 новая линия содержит только root-конфигурацию Angular 22. Overlays и workflow
  Angular 14–18 сохранены в legacy-ветке; не накладывайте их на общие исходники Angular 22.
- Установщик — Node/CommonJS пакет. Его native tests запускают настоящую собранную collection;
  nx test schematics сначала собирает пакет. Setup выполняется до npm-очистки временного installer.
- При изменениях manifest/exports/assets запускайте audit:packages после build.
- Workflow Angular 22 проверяет проекты без npm publish и deploy. Hosted CI и локальные команды
  имеют отдельные результаты; не объявляйте успешным GitHub Actions только по локальному прогону.

- Этап 7 проверяет собранные tarball в отдельном приложении: `ci:consumer` выполняется после
  `ci:verify` и не публикует пакеты. Он проверяет standalone/zoneless и NgModule/ZoneJS,
  настоящий ng add, Nx CLI, AST helpers и браузерные взаимодействия.
- Не подменяйте установленные пакеты aliases или symlink на libs. Сохраняйте strictTemplates,
  skipLibCheck=false, проверку integrity архивов и исходные CLI budgets потребителя.
- Подключаемые LESS/CSS assets должны быть доступны через package exports. AST-пакет собирается
  как ESM для ng-packagr; установщик остаётся Node/CommonJS.
- Пустой совместимый PrizmUiRootModule остаётся публичным экспортом, но ng add его не внедряет:
  ненужный eager import переносит компоненты в initial bundle и ломает lazy loading.

- Руководство новой линии — `docs/angular-migration/GUIDE.md`; текущий итог, доказательства выпуска
  и дальнейшие задачи — `docs/angular-migration/STATUS.md`. Stage reports сохраняют исторические
  контрольные точки. Синхронизируйте текущие статусы README, плана и quick start с STATUS.
  Не выдавайте старые открытые замечания и числа проверок за результат последнего релиза.
- Angular 22 опубликован как GitHub Release prerelease `6.0.0-forge.0`; source/runs/assets
  зафиксированы в `docs/angular-migration/checkpoints/release-6.0.0-forge.0.json`.
  Последующие commits main не изменяют опубликованный tag и его assets. Registry 5.8.0 — другая линия.
- В примерах нового builder не используйте webpack-префикс `~`; fonts assets берутся из theme.
  Изменяя установку, сверьте пример с настоящим ng add и tarball consumer.

## Совместимость и код

- Сохраняйте публичные экспорты, селекторы, inputs/outputs, поведение форм, CSS-переменные и структуру
  подключаемых стилей, если задача явно не предусматривает несовместимое изменение.
- Имена публичных сущностей должны сохранять соглашение Prizm: `Prizm…`, `prizm…`, `--prizm-…`.
- Следуйте существующему TypeScript/HTML/LESS и настройкам `.prettierrc`/ESLint. Учитывайте `CODESTYLE.md`:
  освобождение подписок и ресурсов, отсутствие утечек глобальных стилей, обоснованное использование DI.
- Не редактируйте массово сгенерированные иконки вручную; найдите исходники и генератор.
- Не вводите новые обращения к приватным API Angular (`ɵ…`). Существующие обращения проверяйте отдельно
  при обновлении Angular; предпочтение отдавайте публичным API.
- Для изменений ControlValueAccessor проверяйте значение, disabled, touched и отсутствие лишних эмиссий;
  для overlay — открытие/закрытие, focus, Escape, позиционирование, вложенный scroll и освобождение ресурсов.

## Миграция Angular

- В начале миграции зафиксируйте целевые версии Angular/CDK, Nx, TypeScript, Node и ключевых зависимостей.
  Сверяйте официальные таблицы совместимости, release notes и фактические peerDependencies.
- Выполняйте major-переходы последовательно, применяя предусмотренные Angular/Nx migrations; сохраняйте
  результаты проверок каждого этапа. Обновляйте manifest и lock-файл согласованно.
- Различайте удалённый API, deprecated API и рекомендуемый современный стиль. Не объявляйте обязательной
  полную переработку на signals, standalone или zoneless только ради обновления номера версии.
- При изменении значений по умолчанию сохраняйте прежнее поведение явно либо подтверждайте новое тестами.
  Особенно проверяйте change detection, NgZone, standalone metadata, DI и динамические компоненты.
- Матрица Angular 14–18 присутствует в исходной конфигурации. Не удаляйте её поддержку молча. В плане и
  отчёте явно обозначайте, какие версии сохраняются и какие проверки каждой версии выполнены.
- Для новой линии Angular не изменяйте общие исходники так, чтобы незаметно ломались сохраняемые старые
  линии. Используйте существующий механизм вариантов сборки либо документируйте согласованное изменение.
- Проверяйте не только библиотеки: документацию и её зависимости Taiga UI/Polymorpheus/Markdown, webpack,
  установщик, генераторы, package exports, peerDependencies и CI.
- В исходном коде требуют внимания `ComponentFactoryResolver`/`ComponentFactory`, `InjectFlags`,
  `ɵAnimationEngine`, чтение `ɵcmp`/`ɵdir`, старые директивы шаблонов, анимации и тестовый bootstrap.
  Актуальный статус каждого API проверяйте для выбранной версии, не переносите старые сроки удаления
  из предыдущих оценок.
- Не обходите несовместимость через `--force`, `--legacy-peer-deps`, ослабление проверки типов или
  отключение тестов. Если временный обход необходим в рамках задачи, опишите причину и ограничения.

## Тесты и доказательства

- Для исправляемых багов и изменяемого поведения добавляйте содержательные regression-тесты рядом с кодом.
  Простое изменение текста документации не требует новых программных тестов.
- Проверяйте реальные пользовательские сценарии. Браузерный тест с единственным `expect(true)` не
  подтверждает работу компонента; проверяйте видимое состояние и результат взаимодействия.
- При общей миграции охватывайте формы, даты/время, таблицы, навигацию, overlay, темы и примеры документации,
  а также установку собранных пакетов в отдельное приложение на целевой версии Angular.
- В исходном workflow `pr-ng18.yml` запуск unit/e2e-тестов закомментирован. Успешный CI без этих шагов
  не является доказательством их прохождения.
- Отделяйте исходные проблемы от регрессий сравнением с базовой ревизией. Не выдавайте предупреждения,
  пропуски тестов, `passWithNoTests`, ошибки окружения или кеш за успешную проверку.
- Не исправляйте `node_modules` вручную как постоянное решение. Локальный диагностический обход явно
  описывайте; итог должен воспроизводиться из manifest и lock-файла в чистом окружении.
- В отчёте указывайте выполненные команды, результаты, непроверенные сценарии и конкретные ограничения.

## Документация и PR

- Изменения пользовательского API сопровождайте актуальными примерами, API и setup-разделами в
  `apps/doc`; следуйте структуре примеров из `CONTRIBUTING.md`.
- При миграции подготовьте руководство: требования к окружению, поддерживаемые версии, команды обновления,
  изменения API и настройки приложения, примеры «до/после», deprecated API и известные ограничения.
- Инструкции должны соответствовать проверенному поведению. Не называйте запланированную совместимость
  подтверждённой; фиксируйте, какие сборки и сценарии действительно проверены.
- Заголовки коммитов и PR оформляйте как `<type>(<scope>[/<component>]): <summary>` согласно
  `CONTRIBUTING.md`, например `fix(components/input): preserve touched state`.
- В описании PR указывайте проблему, итоговое поведение, несовместимые изменения, связанные issues и
  результаты проверок. Каждый этап должен оставаться понятным для отдельного ревью.
- Публикация пакетов, деплой и отправка изменений в upstream выполняются в пределах поручения пользователя;
  сам факт выполнения локальных проверок не является поручением на эти действия.

## Подготовка выпуска и GitHub Pages

- `build:pages` создаёт отдельную сборку документации с base href текущего репозитория и
  реальными index.html для lazy routes. `test:pages` использует строгий static server без SPA fallback.
  Не заменяйте проверку deep-link/reload обычным dev server и не возвращайте `../assets` в HTML.
- Pages workflow отделён от read-only Angular 22 checks. PR проверяет сборку сайта без deploy;
  deploy разрешён только main и использует environment github-pages, pages:write и OIDC.
  Первое включение Source: GitHub Actions выполняется в Settings → Pages владельцем репозитория.
- `release:pack` и `release:check` требуют явно выбранную новую версию во всех 14 пакетах,
  root/lock и внутренних зависимостях. Проверяется содержимое настоящих tgz, integrity и SHA256SUMS.
  Архивы переносятся вместе с portable manifest.json; `ci:consumer -- --manifest=PATH` проверяет
  именно эти архивы без повторной упаковки. Публикация и scope выбираются отдельно от hosting.
- Для GitHub Release используется `tools/release/config.json`. Root/lock, все 14 версий и
  internal peers обновляются вместе. `ci:release` проверяет именно сохраняемые archives.
  Publisher запускается только после успешной main push matrix и скачивает artifact того же run.
  Не заменяйте его артефактами PR и не перезаписывайте уже опубликованные assets/tag.
