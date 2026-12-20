# Этап 10: GitHub Release Prizm Forge

**Завершён 20 декабря 2026 года.** [Prerelease 6.0.0-forge.0](https://github.com/ifmalex/Prizm.-2025-03-21/releases/tag/v6.0.0-forge.0)
опубликован из commit `b3e4d60685b7d3bdae52d9a2c2904e1b2599569d`.
Приняты [PR №8](https://github.com/ifmalex/Prizm.-2025-03-21/pull/8) и
[PR №9](https://github.com/ifmalex/Prizm.-2025-03-21/pull/9).
[Main matrix](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/50634901827) и
[publisher](https://github.com/ifmalex/Prizm.-2025-03-21/actions/runs/50641079217) завершились успешно.
Все 16 публичных файлов повторно скачаны и проверены. Source/runs/assets — в
[контрольной точке](checkpoints/release-6.0.0-forge.0.json); текущий итог и дальнейшая работа — [STATUS](STATUS.md).

20 декабря 2026 года пользователь выбрал GitHub Release с архивами вместо npm.
Работа начата от main `8ac4cf26f3e07e6ff6ab5002c8fe5d2922e199de` после принятого PR №7.

Выбран первый prerelease `6.0.0-forge.0`, tag `v6.0.0-forge.0`.
Root/lock, все 14 manifests и internal dependencies/peers используют одну версию.
Scope и API сохраняются: скачиваемые пакеты называются `@prizm-ui/*`, в npm они не публикуются.
Hardcoded 5.8.0 в installer/tooling fixtures заменены фактической версией проверяемого пакета.

## Проверка тех же архивов

После `ci:verify` и browser checks команда `npm run ci:release` выполняет `release:pack`,
`release:check` и `ci:consumer --manifest=...` без повторной упаковки.
Все три ОС проверяют свои реальные archives; Ubuntu сохраняет свой проверенный набор как
run-scoped artifact `prizm-forge-release` на семь дней. Read-only workflow не публикует релиз.

## Публикация

Отдельный `.github/workflows/release.yml` реагирует на завершение `Angular 22 checks`.
Job разрешён только успешному push main этого форка, не PR и не upstream.
Checkout закреплён на проверенном SHA; event и API metadata дополнительно сверяются скриптом.
Из этого же run скачивается artifact. Повторно проверяются source versions, manifest,
содержимое tgz, исходный LICENSE, exports, peers и SHA256SUMS.

Только publish job получает contents:write; npm-токен, npm organization и Deploy ему не нужны.
Tag закрепляется на проверенном commit. Сначала создаётся draft, загружаются 16 assets,
затем каждый asset скачивается и побайтно сравнивается с проверенным файлом. Только после этого
draft становится публичным prerelease. Коллизия tag или несовпадение bytes останавливает выпуск.
Повторный запуск может продолжить частичный draft того же SHA без перезаписи assets;
уже опубликованная версия остаётся неизменной. Следующий выпуск требует новой версии config/root/packages.

Для повтора используйте rerun publish job того же успешного main run; при истечении artifact
нужно повторить исходный CI. Для `6.0.0-forge.0` реальный workflow уже завершён;
подробные результаты и публичная release URL зафиксированы в PR №8 и контрольной точке.
Следующий стабильный выпуск требует отдельной обкатки и проверки новых архивов, а не переименования этого tag.
