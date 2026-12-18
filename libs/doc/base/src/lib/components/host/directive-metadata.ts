import { reflectComponentType, Type } from '@angular/core';

export interface PrizmDocBinding {
  propName: string;
  templateName: string;
  /** The directive instance that owns a forwarded host binding. */
  owner?: Type<unknown>;
}

export interface PrizmDocDirectiveMetadata {
  selector: string;
  inputs: readonly PrizmDocBinding[];
  outputs: readonly PrizmDocBinding[];
}

const metadata = new WeakMap<Type<unknown>, PrizmDocDirectiveMetadata>();

/** Register source metadata for directives, which have no public runtime reflection API in Angular 22. */
export function prizmRegisterDocDirectiveMetadata(
  type: Type<unknown>,
  value: PrizmDocDirectiveMetadata
): void {
  metadata.set(type, value);
}

export function prizmGetDocDirectiveMetadata(type: Type<unknown>): PrizmDocDirectiveMetadata | null {
  const registered = metadata.get(type);
  if (registered) return registered;
  const component = reflectComponentType(type);
  return component
    ? {
        selector: component.selector,
        inputs: component.inputs.map(({ propName, templateName }) => ({ propName, templateName })),
        outputs: component.outputs.map(({ propName, templateName }) => ({ propName, templateName })),
      }
    : null;
}
