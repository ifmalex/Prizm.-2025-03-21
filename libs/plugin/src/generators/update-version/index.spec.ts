import { addProjectConfiguration, readJson } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import updateVersion from './index';

it('updates the selected publishable Nx 24 project and preserves an unrelated version', async () => {
  const tree = createTreeWithEmptyWorkspace();
  for (const name of ['selected', 'other']) {
    addProjectConfiguration(tree, name, { root: `libs/${name}`, projectType: 'library' });
    tree.write(`libs/${name}/package.json`, JSON.stringify({ name: `@example/${name}`, version: '1.0.0' }));
  }
  await updateVersion(tree, { project: 'selected', newVersion: '2.0.0' });
  expect(readJson(tree, 'libs/selected/package.json').version).toBe('2.0.0');
  expect(readJson(tree, 'libs/other/package.json').version).toBe('1.0.0');
});
