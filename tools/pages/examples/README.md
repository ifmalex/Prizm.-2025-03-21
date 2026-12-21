# Примеры Prizm Forge 6.0.0 на Angular 22

В каталоге с package.json используйте Node.js 22.22.3 и npm 11.19.0.

```sh
npm run vendor:fetch
npm ci --strict-peer-deps
npm run verify:packages
npm start
```

Откройте http://localhost:4200/. Для production-сборки выполните `npm run build`.
Сценарий vendor:fetch получает архивы из GitHub Release v6.0.0 и сверяет SHA-256.
Для первой установки нужен доступ к GitHub и реестру npm.

Измените HTML или TypeScript в src. Оба примера используют NgModule,
а корневой standalone-компонент запускается через bootstrapApplication.
