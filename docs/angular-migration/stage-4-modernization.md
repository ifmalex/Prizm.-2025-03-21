# Этап 4: шаблоны, анимации и deprecated API

Подготовлено 5 декабря 2026 года от принятого `main` —
`ee4b61d8bca196fbca303943ca488115994c26a7`. Рабочая ветка — `codex/angular-upgrade-stage4`.
Результат ожидает проверки пользователя; слияние и этап 5 не выполнялись.
Версии сохранены: Angular/CDK 22.3.2, CLI 22.3.0, Nx 24.1.1, TypeScript 6.0.3,
Node 22.22.3/npm 11.19.0, Jest 30.5.2.

## Что изменилось

- Активные `ngIf`, `ngFor` и `ngSwitch` заменены встроенным control flow. Применён официальный schematic,
  сложные случаи с проекцией, повторяющимися именами шаблонов и постоянным содержимым внутри switch
  разобраны отдельно. В смешанных switch использованы `@let` и независимые `@if`, чтобы сохранить
  порядок постоянного контента и прежнее поведение нескольких совпадающих веток.
- Сохранены `trackBy`, вложенные строки, контексты таблицы, loading/empty fallback и имена `#content`,
  по которым компоненты находят проецируемые шаблоны. `trackBy` с одним аргументом вызывается с прежним
  индексом. Для интерактивного API документации сохранена мемоизация типизированного потока connectors.
- Существующий контракт внешнего шаблона `prizm-expand` сохранён: ветка без loader передаёт
  `$implicit` и `ngIf`, как прежний NgIf else-context. Публичный тип `PrizmExpandTemplateContext`
  структурно совместим с прежним `NgIfContext<boolean>`, импорт deprecated типа удалён.
- Диалог, confirm dialog и sidebar используют нативный `animate.enter` и CSS. Родительский overlay
  через `animate.leave` и Web Animations ждёт выхода дочернего диалога до удаления DOM. На время выхода
  overlay становится inert и скрывается от accessibility tree. Очисткой view и DOM управляет Angular;
  собственный `ɵAnimationEngine` hook больше не нужен.
- Accordion и навигация анимируют измеренную высоту через Web Animations. Дополнительные DOM-обёртки
  не добавлены, проецируемый контент сохраняется. Прерывание и уничтожение отменяют animation.
  Scrollbar использует CSS enter/leave, stepper — CSS enter, индикатор output в документации — CSS pulse.
  Сохранены длительности, настройки animation tokens, режим NoopAnimations и reduced motion.
- `PRIZM_REMOVED_ELEMENT` наблюдает реальные удаления через MutationObserver и отключается после
  последнего unsubscribe. В active-element исправлена ссылка на настоящий token вместо незавершённой
  функции-заглушки; фильтр учитывает уже отсоединённые элементы.
- Bootstrap переведён с `platformBrowserDynamic()` на `platformBrowser()`, пакет
  `@angular/platform-browser-dynamic` удалён. NgModule и явный ZoneJS provider сохранены.
  `HttpClientModule` в root и lazy file-upload заменён `provideHttpClient(withInterceptorsFromDi(), withXhr())`:
  сохранены DI interceptors, XHR и upload progress.

## Совместимость и оставшийся долг

Миграция собственных компонентов завершена; полное удаление всех legacy зависимостей **не заявляется**.

| Остаток                                                            | Почему сохранён                                                                                 | Ограничение                                                                                                                  |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 20 публичных trigger exports в `animations/animations.ts`          | Их удаление сломает импорт и `animations: [...]` потребителей                                   | Помечены deprecated, тела и имена сохранены; для их использования по-прежнему нужен legacy animation provider                |
| `@angular/animations` и BrowserAnimationsModule в документации     | Публичный compatibility API и Taiga UI 4, включая TuiExpand, используют старый engine           | Эти зависимости продолжают выдавать deprecation; их полное удаление требует отдельного изменения API/обновления зависимостей |
| `ɵdir` в get-directive-info и `ɵcmp`/`ɵdir` в host-element.service | В Angular 22 нет публичного эквивалента всей используемой reflection директив и host directives | Изолированный fallback сохранён, существующие reflection-тесты проходят; новых private API нет                               |
| Внутренние методы DropListRef в query-builder                      | Прежняя логика выбора вложенного drop target                                                    | CDK private API остаётся риском; отдельная проверка DnD относится к этапу 5                                                  |
| Webpack browser builder и старые CI/nxmv presets                   | Согласованные последующие этапы                                                                 | Builder работает на Angular 22, но deprecated; автоматизация новой линии остаётся этапом 6                                   |

Сохранённая ветка Angular 14–18 не изменена. Внешний StackBlitz export, tarball/ng add, zoneless
потребитель, полная проверка Cypress и выпуск пакетов остаются на своих этапах. Другие браузеры,
помимо Chromium, в этом этапе не проверялись.

### Отличие @for при изменении ключа

При неизменном объекте и изменении его tracking key на месте Angular может переиспользовать view,
тогда как NgFor пересоздавал её. Это [документированное поведение Angular](https://angular.dev/reference/migrations/control-flow#for-view-reuse).
Тест реального Prizm table подтверждает этот случай и пересоздание при замене объекта с новым ключом.
Для предсказуемого сброса состояния строки используйте стабильные ключи и immutable replacement.
Перестановка новых объектов с прежними ключами сохраняет input, введённое значение и фокус — это также проверено.

### Исходная проблема colspan

Дополнительный тест пересоздания строки обнаружил исходный dev-mode `NG0100` у PrizmTd: fallback
читает свой же отражённый `colspan`, переходя от числа `1` к строке `'1'`. Сбой воспроизведён отдельным
диагностическим тестом на принятом коде этапа 3, временный тест удалён. Это не регрессия control flow.
Фикстура проверки tracking явно задаёт `[colspan]="1"`, не отключая dev checks. Сам дефект PrizmTd
остаётся отдельной задачей проверки таблиц на этапе 5.

## Проверки

| Проверка                                              | Результат                                             |
| ----------------------------------------------------- | ----------------------------------------------------- |
| Чистая установка из lock-файла, strict peers, offline | Успешно                                               |
| Production build                                      | 16 проектов успешно                                   |
| Unit                                                  | 362 успешно, 17 прежних пропусков; 114 suites успешно |
| Lint                                                  | 20 проектов успешно                                   |
| Chromium                                              | 14 сценариев успешно                                  |
| Типы Playwright и Cypress                             | Успешно                                               |
| Статический аудит                                     | Старых активных bindings/imports/metadata нет         |

Initial bundle документации: 5.87 MB против 5.91 MB на этапе 3. Прежний maximumError 6 MB сохранён.

Статический аудит проверяет 682 HTML-шаблона и 47 встроенных шаблонов. Активных старых structural
bindings, импортов NgIf/NgFor/NgSwitch и legacy animation metadata собственных компонентов — ноль.
Комментарии, тестовые строки генераторов и сторонние пакеты не выдаются за собственный runtime-код.
Guard `prefer-control-flow` включён с уровнем error. Скрипт аудита доступен отдельно:

```sh
node tools/angular-migration/audit-templates.cjs
```

Проверены: состояние и фокус отслеживаемых строк, удаление строк, loading/empty таблицы, template context,
отмена height animation, NoopAnimations, reduced motion, MutationObserver cleanup, focus events и
реальная конфигурация HTTP lazy-модуля с upload progress без обращения к сети.

В Chromium проверены прежние формы, даты, маска, number input, Escape/focus, таблицы и навигация,
Live_demo, исходники/подсветка, темы и resize. Добавлены проверки нативного enter/leave диалога,
ожидания перед удалением DOM, reduced motion, accordion и навигации с обратным переключением.
Все сценарии сохраняют проверки `pageerror` и `console.error`. Только внешний скрипт Яндекс.Метрики
заменён пустым ответом в Playwright fixture, чтобы TLS/сеть аналитики не влияли на UI-тесты;
production analytics не изменена и этим набором не проверяется.

Предупреждения CSS/bundle budgets, CommonJS и неиспользуемых standalone imports остаются видимыми.
Бюджеты, strictTemplates и проверки типов не ослаблялись; новых пропусков тестов нет.

## Воспроизведение и передача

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

Официальная миграция запускалась с `--path= --format=false`, чтобы использовать tsconfig проектов,
а не ошибочно интерпретировать каталог по умолчанию как config. Начальная попытка достигла heap limit;
успешный запуск и ручные исключения отражены в результатах. Пять оставшихся предупреждений schematic
относятся к повторным именам refs в примерах, где уже нет старого control flow; имена не менялись ради
подавления предупреждения.

Результаты команд и хеши логов: [stage-4.json](checkpoints/stage-4.json).
Аудит: [stage-4-audit.json](checkpoints/stage-4-audit.json).
Основные инструкции Angular: [control flow](https://angular.dev/reference/migrations/control-flow),
[анимации](https://angular.dev/guide/animations), [миграция CSS animations](https://angular.dev/guide/animations/migration).

Deploy для проверки не потребовался: сценарии выполнены на локальной production-сборке.
Публикация npm и изменение CI не выполнялись. Ветка передаётся на проверку без слияния в main;
этап 5 начинается только после отдельного разрешения пользователя.
