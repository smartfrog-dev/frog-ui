# Frog UI

Accessible component library for Angular 22: signals, native HTML controls, light and dark theme.

[Live demo](https://smartfrog-dev.github.io/frog-ui/) · Made by [Smartfrog](https://smartfrog.app), a software development team.

## Components

| Group      | Components                                                   |
| ---------- | ------------------------------------------------------------ |
| Actions    | Button, IconButton                                           |
| Forms      | FormField, Input, NativeSelect, Checkbox, RadioGroup, Switch |
| Status     | Badge, Tag, Alert, Toast, Progress, ProgressRing, Spinner    |
| People     | Avatar, AvatarStack                                          |
| Navigation | SideNav, SideNav drawer for mobile                           |

## Principles

- **Native first.** A button is a `<button>`, a checkbox is an `<input type="checkbox">`. Keyboard and screen reader support come from the browser.
- **Accessibility is tested.** Every story is checked against WCAG 2.1 A and AA with axe.
- **Works with Angular forms.** Signal Forms, reactive forms and `ngModel`.
- **Signals and OnPush.** Built with `input()`, `model()` and `computed()`.
- **Design tokens.** All colors and spacing are CSS custom properties, so your brand needs one file.
- **Built-in texts in English, German and Russian.** Other languages can be added with a small class.

## Run it locally

You need Node 24 and pnpm.

```bash
pnpm install
pnpm start            # Storybook on http://localhost:4400
pnpm test             # unit tests, Vitest and Testing Library
pnpm build            # library in dist/frog-ui
pnpm build:storybook  # static Storybook in dist/storybook
pnpm e2e              # Playwright and axe, needs the static Storybook
```

The package is not on npm yet. To try it in your project, run `pnpm build` and install the `dist/frog-ui` folder.

## Usage

Add the styles to `angular.json`:

```json
"styles": [
  "node_modules/@smartfrog/frog-ui/src/styles/tokens.css",
  "node_modules/@smartfrog/frog-ui/src/styles/frog-base.css"
]
```

Use a component:

```ts
import { Component, signal } from '@angular/core';
import { ButtonComponent, FormFieldComponent, InputDirective } from '@smartfrog/frog-ui';

@Component({
  selector: 'app-profile',
  imports: [ButtonComponent, FormFieldComponent, InputDirective],
  template: `
    <fr-form-field label="Company" hint="Legal name" required>
      <input fr-input />
    </fr-form-field>
    <button fr-button variant="primary" [loading]="saving()">Save</button>
  `,
})
export class ProfileComponent {
  protected readonly saving = signal(false);
}
```

Switch the built-in texts to German:

```ts
import { FrogIntlDe, provideFrogIntl } from '@smartfrog/frog-ui';

bootstrapApplication(App, { providers: [provideFrogIntl(FrogIntlDe)] });
```

The dark theme is enabled with an attribute: `<html data-theme="dark">`.

## License

[MIT](LICENSE). The IBM Plex fonts are licensed under the [SIL Open Font License](src/styles/fonts/OFL.txt).
The built-in icons are from [Lucide](https://lucide.dev), [ISC License](src/lib/icon/LICENSE-lucide.txt).
