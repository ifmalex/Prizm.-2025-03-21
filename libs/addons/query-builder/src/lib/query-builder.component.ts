import {
  CdkDrag,
  CdkDragDrop,
  CdkDragStart,
  CdkDropList,
  DragDropModule,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { CommonModule, DOCUMENT } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  contentChild,
  DestroyRef,
  effect,
  Host,
  inject,
  Input,
  OnInit,
  NgZone,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  ControlValueAccessor,
  FormArray,
  FormControl,
  FormGroup,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
  ValidationErrors,
  Validator,
  Validators,
} from '@angular/forms';
import { PRIZM_EMPTY_FUNCTION } from '@prizm-ui/core';
import { PrizmIconsFullRegistry } from '@prizm-ui/icons/core';
import { fromEvent, map, Subscription } from 'rxjs';

import { PrizmConditionDefDirective } from './condition-def.directive';
import { ConditionModel, ConditionNodeForm, ExpressionModel, ExpressionNodeForm } from './model';

import { prizmIconsGripDotsVertical } from '@prizm-ui/icons/full/source/grip-dots-vertical';
import { prizmIconsPlusTriangleDown } from '@prizm-ui/icons/full/source/plus-triangle-down';
import { prizmIconsTrash } from '@prizm-ui/icons/full/source/trash';
import {
  PrizmButtonComponent,
  PrizmDataListComponent,
  PrizmDropdownHostComponent,
  PrizmListingItemComponent,
  PrizmScrollbarComponent,
  PrizmSwitcherComponent,
  PrizmSwitcherItemComponent,
  PrizmToggleComponent,
} from '@prizm-ui/components';
import { PrizmI18nQueryBuilderService } from './i18n/service';
import { PrizmTestIdDirective } from '@prizm-ui/helpers';

interface ExpressionNode {
  type: 'exp';
  form: FormGroup<ExpressionNodeForm>;
  children: Node[];
}

interface ConditionNode {
  type: 'condition';
  form: FormGroup<ConditionNodeForm>;
  children: [];
}

type Node = ExpressionNode | ConditionNode;

@Component({
  selector: 'prizm-query-builder',
  templateUrl: './query-builder.component.html',
  styleUrls: ['./query-builder.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: PrizmQueryBuilderComponent,
      multi: true,
    },
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: PrizmQueryBuilderComponent,
      multi: true,
    },
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DragDropModule,
    PrizmDropdownHostComponent,
    PrizmButtonComponent,
    PrizmToggleComponent,
    PrizmSwitcherComponent,
    PrizmSwitcherItemComponent,
    PrizmDataListComponent,
    PrizmListingItemComponent,
    PrizmScrollbarComponent,
  ],
  hostDirectives: [
    {
      directive: PrizmTestIdDirective,
      inputs: ['testId'],
    },
  ],
})
export class PrizmQueryBuilderComponent implements OnInit, ControlValueAccessor, Validator {
  @Input() set expression(value: ExpressionModel) {
    this._expression = value;
    this.buildNodes();
  }
  get expression(): ExpressionModel {
    return this._expression;
  }

  @Input({ transform: booleanAttribute }) set disabled(isDisabled: boolean) {
    this.setDisabledState(isDisabled);
  }
  get disabled() {
    return this._disabled;
  }

  protected readonly i18nQueryBuilderService = inject(PrizmI18nQueryBuilderService);
  protected readonly i18n$ = this.i18nQueryBuilderService.dictionary$;
  protected readonly conditionNodeTemplate = contentChild.required(PrizmConditionDefDirective);

  protected readonly dropLists = computed(() =>
    Array.from(this._dropListQuery()).sort((a, b) => {
      const left = a.element.nativeElement;
      const right = b.element.nativeElement;
      return left.contains(right) ? 1 : right.contains(left) ? -1 : 0;
    })
  );

  private readonly dragQuery = viewChildren<CdkDrag<Node>>(CdkDrag);
  private _dropListQuery = viewChildren<CdkDropList<Node>>(CdkDropList);

  /** Represents hierarchical structure of the tree. */
  protected data: Node[] = [];

  protected onChange: (value: ExpressionModel) => void = PRIZM_EMPTY_FUNCTION;
  protected onTouched: () => void = PRIZM_EMPTY_FUNCTION;
  protected isCondition = isConditionNode;

  private _expression!: ExpressionModel;
  private _disabled = false;
  private get _root(): ExpressionNode {
    return this.data[0] as ExpressionNode;
  }

  /** Track changes in controls */
  private _formArray = new FormArray<AbstractControl<unknown>>([]);
  private _nodesParentMap = new Map<Node, Node>();

  private destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private pointerSubscription = new Subscription();
  private cdr = inject(ChangeDetectorRef);
  private registry = inject(PrizmIconsFullRegistry);
  private readonly testIdDirective = inject(PrizmTestIdDirective, { host: true });

  constructor() {
    this.registry.registerIcons(prizmIconsTrash, prizmIconsGripDotsVertical, prizmIconsPlusTriangleDown);
    effect(() => {
      const lists = new Map(this._dropListQuery().map(list => [list.data, list]));
      for (const drag of this.dragQuery()) {
        const parent = this._nodesParentMap.get(drag.data);
        const list = parent && lists.get(parent);
        if (!list || drag.dropContainer === list) continue;
        drag.dropContainer?.removeItem(drag);
        drag.dropContainer = list;
        list.addItem(drag);
      }
    });
    this.testIdDirective.generateMainTestId = 'ui_query-builder';
    this.destroyRef.onDestroy(() => this.pointerSubscription.unsubscribe());
  }

  ngOnInit(): void {
    this._formArray.valueChanges
      .pipe(
        map(() => nodeToModel(this._root)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(value => {
        this._expression = value;
        this.onChange(this._expression);
      });
  }

  public writeValue(obj: ExpressionModel | null): void {
    if (!obj) return;

    this.expression = obj;
  }

  public registerOnChange(fn: (value: ExpressionModel) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this._disabled = isDisabled;
    if (this._disabled) {
      this._formArray.disable();
    } else {
      this._formArray.enable();
    }
    this.cdr.markForCheck();
  }

  public removeNode(node: Node): void {
    const parent = this._nodesParentMap.get(node);
    if (!parent) return;

    parent.children = parent.children.filter(n => n !== node);

    this.updateViewData();
    this.updateModel();
  }

  public validate(): ValidationErrors | null {
    return this._formArray.invalid ? { invalid: true } : null;
  }

  protected createConditionNode(parent: Node): void {
    if (isConditionNode(parent)) return;

    const node = this.generateConditionNode(this.createConditionModel());
    parent.children = [node, ...parent.children];
    this._nodesParentMap.set(node, parent);

    this.updateViewData();
    this.updateModel();
  }

  protected createExpressionNode(parent: Node): void {
    if (isConditionNode(parent)) return;

    const node = this.generateExpressionNode(this.createExpressionModel());
    parent.children = [...parent.children, node];

    this.updateViewData();
    this.updateModel();
  }

  private pointer: { x: number; y: number } | null = null;
  private activeDrag: CdkDrag<Node> | null = null;
  private dragReady = false;

  protected _onDragStarted(event: CdkDragStart<Node>): void {
    this.pointerSubscription.unsubscribe();
    this.pointerSubscription = new Subscription();
    const remember = (event: MouseEvent | TouchEvent): void => {
      const pointer = 'touches' in event ? event.touches[0] : event;
      if (pointer) this.pointer = { x: pointer.clientX, y: pointer.clientY };
    };
    remember(event.event);
    // Window capture runs before CDK's document handlers, so predicates see this event's coordinates.
    this.zone.runOutsideAngular(() => {
      const window = this.document.defaultView;
      if (!window) return;
      for (const type of ['mousemove', 'touchmove']) {
        this.pointerSubscription.add(
          fromEvent<MouseEvent | TouchEvent>(window, type, {
            capture: true,
            passive: true,
          }).subscribe(remember)
        );
      }
    });
    this.activeDrag = event.source;
    this.dragReady = false;
    // CDK first asks every list whether it can receive, to initialize its geometry.
    // Apply pointer-specific nesting preference after that synchronous setup completes.
    queueMicrotask(() => {
      if (this.activeDrag === event.source) this.dragReady = true;
    });
  }

  protected _onDragEnded(): void {
    this.pointerSubscription.unsubscribe();
    this.activeDrag = null;
    this.dragReady = false;
  }

  protected readonly canEnter = (drag: CdkDrag<Node>, target: CdkDropList<Node>): boolean => {
    if (this.disabled) return false;
    const valid = (list: CdkDropList<Node>): boolean => {
      let node: Node | undefined = list.data;
      while (node) {
        if (node === drag.data) return false;
        node = this._nodesParentMap.get(node);
      }
      return true;
    };
    if (!valid(target)) return false;
    if (!this.dragReady || !this.pointer) return true;
    const pointer = this.pointer;
    const preferred = this.dropLists().find(list => {
      if (!valid(list)) return false;
      const rect = list.element.nativeElement.getBoundingClientRect();
      return (
        pointer.x >= rect.left && pointer.x <= rect.right && pointer.y >= rect.top && pointer.y <= rect.bottom
      );
    });
    return !preferred || preferred === target;
  };

  protected readonly canSort = (index: number, drag: CdkDrag<Node>, list: CdkDropList<Node>): boolean => {
    const sibling = list.data.children[index];
    // The model stores conditions and expression groups in separate ordered collections.
    // Crossing these collections only displaces nested drop targets, whose geometry
    // CDK cached at drag start, without changing their serialized relative order.
    return !sibling || sibling.type === drag.data.type;
  };

  protected _onDropped(event: CdkDragDrop<Node>): void {
    const previous = event.previousContainer.data;
    const current = event.container.data;
    if (event.previousContainer === event.container) {
      moveItemInArray(current.children, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(previous.children, current.children, event.previousIndex, event.currentIndex);
    }

    this.updateViewData();
    this.updateModel();
  }

  private updateModel(emitEvent = true): void {
    this._formArray.clear({ emitEvent: false });
    collectFormControlsRecursively(this.data, this._formArray);

    if (emitEvent) {
      this._formArray.updateValueAndValidity({ emitEvent });
    }
  }

  private updateViewData(): void {
    this.syncNodesParentMap();
    this.cdr.markForCheck();
  }

  private createConditionModel(): ConditionModel {
    return {
      field: null,
      operator: null,
      value: null,
    };
  }

  private createExpressionModel(): ExpressionModel {
    return {
      operator: 'AND',
      exclude: false,
      conditions: [],
      children: [],
    };
  }

  private buildNodes(): void {
    this.data = [this.generateExpressionNode(this._expression)];
    this.updateViewData();
    this.updateModel(false);
  }

  private generateConditionNode = (query: ConditionModel): ConditionNode => {
    const formGroup = new FormGroup<ConditionNodeForm>({
      value: new FormControl(
        {
          value: query.value,
          disabled: this.disabled,
        },
        Validators.required
      ),
      operator: new FormControl(
        {
          value: query.operator,
          disabled: this.disabled,
        },
        Validators.required
      ),
      field: new FormControl(
        {
          value: query.field,
          disabled: this.disabled,
        },
        Validators.required
      ),
    });
    this.conditionNodeTemplate().prepare(formGroup);

    return {
      type: 'condition',
      form: formGroup,
      children: [],
    };
  };

  private generateExpressionNode = (exp: ExpressionModel): ExpressionNode => {
    return {
      type: 'exp',
      form: new FormGroup<ExpressionNodeForm>({
        exclude: new FormControl(
          { value: Boolean(exp.exclude), disabled: this.disabled },
          { nonNullable: true }
        ),
        operator: new FormControl({ value: exp.operator, disabled: this.disabled }, { nonNullable: true }),
      }),
      children: [
        ...exp.conditions.map(this.generateConditionNode),
        ...(exp.children ?? []).map(this.generateExpressionNode),
      ],
    };
  };

  private syncNodesParentMap(): void {
    this._nodesParentMap.clear();
    this.data.forEach(root => fillParentMapRecursively(root.children, root, this._nodesParentMap));
  }
}

function fillParentMapRecursively(children: Node[], parent: Node, map: Map<Node, Node>) {
  if (children.length === 0) return;

  for (const node of children) {
    map.set(node, parent);

    fillParentMapRecursively(node.children ?? [], node, map);
  }
}

function collectFormControlsRecursively(nodes: Node[], collection: FormArray) {
  if (nodes.length === 0) return;

  for (const node of nodes) {
    collection.push(node.form, { emitEvent: false });

    collectFormControlsRecursively(node.children ?? [], collection);
  }
}

function isExpressionNode(n: Node): n is ExpressionNode {
  return n.type === 'exp';
}

function isConditionNode(n: Node): n is ConditionNode {
  return n.type === 'condition';
}

function nodeToModel(node: ExpressionNode): ExpressionModel;
function nodeToModel(node: ConditionNode): ConditionModel;
function nodeToModel(node: Node): ExpressionModel | ConditionModel {
  switch (node.type) {
    case 'exp': {
      return {
        ...node.form.getRawValue(),
        children: node.children.filter(isExpressionNode).map<ExpressionModel>(nodeToModel),
        conditions: node.children.filter(isConditionNode).map(nodeToModel),
      } satisfies ExpressionModel;
    }

    case 'condition': {
      return {
        ...node.form.getRawValue(),
      } satisfies ConditionModel;
    }
  }
}
