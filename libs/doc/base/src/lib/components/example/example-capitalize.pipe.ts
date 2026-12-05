import { tuiCapitalizeFirstLetter } from '@taiga-ui/legacy';
import { Pipe, PipeTransform } from '@angular/core';
import { tuiIsString } from '@taiga-ui/cdk';
import { PolymorpheusContent } from '@taiga-ui/polymorpheus';

@Pipe({
  name: `prizmDocExampleCapitalize`,
  standalone: false,
})
export class PrizmDocExampleCapitalizePipe implements PipeTransform {
  public transform(content: PolymorpheusContent): PolymorpheusContent {
    return tuiIsString(content) ? tuiCapitalizeFirstLetter(content) : content;
  }
}
