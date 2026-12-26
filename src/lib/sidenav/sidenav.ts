import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

/**
 * Frog UI SideNav - `<fr-sidenav ariaLabel="…">`.
 * A <nav> landmark; slots: `[frSidenavBrand]` on top, items / groups, `[frSidenavFooter]`
 * at the bottom (profile). No router here: the app sets links and `aria-current`
 * (routerLinkActive + ariaCurrentWhenActive="page"); the library only styles them.
 */
@Component({
  selector: 'fr-sidenav',
  template: `<nav class="fr-sidenav" [attr.aria-label]="ariaLabel()">
    <ng-content select="[frSidenavBrand]" />
    <ng-content />
    <div class="fr-sidenav-spacer"></div>
    <ng-content select="[frSidenavFooter]" />
  </nav>`,
  styleUrl: './sidenav.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidenavComponent {
  /** Name of the navigation landmark, e.g. "Main navigation" (from i18n). */
  readonly ariaLabel = input.required<string>();
}
