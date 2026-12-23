# Переход на Prizm Forge для Angular 22

Руководство для новой линии форка `ifmalex/Prizm.-2025-03-21`, обновлено 20 декабря 2026 года.
Итог, доказательства выпуска и дальнейшая работа: [STATUS](STATUS.md).
Angular 22 пакеты распространяются как GitHub Release archives версии `6.0.0`, без npm.
Релиз [опубликован](https://github.com/ifmalex/Prizm.-2025-03-21/releases/tag/v6.0.0)
после успешной main CI. [Описание выпуска](../releases/6.0.0.md).
`ng add @prizm-ui/install` без локального
архива устанавливает опубликованный пакет из registry и не является способом получить эту ветку.

## Поддерживаемая линия и окружение

| Область             | Проверенная версия / режим                            |
| ------------------- | ----------------------------------------------------- |
| Angular / CDK       | 22.3.2                                                |
| CLI / Angular build | 22.3.0                                                |
| Nx / @nx/devkit     | 24.1.1                                                |
| TypeScript          | 6.0.3                                                 |
| Node / npm          | 22.22.3 / 11.19.0                                     |
| RxJS / ZoneJS       | 7.8.1 / 0.15.1                                        |
| Потребитель         | standalone/zoneless; NgModule/ZoneJS; SSR/hydration    |
| Браузерные проверки | Chromium, Firefox, WebKit / Playwright 1.65.2          |

Peer ranges некоторых пакетов шире проверенной patch-версии; это не подтверждает тестирование
каждой Angular 22.x. Angular 14–18 сохранён отдельно в `codex/legacy-angular14-18` на
`46ea28acebd3a3cd3850a7cc7042107683930210`; повторная проверка всей старой матрицы не заявляется.
Angular 19–21 были промежуточными контрольными точками миграции, а не новой матрицей выпуска.

## Проверить SDK из исходников

В checkout `v6.0.0`, с указанными Node/npm (main может содержать последующие изменения):

```sh
npm ci --strict-peer-deps --no-audit --no-fund
npx playwright install chromium firefox webkit
npm run ci:verify
npm run ci:browser
npm run ci:consumer
```

`ci:verify` собирает все 14 распространяемых пакетов и production-документацию
(16 build targets), проверяет exports, unit-тесты, lint и типы браузерных runners.
`ci:browser` проверяет документацию. `ci:consumer` выполняет полный проверенный сценарий установки:

1. Создаёт 14 локальных tarball через `npm pack --ignore-scripts`.
2. Создаёт CLI-приложение вне монорепозитория, устанавливает архивы через `file:` dependencies,
   без aliases и symlink на `libs`. Использует strict TypeScript/templates и skipLibCheck=false.
3. Проверяет ручное подключение стилей, lazy routes, оба режима bootstrap, SSR/hydration, production builds,
   формы и прочие компоненты, Nx CLI и AST helpers из установленного пакета.
4. Удаляет ручные imports стилей и выполняет настоящий ng add для standalone и NgModule.
5. Выполняет чистый npm ci, повторные сборки и browser tests. Сверяет integrity установленных
   пакетов с архивами; после ng add временный installer удалён, остаётся 13 пакетов.

Пути к приложению и архивам, команды и их результаты записываются в
`dist/consumer-state.json`. Каждый полный запуск создаёт новое приложение. Его можно открыть
как самостоятельный Angular workspace; каталог не удаляется runner автоматически.
Для запуска документации форка используйте `npm start` в checkout.

CI выполняет эту матрицу на Ubuntu, Windows и macOS. Завершённые проверки выпуска и
их границы перечислены в [STATUS](STATUS.md).
Во время работы consumer runner не изменяйте его `node_modules` и не пересобирайте каталог,
который в данный момент обслуживает браузерные тесты.

Для проверки будущего выпуска после build используется `npm run ci:release`: упаковка,
проверка и consumer на одном наборе архивов. Команда требует пустой выходной каталог
`dist/release/<version>` и не перезаписывает существующие архивы. Повторно проверить сохранённые
архивы из SDK checkout можно без повторной упаковки:

```sh
npm run release:check -- --version=6.0.0 --manifest=dist/release/6.0.0/manifest.json
npm run ci:consumer -- --manifest=dist/release/6.0.0/manifest.json
```

## Установить опубликованные архивы

Скачайте из [Assets выпуска](https://github.com/ifmalex/Prizm.-2025-03-21/releases/tag/v6.0.0)
все 14 `.tgz`, `manifest.json` и `SHA256SUMS` в один каталог, например `vendor/prizm-forge`.
Автоматические Source code archives содержат исходники; собранные библиотеки — отдельные `.tgz`.
Если используется GitHub CLI, все assets скачиваются командой:

```sh
gh release download v6.0.0 --repo ifmalex/Prizm.-2025-03-21 --dir vendor/prizm-forge
```

Из каталога архивов проверьте `sha256sum -c SHA256SUMS`, на macOS — `shasum -a 256 -c SHA256SUMS`.
На Windows можно сверить каждый файл через PowerShell `Get-FileHash -Algorithm SHA256` со значением
из SHA256SUMS. Номер версии всех архивов должен быть `6.0.0`; не смешивайте наборы выпусков.
Npm-организация и npm-токен не требуются.

При самостоятельной сборке сохранить development archives после build можно так:

```sh
node tools/angular-migration/consumer/pack.cjs /absolute/path/prizm-tarballs
```

Release manifest содержит portable filenames, версии и integrity; development manifest может
содержать абсолютные пути. Код ниже поддерживает оба варианта, разрешая путь относительно manifest.
Для собственного приложения, уже обновлённого до указанного Angular 22, используйте архивы выбранного
выпуска вместо registry-версии.
Удобный способ подключить тот же полный набор пакетов без угадывания имён архивов:

```sh
# Выполняется из корня вашего Angular 22 приложения.
node - /absolute/path/prizm-tarballs/manifest.json <<'NODE'
const fs = require('node:fs');
const path = require('node:path');
const manifestFile = path.resolve(process.argv[2]);
const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.dependencies ||= {};
for (const item of manifest)
  pkg.dependencies[item.name] = 'file:' + path.resolve(path.dirname(manifestFile), item.filename);
Object.assign(pkg.dependencies, {
  '@angular/cdk': '22.3.2',
  '@angular/animations': '22.3.2',
  rxjs: '7.8.1',
  'zone.js': '0.15.1',
});
pkg.devDependencies ||= {};
Object.assign(pkg.devDependencies, { nx: '24.1.1', '@nx/devkit': '24.1.1', typescript: '6.0.3' });
pkg.overrides ||= {};
pkg.overrides['@oxc-parser/binding-wasm32-wasi'] = {
  '@emnapi/core': '2.0.0-beta.3',
  '@emnapi/runtime': '2.0.0-beta.3',
};
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
NODE
npm install --strict-peer-deps --no-audit --no-fund
npx --no-install ng add @prizm-ui/install --skip-confirmation --project=YOUR_PROJECT --install-icons=true
```

Замените абсолютный путь и `YOUR_PROJECT` на свои значения. Пример устанавливает все 14 пакетов,
включая инструменты; минимальному приложению не нужны Nx/AST пакеты, если оно их не использует.
Остальные Angular packages и CLI/build предварительно должны соответствовать таблице версий.
Сохраните изменения приложения перед ng add: он добавляет dependencies, global styles и fonts assets,
удаляет временный `@prizm-ui/install`, но не переписывает вашу бизнес-логику.
Если у вас уже есть overrides этого пакета, сначала согласуйте их с приведённым исправлением.
Архивы должны оставаться доступными при последующем npm ci; перенесите их вместе с file: путями,
если каталог проекта или CI отличается. Это установка из выбранных архивов, без npm publication.

### Известная несовместимость build dependency

Scoped override выше совпадает с проверенным root override. Он исправляет конфликт
optional WASM peer: `@oxc-parser/binding-wasm32-wasi@0.158.0` запрашивает alpha `@emnapi/core`,
которую не принимает `@napi-rs/wasm-runtime@1.2.7`. Без него чистая strict-установка
этого toolchain без lock-файла завершилась ERESOLVE даже при обновлении Angular Build до 22.3.2.
См. [результаты этапа 17.6 и команду повторной проверки](stage-17-6-wasm.md). Не используйте force/legacy-peer-deps и не правьте
node_modules. Удалять override следует после отдельной проверки исправленного upstream toolchain.

## Ручное подключение стилей и компонентов

ng add уже добавляет theme/components styles и fonts assets; не дублируйте их вручную.
Альтернатива ng add — imports в вашем `styles.less`:

```less
@import '@prizm-ui/theme/src/styles/styles.less';
@import '@prizm-ui/components/src/styles/styles.less';
```

До миграции webpack-примеры использовали `~@prizm-ui/...`; для нового application builder
уберите `~`. Для варианта со списком `angular.json` используйте существующие пути
`node_modules/@prizm-ui/theme/src/styles/styles.less` и
`node_modules/@prizm-ui/components/src/styles/styles.less`. Fonts assets копируются из theme:

```json
{
  "glob": "**/*",
  "input": "node_modules/@prizm-ui/theme/src/styles/fonts",
  "output": "assets/prizm-ui/fonts"
}
```

Это элемент массива `build.options.assets`, а не полный angular.json.
Путь `components/src/styles/fonts` из старых инструкций неверен. Package exports теперь
разрешают прежние пути `./src/styles/*` у theme, components, icons и flag-icons.
Для SVG icons используйте `PrizmIconsComponent` из `@prizm-ui/icons` и
`prizmIconsProvideLazyLoader()` из `@prizm-ui/icons-loader`; пример с flags, регистрацией и lazy loading находится в
[проверяемом consumer](../../tools/angular-migration/consumer/fixture/src/app/showcase.ts.template).
Дополнительные icon fonts: CSS находятся в `@prizm-ui/icons/src/styles/icons-base/`
и `icons-full/`; старого сегмента `@prizm-ui/icons/base/...` в имени пакета нет.

Минимальный standalone-компонент с Reactive Forms:

```ts
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PrizmCheckboxComponent } from '@prizm-ui/components';

@Component({
  selector: 'app-consumer',
  imports: [ReactiveFormsModule, PrizmCheckboxComponent],
  template: '<prizm-checkbox [formControl]="checked">Accept</prizm-checkbox>',
})
export class ConsumerComponent {
  readonly checked = new FormControl(false);
}
```

Этот же CVA проверяется программным изменением значения и disabled в consumer unit-тесте,
а Space/click и состояние формы — браузерным тестом. NgModule consumers могут импортировать
standalone-компоненты через `imports`, не помещая их в declarations.
Пустой `PrizmUiRootModule` остаётся доступен, но для установки не требуется: eager import
мешает разделению общего FESM на lazy chunks и увеличивает initial bundle.

## Обновление существующего приложения

Сначала сохраните исходный commit и lock-файл своего приложения. Обновляйте Angular/CDK и
связанные build/test dependencies последовательно по major, следуя
[Angular Update Guide](https://angular.dev/update-guide). Не переносите root manifest SDK целиком
в приложение. История SDK и точные checkpoint/migration lists доступны в
[отчёте этапа 3](stage-3-upgrade.md).

### Bootstrap и change detection

Стандартный Angular 22 zoneless bootstrap не требует ZoneJS providers:

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
bootstrapApplication(App).catch(console.error);
```

Для существующего NgModule-приложения, которое сохраняет ZoneJS, вместо прежнего
`platformBrowserDynamic().bootstrapModule(AppModule)` используйте:

```ts
import 'zone.js';
import { provideZoneChangeDetection } from '@angular/core';
import { platformBrowser } from '@angular/platform-browser';
import { AppModule } from './app/app.module';

platformBrowser()
  .bootstrapModule(AppModule, { applicationProviders: [provideZoneChangeDetection()] })
  .catch(console.error);
```

ZoneJS должен загружаться один раз: через этот import либо polyfills. Удаляйте зависимость
`@angular/platform-browser-dynamic` только после удаления всех её imports в своём приложении.
Если нужен standalone bootstrap с ZoneJS, передайте `provideZoneChangeDetection()` в providers.

Angular 22 по умолчанию использует OnPush. В существующих компонентах, которым нужно прежнее
поведение, укажите `changeDetection: ChangeDetectionStrategy.Eager` явно; новая линия Prizm
сохраняет такое поведение документации. Примеры consumer проверены со стандартным change detection.
Для асинхронных изменений используйте signals, AsyncPipe или `markForCheck()`; наличие ZoneJS
не отменяет правила OnPush. Переход всего приложения на signals/standalone не обязателен.
Официальные рекомендации: [zoneless](https://angular.dev/guide/zoneless).

### Шаблоны и анимации

[Карта 20 устаревших триггеров и пример замены prizmFadeIn](stage-16-animations.md).

До: `*ngIf`, `*ngFor="let row of rows; trackBy: byId"`.
После: `@if (visible) { ... }`, `@for (row of rows; track row.id) { ... }`.
Официальная [миграция control flow](https://angular.dev/reference/migrations/control-flow)
доступна через `ng generate @angular/core:control-flow`; проверьте проекцию, refs и track expressions.
При изменении tracking key на месте @for может сохранить view, где NgFor пересоздавал её.
Для предсказуемого сброса состояния строки используйте immutable replacement и стабильные ключи.

Собственные активные animations Prizm переведены на CSS/Web Animations. Для новых анимаций
используйте [нативные CSS/animate.enter/animate.leave](https://angular.dev/guide/animations/migration).
Не удаляйте `@angular/animations` из приложения только по факту перехода Prizm: пакет пока нужен
сохранённым compatibility exports и Taiga UI документации. Свои legacy trigger usages и зависимости
мигрируйте отдельно; сохранение trigger export не означает, что он перестал быть deprecated.

### Инструменты и удалённые API

- `ComponentFactoryResolver`/`ComponentFactory` заменены публичным созданием компонентов;
  `InjectFlags` — объектом options DI. Прямой `ɵAnimationEngine` удалён.
- В новой линии нет Angular 14–18 overlays, их CI/publish/deploy и nxmv v18. Не накладывайте
  их на root Angular 22; прежний код находится в legacy-ветке.
- Nx 24 использует inferred tasks и flat ESLint; старые @nrwl executors не возвращать.
  Bootstrap Jest согласован с preset 17; VM modules включены только для AST-тестов.
- AST распространяется как ESM, installer — как Node/CommonJS. Для Node tools используйте
  проверенную Node 22.22.3; импорт из старого source alias не заменяет проверки установленного пакета.
- Селекторы, inputs/outputs, CSS variables и public exports Prizm сохранены целевым контрактом.
  Изменения поведения native animation cleanup и table colspan описаны в этапах 4–5.
  Гарантия отсутствия любой возможной разницы поведения не заявляется.

## Документация, доступность и SSR после исправлений

Документация использует `@angular/build:application`. `npm run build:doc`, `build:stats`,
`analyze`, `lint`, `lint:libs`, `test:doc` обращаются к существующим targets. Watch-режим
обновляет текстовые исходники примеров и метаданные; `?raw`/Webpack loaders не требуются.
Генерируемые `.raw.generated.ts` и `.doc-metadata.generated.ts` не коммитятся.
Добавляя новые SDK imports в документацию, выполните
`node tools/angular-migration/generate-doc-metadata.cjs --wire` и проверьте добавленные imports.
Эта служебная регистрация исключается из копируемых исходников примеров.

Live API использует публичный `reflectComponentType` и явно зарегистрированные метаданные
директив, включая aliases/signals и владельцев forwarded host outputs. Для внешней директивы
можно вызвать `prizmRegisterDocDirectiveMetadata` в коде документации. Чтение `ɵcmp`/`ɵdir`
и private CDK hooks в query-builder удалено. Динамическая связь drag/list использует публичные
`dropContainer`, `removeItem`, `addItem`, `enterPredicate`, `sortPredicate` и `cdkDropListHasAnchor`.

При DnD query-builder сохраняет место элемента публичным CDK anchor, пока он переносится
во вложенную область; после drop anchor удаляется. Условия и группы сортируются внутри
своих отдельных коллекций `ExpressionModel`: межколлекционный порядок модель не описывает.
Это удерживает вложенные drop regions на месте во время родительской сортировки.

Для icon actions задавайте `prizmActionLabel` либо явный `aria-label`. Словари English/Russian
можно частично переопределять через `PRIZM_ACTION_LABELS`; другие языки имеют English fallback.
Для пользовательских действий widget используйте `iconLabels`, для file upload — `action.ariaLabel`.
Названия должны описывать действие, например `Open settings` или `Play file`.
Исправлены связь label с native input, клавиатурная очистка поля и отдельная кнопка закрытия вкладки.

SSR consumer использует отдельные entry points и tsconfig с типами Node; клиент включает
`provideClientHydration(withEventReplay())`. Observers не запускаются на сервере, локализация
поддерживает отсутствие storage. Графики создаются через `afterNextRender`, поэтому `origin`
доступен после первого браузерного рендера; входные параметры до этого сохраняются и применяются
при создании графика. При доступе к `origin` из приложения также используйте `afterNextRender`.
Canvas рисуется в браузере; сервер отдаёт остальное содержимое и контейнер графика без DOM shims.

Старый Cypress runner и шаблонный plugin-e2e архивированы в legacy-ветке и истории Git.
Toast id/placement перенесены в Playwright; генераторы проверяются unit/native tests и из tarballs.

## Остаточные риски и границы проверки

| Остаток                                         | Статус и последствия                                                                                                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 20 публичных legacy animation triggers          | Deprecated, оставлены для совместимости; не использовать в новом коде. Удаление — отдельное несовместимое изменение.                                   |
| @angular/animations / Taiga UI 4                | Зависимость сохраняется; native animations Prizm не устраняют её полностью.                                                                            |
| Метаданные документации                         | Source registry и публичный API компонентов; новые внешние директивы требуют явной регистрации.                                                         |
| DnD query-builder                              | Публичные API CDK; сортировка, вложенный перенос, возврат и запрет циклов имеют regression coverage.                                                    |
| Builder документации                           | Application builder; собственная привязка к Webpack удалена.                                                                                           |
| WASM build peer override                        | Описанный выше внешний конфликт, strict install с точечным override.                                                                                   |
| Warnings и границы тестов                       | 17 ранее отключённых тестов восстановлены; в релизном Jest-прогоне 414 passed без skips. Пустые targets не считаются покрытием; CommonJS G2/CSS/bundle warnings остаются видимыми. |
| Матрица и a11y                                  | Три браузера, два CSR bootstrap и SSR consumer заданы в проверках; фактические результаты — в отчёте. Все сочетания компонентов и ручной screen reader review не заявляются. |
| Онлайн-примеры | [Этап 14](stage-14-examples.md). Cron и Accordion на Angular 22 с архивами GitHub Release 6.0.0. Старый экспорт StackBlitz для Angular 18 остаётся отключённым. |

Счётчик Яндекс.Метрики upstream удалён из HTML форка на этапе 9. В browser fixture сохранён
перехват его внешнего скрипта для изоляции старых сценариев; он не означает наличие production analytics.
Итоговые результаты — в [STATUS](STATUS.md). Исторические результаты:
[этап 5](stage-5-validation.md), [этап 6](stage-6-tooling-ci.md),
[этап 7](stage-7-consumers.md), [передача этапа 8](stage-8-handoff.md).

## Откат и последующие выпуски

Для отката собственного приложения восстановите его сохранённый commit и соответствующий
package-lock.json в отдельной ветке, выполните npm ci и прежние проверки приложения.
Не оставляйте lock новой Angular-линии с manifest старой версии. Для отката изменений SDK
используйте revert выбранных commits в отдельном PR; не переписывайте shared main и legacy branch.
`d1a7320` — контрольная точка перед этапами 7–8, а не возврат на Angular 18.
Для старой Angular-линии используйте отдельный checkout legacy-ветки.

Первый GitHub Release опубликован; выбранный канал не требует npm registry, scope или dist-tag.
Для следующей версии обновляйте release config, root/lock, все 14 manifests и internal peers,
release notes и инструкции вместе. Повторите проверки новых архивов; не перемещайте старый tag
и не заменяйте опубликованные assets. Переход на npm, если он потребуется позже, — отдельное решение
о scope, правах и dist-tag. Исторический npm 5.8.0 не является этой Angular 22 линией.

Проверочный workflow read-only; отдельные workflows уже выполняют Pages deploy и GitHub Release.
Upstream `zyfra/Prizm` не изменялся. [Обкатка и выпуск](STATUS.md) описаны отдельно.

## Hosting и выпуск форка

Старые Firebase project/targets относились к upstream `prizmui` и веткам Angular 14–18.
Они удалены из активной конфигурации Angular 22 вместе с `doc:deploy`; история и legacy-ветка их сохраняют.
Read-only workflow Angular 22 checks не публикует документацию. Отдельный `pages.yml` готовит
сайт текущего форка: [GitHub Pages](https://ifmalex.github.io/Prizm.-2025-03-21/).
Source: GitHub Actions уже включён владельцем, deploy и публичный URL проверены.
История первоначальной настройки сохранена в [этапе 9](stage-9-publication.md).

```sh
npm run build:pages
npm run test:pages
```

Сборка задаёт `/Prizm.-2025-03-21/`, создаёт реальные index.html для известных lazy routes
и 404.html для остальных URL. Это статические входные страницы CSR, а не SSR/prerender.
Browser smoke проверяет прямую загрузку, reload, стили/шрифты/изображения и работу input
на static server без SPA fallback в Chromium, Firefox и WebKit.
Счётчик аналитики upstream в документации форка не используется.

PR запускает только сборку и проверки сайта. На main настроенный Pages deploy работает автоматически.
Если hosting впоследствии выключить, workflow явно отложит deploy и запишет причину в summary;
после повторного включения можно повторить build job с зависимым deploy. Deploy использует
`github-pages` environment и минимальные pages/OIDC permissions. Процесс не публикует npm.
Итоговые ссылки на успешные runs — в [STATUS](STATUS.md), процесс GitHub Release — в [этапе 10](stage-10-release.md).
Шаблон release PR обновлён для Angular 22 и текущего форка; инструкции nx-mv v14–18 архивированы.
