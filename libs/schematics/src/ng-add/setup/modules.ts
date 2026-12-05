import { chain, Rule } from '@angular-devkit/schematics';
import { getWorkspace } from '@schematics/angular/utility/workspace';
import { addRootImport } from '@schematics/angular/utility';
import { getProject } from '../../utils/get-project';
import { MAIN_MODULES } from '../consts';
import { Schema } from '../schema';

export function addInstallMainModules(options: Schema): Rule {
  return async tree => {
    const workspace = await getWorkspace(tree);
    const project = getProject(options, workspace);
    const projectName = [...workspace.projects].find(([, candidate]) => candidate === project)![0];
    return chain(
      MAIN_MODULES.map(module =>
        addRootImport(projectName, ({ code, external }) => code`${external(module.name, module.packageName)}`)
      )
    );
  };
}
