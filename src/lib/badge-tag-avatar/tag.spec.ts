import { Injectable, signal } from '@angular/core';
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
import { TagComponent } from './tag';

describe('FrogIntl (built-in a11y strings of the library)', () => {
  it('German is the default without any provider', () => {
    expect(TestBed.inject(FrogIntl).removeLabel()).toBe('Remove');
  });

  it.each([
    [FrogIntlDe, 'Entfernen'],
    [FrogIntlEn, 'Remove'],
    [FrogIntlRu, 'Удалить'],
  ])('provideFrogIntl(%o) → %s', (intl, label) => {
    TestBed.configureTestingModule({ providers: [provideFrogIntl(intl)] });

    expect(TestBed.inject(FrogIntl).removeLabel()).toBe(label);
  });
});

describe('fr-tag', () => {
  it('renders a category chip without a remove button by default', async () => {
    await render(`<fr-tag data-testid="tag">Catering</fr-tag>`, {
      imports: [TagComponent],
    });

    const tag = screen.getByTestId('tag');
    expect(tag).toHaveClass('fr-tag');
    expect(tag).toHaveTextContent('Catering');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('removable: the button is named "action + tag text", so several tags are distinguishable', async () => {
    await render(
      `<fr-tag removable>NDA</fr-tag><fr-tag removable>Q4-2026</fr-tag>`,
      { imports: [TagComponent] },
    );

    const nda = screen.getByRole('button', { name: 'Remove NDA' });
    expect(nda).toHaveClass('fr-tag-x');
    expect(nda).toHaveAttribute('type', 'button'); // never submits a surrounding form
    expect(
      screen.getByRole('button', { name: 'Remove Q4-2026' }),
    ).toBeInTheDocument();
  });

  it('remove icon: decorative SVG drawn in the SVG namespace, 12×12 and without a class', async () => {
    await render(`<fr-tag removable>Tax</fr-tag>`, {
      imports: [TagComponent],
    });

    const icon = screen.getByRole('button').querySelector('svg');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveAttribute('width', '12');
    expect(icon).toHaveAttribute('height', '12');
    expect(icon).not.toHaveClass('fr-ico');
    expect(icon?.querySelector('path')?.namespaceURI).toBe(
      'http://www.w3.org/2000/svg',
    );
  });

  it('click, Enter and Space emit "removed" (the consumer removes the tag)', async () => {
    const removed = vi.fn();
    await render(`<fr-tag removable (removed)="removed()">NDA</fr-tag>`, {
      imports: [TagComponent],
      componentProperties: { removed },
    });
    const user = userEvent.setup();
    const button = screen.getByRole('button', { name: 'Remove NDA' });

    await user.click(button);
    button.focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');

    expect(removed).toHaveBeenCalledTimes(3);
  });

  it('removeLabel overrides the FrogIntl text', async () => {
    await render(
      `<fr-tag removable removeLabel="Delete filter">Signed</fr-tag>`,
      { imports: [TagComponent] },
    );

    expect(
      screen.getByRole('button', { name: 'Delete filter Signed' }),
    ).toBeInTheDocument();
  });

  it.each([
    [FrogIntlEn, 'Remove NDA'],
    [FrogIntlRu, 'Удалить NDA'],
  ])('uses the provided FrogIntl (%o → "%s")', async (intl, name) => {
    await render(`<fr-tag removable>NDA</fr-tag>`, {
      imports: [TagComponent],
      providers: [provideFrogIntl(intl)],
    });

    expect(screen.getByRole('button', { name })).toBeInTheDocument();
  });

  it('follows a language switch at runtime (FrogIntl members are signals)', async () => {
    @Injectable()
    class SwitchableIntl extends FrogIntl {
      readonly label = signal('Remove');
      readonly closeLabel = signal('Close').asReadonly();
      readonly removeLabel = this.label.asReadonly();
      readonly locale = signal('de-DE').asReadonly();
      readonly actionLabel = signal('Action').asReadonly();
    }
    const { fixture } = await render(`<fr-tag removable>NDA</fr-tag>`, {
      imports: [TagComponent],
      providers: [provideFrogIntl(SwitchableIntl)],
    });

    (TestBed.inject(FrogIntl) as SwitchableIntl).label.set('Удалить');
    fixture.detectChanges();

    expect(
      await screen.findByRole('button', { name: 'Удалить NDA' }),
    ).toBeInTheDocument();
  });
});
