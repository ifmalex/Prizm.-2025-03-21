# Этап 17.1. Подготовка компонентов к Taiga UI 5

После [этапа 16](stage-16-animations.md) сохраняем все 20 триггеров до следующего
согласованного мажорного релиза. На первом шаге обновлены только обращения к Web APIs
в компонентах и их тестах. Рабочие версии остаются прежними — Taiga UI 4.111.0
и Web APIs 4.14.0. Lock-файл и условия установки SDK не меняются.

## Что удалось перенести без обновления зависимостей

В Web APIs 4.14.0 старые и новые имена в каждой паре указывают на один объект.
Это проверено сравнением по ссылке в установленных пакетах. Существующие
переопределения провайдеров сохраняют действие в пределах одной копии пакета.

| Пакет | Прежнее имя | Новое имя |
| --- | --- | --- |
| common | ANIMATION_FRAME | WA_ANIMATION_FRAME |
| common | CSS | WA_CSS |
| common | NAVIGATOR | WA_NAVIGATOR |
| common | USER_AGENT | WA_USER_AGENT |
| common | WINDOW | WA_WINDOW |
| resize-observer | RESIZE_OBSERVER_SUPPORT | WA_RESIZE_OBSERVER_SUPPORT |
| resize-observer | RESIZE_OPTION_BOX | WA_RESIZE_OPTION_BOX |
| resize-observer | ResizeObserverService | WaResizeObserverService |
| intersection-observer | INTERSECTION_ROOT_MARGIN | WA_INTERSECTION_ROOT_MARGIN |

[Тест провайдеров таблицы](../../libs/components/src/lib/components/table/providers/table.providers.spec.ts)
проверяет отдельные значения отступов таблицы, её заголовка и родительского
инжектора. Проверка сервиса изменения размера по-прежнему охватывает работу
без ResizeObserver и освобождение подписки.

## Контрольная проверка с Web APIs 5

В отдельной копии использован согласованный набор зависимостей
[этапа 15](stage-15-taiga.md) с Taiga UI 5.38.0 и Web APIs 5.5.0.
Для обоих замеров использованы одинаковые метаданные от рабочей сборки.
Команда проверки типов — `npx --no-install tsc -p apps/doc/tsconfig.app.json --pretty false --noEmit`.

| Каталог | Ошибок до | Ошибок после |
| --- | ---: | ---: |
| libs/components | 34 | 3 |
| libs/doc | 34 | 34 |
| apps/doc | 6 | 6 |

Это сравнение типов, оно не подтверждает работоспособность документации на Taiga UI 5.
Оставшиеся три ошибки компонентов связаны с IntersectionObserverService
в table.directive.ts, thead.directive.ts и table.providers.ts. В пакетах
4.14.0 и 4.15.0 ещё нет WaIntersectionObserverService. При смене основной версии
перенести все три обращения вместе, чтобы сервис зарегистрировали и запросили
по одному токену. Затем проверить таблицу в приложении из архивов, включая
прокрутку, закреплённый заголовок и работу после SSR.

Для рабочей ветки запустить `npm run ci:verify` и `npm run ci:consumer`.
Следующие шаги по стилям, шаблонам и зависимостям документации описаны
в [плане миграции Taiga UI](stage-15-taiga.md).
