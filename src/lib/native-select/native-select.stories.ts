import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { FormFieldComponent } from '../form-field/form-field';
import { NativeSelectDirective, SelectWrapComponent } from './native-select';

// Texts are examples, not product text.

const options = `
  <option value="de">Deutsch</option>
  <option value="en">English</option>
  <option value="ru">Русский</option>`;

const sizes = `<div style="display: flex; flex-direction: column; gap: 16px; padding: 16px; width: 240px;">
  <fr-select-wrap><select fr-select size="sm" aria-label="Language (sm)">${options}</select></fr-select-wrap>
  <fr-select-wrap><select fr-select aria-label="Language (md)">${options}</select></fr-select-wrap>
  <fr-select-wrap><select fr-select size="touch" aria-label="Language (touch)">${options}</select></fr-select-wrap>
  <fr-select-wrap><select fr-select aria-label="Language (disabled)" disabled>${options}</select></fr-select-wrap>
  <fr-form-field label="Language" hint="Applies to all pages.">
    <fr-select-wrap><select fr-select>${options}</select></fr-select-wrap>
  </fr-form-field>
  <fr-form-field label="Language" error="Please choose a language.">
    <fr-select-wrap><select fr-select>${options}</select></fr-select-wrap>
  </fr-form-field>
</div>`;

const meta: Meta<SelectWrapComponent> = {
  title: 'Components/NativeSelect',
  component: SelectWrapComponent,
  decorators: [
    moduleMetadata({ imports: [NativeSelectDirective, FormFieldComponent] }),
  ],
};
export default meta;
type Story = StoryObj<SelectWrapComponent>;

/** sm / md / touch, disabled, and inside fr-form-field (hint, error). Named by aria-label. */
export const Sizes: Story = {
  render: () => ({ template: sizes }),
};

export const DarkTheme: Story = {
  name: 'Dark theme',
  render: () => ({
    template: `<div data-theme="dark" style="background: var(--bg-page);">${sizes}</div>`,
  }),
};
