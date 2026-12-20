'use strict';
const { Tree } = require('@angular-devkit/schematics');
const { it } = require('node:test');
const assert = require('node:assert/strict');
const { SchematicTestRunner } = require('@angular-devkit/schematics/testing');
const { join } = require('node:path');
const packageVersion = require('../package.json').version;
const runner = () =>
  new SchematicTestRunner('install', join(__dirname, '../../../dist/libs/schematics/src/collection.json'));
function workspace(standalone, builder = '@angular/build:application') {
  const tree = Tree.empty();
  tree.create('/package.json', JSON.stringify({ dependencies: { '@prizm-ui/install': packageVersion } }));
  tree.create(
    '/angular.json',
    JSON.stringify({
      version: 1,
      projects: {
        demo: {
          projectType: 'application',
          root: '',
          sourceRoot: 'src',
          architect: {
            build: {
              builder,
              options: {
                [builder.endsWith(':application') ? 'browser' : 'main']: 'src/main.ts',
                styles: ['src/styles.less'],
                assets: ['public'],
              },
            },
          },
        },
      },
    })
  );
  tree.create(
    '/src/app/app.component.ts',
    `import {Component} from '@angular/core';
    @Component({selector:'app-root', standalone:${standalone}, template:''}) export class AppComponent {}`
  );
  if (standalone) {
    tree.create(
      '/src/main.ts',
      `import {bootstrapApplication} from '@angular/platform-browser';
      import {AppComponent} from './app/app.component'; import {appConfig} from './app/app.config';
      bootstrapApplication(AppComponent, appConfig);`
    );
    tree.create(
      '/src/app/app.config.ts',
      `import {ApplicationConfig} from '@angular/core';
      export const appConfig: ApplicationConfig = {providers: []};`
    );
  } else {
    tree.create(
      '/src/main.ts',
      `import {platformBrowser} from '@angular/platform-browser';
      import {AppModule} from './app/app.module'; platformBrowser().bootstrapModule(AppModule);`
    );
    tree.create(
      '/src/app/app.module.ts',
      `import {NgModule} from '@angular/core';
      @NgModule({imports:[]}) export class AppModule {}`
    );
  }
  return tree;
}
it('installs the full peer package set and schedules setup before npm removes the temporary installer', async () => {
  const schematic = runner();
  const result = await schematic.runSchematic('ng-add', { project: 'demo' }, workspace(true));
  const packages = JSON.parse(result.readContent('/package.json')).dependencies;
  for (const name of ['core', 'components', 'helpers', 'theme', 'i18n', 'icons'])
    assert.equal(packages[`@prizm-ui/${name}`], packageVersion);
  assert.equal(packages['@prizm-ui/install'], undefined);
  assert.deepEqual(
    schematic.tasks.map(task => task.name),
    ['run-schematic', 'node-package']
  );
});
for (const standalone of [true, false])
  it(`sets up Angular 22 bootstrap (standalone=${standalone}), theme, fonts and icons`, async () => {
    const result = await runner().runSchematic(
      'ng-add-setup-project',
      { project: 'demo', installIcons: true },
      workspace(standalone)
    );
    const bootstrap = result.readContent(standalone ? '/src/app/app.config.ts' : '/src/app/app.module.ts');
    assert.ok(!bootstrap.includes('PrizmUiRootModule')); // Keep the generated lazy bootstrap.
    if (standalone) assert.ok(!bootstrap.includes('importProvidersFrom(PrizmUiRootModule)'));
    const build = JSON.parse(result.readContent('/angular.json')).projects.demo.architect.build.options;
    assert.deepEqual(build.styles, [
      'src/styles.less',
      'node_modules/@prizm-ui/theme/src/styles/styles.less',
      'node_modules/@prizm-ui/components/src/styles/styles.less',
      'node_modules/@prizm-ui/components/src/styles/icons/icons.less',
    ]);
    assert.equal(build.assets[1].input, 'node_modules/@prizm-ui/theme/src/styles/fonts');
  });
it('keeps existing styles/assets unique on repeated setup and supports the browser builder', async () => {
  const schematic = runner();
  const options = { project: 'demo', installIcons: false };
  const first = await schematic.runSchematic(
    'ng-add-setup-project',
    options,
    workspace(false, '@angular-devkit/build-angular:browser')
  );
  const second = await schematic.runSchematic('ng-add-setup-project', options, first);
  assert.deepEqual(
    JSON.parse(second.readContent('/angular.json')),
    JSON.parse(first.readContent('/angular.json'))
  );
  assert.equal(second.readContent('/src/app/app.module.ts'), first.readContent('/src/app/app.module.ts'));
});
it('uses the single application when no project name/defaultProject is provided', async () => {
  const result = await runner().runSchematic(
    'ng-add-setup-project',
    { installIcons: false },
    workspace(true)
  );
  assert.ok(!result.readContent('/src/app/app.config.ts').includes('PrizmUiRootModule'));
});
it('rejects an unknown project instead of changing another application', async () => {
  await assert.rejects(
    runner().runSchematic('ng-add-setup-project', { project: 'missing' }, workspace(true)),
    error => error.message.includes('Unable to find project')
  );
});
