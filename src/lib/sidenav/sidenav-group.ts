import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

let nextId = 0;

/**
 * Frog UI SideNav group - `<fr-sidenav-group label="Administration">` (SidenavGroupProps).
 * role="group" named by its visible label (aria-labelledby), items inside.
 */
@Component({
  selector: 'fr-sidenav-group',
  template: `<div class="fr-sidenav-group fr-label" [id]="labelId">
      {{ label() }}
    </div>
    <ng-content />`,
  styleUrl: './sidenav.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'group',
    class: 'fr-sidenav-group-list',
    '[attr.aria-labelledby]': 'labelId',
  },
})
export class SidenavGroupComponent {
  readonly label = input.required<string>();

  protected readonly labelId = `fr-sidenav-group-${++nextId}`;
}
