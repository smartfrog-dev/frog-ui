import {
  booleanAttribute,
  computed,
  Directive,
  HostAttributeToken,
  inject,
  input,
  isDevMode,
} from '@angular/core';
import { FR_FORM_FIELD } from './form-field-context';

export type InputSize = 'md' | 'touch';

/**
 * Frog UI Input - directive on the native `<input fr-input>` / `<textarea fr-input>`.
 * The element stays native, so Angular forms use their standard
 * DefaultValueAccessor (formControlName, [formControl], ngModel) - no own ControlValueAccessor.
 * Id and ARIA links come from the surrounding fr-form-field.
 */
@Directive({
  selector: 'input[fr-input], textarea[fr-input]',
  host: {
    '[class]': 'hostClass()',
    '[attr.id]': 'id',
    '[attr.aria-describedby]': 'field?.describedBy() ?? null',
    '[attr.aria-invalid]': 'field?.invalid() ? "true" : null',
    '[attr.aria-required]': 'field?.required() ? "true" : null',
  },
})
export class InputDirective {
  /** IBAN, amounts, numbers: IBM Plex Mono + tabular figures (class fr-num). */
  readonly numeric = input(false, { transform: booleanAttribute });
  readonly size = input<InputSize>('md');

  protected readonly field = inject(FR_FORM_FIELD, { optional: true });

  /** An explicit static id is kept; otherwise the field's generated id is used. */
  readonly id: string | null =
    inject(new HostAttributeToken('id'), { optional: true }) ??
    this.field?.generatedId ??
    null;

  protected readonly hostClass = computed(() => {
    const classes = ['fr-field'];
    if (this.numeric()) classes.push('fr-num');
    if (this.size() === 'touch') classes.push('fr-field--touch');
    if (this.field?.invalid()) classes.push('is-invalid');
    return classes.join(' ');
  });

  constructor() {
    // Without fr-form-field there is no label, hint or error link → inaccessible field.
    // Fail loudly while developing; production builds skip the check.
    if (!this.field && isDevMode()) {
      throw new Error(
        'fr-input must be placed inside fr-form-field (it provides the label and ARIA links).',
      );
    }
  }
}
