import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { AvatarComponent } from './avatar';
import { AvatarStackComponent } from './avatar-stack';

// Texts are examples, not product text.

const row =
  'display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 16px;';

const signers = [
  'Anna Berger',
  'Jonas Becker',
  'Max Sample',
  'Lena Vogel',
  'Ivan Petrov',
];

/** Sizes md / sm and the stack with "+N"; signing progress is text next to it. */
const overview = `<div style="${row}">
  <fr-avatar name="Anna Berger" />
  <fr-avatar name="Jonas Becker" size="sm" />
  <fr-avatar-stack
    data-testid="stack"
    [names]="signers"
    ariaLabel="Signers: Anna Berger, Jonas Becker, Max Sample and 2 more"
  />
  <span class="fr-caption fr-num">2/3</span>
</div>`;

const meta: Meta<AvatarComponent> = {
  title: 'Components/Avatar',
  component: AvatarComponent,
  decorators: [moduleMetadata({ imports: [AvatarStackComponent] })],
};
export default meta;
type Story = StoryObj<AvatarComponent>;

export const Overview: Story = {
  render: () => ({ props: { signers }, template: overview }),
};

export const DarkTheme: Story = {
  name: 'Dark theme',
  render: () => ({
    props: { signers },
    template: `<div data-theme="dark" style="background: var(--bg-page);">${overview}</div>`,
  }),
};

/** Initials from German, Turkish-German and Cyrillic names; a single name gives one letter. */
export const Names: Story = {
  name: 'Names (en, ru)',
  render: () => ({
    template: `<div style="${row}">
      <fr-avatar name="Ursula von der Leyen" />
      <fr-avatar name="Özlem Çelik" />
      <fr-avatar name="Анна Беркер" />
      <fr-avatar name="Max" />
    </div>`,
  }),
};

/** sm stack (22 px) as in table cells, with progress next to it. */
export const SmallStack: Story = {
  name: 'Stack sm (table cell)',
  render: () => ({
    props: { signers },
    template: `<div style="${row}">
      <fr-avatar-stack
        data-testid="stack-sm"
        size="sm"
        [names]="signers"
        ariaLabel="Signers: Anna Berger, Jonas Becker, Max Sample and 2 more"
      />
      <span class="fr-caption fr-num">2/3</span>
    </div>`,
  }),
};
