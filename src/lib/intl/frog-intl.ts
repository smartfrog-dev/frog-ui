import {
  Injectable,
  type Provider,
  type Signal,
  signal,
  type Type,
} from '@angular/core';

/**
 * Built-in accessibility strings of the library. Components
 * get every visible text as input; only the few texts they own (the name of a Tag's remove
 * button, the close button of an Alert, later "1–7 von 12" in Pagination) come from here,
 * and the locale for the few numbers it formats itself (the percent of fr-progress).
 *
 * - The library ships English (default), German and Russian.
 * - An app replaces the provider with its own implementation on top of its i18n library
 *   (pattern: Angular Material's MatPaginatorIntl): provideFrogIntl(AppFrogIntl).
 * - Members are signals, so components re-render when the app switches the language.
 *
 * the library never imports an i18n library (ESLint no-restricted-imports).
 */
@Injectable({ providedIn: 'root', useFactory: () => new FrogIntlEn() })
export abstract class FrogIntl {
  /** Action of the remove button of fr-tag; the tag text is added to the name. */
  abstract readonly removeLabel: Signal<string>;
  /** Name of the close button of fr-alert ("Schließen"). */
  abstract readonly closeLabel: Signal<string>;
  /** Announced before the action of a toast: "… Aktion: Wiederholen". */
  abstract readonly actionLabel: Signal<string>;
  /**
   * BCP 47 locale of the UI language, for Intl formats ("68 %" in de, "68%" in en).
   * Not LOCALE_ID: that is fixed at bootstrap and cannot follow a language switch.
   */
  abstract readonly locale: Signal<string>;
}

/** Deutsch. */
@Injectable()
export class FrogIntlDe extends FrogIntl {
  readonly removeLabel = signal('Entfernen').asReadonly();
  readonly closeLabel = signal('Schließen').asReadonly();
  readonly actionLabel = signal('Aktion').asReadonly();
  readonly locale = signal('de-DE').asReadonly();
}

/** English (en-GB). */
@Injectable()
export class FrogIntlEn extends FrogIntl {
  readonly removeLabel = signal('Remove').asReadonly();
  readonly closeLabel = signal('Close').asReadonly();
  readonly actionLabel = signal('Action').asReadonly();
  readonly locale = signal('en-GB').asReadonly();
}

/** Русский. */
@Injectable()
export class FrogIntlRu extends FrogIntl {
  readonly removeLabel = signal('Удалить').asReadonly();
  readonly closeLabel = signal('Закрыть').asReadonly();
  readonly actionLabel = signal('Действие').asReadonly();
  readonly locale = signal('ru-RU').asReadonly();
}

/** Replaces the built-in strings: `providers: [provideFrogIntl(FrogIntlEn)]`. */
export function provideFrogIntl(intl: Type<FrogIntl>): Provider {
  return { provide: FrogIntl, useClass: intl };
}
