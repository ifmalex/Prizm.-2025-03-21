export interface PrizmAnimationOptions {
  readonly value: string;
  delay?: number | string;
  params?: { [name: string]: any };
}

export const enum PrizmDropdownAnimation {
  FadeInBottom = 'fadeInBottom',
  FadeInTop = 'fadeInTop',
}
