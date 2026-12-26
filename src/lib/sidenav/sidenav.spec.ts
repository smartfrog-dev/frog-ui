import { render, screen } from '@testing-library/angular';
import { userEvent } from '@testing-library/user-event';
import { SidenavGroupComponent } from './sidenav-group';
import { SidenavItemComponent } from './sidenav-item';
import { SidenavComponent } from './sidenav';

const imports = [SidenavComponent, SidenavItemComponent, SidenavGroupComponent];

// Requirement: name, comma, count. Spaces around the comma depend on the engine's
// name computation (Chromium adds one before it, jsdom does not), so they are free.
const draftsName = /^Drafts\s*,\s*3$/;

// The app sets aria-current (routerLinkActive); the library only styles it.
const template = `
  <fr-sidenav ariaLabel="Main navigation">
    <span frSidenavBrand>Acme Docs</span>
    <a fr-sidenav-item href="#a" aria-current="page">Overview</a>
    <a fr-sidenav-item href="#b" [count]="3">Drafts</a>
    <fr-sidenav-group label="Administration">
      <a fr-sidenav-item href="#c">Templates</a>
    </fr-sidenav-group>
    <span frSidenavFooter>max.sample@example.com</span>
  </fr-sidenav>`;

describe('fr-sidenav', () => {
  it('is a navigation landmark named by ariaLabel, with brand and footer slots', async () => {
    await render(template, { imports });

    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(nav).toHaveClass('fr-sidenav');
    expect(nav).toHaveTextContent('Acme Docs');
    expect(nav).toHaveTextContent('max.sample@example.com');
  });

  it('items are links with fr-sidenav-item; aria-current from the app is kept', async () => {
    await render(template, { imports });

    const active = screen.getByRole('link', { name: 'Overview' });
    expect(active).toHaveClass('fr-sidenav-item');
    expect(active).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Templates' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('the count is read with the item name, separated by a comma: "Drafts, 3"', async () => {
    await render(template, { imports });

    const link = screen.getByRole('link', { name: draftsName });
    const count = link.querySelector('.fr-count');
    expect(count).toHaveClass('fr-num');
    expect(count).toHaveTextContent(/^3$/); // the comma is for screen readers only
  });

  it('no count → no fr-count element', async () => {
    await render(template, { imports });

    expect(
      screen.getByRole('link', { name: 'Overview' }).querySelector('.fr-count'),
    ).toBeNull();
  });

  it('a group is role="group" named by its visible label', async () => {
    await render(template, { imports });

    const group = screen.getByRole('group', { name: 'Administration' });
    const labelId = group.getAttribute('aria-labelledby');
    expect(labelId).toBeTruthy();
    const label = document.getElementById(labelId as string);
    expect(label).toHaveClass('fr-sidenav-group');
    expect(label).toHaveTextContent('Administration');
    expect(group).toContainElement(
      screen.getByRole('link', { name: 'Templates' }),
    );
  });

  it('two groups get different label ids', async () => {
    await render(
      `<fr-sidenav ariaLabel="Nav">
         <fr-sidenav-group label="One"><a fr-sidenav-item href="#1">A</a></fr-sidenav-group>
         <fr-sidenav-group label="Two"><a fr-sidenav-item href="#2">B</a></fr-sidenav-group>
       </fr-sidenav>`,
      { imports },
    );

    const [one, two] = screen.getAllByRole('group');
    expect(one.getAttribute('aria-labelledby')).not.toBe(
      two.getAttribute('aria-labelledby'),
    );
  });

  it('Tab moves through the links in order', async () => {
    const user = userEvent.setup();
    await render(template, { imports });

    await user.tab();
    expect(screen.getByRole('link', { name: 'Overview' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: draftsName })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Templates' })).toHaveFocus();
  });
});
