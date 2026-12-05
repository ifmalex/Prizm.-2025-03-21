import { TestBed } from '@angular/core/testing';
import { NGX_MASK_CONFIG } from 'ngx-mask';
import { PrizmMaskModule } from './mask.module';

describe('PrizmMaskModule configuration', () => {
  it('keeps Prizm mask defaults after the ngx-mask upgrade', () => {
    TestBed.configureTestingModule({ imports: [PrizmMaskModule] });
    const config = TestBed.inject(NGX_MASK_CONFIG);
    expect(config.validation).toBe(false);
    expect(config.clearIfNotMatch).toBe(true);
  });
});
