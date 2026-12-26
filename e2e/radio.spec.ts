import { expect, test } from '@playwright/test';
import { openStory } from './support/story';

test.describe('Radio - native keyboard and the group error', () => {
  test('Tab lands on the checked option with the Frog UI focus ring; arrows skip the disabled one', async ({
    page,
  }) => {
    await openStory(page, 'components-radio--states');
    const sequential = page.getByRole('radio', { name: /^One by one/ });
    const parallel = page.getByRole('radio', { name: /^In parallel/ });

    await page.keyboard.press('Tab');
    await expect(sequential).toBeFocused();
    await expect(sequential).toBeChecked();
    // tokens.json (light): --focus-ring = var(--brand) = #0e5a6b
    await expect(sequential).toHaveCSS('outline-color', 'rgb(14, 90, 107)');

    await page.keyboard.press('ArrowDown');
    await expect(parallel).toBeChecked();
    await expect(parallel).toBeFocused();

    // "Custom" is disabled: ArrowDown wraps to the first option
    await page.keyboard.press('ArrowDown');
    await expect(sequential).toBeChecked();
  });

  test('one Tab stop per group: the next Tab leaves the group', async ({
    page,
  }) => {
    await openStory(page, 'components-radio--states');

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // the second group has no selection: Tab enters it on its first option
    await expect(
      page.getByRole('radio', { name: 'Simple (SES)' }),
    ).toBeFocused();
  });

  test('submit without a choice: the error becomes the description of the group', async ({
    page,
  }) => {
    await openStory(page, 'components-radio--reactive-form');
    const group = page.getByRole('group', { name: 'Signature level' });

    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(group).toHaveAccessibleDescription(
      'Defines how legally binding the signature is Please choose a signature level',
    );
    await page.getByText('Qualified (QES)').click();
    await expect(group).toHaveAccessibleDescription(
      'Defines how legally binding the signature is',
    );
  });
});
