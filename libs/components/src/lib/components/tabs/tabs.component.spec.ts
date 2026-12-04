import { TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';
import { PrizmTabsComponent } from './tabs.component';
import { PrizmTabsService } from './tabs.service';
import { PrizmTabComponent } from './components/tab.component';

describe('PrizmTabsComponent overflow menu', () => {
  let component: PrizmTabsComponent;
  let service: PrizmTabsService;
  let tab: PrizmTabComponent;

  beforeEach(() => {
    const fixture = TestBed.createComponent(PrizmTabsComponent);
    component = fixture.componentInstance;
    service = fixture.debugElement.injector.get(PrizmTabsService);
    tab = { disabled: false } as PrizmTabComponent;
    service.addTab(tab, 1);
  });

  it('honors a denied canOpen guard', () => {
    component.canOpen = jest.fn(() => of(false));
    component.clickTab(1);
    expect(component.canOpen).toHaveBeenCalledWith(tab);
    expect(service.activeTabIdx).toBe(0);
  });

  it('waits for an asynchronous guard before selecting a tab', () => {
    const canOpen = new Subject<boolean>();
    component.canOpen = () => canOpen;
    component.clickTab(1);
    expect(service.activeTabIdx).toBe(0);
    canOpen.next(true);
    expect(service.activeTabIdx).toBe(1);
  });

  it('does not open a disabled tab', () => {
    tab.disabled = true;
    component.canOpen = jest.fn(() => of(true));
    component.clickTab(1);
    expect(component.canOpen).not.toHaveBeenCalled();
    expect(service.activeTabIdx).toBe(0);
  });

  it('opens a tab without a guard', () => {
    component.clickTab(1);
    expect(service.activeTabIdx).toBe(1);
  });
});
