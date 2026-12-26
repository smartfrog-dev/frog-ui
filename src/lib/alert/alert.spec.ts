import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import {
  FrogIntl,
  FrogIntlDe,
  FrogIntlEn,
  FrogIntlRu,
  provideFrogIntl,
} from '../intl/frog-intl';
import { AlertActionsDirective, AlertComponent } from './alert';

// Texts are examples, not product text.

describe('FrogIntl.closeLabel (name of the Alert close button)', () => {
  it.each([
    [FrogIntlDe, 'Schließen'],
    [FrogIntlEn, 'Close'],
    [FrogIntlRu, 'Закрыть'],
  ])('%o → %s', (intl, label) => {
    TestBed.configureTestingModule({ providers: [provideFrogIntl(intl)] });

    expect(TestBed.inject(FrogIntl).closeLabel()).toBe(label);
  });
});

describe('fr-alert', () => {
  it('default: info tone, inline, the message in the body, not focusable itself', async () => {
    await render(
      `<fr-alert data-testid="alert">Your session has expired.</fr-alert>`,
      { imports: [AlertComponent] },
    );

    const alert = screen.getByTestId('alert');
    expect(alert).toHaveClass('fr-alert', 'fr-alert--info');
    expect(alert).not.toHaveClass('fr-alert--banner');
    expect(alert).not.toHaveAttribute('tabindex');
    expect(alert.querySelector('.fr-alert-body')).toHaveTextContent(
      'Your session has expired.',
    );
    expect(screen.queryByRole('button')).toBeNull();
  });

  it.each([
    ['info', 'fr-icon-info'],
    ['success', 'fr-icon-circle-check'],
    ['warning', 'fr-icon-triangle-alert'],
    ['error', 'fr-icon-circle-alert'],
  ])(
    'tone %s: tone class and its own icon shape (%s), decorative, 18×18 (WCAG 1.4.1)',
    async (tone, iconClass) => {
      await render(
        `<fr-alert data-testid="alert" [tone]="tone">Text</fr-alert>`,
        { imports: [AlertComponent], componentProperties: { tone } },
      );

      const alert = screen.getByTestId('alert');
      expect(alert).toHaveClass(`fr-alert--${tone}`);
      const icon = alert.querySelector(':scope > svg');
      expect(icon).toHaveClass('fr-ico', iconClass);
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(icon).toHaveAttribute('width', '18');
      expect(alert.querySelectorAll('svg')).toHaveLength(1);
    },
  );

  it('title: a bold first line inside the body; the host gets no native title tooltip', async () => {
    await render(
      `<fr-alert data-testid="alert" tone="error" title="Sign-in failed">Wrong email address or password.</fr-alert>`,
      { imports: [AlertComponent] },
    );

    const alert = screen.getByTestId('alert');
    const title = alert.querySelector('.fr-alert-body > .fr-alert-title');
    expect(title).toHaveTextContent('Sign-in failed');
    expect(alert).not.toHaveAttribute('title');
  });

  it('banner variant adds fr-alert--banner', async () => {
    await render(
      `<fr-alert data-testid="alert" variant="banner">Demo mode</fr-alert>`,
      { imports: [AlertComponent] },
    );

    expect(screen.getByTestId('alert')).toHaveClass(
      'fr-alert',
      'fr-alert--banner',
    );
  });

  it('actions are projected into div.fr-alert-actions inside the body', async () => {
    await render(
      `<fr-alert data-testid="alert" tone="success">Password changed.
         <div fr-alert-actions><button type="button">Go to sign-in</button></div>
       </fr-alert>`,
      { imports: [AlertComponent, AlertActionsDirective] },
    );

    const actions = screen
      .getByTestId('alert')
      .querySelector('.fr-alert-body > .fr-alert-actions');
    expect(actions).toContainElement(
      screen.getByRole('button', { name: 'Go to sign-in' }),
    );
  });

  describe('live: role only when the message is a reaction to an action', () => {
    it.each(['info', 'success', 'warning', 'error'])(
      'live=false (%s): no role - present since page load, read in reading order',
      async (tone) => {
        await render(
          `<fr-alert data-testid="alert" [tone]="tone">Text</fr-alert>`,
          { imports: [AlertComponent], componentProperties: { tone } },
        );

        expect(screen.getByTestId('alert')).not.toHaveAttribute('role');
      },
    );

    it.each([
      ['error', 'alert'],
      ['warning', 'alert'],
      ['info', 'status'],
      ['success', 'status'],
    ])('live=true, %s → role="%s"', async (tone, role) => {
      await render(`<fr-alert live [tone]="tone">Text</fr-alert>`, {
        imports: [AlertComponent],
        componentProperties: { tone },
      });

      expect(screen.getByRole(role)).toHaveTextContent('Text');
    });
  });

  it('re-announcement: two failed submits in a row insert two different alert elements', async () => {
    // The host pattern from the usage guide: @for over [submitCount()] keyed by the counter.
    @Component({
      imports: [AlertComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <button type="button" (click)="submitCount.set(submitCount() + 1)">
          Sign in
        </button>
        @for (n of [submitCount()]; track n) {
          @if (n > 0) {
            <fr-alert tone="error" live
              >Wrong email address or password.</fr-alert
            >
          }
        }
      `,
    })
    class SignInHost {
      protected readonly submitCount = signal(0);
    }
    await render(SignInHost);
    const user = userEvent.setup();
    const submit = screen.getByRole('button', { name: 'Sign in' });

    await user.click(submit);
    const first = screen.getByRole('alert');
    await user.click(submit);
    const second = screen.getByRole('alert');

    // Same text, but a new node: the reader announces a newly inserted live region again.
    expect(second).toHaveTextContent('Wrong email address or password.');
    expect(second).not.toBe(first);
    expect(first.isConnected).toBe(false);
  });

  describe('dismissible', () => {
    it('close button: fr-icon-btn, type=button, named by FrogIntl ("Close"), 14px decorative x icon', async () => {
      await render(`<fr-alert dismissible>Text</fr-alert>`, {
        imports: [AlertComponent],
      });

      const close = screen.getByRole('button', { name: 'Close' });
      expect(close).toHaveClass('fr-icon-btn');
      expect(close).toHaveAttribute('type', 'button');
      const icon = close.querySelector('svg');
      expect(icon).toHaveClass('fr-icon-x');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(icon).toHaveAttribute('width', '14');
    });

    it.each([
      [FrogIntlEn, 'Close'],
      [FrogIntlRu, 'Закрыть'],
    ])('uses the provided FrogIntl (%o → "%s")', async (intl, name) => {
      await render(`<fr-alert dismissible>Text</fr-alert>`, {
        imports: [AlertComponent],
        providers: [provideFrogIntl(intl)],
      });

      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    });

    it('follows a language switch at runtime (FrogIntl members are signals)', async () => {
      @Injectable()
      class SwitchableIntl extends FrogIntl {
        readonly removeLabel = signal('Remove').asReadonly();
        readonly label = signal('Close');
        readonly closeLabel = this.label.asReadonly();
        readonly locale = signal('de-DE').asReadonly();
        readonly actionLabel = signal('Action').asReadonly();
      }
      const { fixture } = await render(
        `<fr-alert dismissible>Text</fr-alert>`,
        {
          imports: [AlertComponent],
          providers: [provideFrogIntl(SwitchableIntl)],
        },
      );

      (TestBed.inject(FrogIntl) as SwitchableIntl).label.set('Закрыть');
      fixture.detectChanges();

      expect(
        await screen.findByRole('button', { name: 'Закрыть' }),
      ).toBeInTheDocument();
    });

    it('click, Enter and Space emit "dismissed"; the alert does not hide itself (the host owns visibility)', async () => {
      const dismissed = vi.fn();
      await render(
        `<fr-alert data-testid="alert" dismissible (dismissed)="dismissed()">Text</fr-alert>`,
        { imports: [AlertComponent], componentProperties: { dismissed } },
      );
      const user = userEvent.setup();
      const close = screen.getByRole('button', { name: 'Close' });

      await user.click(close);
      close.focus();
      await user.keyboard('{Enter}');
      close.focus();
      await user.keyboard(' ');

      expect(dismissed).toHaveBeenCalledTimes(3);
      expect(screen.getByTestId('alert')).toBeVisible();
    });

    it('focus moves to the next tabbable element after the alert, before "dismissed" is emitted', async () => {
      const onEmit: { focused: Element | null } = { focused: null };
      const dismissed = () => (onEmit.focused = document.activeElement);
      await render(
        `<button type="button">Before</button>
         <fr-alert dismissible (dismissed)="dismissed()">
           Text <div fr-alert-actions><button type="button">Action</button></div>
         </fr-alert>
         <button type="button" disabled>Locked</button>
         <a href="#next">Continue</a>`,
        {
          imports: [AlertComponent, AlertActionsDirective],
          componentProperties: { dismissed },
        },
      );
      const user = userEvent.setup();

      await user.click(screen.getByRole('button', { name: 'Close' }));

      // Not the alert's own action, not the disabled button - the next reachable one.
      const next = screen.getByRole('link', { name: 'Continue' });
      expect(next).toHaveFocus();
      expect(onEmit.focused).toBe(next);
    });

    it('without a tabbable element after it, focus goes to the page h1 (made focusable with tabindex=-1)', async () => {
      await render(
        `<h1>Sign in</h1>
         <fr-alert dismissible>Text</fr-alert>`,
        { imports: [AlertComponent] },
      );
      const user = userEvent.setup();

      await user.click(screen.getByRole('button', { name: 'Close' }));

      const heading = screen.getByRole('heading', { name: 'Sign in' });
      expect(heading).toHaveFocus();
      expect(heading).toHaveAttribute('tabindex', '-1');
    });
  });
});
