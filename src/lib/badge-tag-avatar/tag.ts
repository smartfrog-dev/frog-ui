import { IconComponent } from '../icon/icon';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { FrogIntl } from '../intl/frog-intl';

let nextId = 0;

/**
 * Frog UI Tag - category or active filter chip.
 * `<fr-tag removable (removed)="…">NDA</fr-tag>`
 *
 * The remove button is named "action + tag text" - "Remove NDA" - via aria-labelledby
 * pointing at the button itself (its aria-label = the action) and at the text. With three
 * tags a screen reader hears three different buttons, and the code never reads textContent.
 *
 * The tag does not remove itself: it emits `removed`, the consumer deletes it from its data
 * and moves the focus (next tag or the filter field), because only the consumer knows where.
 */
@Component({
  selector: 'fr-tag',
  imports: [IconComponent],
  template: `
    <span [id]="textId"><ng-content /></span>
    @if (removable()) {
      <button
        type="button"
        class="fr-tag-x"
        [id]="buttonId"
        [attr.aria-label]="label()"
        [attr.aria-labelledby]="buttonId + ' ' + textId"
        (click)="removed.emit()"
      >
        <svg frIcon="x" size="12"></svg>
      </button>
    }
  `,
  styleUrl: './badge-tag-avatar.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'fr-tag' },
})
export class TagComponent {
  readonly removable = input(false, { transform: booleanAttribute });
  /** The action word of the remove button; default from FrogIntl ("Remove"). */
  readonly removeLabel = input<string>();
  readonly removed = output<void>();

  private readonly intl = inject(FrogIntl);
  private readonly id = `fr-tag-${++nextId}`;
  protected readonly textId = `${this.id}-text`;
  protected readonly buttonId = `${this.id}-remove`;

  protected readonly label = computed(
    () => this.removeLabel() ?? this.intl.removeLabel(),
  );
}
