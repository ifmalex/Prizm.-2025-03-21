import {
  ANIMATION_MODULE_TYPE,
  Component,
  EventEmitter,
  HostBinding,
  Input,
  Output,
  QueryList,
  ViewChildren,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { PrizmStepperSelectorItemDirective } from './stepper-selector-item.directive';
import { PrizmStepperStepDirective } from './stepper-step.directive';
import { PrizmAbstractTestId } from '@prizm-ui/core';
import { CommonModule } from '@angular/common';
import { prizmEmptyQueryList } from '@prizm-ui/helpers';
import { PrizmIconsComponent } from '@prizm-ui/icons';
import { PrizmIconsRegistry } from '@prizm-ui/icons/core';
import { prizmIconsCircleCheckFill, prizmIconsCircleExclamationFill } from '@prizm-ui/icons/base/source';

@Component({
  selector: 'prizm-stepper-selector',
  templateUrl: './stepper-selector.component.html',
  styleUrls: ['./stepper-selector.component.less'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, PrizmStepperSelectorItemDirective, PrizmIconsComponent],
})
export class PrizmStepperSelectorComponent extends PrizmAbstractTestId {
  @HostBinding('style.--prizm-step-animation-duration')
  protected readonly nativeDuration =
    inject(ANIMATION_MODULE_TYPE, { optional: true }) === 'NoopAnimations' ? '0ms' : '300ms';

  @Input() steps: PrizmStepperStepDirective[] = [];

  @Input() currentStep!: number;

  @Input() @HostBinding('class.vertical') vertical!: boolean;

  @Output() selectStep = new EventEmitter<number>();

  @ViewChildren(PrizmStepperSelectorItemDirective)
  selectorItems: QueryList<PrizmStepperSelectorItemDirective> = prizmEmptyQueryList();
  override readonly testId_ = 'ui_stepper--selector';

  private readonly iconsRegistry = inject(PrizmIconsRegistry);

  constructor() {
    super();
    this.iconsRegistry.registerIcons(prizmIconsCircleCheckFill, prizmIconsCircleExclamationFill);
  }

  public clickOnStep(index: number): void {
    if (this.currentStep !== index) {
      this.selectStep.next(index);
    }
  }

  public onKeyDown(event: KeyboardEvent, stepNumber: number): void {
    if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();

      const selectorItems = this.selectorItems.toArray();

      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowUp': {
          for (let i = 0; i < selectorItems.length; i++) {
            const item = selectorItems[i];
            if (item.stepIndex > stepNumber && item.disabled === false) {
              item.focus();
              break;
            }
          }
          break;
        }
        case 'ArrowDown':
        case 'ArrowLeft': {
          for (let i = selectorItems.length - 1; i >= 0; i--) {
            const item = selectorItems[i];
            if (item.stepIndex < stepNumber && item.disabled === false) {
              item.focus();
              break;
            }
          }

          break;
        }
      }
    }
  }
}
