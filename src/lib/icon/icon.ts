import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from '@angular/core';

const CIRCLE = 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20z';

/** Shapes from Lucide (https://lucide.dev, ISC license) on a 24 px grid. */
const ICONS = {
  info: [CIRCLE, 'M12 16v-4', 'M12 8h.01'],
  'circle-check': [CIRCLE, 'm16 9-5.5 5.5L8 12'],
  'circle-alert': [CIRCLE, 'M12 8v4', 'M12 16h.01'],
  'triangle-alert': [
    'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3',
    'M12 9v4',
    'M12 17h.01',
  ],
  x: ['M18 6 6 18', 'm6 6 12 12'],
  'chevron-down': ['m6 9 6 6 6-6'],
} satisfies Record<string, string[]>;

export type IconName = keyof typeof ICONS;

/**
 * The few icons the components draw themselves: `<svg frIcon="x" size="14"></svg>`.
 * Always decorative: the control or the text next to it has the name.
 */
@Component({
  selector: 'svg[frIcon]',
  template: `@for (shape of shapes(); track shape) {
    <svg:path [attr.d]="shape" />
  }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"fr-icon-" + frIcon()',
    '[attr.width]': 'size()',
    '[attr.height]': 'size()',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  },
})
export class IconComponent {
  readonly frIcon = input.required<IconName>();
  readonly size = input(24, { transform: numberAttribute });
  protected readonly shapes = computed<string[]>(() => ICONS[this.frIcon()]);
}
