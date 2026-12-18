import { isStandaloneComponent } from './util';

describe('isStandaloneComponent', () => {
  it('should return true when standalone: true is present', () => {
    const code = `
      @Component({
        selector: 'example-component',
        templateUrl: './example.component.html',
        standalone: true,
        styleUrls: ['./example.component.css']
      })
      export class ExampleComponent {}
    `;
    expect(isStandaloneComponent(code)).toBe(true);
  });

  it('uses the Angular 22 standalone default when the setting is absent', () => {
    const code = `
      @Component({
        selector: 'example-component',
        templateUrl: './example.component.html',
        styleUrls: ['./example.component.css']
      })
      export class ExampleComponent {}
    `;
    expect(isStandaloneComponent(code)).toBe(true);
    expect(isStandaloneComponent(code, 18)).toBe(false);
  });

  it('should handle single quotes around standalone', () => {
    const code = `
      @Component({
        selector: 'example-component',
        templateUrl: './example.component.html',
        'standalone': true,
        styleUrls: ['./example.component.css']
      })
      export class ExampleComponent {}
    `;
    expect(isStandaloneComponent(code)).toBe(true);
  });

  it('should handle double quotes around standalone', () => {
    const code = `
      @Component({
        selector: 'example-component',
        templateUrl: './example.component.html',
        "standalone": true,
        styleUrls: ['./example.component.css']
      })
      export class ExampleComponent {}
    `;
    expect(isStandaloneComponent(code)).toBe(true);
  });

  it('should handle double quotes around standalone', () => {
    const code = `
      @Component({
        selector: 'example-component',
        templateUrl: './example.component.html',
        "standalone": true,
        styleUrls: ['./example.component.css']
      })
      export class ExampleComponent {}
    `;
    expect(isStandaloneComponent(code)).toBe(true);
  });

  it('should return false when standalone is set to false', () => {
    const code = `
      @Component({
        selector: 'example-component',
        templateUrl: './example.component.html',
        standalone: false,
        styleUrls: ['./example.component.css']
      })
      export class ExampleComponent {}
    `;
    expect(isStandaloneComponent(code)).toBe(false);
  });
});


describe('modern component metadata export', () => {
  it('handles inline control flow and aliased decorators without regex matching source text', () => {
    const source = "import { Component as C } from '@angular/core'; @C({ template: '@if (ready) {yes}', standalone: true }) export class Example {}";
    expect(isStandaloneComponent(source)).toBe(true);
  });
  it('does not silently guess computed metadata', () => {
    expect(() => isStandaloneComponent('@Component({standalone: mode}) class Example {}')).toThrow('boolean');
  });
});
