/* eslint-disable @angular-eslint/directive-selector  */
/* eslint-disable @angular-eslint/component-selector */
/* eslint-disable @angular-eslint/no-input-rename, @angular-eslint/no-output-rename -- Alias regression fixtures. */
import {
  Component,
  Directive,
  EventEmitter,
  input,
  Input,
  output,
  Output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { prizmRegisterDocDirectiveMetadata } from './directive-metadata';
import { prizmGetListDirectiveInputsOutputs } from './get-directive-info';

// Test components and directives
@Component({
  standalone: false,
  selector: 'app-test-component',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class TestComponent {
  @Input() inputProp!: string;
  @Output() outputProp = new EventEmitter<void>();
}

@Directive({ standalone: false, selector: '[appTestDirective]' })
class TestDirective {
  @Input() directiveInput!: string;
  @Output() directiveOutput = new EventEmitter<void>();
}

@Component({
  standalone: false,
  selector: 'app-no-input-output',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class NoInputOutputComponent {}

@Directive({ standalone: false, selector: '[appNoInputOutputDirective]' })
class NoInputOutputDirective {}

@Component({
  standalone: false,
  selector: 'app-aliased-component',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class AliasedComponent {
  @Input('externalInput') internalInput!: string;
  @Output('externalOutput') internalOutput = new EventEmitter<void>();
  signalInput = input('', { alias: 'externalSignalInput' });
  signalOutput = output<void>({ alias: 'externalSignalOutput' });
}

@Directive({ standalone: false, selector: '[appAliasedDirective]' })
class AliasedDirective {
  @Input('externalInput') internalInput!: string;
  @Output('externalOutput') internalOutput = new EventEmitter<void>();
}

prizmRegisterDocDirectiveMetadata(TestDirective, {
  selector: '[appTestDirective]',
  inputs: [{ propName: 'directiveInput', templateName: 'directiveInput' }],
  outputs: [{ propName: 'directiveOutput', templateName: 'directiveOutput' }],
});
prizmRegisterDocDirectiveMetadata(AliasedDirective, {
  selector: '[appAliasedDirective]',
  inputs: [{ propName: 'internalInput', templateName: 'externalInput' }],
  outputs: [{ propName: 'internalOutput', templateName: 'externalOutput' }],
});
prizmRegisterDocDirectiveMetadata(NoInputOutputDirective, {
  selector: '[appNoInputOutputDirective]',
  inputs: [],
  outputs: [],
});

// Test cases
describe('prizmGetListDirectiveInputsOutputs', () => {
  test('preserves component property names for aliases and signal bindings', () => {
    const result = prizmGetListDirectiveInputsOutputs(AliasedComponent);
    expect(result?.inputs).toEqual(['internalInput', 'signalInput']);
    expect(result?.outputs).toEqual(['internalOutput', 'signalOutput']);
  });

  test('reads directive aliases without changing metadata across repeated calls', () => {
    const expected = {
      className: 'AliasedDirective',
      selector: '[appAliasedDirective]',
      inputs: ['internalInput'],
      outputs: ['internalOutput'],
    };
    expect(prizmGetListDirectiveInputsOutputs(AliasedDirective)).toEqual(expected);
    expect(prizmGetListDirectiveInputsOutputs(AliasedDirective)).toEqual(expected);
  });

  test('returns a stable component selector across repeated calls', () => {
    expect(prizmGetListDirectiveInputsOutputs(TestComponent)?.selector).toBe('app-test-component');
    expect(prizmGetListDirectiveInputsOutputs(TestComponent)?.selector).toBe('app-test-component');
  });
  test('should return correct data for a component with inputs and outputs', () => {
    const result = prizmGetListDirectiveInputsOutputs(TestComponent);

    expect(result).toEqual({
      className: 'TestComponent',
      selector: 'app-test-component',
      inputs: ['inputProp'],
      outputs: ['outputProp'],
    });
  });

  test('should return correct data for a directive with inputs and outputs', () => {
    const result = prizmGetListDirectiveInputsOutputs(TestDirective);

    expect(result).toEqual({
      className: 'TestDirective',
      selector: '[appTestDirective]',
      inputs: ['directiveInput'],
      outputs: ['directiveOutput'],
    });
  });

  test('should return correct data for a component without inputs and outputs', () => {
    const result = prizmGetListDirectiveInputsOutputs(NoInputOutputComponent);

    expect(result).toEqual({
      className: 'NoInputOutputComponent',
      selector: 'app-no-input-output',
      inputs: [],
      outputs: [],
    });
  });

  test('should return correct data for a directive without inputs and outputs', () => {
    const result = prizmGetListDirectiveInputsOutputs(NoInputOutputDirective);

    expect(result).toEqual({
      className: 'NoInputOutputDirective',
      selector: '[appNoInputOutputDirective]',
      inputs: [],
      outputs: [],
    });
  });

  test('should return null for a non-component or non-directive class', () => {
    class NonComponentNonDirectiveClass {}

    const result = prizmGetListDirectiveInputsOutputs(NonComponentNonDirectiveClass);

    expect(result).toBeNull();
  });
});
