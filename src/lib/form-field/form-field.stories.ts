import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  type AbstractControl,
} from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { ButtonComponent } from '../button/button';
import { FormFieldComponent } from './form-field';
import { InputDirective } from './input';

// Texts are examples, not product text.

const grid =
  'display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 320px)); gap: 16px 24px; padding: 16px;';

/** Typed reactive form: errors appear after blur or after a submit attempt. */
@Component({
  selector: 'fr-story-contract-form',
  imports: [
    ReactiveFormsModule,
    FormFieldComponent,
    InputDirective,
    ButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      [formGroup]="form"
      (ngSubmit)="submit()"
      novalidate
      style="display: grid; gap: 16px; padding: 16px; max-width: 360px;"
    >
      <fr-form-field
        label="Contract partner"
        hint="Legal name from the commercial register"
        required
        [error]="
          errorFor(form.controls.partner, 'Please enter the contract partner')
        "
      >
        <input fr-input formControlName="partner" autocomplete="organization" />
      </fr-form-field>
      <fr-form-field
        label="Contract start"
        hint="z. B. 01.01.2027"
        required
        [error]="errorFor(form.controls.start, 'Date in the format DD.MM.YYYY')"
      >
        <input fr-input formControlName="start" inputmode="numeric" />
      </fr-form-field>
      <fr-form-field
        label="IBAN"
        hint="For invoices"
        [error]="
          errorFor(
            form.controls.iban,
            'An IBAN starts with two letters, for example DE'
          )
        "
      >
        <input fr-input numeric formControlName="iban" />
      </fr-form-field>
      <div>
        <button fr-button variant="primary" type="submit">Save</button>
      </div>
      @if (saved()) {
        <p class="fr-caption" role="status">
          Saved: {{ form.getRawValue().partner }}
        </p>
      }
    </form>
  `,
})
class ContractFormStoryComponent {
  readonly form = new FormGroup({
    partner: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    start: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/^\d{2}\.\d{2}\.\d{4}$/),
      ],
    }),
    iban: new FormControl('', {
      nonNullable: true,
      validators: [Validators.pattern(/^([A-Z]{2}.*)?$/)],
    }),
  });

  protected readonly submitted = signal(false);
  protected readonly saved = signal(false);

  protected errorFor(control: AbstractControl, message: string): string | null {
    return control.invalid && (control.touched || this.submitted())
      ? message
      : null;
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.saved.set(this.form.valid);
  }
}

const meta: Meta = {
  title: 'Components/TextField',
  decorators: [
    moduleMetadata({ imports: [FormFieldComponent, InputDirective] }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          '`<fr-form-field label hint error required>` wrapping `<input fr-input>` / `<textarea fr-input>`. ' +
          'The field links label, hint and error to the input (label[for], aria-describedby: hint, ' +
          'then error; aria-invalid; aria-required). The input stays native, so Angular forms work ' +
          'unchanged. Texts arrive already translated.',
      },
    },
  },
};
export default meta;

type Story = StoryObj;

export const States: Story = {
  render: () => ({
    template: `<div style="${grid}">
      <fr-form-field label="Contract partner" hint="Legal name from the commercial register">
        <input fr-input value="Sample Logistics Ltd" />
      </fr-form-field>
      <fr-form-field label="Placeholder">
        <input fr-input placeholder="z. B. Weber &amp; Partner" />
      </fr-form-field>
      <fr-form-field label="Required field" required>
        <input fr-input value="Framework agreement 2027" />
      </fr-form-field>
      <fr-form-field label="Disabled">
        <input fr-input value="SF-2026-0142" disabled />
      </fr-form-field>
    </div>`,
  }),
};

/** Hint and error together: the hint explains how to fix the error (GOV.UK pattern). */
export const ErrorState: Story = {
  name: 'Error with hint',
  render: () => ({
    template: `<div style="${grid}">
      <fr-form-field label="Error" hint="z. B. 31.12.2026" error="Date in the format DD.MM.YYYY">
        <input fr-input value="12-11-2026" />
      </fr-form-field>
    </div>`,
  }),
};

export const NumericAndTouch: Story = {
  name: 'Numeric and touch',
  render: () => ({
    template: `<div style="${grid}">
      <fr-form-field label="IBAN">
        <input fr-input numeric value="DE89 3704 0044 0532 0130 00" />
      </fr-form-field>
      <fr-form-field label="Amount (Touch, 44 px)">
        <input fr-input numeric size="touch" inputmode="decimal" value="1.284,50" />
      </fr-form-field>
    </div>`,
  }),
};

export const Textarea: Story = {
  render: () => ({
    template: `<div style="${grid}">
      <fr-form-field label="Note" hint="Visible to all signers">
        <textarea fr-input rows="4">Please sign by Friday.</textarea>
      </fr-form-field>
    </div>`,
  }),
};

/** Russian labels, as ("Моно для номеров"). */
export const RussianLabels: Story = {
  name: 'Russian labels',
  render: () => ({
    template: `<div style="${grid}">
      <fr-form-field label="Моно для номеров" hint="Номер счёта" required>
        <input fr-input numeric value="DE89 3704 0044 0532 0130 00" />
      </fr-form-field>
    </div>`,
  }),
};

export const ReactiveForm: Story = {
  name: 'Reactive form',
  decorators: [moduleMetadata({ imports: [ContractFormStoryComponent] })],
  render: () => ({ template: `<fr-story-contract-form />` }),
};
