import { animate, query, stagger, style, transition, trigger } from '@angular/animations';
import { PrizmDropdownAnimation } from './types';

const TRANSITION = '{{duration}}ms ease-in-out';
const DURATION = { params: { duration: 300 } };
const STAGGER = 300;

export interface PrizmDurationOptions {
  value: string;
  params: { duration: number };
}

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmFadeIn = /* @__PURE__ */ trigger('prizmFadeIn', [
  transition(':enter', [style({ opacity: 0 }), animate(TRANSITION, style({ opacity: 1 }))], DURATION),
  transition(':leave', [style({ opacity: 1 }), animate(TRANSITION, style({ opacity: 0 }))], DURATION),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmHeightCollapse = /* @__PURE__ */ trigger('prizmHeightCollapse', [
  transition(':enter', [style({ height: 0 }), animate(TRANSITION, style({ height: '*' }))], DURATION),
  transition(':leave', [style({ height: '*' }), animate(TRANSITION, style({ height: 0 }))], DURATION),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmHeightCollapseList = /* @__PURE__ */ trigger('prizmHeightCollapseList', [
  transition(
    '* => *',
    [
      query(
        ':enter',
        [style({ height: 0 }), stagger(STAGGER, [animate(TRANSITION, style({ height: '*' }))])],
        {
          optional: true,
        }
      ),
      query(
        ':leave',
        [style({ height: '*' }), stagger(STAGGER, [animate(TRANSITION, style({ height: 0 }))])],
        {
          optional: true,
        }
      ),
    ],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmWidthCollapse = /* @__PURE__ */ trigger('prizmWidthCollapse', [
  transition(':enter', [style({ width: 0 }), animate(TRANSITION, style({ width: '*' }))], DURATION),
  transition(':leave', [style({ width: '*' }), animate(TRANSITION, style({ width: 0 }))], DURATION),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmWidthCollapseList = /* @__PURE__ */ trigger('prizmWidthCollapseList', [
  transition(
    '* => *',
    [
      query(':enter', [style({ width: 0 }), stagger(STAGGER, [animate(TRANSITION, style({ width: '*' }))])], {
        optional: true,
      }),
      query(':leave', [style({ width: '*' }), stagger(STAGGER, [animate(TRANSITION, style({ width: 0 }))])], {
        optional: true,
      }),
    ],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmFadeInList = /* @__PURE__ */ trigger('prizmFadeInList', [
  transition(
    '* => *',
    [
      query(
        ':enter',
        [style({ opacity: 0 }), stagger(STAGGER, [animate(TRANSITION, style({ opacity: 1 }))])],
        {
          optional: true,
        }
      ),
      query(
        ':leave',
        [style({ opacity: 1 }), stagger(STAGGER, [animate(TRANSITION, style({ opacity: 0 }))])],
        {
          optional: true,
        }
      ),
    ],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmFadeInTop = /* @__PURE__ */ trigger('prizmFadeInTop', [
  transition(
    ':enter',
    [
      style({ transform: 'translateY(-10px)', opacity: 0 }),
      animate(TRANSITION, style({ transform: 'translateY(0)', opacity: 1 })),
    ],
    DURATION
  ),
  transition(
    ':leave',
    [
      style({ transform: 'translateY(0)', opacity: 1 }),
      animate(TRANSITION, style({ transform: 'translateY(-10px)', opacity: 0 })),
    ],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmFadeInBottom = /* @__PURE__ */ trigger('prizmFadeInBottom', [
  transition(
    ':enter',
    [
      style({ transform: 'translateY(10px)', opacity: 0 }),
      animate(TRANSITION, style({ transform: 'translateY(0)', opacity: 1 })),
    ],
    DURATION
  ),
  transition(
    ':leave',
    [
      style({ transform: 'translateY(0)', opacity: 1 }),
      animate(TRANSITION, style({ transform: 'translateY(10px)', opacity: 0 })),
    ],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmDropdownAnimation = /* @__PURE__ */ trigger('prizmDropdownAnimation', [
  transition(
    `* => ${PrizmDropdownAnimation.FadeInTop}`,
    [
      style({ transform: 'translateY(-10px)', opacity: 0 }),
      animate(TRANSITION, style({ transform: 'translateY(0)', opacity: 1 })),
    ],
    DURATION
  ),
  transition(
    `* => ${PrizmDropdownAnimation.FadeInBottom}`,
    [
      style({ transform: 'translateY(10px)', opacity: 0 }),
      animate(TRANSITION, style({ transform: 'translateY(0)', opacity: 1 })),
    ],
    DURATION
  ),
  transition(
    `${PrizmDropdownAnimation.FadeInBottom} => *`,
    [
      style({ transform: 'translateY(0)', opacity: 1 }),
      animate(TRANSITION, style({ transform: 'translateY(10px)', opacity: 0 })),
    ],
    DURATION
  ),
  transition(
    `${PrizmDropdownAnimation.FadeInTop} => *`,
    [
      style({ transform: 'translateY(0)', opacity: 1 }),
      animate(TRANSITION, style({ transform: 'translateY(-10px)', opacity: 0 })),
    ],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmScaleIn = /* @__PURE__ */ trigger('prizmScaleIn', [
  transition(
    ':enter',
    [style({ transform: 'scale(0)' }), animate(TRANSITION, style({ transform: 'scale(1)' }))],
    DURATION
  ),
  transition(
    ':leave',
    [style({ transform: 'scale(1)' }), animate(TRANSITION, style({ transform: 'scale(0)' }))],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmScaleInList = /* @__PURE__ */ trigger('prizmScaleInList', [
  transition(
    '* => *',
    [
      query(
        ':enter',
        [
          style({ transform: 'scale(0)' }),
          stagger(STAGGER, [animate(TRANSITION, style({ transform: 'scale(1)' }))]),
        ],
        { optional: true }
      ),
      query(
        ':leave',
        [
          style({ transform: 'scale(1)' }),
          stagger(STAGGER, [animate(TRANSITION, style({ transform: 'scale(0)' }))]),
        ],
        { optional: true }
      ),
    ],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmSlideIn = /* @__PURE__ */ trigger('prizmSlideIn', [
  transition(
    `* => left`,
    [style({ transform: 'translateX(-100%)' }), animate(TRANSITION, style({ transform: 'translateX(0)' }))],
    DURATION
  ),
  transition(
    'left => *',
    [style({ transform: 'translateX(0)' }), animate(TRANSITION, style({ transform: 'translateX(-100%)' }))],
    DURATION
  ),
  transition(
    '* => right',
    [style({ transform: 'translateX(100%)' }), animate(TRANSITION, style({ transform: 'translateX(0)' }))],
    DURATION
  ),
  transition(
    'right => *',
    [style({ transform: 'translateX(0)' }), animate(TRANSITION, style({ transform: 'translateX(100%)' }))],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmSlideInLeft = /* @__PURE__ */ trigger('prizmSlideInLeft', [
  transition(
    ':enter',
    [style({ transform: 'translateX(-100%)' }), animate(TRANSITION, style({ transform: 'translateX(0)' }))],
    DURATION
  ),
  transition(
    ':leave',
    [style({ transform: 'translateX(0)' }), animate(TRANSITION, style({ transform: 'translateX(-100%)' }))],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmSlideInLeftList = /* @__PURE__ */ trigger('prizmSlideInLeftList', [
  transition(
    '* => *',
    [
      query(
        ':enter',
        [
          style({ transform: 'translateX(-100%)' }),
          stagger(STAGGER, [animate(TRANSITION, style({ transform: 'translateX(0)' }))]),
        ],
        { optional: true }
      ),
      query(
        ':leave',
        [
          style({ transform: 'translateX(0)' }),
          stagger(STAGGER, [animate(TRANSITION, style({ transform: 'translateX(-100%)' }))]),
        ],
        { optional: true }
      ),
    ],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmSlideInRight = /* @__PURE__ */ trigger('prizmSlideInRight', [
  transition(
    ':enter',
    [style({ transform: 'translateX(100%)' }), animate(TRANSITION, style({ transform: 'translateX(0)' }))],
    DURATION
  ),
  transition(
    ':leave',
    [style({ transform: 'translateX(0)' }), animate(TRANSITION, style({ transform: 'translateX(100%)' }))],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmSlideInRightList = /* @__PURE__ */ trigger('prizmSlideInRightList', [
  transition(
    '* => *',
    [
      query(
        ':enter',
        [
          style({ transform: 'translateX(100%)' }),
          stagger(STAGGER, [animate(TRANSITION, style({ transform: 'translateX(0)' }))]),
        ],
        { optional: true }
      ),
      query(
        ':leave',
        [
          style({ transform: 'translateX(0)' }),
          stagger(STAGGER, [animate(TRANSITION, style({ transform: 'translateX(100%)' }))]),
        ],
        { optional: true }
      ),
    ],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmSlideInTop = /* @__PURE__ */ trigger('prizmSlideInTop', [
  transition(
    ':enter',
    [
      style({ transform: 'translate3d(0,{{start}},0)' }),
      animate(TRANSITION, style({ transform: 'translate3d(0,{{end}},0)' })),
    ],
    { params: { end: 0, start: '100%', duration: 300 } }
  ),
  transition(
    ':leave',
    [
      style({ transform: 'translate3d(0,{{end}},0)' }),
      animate(TRANSITION, style({ transform: 'translate3d(0,{{start}},0)' })),
    ],
    { params: { end: 0, start: '100%', duration: 300 } }
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmSlideInTopList = /* @__PURE__ */ trigger('prizmSlideInTopList', [
  transition(
    '* => *',
    [
      query(
        ':enter',
        [
          style({ transform: 'translateY(100%)' }),
          stagger(STAGGER, [animate(TRANSITION, style({ transform: 'translateY(0)' }))]),
        ],
        { optional: true }
      ),
      query(
        ':leave',
        [
          style({ transform: 'translateY(0)' }),
          stagger(STAGGER, [animate(TRANSITION, style({ transform: 'translateY(100%)' }))]),
        ],
        { optional: true }
      ),
    ],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmSlideInBottom = /* @__PURE__ */ trigger('prizmSlideInBottom', [
  transition(
    ':enter',
    [style({ transform: 'translateY(-100%)' }), animate(TRANSITION, style({ transform: 'translateY(0)' }))],
    DURATION
  ),
  transition(
    ':leave',
    [style({ transform: 'translateY(0)' }), animate(TRANSITION, style({ transform: 'translateY(-100%)' }))],
    DURATION
  ),
]);

/** @deprecated Legacy Angular trigger; use native CSS or animate.enter/animate.leave. */
export const prizmSlideInBottomList = /* @__PURE__ */ trigger('prizmSlideInBottomList', [
  transition(
    '* => *',
    [
      query(
        ':enter',
        [
          style({ transform: 'translateY(-100%)' }),
          stagger(STAGGER, [animate(TRANSITION, style({ transform: 'translateY(0)' }))]),
        ],
        { optional: true }
      ),
      query(
        ':leave',
        [
          style({ transform: 'translateY(0)' }),
          stagger(STAGGER, [animate(TRANSITION, style({ transform: 'translateY(-100%)' }))]),
        ],
        { optional: true }
      ),
    ],
    DURATION
  ),
]);
