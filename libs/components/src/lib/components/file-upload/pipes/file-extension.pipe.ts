import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'prizmFileExtension', standalone: true })
export class PrizmFileExtensionPipe implements PipeTransform {
  public transform(fileFullName: string): string {
    const dot = fileFullName.lastIndexOf('.');
    return dot > 0 ? fileFullName.slice(dot) : '';
  }
}
