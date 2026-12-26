import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { ButtonComponent } from '../button/button';
import { RadioComponent } from './radio';
import { RadioGroupComponent } from './radio-group';

// Texts are examples, not product text.

const row =
  'display: flex; gap: 48px; flex-wrap: wrap; align-items: flex-start; padding: 16px;';

/** The two groups of the page: hint + disabled option, and required + error. */
const states = () => ({
  props: {
    order: new FormControl('sequential'),
    level: new FormControl<string | null>(null),
  },
  template: `<div style="${row}">
    <fr-radio-group legend="Signing order" name="order"
      hint="Applies to all signers of this document" [formControl]="order">
      <fr-radio value="sequential" label="One by one - each person waits for the previous one" />
      <fr-radio value="parallel" label="In parallel - everyone at the same time" />
      <fr-radio value="custom" label="Custom (coming soon)" disabled />
    </fr-radio-group>
    <fr-radio-group legend="Signature level" name="level" required
      error="Please choose a signature level" [formControl]="level">
      <fr-radio value="ses" label="Simple (SES)" />
      <fr-radio value="aes" label="Advanced (AES)" />
    </fr-radio-group>
  </div>`,
});

/** Typed reactive form: the error appears after a submit attempt without a choice. */
@Component({
  selector: 'fr-story-signing-form',
  imports: [
    ReactiveFormsModule,
    RadioGroupComponent,
    RadioComponent,
    ButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      [formGroup]="form"
      (ngSubmit)="submitted.set(true)"
      novalidate
      style="display: flex; flex-direction: column; gap: 16px; padding: 16px;"
    >
      <fr-radio-group
        legend="Signature level"
        name="signing-level"
        hint="Defines how legally binding the signature is"
        required
        formControlName="level"
        [error]="
          submitted() && form.controls.level.invalid
            ? 'Please choose a signature level'
            : null
        "
      >
        <fr-radio value="ses" label="Simple (SES)" />
        <fr-radio value="aes" label="Advanced (AES)" />
        <fr-radio value="qes" label="Qualified (QES)" />
      </fr-radio-group>
      <div>
        <button fr-button variant="primary" type="submit">Continue</button>
      </div>
    </form>
  `,
})
class SigningFormStoryComponent {
  readonly form = new FormGroup({
    level: new FormControl<'ses' | 'aes' | 'qes' | null>(null, [
      Validators.required,
    ]),
  });
  protected readonly submitted = signal(false);
}

const meta: Meta = {
  title: 'Components/Radio',
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, RadioGroupComponent, RadioComponent],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          '`<fr-radio-group legend name hint error required>` with `<fr-radio value label disabled>` - ' +
          'native radios sharing `name` (arrow keys, one Tab stop). The group is the ' +
          'ControlValueAccessor; hint and error are described on the fieldset. ' +
          '`name` must be unique on the page.',
      },
    },
  },
};
export default meta;

type Story = StoryObj;

export const States: Story = { render: states };

/** Dark theme: the selected dot is --brand with an inner ring of --bg-surface. */
export const DarkTheme: Story = {
  name: 'Dark theme',
  render: () => {
    const { props, template } = states();
    return {
      props,
      template: `<div data-theme="dark" style="background: var(--bg-page); color: var(--text-primary);">${template}</div>`,
    };
  },
};

/** Long German compounds and Cyrillic labels wrap next to the circle, never cut. */
export const LongLabels: Story = {
  name: 'Long labels (en, ru)',
  render: () => ({
    props: { mode: new FormControl('avv') },
    template: `<div style="${row}; max-width: 360px;">
      <fr-radio-group legend="Contract type" name="contract" [formControl]="mode">
        <fr-radio value="avv" label="Data processing agreement under Art. 28 GDPR" />
        <fr-radio value="nda" label="Non-disclosure agreement" />
        <fr-radio value="ru" label="Договор поручения на обработку персональных данных" />
      </fr-radio-group>
    </div>`,
  }),
};

export const ReactiveForm: Story = {
  name: 'Reactive form',
  decorators: [moduleMetadata({ imports: [SigningFormStoryComponent] })],
  render: () => ({ template: `<fr-story-signing-form />` }),
};
