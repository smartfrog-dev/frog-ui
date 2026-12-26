import { InjectionToken, type Signal } from '@angular/core';

/**
 * What fr-radio-group shares with the fr-radio options inside it.
 * A token (instead of injecting RadioGroupComponent directly) avoids a circular import,
 * the same way FR_FORM_FIELD does for fr-form-field / fr-input.
 */
export interface RadioGroupContext {
  /** Native `name` shared by all radios: gives arrow keys and one Tab stop per group. */
  readonly name: Signal<string>;
  /** The selected value; null = nothing selected. */
  readonly value: Signal<unknown>;
  readonly disabled: Signal<boolean>;
  readonly required: Signal<boolean>;
  /** Called by a radio on its native `change` event. */
  select(value: unknown): void;
}

export const FR_RADIO_GROUP = new InjectionToken<RadioGroupContext>(
  'FR_RADIO_GROUP',
);
