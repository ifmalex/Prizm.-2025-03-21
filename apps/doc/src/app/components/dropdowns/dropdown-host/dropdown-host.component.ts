import './dropdown-host.component.doc-metadata.generated';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, TemplateRef, ViewChild } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';
import {
  PolymorphContent,
  PrizmDropdownHostClasses,
  PrizmDropdownHostComponent,
  PrizmDropdownHostStyles,
  PrizmOverlayOutsidePlacement,
} from '@prizm-ui/components';
import { prizmGenerateId } from '@prizm-ui/helpers';

@Component({
    selector: 'prizm-dropdown-host-example',
    templateUrl: './dropdown-host.component.html',
    styleUrls: ['./dropdown-host.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class DropdownHostComponent {
  readonly keyForTrigger = 'PrizmDropdownTriggerClickDirective';
  readonly key = 'PrizmDropdownHostComponent';
  public dropdownStylesVariants: ReadonlyArray<PrizmDropdownHostStyles> = [
    null,
    {
      '--prizm-data-list-background': 'gray',
      '--prizm-data-list-header-text': 'white',
    },
  ];
  public dropdownStyles: PrizmDropdownHostStyles;
  public dropdownClassesVariants: ReadonlyArray<PrizmDropdownHostStyles> = [
    null,
    {
      extraDropdownClass: true,
    },
  ];
  public dropdownClasses: PrizmDropdownHostClasses;
  public prizmDropdownHostId = 'dropdownHostId_' + prizmGenerateId();
  public delay = 0;
  public canOpen = true;
  public closeByEsc = true;
  public prizmDropdownHostCloseOnBackdropClick = true;
  public disabled = false;
  public isOpenChange = false;
  isOpen = false;
  prizmDropdownHostWidth = 'auto';
  content!: PolymorphContent;

  autoReposition!: boolean;
  closeOnOutsideClick = true;

  placementVariants: ReadonlyArray<PrizmOverlayOutsidePlacement> = [
    ...Object.values(PrizmOverlayOutsidePlacement),
  ];
  placement!: PrizmOverlayOutsidePlacement;

  @ViewChild('withHeaderAndFooter') withHeaderAndFooter!: TemplateRef<unknown>;
  @ViewChild('withHeader') withHeader!: TemplateRef<unknown>;
  @ViewChild('withFooter') withFooter!: TemplateRef<unknown>;
  @ViewChild('onlyContent') onlyContent!: TemplateRef<unknown>;

  readonly exampleModule: RawLoaderContent = import("./examples/setup-module.md.raw.generated");

  readonly exampleWithTemplate: TuiDocExample = {
    TypeScript: import("./examples/with-template/template.ts.raw.generated"),
    HTML: import("./examples/with-template/template.html.raw.generated"),
  };
  readonly exampleWithNested: TuiDocExample = {
    TypeScript: import("./examples/nested/template.ts.raw.generated"),
    HTML: import("./examples/nested/template.html.raw.generated"),
  };
  readonly exampleWithMethods: TuiDocExample = {
    TypeScript: import("./examples/by-method/by-method-example.component.raw.generated"),
    HTML: import("./examples/by-method/by-method-example.component.html.raw.generated"),
  };

  readonly exampleWithSelectPanel: TuiDocExample = {
    TypeScript: import("./examples/select-panel-example/select-panel-example.component.ts.raw.generated"),
    HTML: import("./examples/select-panel-example/select-panel-example.component.html.raw.generated"),
    LESS: import("./examples/select-panel-example/select-panel-example.component.less.raw.generated"),
  };

  readonly exampleDateRangeList: TuiDocExample = {
    TypeScript: import("./examples/date-list-with-nested/date-list.component.raw.generated"),
    HTML: import("./examples/date-list-with-nested/date-list.component.html.raw.generated"),
  };

  readonly exampleDateRangeListEdit: TuiDocExample = {
    TypeScript: import("./examples/date-list-edit/date-list-edit.component.raw.generated"),
    HTML: import("./examples/date-list-edit/date-list-edit.component.html.raw.generated"),
  };

  readonly exampleCustomContext: TuiDocExample = {
    TypeScript: import("./examples/with-custom-context/with-custom-context.component.raw.generated"),
    HTML: import("./examples/with-custom-context/with-custom-context.component.html.raw.generated"),
  };

  readonly exampleCustomStyle: TuiDocExample = {
    TypeScript: import("./examples/custom-style/custom-style-example.component.raw.generated"),
    HTML: import("./examples/custom-style/custom-style-example.component.html.raw.generated"),
  };

  constructor(public readonly cdRef: ChangeDetectorRef) {}
}
