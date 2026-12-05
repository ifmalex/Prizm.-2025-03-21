import { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import { NodePackageInstallTask, RunSchematicTask } from '@angular-devkit/schematics/tasks';
import {
  addPackageJsonDependency,
  removePackageJsonDependency,
  NodeDependencyType,
} from '@schematics/angular/utility/dependencies';
import { Schema } from './schema';
import { INSTALL_PACKAGE, MAIN_PACKAGES } from './consts';

export function ngAdd(options: Schema): Rule {
  return (tree: Tree, context: SchematicContext): Tree => {
    context.logger.info(`The main packages will be installed`);

    addDependencies(tree);

    // Configure the project before npm removes this temporary installer package.
    const setup = context.addTask(new RunSchematicTask('ng-add-setup-project', options));
    context.addTask(new NodePackageInstallTask(), [setup]);

    return tree;
  };
}

function addDependencies(tree: Tree): void {
  const packages = MAIN_PACKAGES;

  packages.forEach(pack => {
    addPackageJsonDependency(tree, {
      type: NodeDependencyType.Default,
      name: pack.name,
      version: pack.version,
    });
  });

  removePackageJsonDependency(tree, INSTALL_PACKAGE.name);
}
