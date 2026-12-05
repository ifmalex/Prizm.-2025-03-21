import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    selector: 'prizm-input-statuses-example',
    templateUrl: './input-statuses-example.component.html',
    styleUrls: ['./input-statuses-example.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class InputStatusesExampleComponent {}
