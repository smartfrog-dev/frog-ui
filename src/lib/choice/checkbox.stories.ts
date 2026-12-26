import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { ButtonComponent } from '../button/button';
import { CheckboxComponent } from './checkbox';

// Texts are examples, not product text.

const column =
  'display: flex; flex-direction: column; gap: 12px; padding: 16px;';

/** Value comes from a form. */
const states = () => ({
  props: {
    copy: new FormControl(false),
    terms: new FormControl(true),
    locked: new FormControl({ value: false, disabled: true }),
    fixed: new FormControl({ value: true, disabled: true }),
  },
  template: `<div style="${column}">
    <fr-checkbox label="Send me a copy" [formControl]="copy" />
    <fr-checkbox label="Terms accepted" [formControl]="terms" />
    <fr-checkbox label="Partly selected" [indeterminate]="true" />
    <fr-checkbox label="Not available" [formControl]="locked" />
    <fr-checkbox label="Fixed" [formControl]="fixed" />
  </div>`,
});

/** Typed reactive form: the AGB error appears after a submit attempt. */
@Component({
  selector: 'fr-story-terms-form',
  imports: [ReactiveFormsModule, CheckboxComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" novalidate style="${column}">
      <fr-checkbox
        label="I accept the terms"
        hint="Required for registration"
        formControlName="terms"
        [error]="
          submitted() && form.controls.terms.invalid
            ? 'Please accept the terms to continue'
            : null
        "
      />
      <div>
        <button fr-button variant="primary" type="submit">Continue</button>
      </div>
    </form>
  `,
})
class TermsFormStoryComponent {
  readonly form = new FormGroup({
    terms: new FormControl(false, {
      nonNullable: true,
      validators: [Validators.requiredTrue],
    }),
  });
  protected readonly submitted = signal(false);

  protected submit(): void {
    this.submitted.set(true);
  }
}

const meta: Meta = {
  title: 'Components/Checkbox',
  decorators: [
    moduleMetadata({ imports: [ReactiveFormsModule, CheckboxComponent] }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          '`<fr-checkbox label hint error [indeterminate]>` - a native checkbox inside the ' +
          'markup; the boolean value goes through Angular forms (ControlValueAccessor). ' +
          'Errors are text, not color only (WCAG 1.4.1, 3.3.1).',
      },
    },
  },
};
export default meta;

type Story = StoryObj;

export const States: Story = { render: states };

export const WithHint: Story = {
  name: 'With hint',
  render: () => ({
    props: { reminders: new FormControl(false) },
    template: `<div style="${column}">
      <fr-checkbox label="Reminders by email" hint="Once a day when documents are waiting for you" [formControl]="reminders" />
    </div>`,
  }),
};

export const ErrorState: Story = {
  name: 'Error',
  render: () => ({
    props: { terms: new FormControl(false) },
    template: `<div style="${column}">
      <fr-checkbox label="I accept the terms" error="Please accept the terms to continue" [formControl]="terms" />
    </div>`,
  }),
};

/** Dark theme: check marks are masks colored by --text-on-brand, so they keep contrast. */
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

export const ReactiveForm: Story = {
  name: 'Reactive form',
  decorators: [moduleMetadata({ imports: [TermsFormStoryComponent] })],
  render: () => ({ template: `<fr-story-terms-form />` }),
};
