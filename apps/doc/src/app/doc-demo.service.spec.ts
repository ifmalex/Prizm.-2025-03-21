import { DocDemoService } from './doc-demo.service';

describe('current Angular 22 examples', () => {
  it('never sends Angular 22 source to published Angular 18 packages', () => {
    const service = new DocDemoService();
    expect(service.onlineAvailable).toBe(false);
    expect(() => service.open('Cron', '5', { ts: 'ChangeDetectionStrategy.Eager', html: '' })).toThrow(
      'local Prizm archives'
    );
  });
});
