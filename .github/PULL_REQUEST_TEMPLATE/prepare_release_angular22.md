## Релиз Angular 22 — NEW_VERSION

Рабочий репозиторий: [ifmalex/Prizm.-2025-03-21](https://github.com/ifmalex/Prizm.-2025-03-21).
Пакеты новой линии пока не опубликованы; локальный номер 5.8.0 не является новым релизом.

### Изменения

- Новое поведение и исправления:
- Изменения публичного API и действия для потребителей:
- Deprecated API и известные ограничения:

### Проверка перед выпуском

- [ ] Согласованы новая версия, internal peer ranges, registry и dist-tag.
- [ ] Manifest и lock-файл обновлены согласованно; changelog и руководство соответствуют версии.
- [ ] `npm ci --strict-peer-deps` и `npm run ci:verify` проходят.
- [ ] `npm run ci:browser` проходит в Chromium, Firefox и WebKit.
- [ ] `npm run ci:consumer` проверяет 14 tarballs, настоящий ng add, CSR и SSR/hydration.
- [ ] Облачная матрица Ubuntu, Windows и macOS успешна на окончательном коммите PR.
- [ ] Проверено, что CI не публикует npm и не выполняет Deploy.
- [ ] Публикация или canary отдельно разрешены; описан способ отката.

Legacy Angular 14–18 и шаблоны прежних релизов остаются в `codex/legacy-angular14-18` и истории Git.
