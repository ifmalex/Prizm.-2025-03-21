import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import apply from './index';

it('reads an unsaved Nx virtual configuration and renders selected version files', async () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write(
    'nxmv.json',
    JSON.stringify({
      versions: {
        v22: {
          all: true,
          rootChange: true,
          extFile: '.ng22',
          extFolder: '.ng22',
          consts: { ngVersion: '22.3.2' },
        },
      },
    })
  );
  tree.write('version.txt.ng22', '<%= ngVersion %>');
  tree.write('unrelated.txt', 'preserve');
  await apply(tree, { config: 'nxmv.json', name: 'v22' });
  expect(tree.read('version.txt', 'utf8')).toBe('22.3.2');
  expect(tree.read('unrelated.txt', 'utf8')).toBe('preserve');
});

it('rejects a legacy variant absent from the new line without modifying files', async () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write(
    'nxmv.json',
    JSON.stringify({ versions: { v22: { all: true, rootChange: true, extFile: '.ng22' } } })
  );
  const before = tree.listChanges().map(change => ({ ...change }));
  await expect(apply(tree, { config: 'nxmv.json', name: 'v18' })).rejects.toThrow('Cannot find project');
  expect(tree.listChanges()).toEqual(before);
});
