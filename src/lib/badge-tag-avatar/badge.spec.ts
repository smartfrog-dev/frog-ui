import { render, screen } from '@testing-library/angular';
import { BadgeComponent, type BadgeTone } from './badge';

describe('fr-badge', () => {
  it('neutral by default: class fr-badge without a tone modifier, the text is the status', async () => {
    await render(`<fr-badge data-testid="badge">Draft</fr-badge>`, {
      imports: [BadgeComponent],
    });

    const badge = screen.getByTestId('badge');
    expect(badge).toHaveClass('fr-badge');
    // neutral = no modifier (like Button md), never fr-badge--neutral
    expect(badge.className).toBe('fr-badge');
    expect(badge).toHaveTextContent(/^Draft$/); // the dot is CSS ::before, not text
  });

  it.each<[BadgeTone, string]>([
    ['success', 'Signed'],
    ['warning', 'Waiting'],
    ['error', 'Declined'],
    ['info', 'In review'],
  ])('tone "%s" adds its modifier (%s)', async (tone, text) => {
    await render(
      `<fr-badge data-testid="badge" [tone]="tone">${text}</fr-badge>`,
      { imports: [BadgeComponent], componentProperties: { tone } },
    );

    expect(screen.getByTestId('badge').className).toBe(
      `fr-badge fr-badge--${tone}`,
    );
    expect(screen.getByTestId('badge')).toHaveTextContent(text);
  });
});
