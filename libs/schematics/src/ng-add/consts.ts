interface Package {
  name: string;
  version: string;
}

interface ImportingModule {
  name: string;
  packageName: string;
}

// Read the installed package version so prerelease/local installs stay on one line.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const version: string = require('../../package.json').version;
export const MAIN_PACKAGES: ReadonlyArray<Package> = [
  'core',
  'components',
  'helpers',
  'i18n',
  'theme',
  'icons',
].map(name => ({ name: `@prizm-ui/${name}`, version }));

export const INSTALL_PACKAGE: Readonly<Package> = {
  name: '@prizm-ui/install',
  version,
};

// PrizmUiRootModule is an empty compatibility export. Eagerly importing it would
// pull the components' shared FESM into the initial chunk of a lazy application.
export const MAIN_MODULES: ReadonlyArray<ImportingModule> = [];
