import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { FormFieldComponent } from './form-field';
import { InputDirective } from './input';

const imports = [FormFieldComponent, InputDirective];

describe('fr-form-field + fr-input', () => {
  describe('label', () => {
    it('links the label to the input via a generated id', async () => {
      await render(
        `<fr-form-field label="Contract partner"><input fr-input /></fr-form-field>
         <fr-form-field label="City"><input fr-input /></fr-form-field>`,
        { imports },
      );

      const partner = screen.getByLabelText('Contract partner');
      const ort = screen.getByLabelText('City');
      expect(partner.tagName).toBe('INPUT');
      expect(partner.id).toMatch(/^fr-field-\d+$/);
      expect(partner.id).not.toBe(ort.id);
    });

    it('keeps an explicit id on the input', async () => {
      await render(
        `<fr-form-field label="Contract partner"><input fr-input id="partner" /></fr-form-field>`,
        { imports },
      );

      expect(screen.getByLabelText('Contract partner').id).toBe('partner');
    });
  });

  describe('classes', () => {
    it('sets fr-field; md is the absence of a size modifier', async () => {
      await render(
        `<fr-form-field label="Name"><input fr-input /></fr-form-field>`,
        { imports },
      );

      expect(screen.getByLabelText('Name').className).toBe('fr-field');
    });

    it('numeric → fr-num, size touch → fr-field--touch', async () => {
      await render(
        `<fr-form-field label="IBAN"><input fr-input numeric /></fr-form-field>
         <fr-form-field label="Amount"><input fr-input size="touch" /></fr-form-field>`,
        { imports },
      );

      expect(screen.getByLabelText('IBAN').className).toBe('fr-field fr-num');
      expect(screen.getByLabelText('Amount').className).toBe(
        'fr-field fr-field--touch',
      );
    });

    it('works on <textarea fr-input>', async () => {
      await render(
        `<fr-form-field label="Note"><textarea fr-input></textarea></fr-form-field>`,
        {
          imports,
        },
      );

      const note = screen.getByLabelText('Note');
      expect(note.tagName).toBe('TEXTAREA');
      expect(note).toHaveClass('fr-field');
    });
  });

  it('describes the input with the hint', async () => {
    await render(
      `<fr-form-field label="Contract partner" hint="Legal name from the commercial register">
         <input fr-input />
       </fr-form-field>`,
      { imports },
    );

    const input = screen.getByLabelText('Contract partner');
    expect(input).toHaveAccessibleDescription(
      'Legal name from the commercial register',
    );
    expect(input).not.toBeInvalid();
  });

  describe('error', () => {
    it('shows hint and error; describedby lists hint first, then error', async () => {
      await render(
        `<fr-form-field label="Date" hint="Format DD.MM.YYYY" error="Date in the format DD.MM.YYYY">
           <input fr-input />
         </fr-form-field>`,
        { imports },
      );

      const input = screen.getByLabelText('Date');
      expect(input).toBeInvalid(); // aria-invalid="true"
      expect(input).toHaveClass('fr-field', 'is-invalid');
      expect(input).toHaveAccessibleDescription(
        'Format DD.MM.YYYY Date in the format DD.MM.YYYY',
      );

      const [hintId, errorId] = (
        input.getAttribute('aria-describedby') ?? ''
      ).split(' ');
      expect(document.getElementById(hintId)).toHaveClass('fr-hint');
      expect(document.getElementById(errorId)).toHaveClass('fr-error-msg');
    });

    it('removes invalid state and message when error becomes null', async () => {
      const { rerender } = await render(
        `<fr-form-field label="Date" [error]="error"><input fr-input /></fr-form-field>`,
        {
          imports,
          componentProperties: {
            error: 'Date in the format DD.MM.YYYY' as string | null,
          },
        },
      );
      expect(
        screen.getByText('Date in the format DD.MM.YYYY'),
      ).toBeInTheDocument();

      await rerender({ componentProperties: { error: null } });

      const input = screen.getByLabelText('Date');
      expect(input).not.toBeInvalid();
      expect(input).not.toHaveAttribute('aria-describedby');
      expect(
        screen.queryByText('Date in the format DD.MM.YYYY'),
      ).not.toBeInTheDocument();
    });
  });

  it('required: decorative marker outside the accessible name, aria-required on the input', async () => {
    await render(
      `<fr-form-field label="Contract partner" required><input fr-input /></fr-form-field>`,
      { imports },
    );

    // getByLabelText compares the label's text content (which contains "*");
    // getByRole compares the accessible name, i.e. what a screen reader announces.
    const input = screen.getByRole('textbox', { name: 'Contract partner' });
    expect(input).toHaveAccessibleName('Contract partner');
    expect(input).toBeRequired();
    expect(document.querySelector('.fr-required')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('error icon: decorative SVG drawn in the SVG namespace, 14×14 and without a class', async () => {
    await render(
      `<fr-form-field label="E-Mail" error="Please fill in this field."><input fr-input /></fr-form-field>`,
      { imports },
    );

    const icon = document.querySelector('.fr-error-msg svg');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveAttribute('width', '14');
    expect(icon).toHaveAttribute('height', '14');
    expect(icon).not.toHaveClass('fr-ico');
    expect(icon?.querySelector('path')?.namespaceURI).toBe(
      'http://www.w3.org/2000/svg',
    );
  });

  it('works with typed reactive forms (value in both directions, disabled)', async () => {
    @Component({
      imports: [ReactiveFormsModule, ...imports],
      template: `<form [formGroup]="form">
        <fr-form-field label="Contract partner"
          ><input fr-input formControlName="partner"
        /></fr-form-field>
      </form>`,
    })
    class HostComponent {
      readonly form = new FormGroup({
        partner: new FormControl('', { nonNullable: true }),
      });
    }

    const { fixture } = await render(HostComponent);
    const control = fixture.componentInstance.form.controls.partner;
    const input = screen.getByLabelText('Contract partner');

    await userEvent.type(input, 'Sample Logistics Ltd');
    expect(control.value).toBe('Sample Logistics Ltd');

    control.setValue('Weber & Partner');
    expect(input).toHaveValue('Weber & Partner');

    control.disable();
    fixture.detectChanges();
    expect(input).toBeDisabled();
  });

  it('fails fast in dev mode when fr-input is used without fr-form-field', async () => {
    await expect(render(`<input fr-input />`, { imports })).rejects.toThrow(
      'fr-input must be placed inside fr-form-field',
    );
  });
});
