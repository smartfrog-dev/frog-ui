import { TestBed } from '@angular/core/testing';
import {
  FrogIntl,
  FrogIntlDe,
  FrogIntlEn,
  FrogIntlRu,
  provideFrogIntl,
} from './frog-intl';

// FrogIntl.locale: numbers the library formats itself -
// the percent of fr-progress - go through Intl with the locale of the UI language.

describe('FrogIntl.actionLabel', () => {
  it.each([
    [FrogIntlDe, 'Aktion'],
    [FrogIntlEn, 'Action'],
    [FrogIntlRu, 'Действие'],
  ])('%o → %s', (intl, label) => {
    TestBed.configureTestingModule({ providers: [provideFrogIntl(intl)] });

    expect(TestBed.inject(FrogIntl).actionLabel()).toBe(label);
  });
});

describe('FrogIntl.locale', () => {
  it.each([
    [FrogIntlDe, 'de-DE'],
    [FrogIntlEn, 'en-GB'],
    [FrogIntlRu, 'ru-RU'],
  ])('%o → %s', (intl, locale) => {
    TestBed.configureTestingModule({ providers: [provideFrogIntl(intl)] });

    expect(TestBed.inject(FrogIntl).locale()).toBe(locale);
  });

  it('without a provider: English (the default language)', () => {
    expect(TestBed.inject(FrogIntl).locale()).toBe('en-GB');
  });
});
