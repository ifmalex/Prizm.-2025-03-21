import { of } from 'rxjs';
import { moveInEventLoopIteration } from './rxjs';

describe('rxjs:moveInEventLoopIteration', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('emits synchronously for zero iterations', () => {
    const next = jest.fn();
    of('test').pipe(moveInEventLoopIteration(0)).subscribe(next);
    expect(next).toHaveBeenCalledWith('test');
  });

  it('defers emission until the next event loop iteration', () => {
    const next = jest.fn();
    of('test').pipe(moveInEventLoopIteration(1)).subscribe(next);
    expect(next).not.toHaveBeenCalled();
    jest.runOnlyPendingTimers();
    expect(next).toHaveBeenCalledWith('test');
  });

  it('waits for two iterations when requested', () => {
    const next = jest.fn();
    of('test').pipe(moveInEventLoopIteration(2)).subscribe(next);
    jest.runOnlyPendingTimers();
    expect(next).not.toHaveBeenCalled();
    jest.runOnlyPendingTimers();
    expect(next).toHaveBeenCalledWith('test');
  });

  it('cancels a deferred emission on unsubscribe', () => {
    const next = jest.fn();
    const subscription = of('test').pipe(moveInEventLoopIteration(1)).subscribe(next);
    subscription.unsubscribe();
    jest.runAllTimers();
    expect(next).not.toHaveBeenCalled();
  });
});
