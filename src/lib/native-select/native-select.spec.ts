import { render, screen } from '@testing-library/angular';
import { FormFieldComponent } from '../form-field/form-field';
import { NativeSelectDirective, SelectWrapComponent } from './native-select';

const imports = [
  SelectWrapComponent,
  NativeSelectDirective,
  FormFieldComponent,
];

const languages = `
  <option value="de">Deutsch</option>
  <option value="en">English</option>
  <option value="ru">Русский</option>`;

describe('fr-select-wrap + select[fr-select]', () => {
  it('a native select (combobox) named by aria-label, with the Frog UI classes', async () => {
    await render(
      `<fr-select-wrap><select fr-select aria-label="Language">${languages}</select></fr-select-wrap>`,
      { imports },
    );

    const select = screen.getByRole('combobox', { name: 'Language' });
    expect(select.tagName).toBe('SELECT');
    expect(select).toHaveClass('fr-select');
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('the wrapper is fr-field-wrap; the chevron after the select is decorative', async () => {
    const { container } = await render(
      `<fr-select-wrap><select fr-select aria-label="Language">${languages}</select></fr-select-wrap>`,
      { imports },
    );

    const wrap = container.querySelector('fr-select-wrap') as HTMLElement;
    expect(wrap).toHaveClass('fr-field-wrap');
    const chevron = wrap.querySelector(':scope > svg') as SVGElement;
    expect(chevron).toHaveClass('fr-ico', 'fr-icon-chevron-down');
    expect(chevron).toHaveAttribute('aria-hidden', 'true');
    expect(chevron.previousElementSibling?.tagName).toBe('SELECT');
  });

  it.each([
    ['sm', 'fr-select--sm'],
    ['touch', 'fr-select--touch'],
  ])('size %s → %s', async (size, cls) => {
    await render(
      `<fr-select-wrap><select fr-select [size]="size" aria-label="Language">${languages}</select></fr-select-wrap>`,
      { imports, componentProperties: { size } },
    );

    expect(screen.getByRole('combobox')).toHaveClass('fr-select', cls);
  });

  // A static size="sm" would also stay on the element as the native HTML attribute
  // (number of visible rows): the select would no longer be a combobox (found in 8-3).
  it('a static size="sm" sets the class, not the native size attribute', async () => {
    await render(
      `<fr-select-wrap><select fr-select size="sm" aria-label="Language">${languages}</select></fr-select-wrap>`,
      { imports },
    );

    const select = screen.getByRole('combobox', { name: 'Language' });
    expect(select).toHaveClass('fr-select--sm');
    expect(select).not.toHaveAttribute('size');
  });

  it('md (default) adds no size class', async () => {
    await render(
      `<fr-select-wrap><select fr-select aria-label="Language">${languages}</select></fr-select-wrap>`,
      { imports },
    );

    expect(screen.getByRole('combobox').className).toBe('fr-select');
  });

  it('inside fr-form-field: named by the label, linked to the hint, like fr-input', async () => {
    const error = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    await render(
      `<fr-form-field label="Language" hint="Applies to all pages.">
        <fr-select-wrap><select fr-select>${languages}</select></fr-select-wrap>
      </fr-form-field>`,
      { imports },
    );

    const select = screen.getByRole('combobox', { name: 'Language' });
    expect(select).toHaveAccessibleDescription('Applies to all pages.');
    expect(error).not.toHaveBeenCalled(); // the label is the name
    error.mockRestore();
  });

  it('without the wrapper: a clear error while developing (no styles, no chevron)', async () => {
    await expect(
      render(`<select fr-select aria-label="Language">${languages}</select>`, {
        imports,
      }),
    ).rejects.toThrow(
      'select[fr-select] must be placed inside <fr-select-wrap>',
    );
  });

  // The name is usually a binding ([attr.aria-label]="t(…)"), invisible to a constructor
  // check, so it is checked after rendering and reported with console.error.
  it('without a name (no aria-label, no fr-form-field): console.error while developing', async () => {
    const error = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    await render(
      `<fr-select-wrap><select fr-select>${languages}</select></fr-select-wrap>`,
      { imports },
    );

    expect(error).toHaveBeenCalledWith(
      expect.stringContaining('select[fr-select] needs a name'),
      expect.anything(),
    );
    error.mockRestore();
  });

  it('a bound aria-label counts as a name (no error)', async () => {
    const error = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    await render(
      `<fr-select-wrap><select fr-select [attr.aria-label]="name">${languages}</select></fr-select-wrap>`,
      { imports, componentProperties: { name: 'Language' } },
    );

    expect(screen.getByRole('combobox', { name: 'Language' })).toBeTruthy();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
