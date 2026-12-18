import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'prizmFileName', standalone: true })
export class PrizmFileNamePipe implements PipeTransform {
  public transform(fileFullName: string): string {
    const dot = fileFullName.lastIndexOf('.');
    return dot > 0 ? fileFullName.slice(0, dot) : fileFullName;
  }
}
