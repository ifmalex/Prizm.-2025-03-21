# Этап 9: подготовка выпуска и размещение документации

**Завершён 20 декабря 2026 года.** Подготовка принята в PR №5–7; сайт работает на GitHub Pages.
[Финальный build/deploy выпуска](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/50634901814)
успешен. Публикация выбранного GitHub Release затем завершена на [этапе 10](stage-10-release.md).
Общий результат и дальнейшие задачи — [STATUS](STATUS.md).

**Обновление 20 декабря 2026 года:** пользователь выбрал название **Prizm Forge** и включил
GitHub Pages с Source: GitHub Actions. [Первое размещение, attempt 2](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/50593727985/attempts/2)
успешно; корень сайта и прямая ссылка components/input возвращают HTTP 200.
Адрес: <https://ifmalex.github.io/Prizm.-2025-03-21/>. Ниже сохранена история подготовки и
отложенного включения. Публикация npm не является следствием размещения документации.

Начат 18 декабря 2026 года от main `dd6219f04ea86efddae481249e4c48563659011e` после
принятия PR №4. Пользователь разрешил следующий этап, необходимые слияния и deploy.
Площадка документации выбрана явно: GitHub Pages текущего форка.
Предыдущие восемь этапов и исправления R1–R7 сохраняют свои контрольные точки.

## GitHub Pages

Целевой адрес: <https://ifmalex.github.io/Prizm.-2025-03-21/>.
Workflow `.github/workflows/pages.yml` отделён от read-only `angular22.yml`.
В pull request выполняются build и browser smoke без upload/deploy. Только main может
загрузить Pages artifact и выполнить deploy через environment `github-pages` с pages:write/OIDC.
Используемые actions закреплены полными commit SHA, npm публикации в workflow нет.

`npm run build:pages` собирает application builder с base href `/Prizm.-2025-03-21/`.
Для каждого объявленного lazy route создаётся свой index.html: прямые ссылки и перезагрузка
работают на статическом хостинге с HTTP 200. Это входные CSR HTML, не server-side rendering.
Неизвестный URL сохраняет HTTP 404. Строгий локальный server не имеет SPA fallback;
обычный сервер e2e такой дефект размещения скрывал бы.

Исправлены выходящие за base path ссылки `../assets` в четырёх grid-компонентах.
Чужой счётчик Yandex.Metrika удалён из HTML форка. Fonts/CSS/JS/icons обслуживаются внутри
репозитория. Два root-absolute icon font location imports документации заменены на собственные
font-face через builder: он копирует и хеширует WOFF2 в media с правильным base path.
Публичные сгенерированные CSS пакета icons не меняются; компонентные API сохраняются.

## История первоначального включения

До первого размещения требовалась настройка владельца репозитория:
Settings → Pages → Build and deployment → Source: **GitHub Actions**.
GitHub connector не предоставляет операцию изменения Pages settings. Официальный
[configure-pages](https://github.com/actions/configure-pages/blob/45bfe0192ca1faeb007ade9deae92b16b8254a0d/action.yml)
требует отдельный token с admin/Pages permissions для enablement; обычный GITHUB_TOKEN
не включает ранее выключенный сайт. Workflow не обходит это требование и не запрашивает PAT.
Сначала включение было отложено; 20 декабря владелец включил Pages.
При выключенном сайте build проверяет artifact,
записывает явное deferred-сообщение в summary, а deploy job пропускается. API ошибки при проверке
metadata считаются ошибками, не маскируются как выключенный hosting.
После включения Pages можно повторить build job вместе с зависимым deploy через
[GitHub job rerun API](https://docs.github.com/en/rest/actions/workflow-runs#re-run-a-job-from-a-workflow-run)
или Run workflow на main. Это не требует нового product commit.
Критерий приёмки — успешный deploy и проверка публичного URL — выполнен; ссылки приведены выше.

## Release archives

Последующее решение от 20 декабря: GitHub Release, prerelease `6.0.0-forge.0`, без npm.
Актуальные версии и завершённый процесс выпуска описаны в [этапе 10](stage-10-release.md).

Source manifests и root/lock теперь используют `6.0.0-forge.0`; internal peers согласованы.
Исторический npm 5.8.0 не является этой Angular 22 линией. Registry и dist-tag для GitHub Release не нужны.
`release:pack` и `release:check` не публикуют npm и не выбирают номер автоматически.

Для следующего выпуска после выбора новой версии X нужно согласованно обновить root package.json/lock, все 14 source manifests
и внутренние dependencies/peers, затем заново собрать и проверить библиотеки:

```sh
npm run ci:verify
npm run release:pack -- --version=X
npm run release:check -- --version=X --manifest=dist/release/X/manifest.json
npm run ci:consumer -- --manifest=dist/release/X/manifest.json
```

X — фактически согласованная новая версия, а не буквальное имя. Старую 5.8.0 использовать нельзя.
Для prerelease внутренние peers должны явно принимать именно эту prerelease линию: `^5.8.0`
и стабильный `^6.0.0` не подходят для `6.0.0-next.0` (это пример из unit fixtures, не выбранный релиз).
Минимальная версия internal range должна совпадать с выпускаемой; точная версия подходит для canary.

Проверка сопоставляет source и built manifests, проверяет содержимое каждого gzip/tar, identity,
версию и internal peers, наличие файлов exports/types/collection внутри архива,
npm SHA512 integrity/SHA1, portable filenames и SHA256SUMS.
Все 14 пакетов объявляют `license: MIT`. Общая упаковка consumer/release копирует корневой
`LICENSE` в каждый dist package до `npm pack`; release gate читает именно архив и требует
полного совпадения текста с корневым файлом, включая уведомления исходных правообладателей.
Отсутствующий или изменённый текст отклоняется даже при корректных checksums.
Дубликаты, неполный набор, stale lock или повреждённые архивы останавливают выпуск.
`manifest.json` переносится вместе с 14 tgz и SHA256SUMS; он не содержит путей checkout.
Consumer принимает эти же архивы без повторной упаковки и проверяет их integrity после настоящего
ng add, CSR/SSR сборки, hydration и browser сценариев без source aliases/symlinks.
Обычный `ci:consumer` продолжает сам упаковывать текущую рабочую сборку.

## Проверки и границы

Native regression tests проверяют static route preparation и release gates, включая
отрицательные сценарии. На контрольной точке этапа 9 локально прошли 19 native tests
и 21 browser test в Chromium/Firefox/WebKit:
каждый браузер проверяет HTTP 200 всех 125 маршрутов и шесть сценариев загрузки/reload/assets.
Финальные hosted результаты, успешный deploy и публичная проверка приведены в [STATUS](STATUS.md).
Локальная сборка отдельно не подменяет hosted evidence.

Для отката сайта используйте отдельный revert PR и повторный workflow main. Нельзя публиковать
старую Angular 18 конфигурацию Firebase или изменять upstream project ради отката форка.
Публикационная часть R7 завершена выбранным GitHub Release `6.0.0-forge.0`: финальные архивы
проверены consumer в CI и повторно скачаны из публичного выпуска. Это подтверждение prerelease,
а не стабильной версии или публикации npm.
