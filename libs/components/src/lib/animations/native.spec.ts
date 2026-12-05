import { prizmAnimateOverlayLeave } from './native';

describe('native overlay leave policy', () => {
  it('uses the configured duration and preserves the previous slide/fade destination', () => {
    const root = document.createElement('div');
    const dialog = document.createElement('div');
    dialog.setAttribute('data-prizm-overlay-animation', '125');
    root.appendChild(dialog);
    const animation = {} as Animation;
    const animate = jest.fn(() => animation);
    Object.defineProperty(dialog, 'animate', { value: animate });
    expect(prizmAnimateOverlayLeave(root)).toEqual([animation]);
    expect(animate).toHaveBeenCalledWith(
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(40px)' },
      ],
      { duration: 125, easing: 'ease-in-out', fill: 'both' }
    );
    expect(prizmAnimateOverlayLeave(root, true)).toEqual([]);
    expect(animate).toHaveBeenCalledTimes(1);
  });

  it('does not animate reduced-motion users', () => {
    const root = {
      ownerDocument: { defaultView: { matchMedia: () => ({ matches: true }) } },
      querySelectorAll: jest.fn(),
    } as unknown as HTMLElement;
    expect(prizmAnimateOverlayLeave(root)).toEqual([]);
    expect(root.querySelectorAll).not.toHaveBeenCalled();
  });

  it('removes immediately for zero duration or a browser without Web Animations', () => {
    const root = document.createElement('div');
    root.innerHTML =
      '<div data-prizm-overlay-animation="0"></div><div data-prizm-overlay-animation="300"></div>';
    expect(prizmAnimateOverlayLeave(root)).toEqual([]);
  });
});
