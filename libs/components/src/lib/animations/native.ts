/** Native animation helpers shared by components; legacy trigger exports stay compatible. */
export function prizmNativeAnimationDuration(value: unknown): number {
  const duration = Number(value);
  return Number.isFinite(duration) ? Math.max(0, duration) : 0;
}

export function prizmPrefersReducedMotion(element: HTMLElement): boolean {
  return element.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** A parent overlay owns removal, so it must also wait for animations across component boundaries. */
export function prizmAnimateOverlayLeave(root: HTMLElement, disabled = false): Animation[] {
  if (disabled || prizmPrefersReducedMotion(root)) return [];

  return Array.from(root.querySelectorAll<HTMLElement>('[data-prizm-overlay-animation]')).flatMap(element => {
    const duration = prizmNativeAnimationDuration(element.getAttribute('data-prizm-overlay-animation'));
    if (!duration || typeof element.animate !== 'function') return [];

    return [
      element.animate(
        [
          { opacity: 1, transform: 'translateY(0)' },
          { opacity: 0, transform: 'translateY(40px)' },
        ],
        { duration, easing: 'ease-in-out', fill: 'both' }
      ),
    ];
  });
}
