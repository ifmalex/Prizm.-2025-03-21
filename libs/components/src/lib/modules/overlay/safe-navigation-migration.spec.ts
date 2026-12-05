import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Component({
  imports: [JsonPipe],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<span>{{ $safeNavigationMigration(value?.label) | json }}</span>`,
})
class SafeNavigationHost {
  public value: { label: string } | null = null;
}

describe('Angular 22 safe navigation compatibility', () => {
  it('preserves null for migrated template expressions across value changes', () => {
    const fixture = TestBed.createComponent(SafeNavigationHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent.trim()).toBe('null');
    fixture.componentInstance.value = { label: 'ready' };
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent.trim()).toBe('"ready"');
    fixture.componentInstance.value = null;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent.trim()).toBe('null');
    fixture.destroy();
  });
});
