import type { Meta, StoryObj } from '@storybook/angular';
import { BadgeComponent } from './badge';

// Texts are examples, not product text.

const row =
  'display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 16px;';

/** All five tones of the badge: the dot shape differs too, never colour only. */
const tones = `<div style="${row}">
  <fr-badge>Draft</fr-badge>
  <fr-badge tone="info">In review</fr-badge>
  <fr-badge tone="warning">Waiting</fr-badge>
  <fr-badge tone="success">Signed</fr-badge>
  <fr-badge tone="error">Declined</fr-badge>
</div>`;

const meta: Meta<BadgeComponent> = {
  title: 'Components/Badge',
  component: BadgeComponent,
};
export default meta;
type Story = StoryObj<BadgeComponent>;

export const Tones: Story = {
  render: () => ({ template: tones }),
};

export const DarkTheme: Story = {
  name: 'Dark theme',
  render: () => ({
    template: `<div data-theme="dark" style="background: var(--bg-page);">${tones}</div>`,
  }),
};

/** Long German and Russian statuses stay on one line inside the pill. */
export const LongLabels: Story = {
  name: 'Long labels (en, ru)',
  render: () => ({
    template: `<div style="${row}">
      <fr-badge tone="warning">Waiting for countersignature</fr-badge>
      <fr-badge tone="info">На проверке у юриста</fr-badge>
      <fr-badge tone="error">Отклонено</fr-badge>
    </div>`,
  }),
};
