import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';
import { TreeNode } from './examples/template/tree-template-example.component';
import { PrizmHandler } from '@prizm-ui/components';
import { PRIZM_EMPTY_ARRAY } from '@prizm-ui/core';

@Component({
    selector: 'prizm-tree-example',
    templateUrl: './tree.component.html',
    styleUrls: ['./tree.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class TreeComponent {
  public prizmTreeController = true;
  public readonly data: (string | (string | string[])[])[] = [
    'Top level 1',
    ['Second level item', ['Third level 1', 'Third level 2', 'Third level 3']],
    'Top level 2',
    'Top level 3',
    ['Second 1', 'Second 2'],
  ];

  public treeController = true;
  public treeItemHeight = '32px';

  public readonly setupModule: RawLoaderContent = import("./examples/setup-module.md.raw.generated");

  public readonly exampleBase: TuiDocExample = {
    TypeScript: import("./examples/base/tree-base-example.component.ts.raw.generated"),
    HTML: import("./examples/base/tree-base-example.component.html.raw.generated"),
  };
  public readonly exampleActiveItem: TuiDocExample = {
    TypeScript: import("./examples/active-color/tree-active-color-example.component.ts.raw.generated"),
    HTML: import("./examples/active-color/tree-active-color-example.component.html.raw.generated"),
  };

  public readonly exampleArray: TuiDocExample = {
    TypeScript: import("./examples/array/tree-array-example.component.ts.raw.generated"),
    HTML: import("./examples/array/tree-array-example.component.html.raw.generated"),
  };

  public readonly exampleTemplate: TuiDocExample = {
    TypeScript: import("./examples/template/tree-template-example.component.ts.raw.generated"),
    HTML: import("./examples/template/tree-template-example.component.html.raw.generated"),
  };

  public readonly exampleTemplateCheckbox: TuiDocExample = {
    TypeScript: import("./examples/template-checkbox/tree-template-example.component.ts.raw.generated"),
    HTML: import("./examples/template-checkbox/tree-template-example.component.html.raw.generated"),
    Module: import("./examples/template-checkbox/tree-template-example.module.raw.generated"),
  };
  public readonly exampleLazy: TuiDocExample = {
    TypeScript: import("./examples/lazy/tree-template-lazy-example.component.raw.generated"),
    HTML: import("./examples/lazy/tree-template-lazy-example.component.html.raw.generated"),
    Module: import("./examples/lazy/tree-template-lazy-example.module.raw.generated"),
    Service: import("./examples/lazy/tree-template-lazy-example.service.raw.generated"),
    Model: import("./examples/lazy/tree-template-lazy.model.raw.generated"),
  };

  public readonly exampleAccessByIdFunction: TuiDocExample = {
    TypeScript: import("./examples/function-access/function-access-example.component.raw.generated"),
    HTML: import("./examples/function-access/function-access-example.component.html.raw.generated"),
  };

  public readonly exampleComponent: TuiDocExample = {
    TypeScript: import("./examples/component/tree-component-example.component.ts.raw.generated"),
    HTML: import("./examples/component/tree-component-example.component.html.raw.generated"),
    'folder.ts': import("./examples/component/folder.component.ts.raw.generated"),
    'folder.less': import("./examples/component/folder.component.less.raw.generated"),
  };

  public readonly examplePaddingIndent: TuiDocExample = {
    TypeScript: import("./examples/padding-indent/tree-padding-indent-example.component.ts.raw.generated"),
    HTML: import("./examples/padding-indent/tree-padding-indent-example.component.html.raw.generated"),
    'component.less': import("./examples/padding-indent/tree-padding-indent-example.component.less.raw.generated"),
    'folder.ts': import("./examples/component/folder.component.ts.raw.generated"),
    'folder.less': import("./examples/component/folder.component.less.raw.generated"),
  };

  public readonly exampleInModal: TuiDocExample = {
    TypeScript: import("./examples/in-modal/tree-in-modal-example.component.ts.raw.generated"),
    HTML: import("./examples/in-modal/tree-in-modal-example.component.html.raw.generated"),
  };
  readonly handler: PrizmHandler<TreeNode, readonly TreeNode[]> = item => item.children || PRIZM_EMPTY_ARRAY;
}
