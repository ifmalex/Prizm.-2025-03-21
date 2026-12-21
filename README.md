# Prizm Forge

Prizm Forge is an independently maintained fork of [Prizm](https://github.com/zyfra/Prizm).

[Аккордник](https://ifmalex.github.io/Prizm.-2025-03-21/accordnik/) · [Documentation](https://ifmalex.github.io/Prizm.-2025-03-21/) · [Migration guide](docs/angular-migration/GUIDE.md) · [Completion status](docs/angular-migration/STATUS.md)

This fork targets **Angular/CDK 22.3.2**, CLI 22.3.0, Nx 24.1.1 and TypeScript 6.0.3,
with **Node 22.22.3 / npm 11.19.0**. Angular 14–18 is preserved separately in
`codex/legacy-angular14-18`.

**Stable release: [6.0.0](https://github.com/ifmalex/Prizm.-2025-03-21/releases/tag/v6.0.0).**
Download the 14 tgz archives, manifest.json and SHA256SUMS from Assets. Distribution uses GitHub Release, without npm publishing.
Installing 5.8.0 from npm does not install this branch. See the [release notes](docs/releases/6.0.0.md) and
[Angular 22 migration guide](docs/angular-migration/GUIDE.md) for local tarball installation,
standalone/zoneless and NgModule/ZoneJS bootstrap, styles, deprecated API and rollback.
The [migration plan](ANGULAR_MIGRATION_PLAN.md) and [handoff report](docs/angular-migration/stage-8-handoff.md)
record the completed stages. See the [compatibility fixes and verification](docs/angular-migration/remediation-progress.md) for subsequent corrections and current checks.

```sh
npm ci --strict-peer-deps --no-audit --no-fund
npx playwright install chromium firefox webkit
npm run ci:verify
npm run ci:browser
npm run ci:consumer
```

For release verification after `ci:verify`, run `npm run ci:release`. It checks the selected
version and tests the exact archives that the separate release workflow publishes after main CI succeeds.

The [Angular 22 examples](docs/angular-migration/stage-14-examples.md) include Cron, Accordion and a downloadable project built with GitHub Release packages.

For the fork's GitHub Pages build, run `npm run build:pages` followed by `npm run test:pages`.
The separate Pages workflow checks pull requests and deploys main; Pages is enabled with
**Source: GitHub Actions**. See [publication history](docs/angular-migration/stage-9-publication.md).

These commands build and verify this checkout without npm publishing or Deploy.
`ci:consumer` installs 14 local archives into a temporary Angular 22 application and tests
manual setup, ng add, generators, both change-detection modes and SSR/hydration. It uses the documented
scoped WASM build dependency override. Run `npm start` for the application-builder documentation app.
The verification workflow runs on Ubuntu, Windows and macOS; see the
[completion status](docs/angular-migration/STATUS.md) for release evidence, coverage limits and follow-up work.

<div id="header" align="center">
  <img src="https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExand3eG8wMmVidjNrZmNoeWpwcDJlcmlkNW5hMTN4YTlpODc0bjc2aCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/9tUN2jZS0mQkdR0AEl/giphy.gif" width="256"/>
</div>

- About: [prizm.zyfra.com](http://prizm.zyfra.com/)
- Upstream documentation for previously published versions: [prizm.site](http://prizm.site/) & [GitBook](https://prizmds.gitbook.io/documentation)
- Figma: [Community](https://www.figma.com/community/file/1156311020501452261/prizm-omponent-base-5-0)
- Current Angular 22 fork: [ifmalex/Prizm.-2025-03-21](https://github.com/ifmalex/Prizm.-2025-03-21)
- Original project: [zyfra/Prizm](https://github.com/zyfra/Prizm)

## Community

- Your ideas are very welcome in Github issues or discussions

- Join [PRIZM News](https://t.me/prizmdesign) Telegram chanel

- Chat join [Prizm Community](https://t.me/prizmcom) Telegram group

# Libraries

```
@prizm-ui/core

@prizm-ui/components

@prizm-ui/helpers

@prizm-ui/icons

@prizm-ui/flag-icons
```

### Published release installation (not this Angular 22 branch):

You can easily install Prizm UI using Angular CLI by running the following command:

`ng add @prizm-ui/install`

### Manual install:

**Required** > Install theme and core:

```
npm i @prizm-ui/core
npm i @prizm-ui/theme
```

**Optional** > Install helpers:

```
npm i @prizm-ui/helpers
```

**Optional** > Install components:

```
npm i @prizm-ui/components
```

**Optional** > Install charts library:

```
npm i @prizm-ui/charts
```

### Styles and fonts

Merge these entries into `build.options` in angular.json, or let ng add configure them:

```json
{
  "assets": [
    {
      "glob": "**/*",
      "input": "node_modules/@prizm-ui/theme/src/styles/fonts",
      "output": "assets/prizm-ui/fonts"
    }
  ],
  "styles": [
    "node_modules/@prizm-ui/theme/src/styles/styles.less",
    "node_modules/@prizm-ui/components/src/styles/styles.less"
  ]
}
```

Alternatively, import the styles in your root styles.less; do not duplicate both methods:

```less
@import '@prizm-ui/theme/src/styles/styles.less';
@import '@prizm-ui/components/src/styles/styles.less';
```

For SVG icons, use `@prizm-ui/icons` and optionally `@prizm-ui/icons-loader` for lazy loading.
The [guide](docs/angular-migration/GUIDE.md) links to a tested example with SVG icons and flags.
Optional icon font styles are available at `@prizm-ui/icons/src/styles/styles.less`.
The old component icon fonts remain deprecated at
`@prizm-ui/components/src/styles/icons/icons.less` and `icons-16/icons-16.less`.

# Thanks to

🔹 This is a library for one of the best Angular frameworks. Thanks to [Angular team](https://github.com/angular)

🔹 Our **docs** are based on [Taiga UI](https://github.com/taiga-family/taiga-ui/blob/main/projects/addon-doc/README.md). All Taiga UI packages are covered by Apache 2.0 (read more [here](https://github.com/taiga-family/taiga-ui/blob/main/LICENSE)). Thanks to [Taiga UI](https://github.com/taiga-family/taiga-ui)

🔹 We use nrwl nx as monorepo. Thanks to [Nrwl team](https://github.com/nrwl)

🔹 Our charts library are base on AntV G2Plot. Thanks to [AntV G2Plot](https://github.com/antvis/G2Plot)

🔹 Also we want to give thanks to all the following

- [husky](https://github.com/typicode/husky)
- [ngx-markdown](https://github.com/jfcere/ngx-markdown)
- [ngx-mask](https://github.com/JsDaddy/ngx-mask)
- [primeng](https://github.com/primefaces/primeng)
- [ng-web-apis](https://www.npmjs.com/package/@ng-web-apis/common)
- [fantasticon](https://github.com/tancredi/fantasticon)
- [clibpboar.js](https://github.com/zenorocha/clipboard.js)
- [date-fns](https://github.com/date-fns/date-fns)
- [rxjs](https://github.com/ReactiveX/rxjs)
- [svg-icons-builder](https://github.com/angular-extensions/svg-icons-builder)
- [jest](https://github.com/facebook/jest)
- [lodash](https://github.com/lodash/lodash)
- [playwright](https://github.com/microsoft/playwright)
- [highlight](https://github.com/highlightjs/highlight.js/)
- [highlightjs-line-numbers](https://github.com/wcoder/highlightjs-line-numbers.js/)
- [postcss](https://github.com/postcss/postcss)
- [prettier](https://github.com/prettier/prettier)
- [pretty-quick](https://github.com/azz/pretty-quick)
- [eslint](https://github.com/eslint/eslint)
- [svg-to-ts](https://github.com/kreuzerk/svg-to-ts)
- [typescript](https://github.com/microsoft/TypeScript)
- [commitlint](https://github.com/conventional-changelog/commitlint)

# Contributors

See our [CONTRIBUTING.md](/CONTRIBUTING.md) guide.

<a href="https://github.com/zyfra/Prizm/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=zyfra/Prizm" />
</a>

# License

- You are welcome to utilize our library in both commercial and personal projects.

- The Prizm UI packages are licensed under the MIT [License](https://github.com/zyfra/Prizm/blob/main/LICENSE).

- Read more about this license [here](https://opensource.org/license/mit/)
