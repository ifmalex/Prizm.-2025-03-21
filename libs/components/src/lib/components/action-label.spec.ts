/* eslint-disable @angular-eslint/component-selector */
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, finalize } from 'rxjs';
import {
  PRIZM_ACTION_LABELS,
  PrizmActionLabelDirective,
  PrizmLanguageName,
  PrizmLanguageSwitcher,
  PrizmActionLabel,
} from '@prizm-ui/i18n';

@Component({
  imports: [PrizmActionLabelDirective],
  template: '<button [prizmActionLabel]="action()"></button>',
})
class ActionLabelHost {
  public readonly action = signal<PrizmActionLabel>('close');
}

describe('accessible icon action labels', () => {
  it('updates with language, supports custom translations and releases subscriptions', async () => {
    const language = new BehaviorSubject<PrizmLanguageName>('english');
    let released = false;
    await TestBed.configureTestingModule({
      imports: [ActionLabelHost],
      providers: [
        {
          provide: PrizmLanguageSwitcher,
          useValue: {
            language$: language.pipe(
              finalize(() => {
                released = true;
              })
            ),
          },
        },
        {
          provide: PRIZM_ACTION_LABELS,
          useValue: { russian: { close: 'Закрыть окно' }, german: { close: 'Schließen' } },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(ActionLabelHost);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe('Close');
    language.next('russian');
    fixture.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Закрыть окно');
    fixture.componentInstance.action.set('clear');
    fixture.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Очистить');
    fixture.componentInstance.action.set('close');
    language.next('german');
    fixture.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Schließen');
    fixture.destroy();
    expect(released).toBe(true);
  });
});
