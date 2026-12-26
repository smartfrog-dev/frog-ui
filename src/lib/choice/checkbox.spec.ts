import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { disabled, form, FormField } from '@angular/forms/signals';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { CheckboxComponent } from './checkbox';

describe('fr-checkbox', () => {
  it('renders the markup with the label as accessible name', async () => {
    await render(`<fr-checkbox label="Send me a copy" />`, {
      imports: [CheckboxComponent],
    });

    const box = screen.getByRole('checkbox', { name: 'Send me a copy' });
    expect(box).not.toBeChecked();
    expect(box.closest('label')).toHaveClass('fr-check');
    expect(box.closest('fr-checkbox')).toHaveClass('fr-choice-item');
  });

  it('hint and error: text, aria-describedby (hint, then error), aria-invalid', async () => {
    await render(
      `<fr-checkbox label="I accept the terms"
         hint="Required for registration"
         error="Please accept the terms to continue" />`,
      { imports: [CheckboxComponent] },
    );

    const box = screen.getByRole('checkbox', { name: 'I accept the terms' });
    expect(box).toBeInvalid();
    expect(box.closest('label')).toHaveClass('fr-check', 'is-invalid');
    expect(box).toHaveAccessibleDescription(
      'Required for registration Please accept the terms to continue',
    );
  });

  it('without error: not invalid, no describedby', async () => {
    await render(`<fr-checkbox label="AGB" [error]="null" />`, {
      imports: [CheckboxComponent],
    });

    const box = screen.getByRole('checkbox', { name: 'AGB' });
    expect(box).not.toBeInvalid();
    expect(box).not.toHaveAttribute('aria-describedby');
  });

  describe('typed reactive forms', () => {
    @Component({
      imports: [ReactiveFormsModule, CheckboxComponent],
      template: `<fr-checkbox label="Terms accepted" [formControl]="terms" />`,
    })
    class HostComponent {
      readonly terms = new FormControl(false, { nonNullable: true });
    }

    it('click and Space write to the form; setValue checks the box', async () => {
      const { fixture } = await render(HostComponent);
      const terms = fixture.componentInstance.terms;
      const box = screen.getByRole('checkbox', { name: 'Terms accepted' });
      const user = userEvent.setup();

      await user.click(box);
      expect(terms.value).toBe(true);
      await user.keyboard(' ');
      expect(terms.value).toBe(false);

      terms.setValue(true);
      fixture.detectChanges();
      expect(box).toBeChecked();
    });

    it('marks the control touched on blur', async () => {
      const { fixture } = await render(HostComponent);
      const terms = fixture.componentInstance.terms;

      screen.getByRole('checkbox').focus();
      await userEvent.tab();

      expect(terms.touched).toBe(true);
    });

    it('control.disable() disables the native input and greys the label', async () => {
      const { fixture } = await render(HostComponent);

      fixture.componentInstance.terms.disable();
      fixture.detectChanges();

      const box = screen.getByRole('checkbox', { name: 'Terms accepted' });
      expect(box).toBeDisabled();
      expect(box.closest('label')).toHaveClass('is-disabled');
    });
  });

  it('works with Signal Forms via [formField]', async () => {
    @Component({
      imports: [FormField, CheckboxComponent],
      template: `<fr-checkbox
        label="Terms accepted"
        [formField]="contract.terms"
      />`,
    })
    class SignalHostComponent {
      readonly model = signal({ terms: false });
      readonly locked = signal(false);
      readonly contract = form(this.model, (path) => {
        disabled(path.terms, () => this.locked());
      });
    }

    const { fixture } = await render(SignalHostComponent);
    const host = fixture.componentInstance;
    const box = screen.getByRole('checkbox', { name: 'Terms accepted' });

    await userEvent.click(box);
    expect(host.model().terms).toBe(true);

    host.model.set({ terms: false });
    fixture.detectChanges();
    expect(box).not.toBeChecked();

    host.locked.set(true);
    fixture.detectChanges();
    expect(box).toBeDisabled();
  });

  it('indeterminate: shown as mixed; a click clears it and reports the change', async () => {
    const changes: boolean[] = [];
    await render(
      `<fr-checkbox label="Partly selected" [indeterminate]="true" (indeterminateChange)="changes.push($event)" />`,
      { imports: [CheckboxComponent], componentProperties: { changes } },
    );

    const box = screen.getByRole('checkbox', { name: 'Partly selected' });
    expect(box).toBePartiallyChecked();

    await userEvent.click(box);

    expect(box).not.toBePartiallyChecked();
    expect(box).toBeChecked();
    expect(changes).toEqual([false]);
  });
});
