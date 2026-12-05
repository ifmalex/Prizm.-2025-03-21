import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { PrizmDestroyService } from '@prizm-ui/helpers';
import { map } from 'rxjs/operators';
import { PrizmHintContainerComponent } from '../hint/hint-container.component';

@Component({
  selector: 'prizm-tooltip-container',
  template: `
    <div class="box prizm-font-main-body-14" prizmFocusTrap>
      <prizm-scrollbar visibility="hidden">
        <ng-container *polymorphOutlet="content() as data; context: context">
          <div class="content">{{ data }}</div>
        </ng-container>
      </prizm-scrollbar>

      @switch (position$ | async) {
        <!--        <prizm-icon class="arrow-icon" *ngSwitchCase="'r'" iconClass="chevrons-menu-left"></prizm-icon>-->
        <!--        <prizm-icon class="arrow-icon" *ngSwitchCase="'rb'" iconClass="chevrons-menu-left"></prizm-icon>-->
        <!--        <prizm-icon class="arrow-icon" *ngSwitchCase="'rt'" iconClass="chevrons-menu-left"></prizm-icon>-->
        <!--        <prizm-icon class="arrow-icon" *ngSwitchCase="'l'" iconClass="chevrons-menu-right"></prizm-icon>-->
        <!--        <prizm-icon class="arrow-icon" *ngSwitchCase="'lb'" iconClass="chevrons-menu-right"></prizm-icon>-->
        <!--        <prizm-icon class="arrow-icon" *ngSwitchCase="'lt'" iconClass="chevrons-menu-right"></prizm-icon>-->
        <!--        <prizm-icon class="arrow-icon" *ngSwitchCase="'tl'" iconClass="chevrons-dropdown"></prizm-icon>-->
        <!--        <prizm-icon class="arrow-icon" *ngSwitchCase="'tr'" iconClass="chevrons-dropdown"></prizm-icon>-->
        <!--        <prizm-icon class="arrow-icon" *ngSwitchCase="'b'" iconClass="chevrons-dropup"></prizm-icon>-->
        <!--        <prizm-icon class="arrow-icon" *ngSwitchCase="'bl'" iconClass="chevrons-dropup"></prizm-icon>-->
        <!--        <prizm-icon class="arrow-icon" *ngSwitchCase="'br'" iconClass="chevrons-dropup"></prizm-icon>-->

        @case ('r') {
          <prizm-icons-full class="arrow-icon" name="chevron-left"></prizm-icons-full>
        }
        @case ('rb') {
          <prizm-icons-full class="arrow-icon" name="chevron-left"></prizm-icons-full>
        }
        @case ('rt') {
          <prizm-icons-full class="arrow-icon" name="chevron-left"></prizm-icons-full>
        }
        @case ('l') {
          <prizm-icons-full class="arrow-icon" name="chevron-right"></prizm-icons-full>
        }
        @case ('lb') {
          <prizm-icons-full class="arrow-icon" name="chevron-right"></prizm-icons-full>
        }
        @case ('lt') {
          <prizm-icons-full class="arrow-icon" name="chevron-right"></prizm-icons-full>
        }
        @case ('tl') {
          <prizm-icons-full class="arrow-icon" name="triangle-down"></prizm-icons-full>
        }
        @case ('tr') {
          <prizm-icons-full class="arrow-icon" name="triangle-down"></prizm-icons-full>
        }
        @case ('b') {
          <prizm-icons-full class="arrow-icon" name="triangle-up"></prizm-icons-full>
        }
        @case ('bl') {
          <prizm-icons-full class="arrow-icon" name="triangle-up"></prizm-icons-full>
        }
        @case ('br') {
          <prizm-icons-full class="arrow-icon" name="triangle-up"></prizm-icons-full>
        }
      }
    </div>
  `,
  styleUrls: ['./tooltip-container.component.less'],
  providers: [PrizmDestroyService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmTooltipContainerComponent extends PrizmHintContainerComponent implements OnInit {
  position$ = this.prizmOverlayControl.position.pos$.pipe(map(({ extra }) => extra));

  override ngOnInit(): void {
    super.ngOnInit();
  }
}
