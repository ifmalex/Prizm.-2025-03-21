import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { prizmAstRunSchematicsByTasks } from './run-tasks-by-project-name';

it('migrates a virtual template while preserving source text without invoking a shell formatter', async () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('src/example.html', '<old-control title="literal $() and `backticks`">Value</old-control>');
  await prizmAstRunSchematicsByTasks(
    tree,
    'src',
    [
      {
        selector: 'old-control',
        inputs: {},
        outputs: {},
        tasks: [{ type: 'change-name', payload: { name: 'new-control' } }],
      },
    ],
    [],
    { runPrettier: false }
  );
  expect(tree.read('src/example.html', 'utf8')).toBe(
    '<new-control title="literal $() and `backticks`">Value</new-control>'
  );
});
