import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrizmIconsFullRegistry } from '@prizm-ui/icons/core';
import { prizmIconsGear8Edge } from '@prizm-ui/icons/full/source';
import { PrizmWidgetComponent } from './widget.component';

describe('PrizmWidgetComponent', () => {
  let component: PrizmWidgetComponent;
  let fixture: ComponentFixture<PrizmWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrizmWidgetComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PrizmWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('names a custom icon action and forwards its click value', () => {
    TestBed.inject(PrizmIconsFullRegistry).registerIcons(prizmIconsGear8Edge);
    fixture.componentRef.setInput('icons', ['gear-8-edge']);
    fixture.componentRef.setInput('iconLabels', { 'gear-8-edge': 'Open widget settings' });
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe('Open widget settings');
    const values: string[] = [];
    const subscription = component.iconClick.subscribe(value => values.push(value));
    button.click();
    expect(values).toEqual(['gear-8-edge']);
    subscription.unsubscribe();
  });
});
