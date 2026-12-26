import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

/**
 * Frog UI SideNav item - `<a fr-sidenav-item routerLink="…" [count]="3">` (SidenavItemProps).
 * The icon is projected by the app: `<svg class="fr-ico">…</svg>`.
 *
 * The count is read together with the name: accessible name "Drafts, 3", not
 * "Drafts3". The hidden ", 3" sits INLINE next to the text inside one wrapper span:
 * the item is a flex box, and browsers put a space between flex items (and around
 * absolutely positioned elements) when they compute the name → "Drafts , 3".
 * The visible number is aria-hidden so it is not read twice.
 */
@Component({
  selector: 'a[fr-sidenav-item]',
  template: `<ng-content select="svg, .fr-ico" />
    <span class="fr-sidenav-text"
      ><ng-content />
      @if (count() !== null) {
        <span class="fr-visually-hidden">{{ ', ' + count() }}</span>
      }
    </span>
    @if (count() !== null) {
      <span class="fr-count fr-num" aria-hidden="true">{{ count() }}</span>
    }`,
  styleUrl: './sidenav.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'fr-sidenav-item' },
})
export class SidenavItemComponent {
  readonly count = input<number | null>(null);
}
