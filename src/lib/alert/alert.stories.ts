import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { ButtonComponent } from '../button/button';
import { AlertActionsDirective, AlertComponent } from './alert';

// Texts are examples, not product text.

const column =
  'display: flex; flex-direction: column; gap: 12px; max-width: 480px; padding: 16px;';

/** The inline examples, same order, roles and texts. */
const inline = `<div style="${column}">
  <fr-alert tone="error" live>Wrong email address or password.</fr-alert>
  <fr-alert tone="warning" live>
    Too many attempts. Please try again in 15 minutes.
  </fr-alert>
  <fr-alert dismissible>Your session has expired. Please sign in again.</fr-alert>
  <fr-alert tone="success" live title="Password changed">
    You can now sign in with the new password.
    <div fr-alert-actions>
      <button fr-button variant="secondary" size="sm">Go to sign-in</button>
    </div>
  </fr-alert>
</div>`;

const banners = `<div style="display: flex; flex-direction: column; background: var(--bg-surface);">
  <fr-alert variant="banner" tone="warning" live>
    Offline - 3 receipts will be synchronized when the connection is back.
    <div fr-alert-actions>
      <button fr-button variant="ghost" size="sm">Synchronize now</button>
    </div>
  </fr-alert>
  <fr-alert variant="banner">
    Demo mode - all data is deleted after 24 hours.
    <div fr-alert-actions><button fr-button variant="ghost" size="sm">Restart</button></div>
  </fr-alert>
</div>`;

/**
 * Controlled visibility: the alert only moves the focus and emits `dismissed`;
 * this host owns the `visible` state and removes the alert with @if.
 */
@Component({
  selector: 'fr-story-session-expired',
  imports: [AlertComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="${column}">
      <h1 style="font-size: 20px; margin: 0;">Sign in</h1>
      @if (visible()) {
        <fr-alert dismissible (dismissed)="visible.set(false)">
          Your session has expired. Please sign in again.
        </fr-alert>
      }
      <button fr-button data-testid="next">Sign in</button>
    </div>
  `,
})
class SessionExpiredStoryComponent {
  protected readonly visible = signal(true);
}

/**
 * Re-announcement: every failed submit re-creates the alert, so a screen reader
 * announces the same text again. `@if (submitCount())` would keep the same element once
 * the counter is 1; `@for` keyed by the counter replaces it.
 */
@Component({
  selector: 'fr-story-failed-sign-in',
  imports: [AlertComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="${column}">
      @for (n of [submitCount()]; track n) {
        @if (n > 0) {
          <fr-alert tone="error" live
            >Wrong email address or password.</fr-alert
          >
        }
      }
      <button fr-button (click)="submitCount.set(submitCount() + 1)">
        Sign in
      </button>
    </div>
  `,
})
class FailedSignInStoryComponent {
  protected readonly submitCount = signal(0);
}

const meta: Meta<AlertComponent> = {
  title: 'Components/Alert',
  component: AlertComponent,
  decorators: [
    moduleMetadata({ imports: [AlertActionsDirective, ButtonComponent] }),
  ],
};
export default meta;
type Story = StoryObj<AlertComponent>;

export const Inline: Story = {
  render: () => ({ template: inline }),
};

export const Banner: Story = {
  render: () => ({ template: banners }),
};

export const DarkTheme: Story = {
  name: 'Dark theme',
  render: () => ({
    template: `<div data-theme="dark" style="background: var(--bg-page);">${inline}${banners}</div>`,
  }),
};

export const Dismissible: Story = {
  name: 'Dismissible (host removes it, focus moves on)',
  decorators: [moduleMetadata({ imports: [SessionExpiredStoryComponent] })],
  render: () => ({ template: `<fr-story-session-expired />` }),
};

export const Reannounce: Story = {
  name: 'Re-announce on every failed submit',
  decorators: [moduleMetadata({ imports: [FailedSignInStoryComponent] })],
  render: () => ({ template: `<fr-story-failed-sign-in />` }),
};
