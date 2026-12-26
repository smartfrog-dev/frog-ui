import { computed, Injectable, type Provider, signal } from '@angular/core';
import {
  FrogIntl,
  FrogIntlDe,
  FrogIntlEn,
  FrogIntlRu,
  provideFrogIntl,
} from '../src/index';

const languages: Record<string, FrogIntl> = {
  en: new FrogIntlEn(),
  de: new FrogIntlDe(),
  ru: new FrogIntlRu(),
};
const active = signal('en');

/** The built-in strings follow the language chosen in the Storybook toolbar. */
@Injectable()
class ToolbarFrogIntl extends FrogIntl {
  private readonly current = computed(() => languages[active()]);
  readonly removeLabel = computed(() => this.current().removeLabel());
  readonly closeLabel = computed(() => this.current().closeLabel());
  readonly actionLabel = computed(() => this.current().actionLabel());
  readonly locale = computed(() => this.current().locale());
}

export function setLanguage(value: unknown): void {
  const language =
    typeof value === 'string' && value in languages ? value : 'en';
  active.set(language);
  document.documentElement.lang = language;
}

export const toolbarIntl: Provider = provideFrogIntl(ToolbarFrogIntl);
