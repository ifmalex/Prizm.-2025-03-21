import { reflectComponentType, Type } from '@angular/core';

interface PrizmDirectiveInfo {
  className: string;
  selector: string | null;
  inputs: string[];
  outputs: string[];
}

export function prizmGetListDirectiveInputsOutputs<T>(classRef: Type<T>): PrizmDirectiveInfo | null {
  const component = reflectComponentType(classRef);
  if (component) {
    return {
      className: classRef.name,
      selector: component.selector,
      inputs: component.inputs.map(input => input.propName),
      outputs: component.outputs.map(output => output.propName),
    };
  }

  const inputs: string[] = [];
  const outputs: string[] = [];

  // Angular 18 has no public equivalent of reflectComponentType for directives.
  // Keep the compatibility read isolated and never mutate Angular's metadata.
  const metadata = (
    classRef as Type<T> & {
      ɵdir?: {
        selectors: readonly (readonly string[])[];
        inputs: Record<string, string | readonly [string, ...unknown[]]>;
        outputs: Record<string, string>;
      };
    }
  ).ɵdir;
  let selector = '';
  if (metadata) {
    const className = classRef.name;
    const selectors = [...(metadata.selectors?.[0] ?? [])];
    if (selectors?.[0]) selector += selectors.shift();
    if (selectors?.[1])
      selector += selectors
        .filter(Boolean)
        .map((i: string) => `[${i}]`)
        .join();
    const inputProperties = metadata.inputs;
    const outputProperties = metadata.outputs;

    for (const input in inputProperties) {
      const property = inputProperties[input];
      inputs.push(typeof property === 'string' ? property : property[0]);
    }

    for (const output in outputProperties) {
      outputs.push(outputProperties[output]);
    }

    const result: PrizmDirectiveInfo = {
      className,
      selector,
      inputs,
      outputs,
    };

    return result;
  } else {
    console.error('The provided class is not an Angular component or directive.');
    return null;
  }
}
