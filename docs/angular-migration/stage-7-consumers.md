# Этап 7: собранные пакеты в Angular 22 приложении

**Проверен и принят переходом к этапу 8:**
[hosted CI](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/47532883778)
на `98dcfcc2b68b83edf57a63dca5a7efe5e15a3600` завершился успешно.
[Контрольная точка](checkpoints/stage-7-hosted-ci.json). Этапы 7–8 входят в итоговый PR;
main остаётся на принятом этапе 6 до решения пользователя о слиянии.
Текст ниже сохраняет снимок передачи этапа 7.

Подготовлено 5 декабря 2026 года. Этап 6 принят после повторной проверки
[успешного hosted CI](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/47510086633)
на финальном коммите `d1a7320271af6ad918b33d9e2089a76ff48bbf38` и включён в main.
От него создана отдельная ветка `codex/angular-upgrade-stage7`. Этап 7 передаётся
пользователю без слияния; этап 8 не начинался. npm publish и Deploy не выполнялись.

## Что проверяется

`npm run ci:consumer` выполняется после `npm run ci:verify`, создаёт 14 архивов
через `npm pack --ignore-scripts` и генерирует настоящее приложение CLI 22 за пределами
монорепозитория. Все Prizm dependencies устанавливаются из локальных tarball. Нет
path aliases и symlink на исходники. После настоящего ng add и чистого npm ci
проверяется совпадение integrity каждого оставшегося пакета с собранным архивом.
Установщик удаляет себя из приложения; после этого остаются 13 пакетов.

Матрица использует Angular/CDK 22.3.2, CLI/build 22.3.0, TypeScript 6.0.3,
Node 22.22.3/npm 11.19.0 и две production-конфигурации:

- standalone bootstrap со стандартным zoneless и change detection Angular 22;
- NgModule bootstrap с явным `provideZoneChangeDetection()` и ZoneJS.

Strict TypeScript и strictTemplates включены, skipLibCheck=false; исходные CLI budgets
500 kB warning / 1 MB error сохранены. Angular build cache выключен. Проверка build stats
подтверждает использование установленного Prizm, отсутствие исходников монорепозитория,
отсутствие ZoneJS в zoneless и наличие ZoneJS в NgModule-сборке.

Сначала проверяется ручное подключение стилей, затем эти imports удаляются и выполняется
настоящий `ng add @prizm-ui/install` для standalone и NgModule entrypoints. После него
повторяются clean npm ci, Node-инструменты, обе production-сборки и браузерные сценарии.
Установленные Nx CLI запускают генератор версии и nx-mv с настоящими файлами и formatter;
AST helpers обрабатывают TypeScript и мигрируют HTML. Моки этих пакетов не используются.

## Найденные и исправленные ошибки упаковки

1. LESS/CSS в components, theme, icons и flag-icons присутствовали в архиве, но были
   недоступны современному resolver из-за package exports. Добавлены `./src/styles/*`
   exports с сохранением прежних путей и основных JS/type exports.
2. AST компилировался в CommonJS перед ng-packagr, поэтому установленный FESM `.mjs`
   содержал require-вызовы, неработающие в ESM Node. Компиляция библиотеки переведена
   на ES2022. Публичный API сохранён; установщик остаётся отдельным CommonJS-пакетом.
3. ng add внедрял пустой `PrizmUiRootModule`. Этот eager import переносил общий FESM
   компонентов в main и увеличивал initial bundle до 1.15 MB, превышая исходный budget.
   Установщик больше не добавляет пустой root module. Его публичный экспорт сохранён
   для существующих приложений; styles, fonts и dependencies устанавливаются по-прежнему.
   Проверки standalone/NgModule и повторного запуска обновлены, budget не увеличен.

## Воспроизводимые команды

```sh
npm ci --strict-peer-deps --no-audit --no-fund
npx playwright install chromium
npm run ci:verify
npm run ci:browser
npm run ci:consumer
```

Consumer runner проверяет типы собственных browser tests. Его исходники и fixture templates
находятся в `tools/angular-migration/consumer`. Временные архивы, приложение и подробные
результаты команд доступны по путям из `dist/consumer-state.json`; они не коммитятся.
По умолчанию каждый запуск создаёт новое приложение. `--phase=prepare` предназначен
для диагностики установки, а `--phase=validate` — для первого продолжения подготовленного
приложения; повторная проверка уже настроенного ng add приложения требует нового полного запуска.

Workflow Angular 22 дополнен этим же consumer шагом. Он выполняет сборки и тесты с
contents:read, без сохранения checkout credentials, npm publish и Deploy. Локальные
результаты ниже не подменяют статус hosted CI: облачный результат проверяется отдельно
по SHA опубликованной ветки в GitHub Actions.

## Результаты

| Проверка                                    | Результат                                              |
| ------------------------------------------- | ------------------------------------------------------ |
| Строгая установка root из lock-файла        | Успешно                                                |
| Production build SDK и документации         | 16 проектов                                            |
| Аудит пакетов                               | 14 пакетов, 1839 export entries                        |
| Jest                                        | 370 успешно, 17 прежних пропусков, 119 успешных suites |
| Native schematic tests                      | 6 успешно, без пропусков                               |
| Lint                                        | 20 проектов                                            |
| Browser runner type checks                  | Playwright и Cypress успешно                           |
| Документация, Chromium                      | 163 сценария                                           |
| Отдельное приложение, Vitest                | 2 успешно                                              |
| Отдельное приложение, Chromium до ng add    | 18 успешно: 9 × 2 режима                               |
| Отдельное приложение, Chromium после ng add | 20 успешно: 10 × 2 режима                              |
| Production build потребителя                | 4 успешно: 2 режима до и после ng add                  |
| Реальные ng add, Nx CLI, AST helpers        | Успешно                                                |
| Workflow syntax                             | actionlint успешно                                     |

Браузерные проверки потребителя проверяют lazy navigation, формы и disabled/Space,
text/date popup, заголовки и идентичность строк таблицы, dialog/Escape/возврат фокуса,
навигацию, темы, fonts, lazy icons/flags, accordion, реальный canvas chart и query-builder.
Строгий fixture отклоняет pageerror, console.error и неуспешные локальные HTTP-ответы.
После ng add дополнительно проверяется скопированный font asset. Это 20 разных browser
cases и 38 исполнений в двух фазах; новых skipped tests нет.

Initial bundles ручной установки: 369.48 kB zoneless / 411.17 kB ZoneJS;
после ng add: 419.34 / 461.03 kB. Обе конфигурации остаются в исходном warning budget.
Проверенные команды, хеши логов и аудит установки:
[stage-7.json](checkpoints/stage-7.json).
Архивы и их integrity: [stage-7-packages.json](checkpoints/stage-7-packages.json).

## Ограничения

Для свежего consumer нужен тот же scoped override Angular build WASM, который уже
зафиксирован в root на этапе 3. `@oxc-parser/binding-wasm32-wasi@0.158.0` запрашивает
alpha `@emnapi/core`, несовместимую с peer range `@napi-rs/wasm-runtime@1.2.7`.
Fixture переносит только имеющийся override этого пакета:

```json
{
  "overrides": {
    "@oxc-parser/binding-wasm32-wasi": {
      "@emnapi/core": "2.0.0-beta.3",
      "@emnapi/runtime": "2.0.0-beta.3"
    }
  }
}
```

Установка выполняется с strict peers, без force/legacy-peer-deps и ручной правки
node_modules. Это известное ограничение внешнего build toolchain; установка неизменённого
CLI manifest без override здесь не заявляется. Bootstrap и change detection Angular 22
используют стандартные настройки, compiler checks усилены относительно CLI scaffold.

CommonJS warning G2 и прежние предупреждения документации остаются. Восемь root test targets
пока пустые; passWithNoTests не считается покрытием. Сохраняются явно описанные на этапе 4
legacy animation exports, Taiga UI animation dependency и reflection fallback.
Проверен Chromium, а не все браузеры/SSR и все комбинации компонентов. Версия 5.8.0 у локальных
архивов не означает публикацию нового Angular 22 release. Полное пользовательское руководство,
итоговый PR и выпуск остаются отдельным этапом 8 после проверки пользователя.
