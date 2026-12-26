import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { ButtonComponent, type ButtonSize, type ButtonVariant } from './button';
import { IconButtonComponent } from './icon-button';

// Texts are examples, not product text.

const ICON_PEN =
  '<svg class="fr-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16" aria-hidden="true"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/></svg>';
const ICON_UPLOAD =
  '<svg class="fr-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16" aria-hidden="true"><path d="M12 17V4m0 0 5 5m-5-5-5 5M4 20h16"/></svg>';
const ICON_MORE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>';

const row =
  'display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 16px;';

interface PlaygroundArgs {
  label: string;
  variant: ButtonVariant;
  size: ButtonSize;
  loading: boolean;
  disabled: boolean;
}

const meta: Meta<PlaygroundArgs> = {
  title: 'Components/Button',
  decorators: [
    moduleMetadata({ imports: [ButtonComponent, IconButtonComponent] }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          '`<button fr-button>` / `<a fr-button>` - attribute on the native element, so role, ' +
          'keyboard and form behaviour stay native. One primary per screen; danger only for ' +
          'irreversible actions, next to a secondary "Cancel". Default `type="button"`.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PlaygroundArgs>;

export const Playground: Story = {
  args: {
    label: 'Save',
    variant: 'primary',
    size: 'md',
    loading: false,
    disabled: false,
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'ghost', 'danger'],
    },
    size: { control: 'inline-radio', options: ['md', 'sm', 'touch'] },
  },
  render: (args) => ({
    props: args,
    template: `<div style="${row}">
      <button fr-button [variant]="variant" [size]="size" [loading]="loading" [disabled]="disabled">{{ label }}</button>
    </div>`,
  }),
};

export const Variants: Story = {
  render: () => ({
    template: `<div style="${row}">
      <button fr-button variant="primary">${ICON_PEN}Sign</button>
      <button fr-button variant="secondary">${ICON_UPLOAD}Uploading</button>
      <button fr-button variant="ghost">Cancel</button>
      <button fr-button variant="danger">Delete</button>
    </div>`,
  }),
};

export const Sizes: Story = {
  render: () => ({
    template: `<div style="${row}">
      <button fr-button variant="primary" size="sm">Small (32 px)</button>
      <button fr-button variant="primary">Medium (36 px)</button>
      <button fr-button variant="primary" size="touch">Touch (44 px)</button>
    </div>`,
  }),
};

export const States: Story = {
  render: () => ({
    template: `<div style="${row}">
      <button fr-button variant="primary" disabled>Disabled</button>
      <button fr-button variant="secondary" disabled>Disabled</button>
      <button fr-button variant="ghost" disabled>Disabled</button>
      <button fr-button variant="primary" loading>Save</button>
      <button fr-button variant="secondary" loading>Save</button>
    </div>`,
  }),
};

/**
 * Hover and active frozen with the state classes (is-hover / is-active), in both themes.
 * Primary and danger change colour by tokens only (brand-hover/-active,
 * error-hover/-active); in the dark theme they are lighter than the base, because the text is dark.
 */
export const InteractionStates: Story = {
  name: 'Hover and active',
  render: () => ({
    template: `
      @for (theme of ['light', 'dark']; track theme) {
        <div [attr.data-theme]="theme" [attr.data-testid]="'theme-' + theme"
             style="${row}; padding: 16px; background: var(--bg-page)">
          <button fr-button variant="primary" class="is-hover">Sign (hover)</button>
          <button fr-button variant="primary" class="is-active">Sign (active)</button>
          <button fr-button variant="danger">Decline</button>
          <button fr-button variant="danger" class="is-hover">Decline (hover)</button>
          <button fr-button variant="danger" class="is-active">Decline (active)</button>
        </div>
      }`,
  }),
};

export const AsLink: Story = {
  name: 'As link',
  render: () => ({
    template: `<div style="${row}">
      <a fr-button variant="secondary" href="#documents">Go to documents</a>
      <a fr-button variant="secondary" href="#archive" disabled>Archive (disabled)</a>
    </div>`,
  }),
};

export const IconButtons: Story = {
  name: 'Icon buttons',
  render: () => ({
    template: `<div style="${row}">
      <button fr-icon-button ariaLabel="More">${ICON_MORE}</button>
      <button fr-icon-button ariaLabel="More (small)" size="sm">${ICON_MORE}</button>
    </div>`,
  }),
};

/** Long German compounds and Cyrillic labels must not be cut (white-space: nowrap). */
export const LongLabels: Story = {
  name: 'Long labels (en, ru)',
  render: () => ({
    template: `<div style="${row}">
      <button fr-button variant="primary">Data processing agreement</button>
      <button fr-button variant="secondary">Подписать документ</button>
    </div>`,
  }),
};
