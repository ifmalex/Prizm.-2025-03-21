import { firstValueFrom } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { PrizmOverlayControl } from '../../../modules/overlay';
import {
  PrizmDialogConfirmComponent,
  PrizmConfirmDialogResultDefaultType,
  PrizmConfirmDialogService,
} from './index';
import { first, take } from 'rxjs/operators';

describe('PrizmConfirmDialog', () => {
  let service: PrizmConfirmDialogService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PrizmDialogConfirmComponent],
    });
    service = TestBed.inject(PrizmConfirmDialogService);
  });

  it('create and close', async () => {
    let c!: PrizmOverlayControl;
    const result = service.open('Hello', {}, ({ control, dialog }) => {
      c = control;
      dialog.completeWith(true);
    });

    const r = await firstValueFrom(result);

    expect(r).toBeTruthy();
    expect(c.isOpen).toBeFalsy();
  });

  it('emits data without closing until the subscriber unsubscribes', () => {
    let control!: PrizmOverlayControl;
    const received: unknown[] = [];
    const result = service.open(null, {}, data => {
      control = data.control;
      data.dialog.$implicit.next(true);
    });
    const subscription = result.subscribe(value => received.push(value));
    expect(received).toEqual([true]);
    expect(control.isOpen).toBe(true);
    subscription.unsubscribe();
    expect(control.isOpen).toBe(false);
  });

  it('pass description and close', async () => {
    let c!: PrizmOverlayControl;
    const h = 'Our Description';
    const result = service.open(
      'Hello',
      {
        description: h,
      },
      ({ control, dialog }) => {
        c = control;
        dialog.completeWith(dialog.description);
      }
    );

    const r = await firstValueFrom(result.pipe(take(1)));

    expect(r).toBe(h);
    expect(c.isOpen).toBeFalsy();
  });

  it('pass confirm and close', async () => {
    let c!: PrizmOverlayControl;
    const content = PrizmConfirmDialogResultDefaultType.confirm;
    const result = service.open(content, {}, ({ control, dialog }) => {
      c = control;
      dialog.completeWith(PrizmConfirmDialogResultDefaultType.confirm);
    });

    const r = await firstValueFrom(result.pipe(take(1)));

    expect(r).toBe(content);
    expect(c?.isOpen).toBeFalsy();
  });

  it('closes and releases the overlay after unsubscribe', () => {
    let control!: PrizmOverlayControl;
    let destroyed = false;
    const result = service.open('Our content', {}, data => {
      control = data.control;
      data.destroy$.subscribe(() => { destroyed = true; });
    });
    const subscription = result.subscribe();
    expect(control.isOpen).toBe(true);
    subscription.unsubscribe();
    expect(control.isOpen).toBe(false);
    expect(destroyed).toBe(true);
  });
});
