import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PrizmExpandModule } from '../expand.module';

@Component({
  imports: [PrizmExpandModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<prizm-expand [expanded]="true"
    ><ng-template prizmExpandContent let-value let-condition="ngIf"
      ><span>{{ value }} / {{ condition }}</span></ng-template
    ></prizm-expand
  >`,
})
class ExpandContextHost {}

describe('expand projected template compatibility', () => {
  it('preserves the former NgIf else-context when the loader is absent', () => {
    const fixture = TestBed.createComponent(ExpandContextHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent.trim()).toBe('false / false');
    fixture.destroy();
  });
});
