import { Type } from '@angular/core';
import { prizmGetDocDirectiveMetadata } from './directive-metadata';

interface PrizmDirectiveInfo {
  className: string;
  selector: string | null;
  inputs: string[];
  outputs: string[];
}

export function prizmGetListDirectiveInputsOutputs<T>(classRef: Type<T>): PrizmDirectiveInfo | null {
  const metadata = prizmGetDocDirectiveMetadata(classRef);
  if (!metadata) {
    console.error('The provided class has no registered directive metadata and is not an Angular component.');
    return null;
  }
  return {
    className: classRef.name,
    selector: metadata.selector,
    inputs: metadata.inputs.map(binding => binding.propName),
    outputs: metadata.outputs.map(binding => binding.propName),
  };
}
