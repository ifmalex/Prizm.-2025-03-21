/* eslint-disable @angular-eslint/component-selector */
import {
  ApplicationRef,
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  InjectionToken,
  Input,
  OnDestroy,
  RendererFactory2,
  TemplateRef,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PrizmOverlayService } from './overlay.service';

const CONTENT_CONTEXT = new InjectionToken<string>('overlay regression context');

@Component({
  selector: 'test-overlay-content',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '{{ label }} {{ context }}',
})
class OverlayContentComponent implements OnDestroy {
  @Input() label = '';
  readonly context = inject(CONTENT_CONTEXT);
  static destroyed = 0;

  public ngOnDestroy(): void {
    OverlayContentComponent.destroyed++;
  }
}

@Component({
  selector: 'test-overlay-template',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<ng-template #content let-context>{{ context.label }}</ng-template>',
})
class OverlayTemplateComponent {
  @ViewChild('content', { static: true }) content!: TemplateRef<unknown>;
}

@Component({
  selector: 'test-module-overlay-content',
  template: '{{ label }}',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class ModuleOverlayContentComponent {
  @Input() label = '';
}

describe('overlay creation through public Angular APIs', () => {
  let service: PrizmOverlayService;
  let application: ApplicationRef;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [OverlayTemplateComponent],
      declarations: [ModuleOverlayContentComponent],
    });
    service = TestBed.inject(PrizmOverlayService);
    application = TestBed.inject(ApplicationRef);
    OverlayContentComponent.destroyed = 0;
  });

  afterEach(() => service.destroy());

  it('creates content declared in an NgModule', fakeAsync(() => {
    const control = service.content(ModuleOverlayContentComponent, { label: 'Module content' }).create();
    control.open();
    application.tick();
    tick(1);
    expect(control.viewEl?.textContent).toContain('Module content');
    control.destroy();
  }));

  it('passes props and the custom parent injector, and destroys content on close', async () => {
    const parent = createEnvironmentInjector(
      [{ provide: CONTENT_CONTEXT, useValue: 'injected context' }],
      TestBed.inject(EnvironmentInjector)
    );
    const container = document.createElement('div');
    document.body.appendChild(container);
    const control = service
      .content(OverlayContentComponent, { label: 'Component content' })
      .parentContainer(container)
      .create({ parentInjector: parent });
    const viewsBefore = application.viewCount;
    control.open();
    application.tick();
    expect(container.textContent).toContain('Component content injected context');
    expect(application.viewCount).toBe(viewsBefore + 1);
    control.close();
    await TestBed.inject(RendererFactory2).whenRenderingDone?.();
    expect(OverlayContentComponent.destroyed).toBe(1);
    expect(container.querySelector('prizm-overlay')).toBeNull();
    expect(application.viewCount).toBe(viewsBefore);
    control.destroy();
    container.remove();
    parent.destroy();
  });

  it('renders template context and removes its view on destroy', async () => {
    const fixture = TestBed.createComponent(OverlayTemplateComponent);
    fixture.detectChanges();
    const control = service
      .content(fixture.componentInstance.content, { label: 'Template content' })
      .create();
    control.open();
    application.tick();
    expect(control.viewEl?.textContent).toContain('Template content');
    const element = control.viewEl;
    control.destroy();
    await TestBed.inject(RendererFactory2).whenRenderingDone?.();
    expect(element?.isConnected).toBe(false);
    fixture.destroy();
  });

  it('can reopen string content without retaining the old host view', fakeAsync(() => {
    const control = service.content('String content').create();
    control.open();
    application.tick();
    tick(1);
    const oldHost = control.viewEl;
    expect(oldHost?.textContent).toContain('String content');
    control.close();
    control.open();
    application.tick();
    tick(1);
    expect(oldHost?.isConnected).toBe(false);
    expect(control.viewEl).not.toBe(oldHost);
    expect(control.viewEl?.textContent).toContain('String content');
    control.destroy();
  }));
});
