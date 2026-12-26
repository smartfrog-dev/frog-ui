import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { AvatarComponent } from '../badge-tag-avatar/avatar';
import { ButtonComponent } from '../button/button';
import { SidenavDrawerComponent } from './sidenav-drawer';
import { SidenavGroupComponent } from './sidenav-group';
import { SidenavItemComponent } from './sidenav-item';
import { SidenavComponent } from './sidenav';

// Texts are examples, not product text.

const nav = (
  body: string,
) => `<fr-sidenav ariaLabel="Main navigation" style="display: block; height: 360px;">
  <span frSidenavBrand style="padding: 4px 12px 12px; font-weight: 600;">Acme Docs</span>
  ${body}
</fr-sidenav>`;

/** Icons belong to the app; these come from Lucide (https://lucide.dev, ISC license). */
const icons = {
  house:
    'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8 M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  inbox:
    'M22 12h-6l-2 3h-4l-2-3H2 M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
  send: 'M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z M21.854 2.147l-10.94 10.939',
  history:
    'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8 M3 3v5h5 M12 7v5l4 2',
  fileText:
    'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z M14 2v5a1 1 0 0 0 1 1h5 M10 9H8 M16 13H8 M16 17H8',
};

const item = (icon: keyof typeof icons, text: string, extra = '') =>
  `<a fr-sidenav-item href="#" ${extra}><svg class="fr-ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[icon]}"></path></svg>${text}</a>`;

const full = nav(`
  ${item('house', 'Overview')}
  ${item('inbox', 'Documents', 'aria-current="page" [count]="12"')}
  ${item('send', 'Sent')}
  ${item('history', 'Log')}
  <fr-sidenav-group label="Administration">
    ${item('fileText', 'Templates')}
  </fr-sidenav-group>
  <div frSidenavFooter style="display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-top: 1px solid var(--border-subtle);">
    <fr-avatar name="Max Sample" />
    <span class="fr-caption">max.sample&#64;example.com</span>
  </div>`);

const meta: Meta<SidenavComponent> = {
  title: 'Components/SideNav',
  component: SidenavComponent,
  decorators: [
    moduleMetadata({
      imports: [
        SidenavItemComponent,
        SidenavGroupComponent,
        SidenavDrawerComponent,
        ButtonComponent,
        AvatarComponent,
      ],
    }),
  ],
};
export default meta;
type Story = StoryObj<SidenavComponent>;

/** Brand, items with icons, active item with count, group, profile in the footer. */
export const Default: Story = { render: () => ({ template: full }) };

/** Active item: brand-subtle background, brand colour, weight 500, aria-current="page". */
export const ActiveItem: Story = {
  name: 'Active item',
  render: () => ({
    template: nav(`
      ${item('house', 'Overview', 'aria-current="page"')}
      ${item('inbox', 'Documents')}`),
  }),
};

/** Counts in fr-count (mono); read as "Drafts, 3". */
export const Counts: Story = {
  render: () => ({
    template: nav(`
      ${item('inbox', 'Documents', '[count]="12"')}
      ${item('fileText', 'Drafts', '[count]="3"')}
      ${item('send', 'Sent')}`),
  }),
};

/** A group with a visible label: role="group" named by it. */
export const Group: Story = {
  render: () => ({
    template: nav(`
      ${item('house', 'Overview')}
      <fr-sidenav-group label="Administration">
        ${item('fileText', 'Templates')}
      </fr-sidenav-group>`),
  }),
};

/** Visible focus (focus-ring token): .is-focus mirrors :focus-visible statically. */
export const Focused: Story = {
  render: () => ({
    template: nav(`
      ${item('house', 'Overview', 'aria-current="page"')}
      ${item('inbox', 'Documents', 'class="is-focus" [count]="12"')}
      ${item('send', 'Sent')}`),
  }),
};

export const DarkTheme: Story = {
  name: 'Dark theme',
  render: () => ({
    template: `<div data-theme="dark" style="background: var(--bg-page);">${full}</div>`,
  }),
};

const drawerNav = `<fr-sidenav ariaLabel="Main navigation">
  <span frSidenavBrand style="padding: 4px 12px 12px; font-weight: 600;">Acme Docs</span>
  ${item('house', 'Overview', 'aria-current="page"')}
  ${item('inbox', 'Documents', '[count]="12"')}
  ${item('send', 'Sent')}
</fr-sidenav>
<span frDrawerFooter class="fr-caption">Language · Design</span>`;

/** A long page, so the e2e test can check that it does not scroll under the drawer. */
const drawerPage = (open: boolean) => ({
  props: { open },
  template: `<div style="padding: 16px; min-height: 300vh;">
    <button fr-button variant="secondary" (click)="open = true">Open menu</button>
    <fr-sidenav-drawer [(open)]="open" ariaLabel="Menu">${drawerNav}</fr-sidenav-drawer>
  </div>`,
});

/** Mobile menu: native modal <dialog>; Escape, backdrop, close button or an item click close it. */
export const Drawer: Story = { render: () => drawerPage(false) };

/** Open from the start, so axe checks the open state. */
export const DrawerOpen: Story = {
  name: 'Drawer open',
  render: () => drawerPage(true),
};

export const DrawerDarkTheme: Story = {
  name: 'Drawer dark theme',
  render: () => {
    const page = drawerPage(true);
    return {
      ...page,
      template: `<div data-theme="dark" style="background: var(--bg-page);">${page.template}</div>`,
    };
  },
};
