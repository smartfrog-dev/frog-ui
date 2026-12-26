import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  inject,
  input,
  type OnInit,
} from '@angular/core';
import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { ButtonComponent } from '../button/button';
import { provideFrogToast } from './provide-toast';
import { FrogToast, type ToastOptions } from './toast.service';

// Texts are examples, not product text.

const EXAMPLES: { message: string; options: ToastOptions }[] = [
  {
    message: '"City Services agreement" is completed and archived.',
    options: { tone: 'success', title: 'Signed.' },
  },
  { message: 'Reminder sent to Anna Berger.', options: {} },
  {
    message:
      'Offline - the receipt will be processed when the connection is back.',
    options: { tone: 'warning' },
  },
  {
    message: 'The file is larger than 25 MB.',
    options: {
      tone: 'error',
      title: 'Upload failed.',
      action: { label: 'Retry', run: () => undefined },
    },
  },
];

/**
 * Buttons that call FrogToast.show(); `initial` shows all four tones at once.
 * `dark`: the region is in <body>, outside the story, so the theme goes on <html>.
 */
@Component({
  selector: 'fr-toast-demo',
  imports: [ButtonComponent],
  template: `
    <div style="display: flex; flex-wrap: wrap; gap: 8px; padding: 16px;">
      @for (example of examples; track example.message) {
        <button fr-button (click)="show(example)">
          {{ example.options.tone ?? 'info' }}
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ToastDemoComponent implements OnInit {
  readonly initial = input(false);
  readonly dark = input(false);
  protected readonly examples = EXAMPLES;
  private readonly toast = inject(FrogToast);
  private readonly root = inject(DOCUMENT).documentElement;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.root.removeAttribute('data-theme'));
  }

  ngOnInit(): void {
    if (this.dark()) this.root.setAttribute('data-theme', 'dark');
    if (this.initial()) this.examples.forEach((e) => this.show(e));
  }

  protected show(example: (typeof EXAMPLES)[number]): void {
    this.toast.show(example.message, example.options);
  }
}

const meta: Meta<ToastDemoComponent> = {
  title: 'Components/Toast',
  component: ToastDemoComponent,
  decorators: [applicationConfig({ providers: [provideFrogToast()] })],
};
export default meta;
type Story = StoryObj<ToastDemoComponent>;

/** Press a button: info/success leave after 5 s (pause on hover/focus), the rest stay. */
export const Playground: Story = {};

/** All four tones at once (only three are visible; the fourth waits). */
export const AllTones: Story = {
  name: 'All tones',
  args: { initial: true },
};

export const DarkTheme: Story = {
  name: 'Dark theme',
  args: { initial: true, dark: true },
};
