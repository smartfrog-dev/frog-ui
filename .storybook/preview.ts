import { applicationConfig, type Preview } from '@storybook/angular';
import { setLanguage, toolbarIntl } from './toolbar-intl';

// Angular reads the global `ngServerMode` at runtime. The Angular CLI replaces it at build
// time; Storybook builds with webpack and does not. Storybook runs only in the browser.
(globalThis as { ngServerMode?: boolean }).ngServerMode = false;

const preview: Preview = {
  globalTypes: {
    locale: {
      description: 'Language of the built-in strings',
      toolbar: { icon: 'globe', items: ['en', 'de', 'ru'], dynamicTitle: true },
    },
  },
  initialGlobals: { locale: 'en' },
  decorators: [
    applicationConfig({ providers: [toolbarIntl] }),
    (story, context) => {
      setLanguage(context.globals['locale']);
      return story();
    },
  ],
};

export default preview;
