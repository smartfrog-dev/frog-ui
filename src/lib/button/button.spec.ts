import { render, screen } from '@testing-library/angular';
import userEvent, {
  PointerEventsCheckLevel,
} from '@testing-library/user-event';
import { ButtonComponent } from './button';
import { IconButtonComponent } from './icon-button';

const imports = [ButtonComponent, IconButtonComponent];

/**
 * The CSS already sets pointer-events: none on disabled/loading buttons, and
 * user-event refuses to click such elements. We click anyway, to prove the component itself
 * blocks the click (CSS alone does not stop Enter/Space or programmatic clicks).
 */
const userIgnoringCss = () =>
  userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never });

describe('fr-button', () => {
  it('defaults to the secondary variant and md size (md = no size modifier)', async () => {
    await render(`<button fr-button>Save</button>`, { imports });

    const button = screen.getByRole('button', { name: 'Save' });
    expect([...button.classList]).toEqual(['fr-btn', 'fr-btn--secondary']);
  });

  it('applies variant and size modifiers from the CSS', async () => {
    await render(
      `<button fr-button variant="primary" size="touch">Take a photo</button>
       <button fr-button variant="danger" size="sm">Delete</button>
       <button fr-button variant="ghost" size="md">More</button>`,
      { imports },
    );

    expect(screen.getByRole('button', { name: 'Take a photo' }).className).toBe(
      'fr-btn fr-btn--primary fr-btn--touch',
    );
    expect(screen.getByRole('button', { name: 'Delete' }).className).toBe(
      'fr-btn fr-btn--danger fr-btn--sm',
    );
    expect(screen.getByRole('button', { name: 'More' }).className).toBe(
      'fr-btn fr-btn--ghost',
    );
  });

  describe('type', () => {
    it('is type="button" by default, so it does not submit a surrounding form', async () => {
      const submitted = vi.fn();
      await render(
        `<form (submit)="onSubmit($event)"><button fr-button>Continue</button></form>`,
        { imports, componentProperties: { onSubmit: preventAnd(submitted) } },
      );

      const button = screen.getByRole('button', { name: 'Continue' });
      expect(button.getAttribute('type')).toBe('button');
      await userEvent.click(button);
      expect(submitted).not.toHaveBeenCalled();
    });

    it('keeps an explicit type="submit", which submits the form', async () => {
      const submitted = vi.fn();
      await render(
        `<form (submit)="onSubmit($event)"><button fr-button type="submit">Send</button></form>`,
        { imports, componentProperties: { onSubmit: preventAnd(submitted) } },
      );

      await userEvent.click(screen.getByRole('button', { name: 'Send' }));
      expect(submitted).toHaveBeenCalledTimes(1);
    });

    it('sets no type on <a fr-button>', async () => {
      await render(`<a fr-button href="/documents">Documents</a>`, { imports });

      expect(
        screen.getByRole('link', { name: 'Documents' }).hasAttribute('type'),
      ).toBe(false);
    });
  });

  it('disabled <button> uses the native attribute and ignores clicks', async () => {
    const clicked = vi.fn();
    await render(
      `<button fr-button disabled (click)="clicked()">Save</button>`,
      {
        imports,
        componentProperties: { clicked },
      },
    );

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.hasAttribute('disabled')).toBe(true);
    await userIgnoringCss().click(button);
    expect(clicked).not.toHaveBeenCalled();
  });

  describe('loading', () => {
    async function renderLoading() {
      const clicked = vi.fn();
      await render(
        `<button fr-button variant="primary" loading (click)="clicked()">Save</button>`,
        { imports, componentProperties: { clicked } },
      );
      return {
        clicked,
        button: screen.getByRole('button', { name: 'Save' }),
      };
    }

    it('marks the button busy and keeps its accessible name', async () => {
      const { button } = await renderLoading();

      expect(button.getAttribute('aria-busy')).toBe('true');
      expect(button.getAttribute('aria-disabled')).toBe('true');
      expect(button.classList).toContain('is-loading');
      // getByRole(..., { name: 'Save' }) above already proves the name is still there
    });

    it('blocks mouse clicks, Enter and Space, and keeps the focus', async () => {
      const { clicked, button } = await renderLoading();
      const user = userIgnoringCss();

      await user.click(button);
      button.focus();
      await user.keyboard('{Enter}');
      await user.keyboard(' ');

      expect(clicked).not.toHaveBeenCalled();
      expect(button.hasAttribute('disabled')).toBe(false); // not disabled → focus is not lost
      expect(document.activeElement).toBe(button);
    });
  });

  it('disabled <a fr-button> is aria-disabled, leaves the tab order and does not navigate', async () => {
    const clicked = vi.fn();
    await render(
      `<a fr-button href="/x" disabled (click)="clicked()">Archive</a>`,
      {
        imports,
        componentProperties: { clicked },
      },
    );

    const link = screen.getByRole('link', { name: 'Archive' });
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.getAttribute('tabindex')).toBe('-1');

    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true); // no navigation
    expect(clicked).not.toHaveBeenCalled();
  });
});

describe('fr-icon-button', () => {
  it('has an accessible name from ariaLabel and the class', async () => {
    await render(`<button fr-icon-button ariaLabel="Close">×</button>`, {
      imports,
    });

    const button = screen.getByRole('button', { name: 'Close' });
    expect(button.className).toBe('fr-icon-btn');
    expect(button.getAttribute('type')).toBe('button');
  });

  it('supports size sm (fr-icon-btn--sm)', async () => {
    await render(
      `<button fr-icon-button ariaLabel="Filter" size="sm">⋯</button>`,
      { imports },
    );

    expect(screen.getByRole('button', { name: 'Filter' }).className).toBe(
      'fr-icon-btn fr-icon-btn--sm',
    );
  });

  it('does not submit a surrounding form by default', async () => {
    const submitted = vi.fn();
    await render(
      `<form (submit)="onSubmit($event)"><button fr-icon-button ariaLabel="Search">⌕</button></form>`,
      { imports, componentProperties: { onSubmit: preventAnd(submitted) } },
    );

    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(submitted).not.toHaveBeenCalled();
  });
});

/** Form submit handler for tests: stops the (unimplemented) jsdom navigation, then records the call. */
function preventAnd(spy: () => void): (event: Event) => void {
  return (event) => {
    event.preventDefault();
    spy();
  };
}
