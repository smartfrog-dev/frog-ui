import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { type FormFieldContext, FR_FORM_FIELD } from './form-field-context';
import { IconComponent } from '../icon/icon';
import { InputDirective } from './input';

let nextId = 0;

/**
 * Frog UI FormField - `<fr-form-field label="…"><input fr-input /></fr-form-field>`.
 * Renders label, hint and error and links them to the input:
 * label[for] → input id; aria-describedby → hint, then error; aria-invalid; aria-required.
 * Texts arrive already translated.
 */
@Component({
  selector: 'fr-form-field',
  imports: [IconComponent],
  template: `
    <label [for]="inputId()"
      >{{ label() }}
      @if (required()) {
        <span class="fr-required" aria-hidden="true">*</span>
      }
    </label>
    <ng-content />
    @if (hint()) {
      <span class="fr-hint" [id]="hintId">{{ hint() }}</span>
    }
    @if (error()) {
      <span class="fr-error-msg" [id]="errorId">
        <svg frIcon="triangle-alert" size="14"></svg>
        {{ error() }}
      </span>
    }
  `,
  styleUrl: './form-field.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'fr-form-item' },
  providers: [{ provide: FR_FORM_FIELD, useExisting: FormFieldComponent }],
})
export class FormFieldComponent implements FormFieldContext {
  readonly label = input.required<string>();
  /** Shown under the field; often explains how to fix an error, so it stays visible with it. */
  readonly hint = input<string>();
  /** Non-empty → invalid state, message with icon, aria-invalid="true". */
  readonly error = input<string | null>(null);
  /** Decorative marker (aria-hidden) + aria-required on the input. */
  readonly required = input(false, { transform: booleanAttribute });

  readonly generatedId = `fr-field-${++nextId}`;
  protected readonly hintId = `${this.generatedId}-hint`;
  protected readonly errorId = `${this.generatedId}-error`;

  private readonly control = contentChild(InputDirective);
  protected readonly inputId = computed(
    () => this.control()?.id ?? this.generatedId,
  );

  readonly invalid = computed(() => !!this.error());

  // Hint first, then error (GOV.UK pattern): the hint often explains how to fix the error.
  readonly describedBy = computed(() => {
    const ids = [
      this.hint() ? this.hintId : null,
      this.error() ? this.errorId : null,
    ];
    return ids.filter((id) => id !== null).join(' ') || null;
  });
}
