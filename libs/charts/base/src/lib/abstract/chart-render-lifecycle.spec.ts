/* eslint-disable @angular-eslint/component-selector */
import { Component, inject, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PrizmChartsAbstractComponent } from './prizm-charts-abstract';
import { PrizmChartsThemeService } from '../service/charts-theme.service';

// Unit coverage isolates the render engine; canvas output is exercised in browser consumers.
jest.mock('@antv/g2plot', () => ({ G2: { registerTheme: jest.fn() } }));

class FakePlot {
  public options: Record<string, unknown> = {};
  public readonly render = jest.fn();
  public readonly destroy = jest.fn();
  public readonly update = jest.fn((options: Record<string, unknown>) =>
    Object.assign(this.options, options)
  );
}

@Component({ template: '' })
class RenderChart extends PrizmChartsAbstractComponent<FakePlot, Record<string, unknown>> {
  public readonly name = 'test';
  private plot!: FakePlot;
  public get origin(): FakePlot {
    return this.plot;
  }
  public constructor() {
    const injector = inject(Injector);
    super(injector);
    this.initializeInBrowser(injector, () => {
      this.plot = new FakePlot();
      this.render();
    });
  }
}

describe('browser chart initialization', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [{ provide: PrizmChartsThemeService, useValue: { initIfNecessary: jest.fn() } }],
    })
  );

  it('keeps pre-render inputs and applies their latest values after the browser render', async () => {
    const fixture = TestBed.createComponent(RenderChart);
    const chart = fixture.componentInstance;
    chart.updateOptions({ data: [1, 2], xField: 'first' });
    chart.updateOptions({ xField: 'latest', height: 260 });
    expect(chart.origin).toBeUndefined();
    expect(chart.options).toEqual({ data: [1, 2], xField: 'latest', height: 260 });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(chart.origin.options).toEqual({ data: [1, 2], xField: 'latest', height: 260 });
    expect(chart.origin.render).toHaveBeenCalledTimes(1);
    chart.updateOptions({ data: [3] });
    expect(chart.origin.options['data']).toEqual([3]);
    fixture.destroy();
    expect(chart.origin.destroy).toHaveBeenCalledTimes(1);
  });

  it('cancels initialization when the component is destroyed before its first render', () => {
    const fixture = TestBed.createComponent(RenderChart);
    const chart = fixture.componentInstance;
    fixture.destroy();
    TestBed.tick();
    expect(chart.origin).toBeUndefined();
  });
});
