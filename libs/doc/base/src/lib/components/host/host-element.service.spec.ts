/* eslint-disable @angular-eslint/component-selector, @angular-eslint/directive-selector */
/* eslint-disable @angular-eslint/no-input-rename, @angular-eslint/no-output-rename -- Regression aliases. */
import { Component, Directive, EventEmitter, Input, Output, output } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PrizmDocHostElementService } from './host-element.service';
import { PrizmDocHostElementListenerService } from './host-element-listener.service';
import { PrizmPageService } from '../page/page.service';
import { prizmRegisterDocDirectiveMetadata } from './directive-metadata';

@Directive({ selector: '[ownedEvents]' })
class OwnedEvents {
  @Input('visible') internalVisible = false;
  @Output('changed') internalChanged = new EventEmitter<string>();
}

@Component({
  selector: 'doc-metadata-host',
  template: '',
  hostDirectives: [
    { directive: OwnedEvents, inputs: ['visible: isVisible'], outputs: ['changed: visibleChange'] },
  ],
})
class MetadataHost {
  @Output('legacyEvent') emitter = new EventEmitter<string>();
  signalEvent = output<string>({ alias: 'publicSignal' });
}

prizmRegisterDocDirectiveMetadata(MetadataHost, {
  selector: 'doc-metadata-host',
  inputs: [{ propName: 'internalVisible', templateName: 'isVisible', owner: OwnedEvents }],
  outputs: [
    { propName: 'internalChanged', templateName: 'visibleChange', owner: OwnedEvents },
    { propName: 'emitter', templateName: 'legacyEvent' },
    { propName: 'signalEvent', templateName: 'publicSignal' },
  ],
});

describe('live API output ownership', () => {
  it('subscribes to aliased host and signal outputs once and releases every listener', () => {
    const fixture = TestBed.createComponent(MetadataHost);
    const listener = new PrizmDocHostElementListenerService();
    const events: string[] = [];
    listener.event$.subscribe(event => events.push(`${event.event}:${event.data}`));
    const service = new PrizmDocHostElementService({ info: {} } as PrizmPageService, listener);
    service.setHostElement('index', fixture.componentInstance, fixture.debugElement.injector);
    service.addListener('index', 'output', 'string', 'visibleChange');
    service.addListener('index', 'output', 'string', 'legacyEvent');
    service.addListener('index', 'output', 'string', 'publicSignal');
    const owned = fixture.debugElement.injector.get(OwnedEvents);
    owned.internalChanged.emit('host');
    fixture.componentInstance.emitter.emit('legacy');
    fixture.componentInstance.signalEvent.emit('signal');
    expect(events).toEqual(['visibleChange:host', 'legacyEvent:legacy', 'publicSignal:signal']);
    expect(service.inputs.get('index')?.map(binding => binding.templateName)).toEqual(['isVisible']);
    // Updating the host snapshot must replace, not duplicate, event subscriptions.
    service.setHostElement('index', fixture.componentInstance, fixture.debugElement.injector);
    fixture.componentInstance.emitter.emit('again');
    expect(events.filter(event => event === 'legacyEvent:again')).toHaveLength(1);
    service.destroy();
    fixture.componentInstance.emitter.emit('after destroy');
    expect(events).not.toContain('legacyEvent:after destroy');
    fixture.destroy();
  });
});
