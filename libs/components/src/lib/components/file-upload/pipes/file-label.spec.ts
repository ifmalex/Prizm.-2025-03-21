import { PrizmFileNamePipe } from './file-name.pipe';
import { PrizmFileExtensionPipe } from './file-extension.pipe';

describe('file upload names', () => {
  it.each([
    ['report.csv', 'report', '.csv'],
    ['archive.tar.gz', 'archive.tar', '.gz'],
    ['README', 'README', ''],
    ['.gitignore', '.gitignore', ''],
    ['', '', ''],
  ])('keeps the name and suffix of %s visible', (file, name, suffix) => {
    expect(new PrizmFileNamePipe().transform(file)).toBe(name);
    expect(new PrizmFileExtensionPipe().transform(file)).toBe(suffix);
  });
});
