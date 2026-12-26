import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ProgressComponent } from './progress';
import { ProgressRingComponent } from './progress-ring';
import { SpinnerComponent } from './spinner';

// Texts are examples, not product text.

const states = `<div style="display: flex; flex-wrap: wrap; gap: 48px; align-items: flex-start; padding: 16px;">
  <div style="width: 280px; display: flex; flex-direction: column; gap: 16px;">
    <fr-progress label="Recognizing text" [value]="68" />
    <fr-progress label="Completed" [value]="100" tone="success" />
    <fr-progress label="Failed" [value]="34" tone="error" />
    <fr-progress label="Preparing" [value]="null" />
  </div>
  <div style="display: flex; gap: 24px; align-items: center;">
    <fr-spinner label="Loading" />
    <fr-progress-ring label="Recognizing text" [value]="68" />
    <fr-progress-ring label="Recognizing text" [value]="68" [size]="64" showValue />
  </div>
</div>`;

const meta: Meta<ProgressComponent> = {
  title: 'Components/Progress',
  component: ProgressComponent,
  decorators: [
    moduleMetadata({ imports: [SpinnerComponent, ProgressRingComponent] }),
  ],
};
export default meta;
type Story = StoryObj<ProgressComponent>;

/** Every state, plus indeterminate and the ring with its value. */
export const States: Story = {
  render: () => ({ template: states }),
};

export const DarkTheme: Story = {
  name: 'Dark theme',
  render: () => ({
    template: `<div data-theme="dark" style="background: var(--bg-page);">${states}</div>`,
  }),
};
