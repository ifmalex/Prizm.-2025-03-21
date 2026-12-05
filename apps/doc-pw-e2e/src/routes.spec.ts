import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { expect, test } from './fixtures';

// Inspect route declarations without executing the Angular application in Node.
function lazyRoutes(file: string): string[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const result: string[] = [];
  function visit(node: ts.Node, prefix = ''): void {
    if (ts.isObjectLiteralExpression(node)) {
      const props = node.properties.filter(ts.isPropertyAssignment);
      const prop = (name: string) => props.find(p => p.name.getText(source) === name)?.initializer;
      const path = prop('path');
      if (path && ts.isStringLiteral(path)) {
        const full = `${prefix}/${path.text}`;
        if (prop('loadChildren')) result.push(full);
        const children = prop('children');
        if (children) visit(children, full);
        return;
      }
    }
    ts.forEachChild(node, child => visit(child, prefix));
  }
  visit(source);
  return result;
}

const routes = [
  ...lazyRoutes(resolve(__dirname, '../../doc/src/app/app.routes.ts')),
  ...lazyRoutes(resolve(__dirname, '../../doc/src/app/addons/routes.ts')),
];
for (const route of routes) {
  test(`lazy page renders: ${route}`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.ok()).toBe(true);
    if (route === '/about-prizm/license') {
      await expect(page.locator('prizm-license2')).toContainText('The MIT License (MIT)');
    } else if (route === '/guidelines/grid') {
      await expect(page.locator('prizm-frame18')).toBeVisible();
    } else {
      await expect(page.locator('prizm-doc-page').first()).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 }).first()).not.toBeEmpty();
    }
    expect(new URL(page.url()).pathname.replace(/\/$/, '')).toBe(route);
  });
}
