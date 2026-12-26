import { render, screen } from '@testing-library/angular';
import { AvatarComponent } from './avatar';
import { AvatarStackComponent } from './avatar-stack';
import { initials } from './initials';

describe('initials (first letters of the first and the last word)', () => {
  it.each([
    ['Anna Berger', 'AB'],
    ['Max', 'M'], // one word, one letter
    ['  jonas   becker ', 'JB'], // extra spaces, lower case
    ['Ursula von der Leyen', 'UL'], // last word, not the second
    ['Anna-Maria Schmidt', 'AS'], // a hyphenated first name is one word
    ['Özlem Çelik', 'ÖÇ'],
    ['Анна Беркер', 'АБ'],
    ['Émile Zola', 'ÉZ'], // É written as E + combining accent stays whole
    ['', ''],
  ])('%j → %j', (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});

describe('fr-avatar', () => {
  it('is an image named by the full name; the initials are only visual', async () => {
    await render(`<fr-avatar name="Anna Berger" />`, {
      imports: [AvatarComponent],
    });

    const avatar = screen.getByRole('img', { name: 'Anna Berger' });
    expect(avatar).toHaveTextContent('AB');
    expect(avatar.className).toBe('fr-avatar'); // md = no modifier
  });

  it('size "sm" adds fr-avatar--sm', async () => {
    await render(`<fr-avatar name="Jonas Becker" size="sm" />`, {
      imports: [AvatarComponent],
    });

    expect(screen.getByRole('img', { name: 'Jonas Becker' }).className).toBe(
      'fr-avatar fr-avatar--sm',
    );
  });
});

describe('fr-avatar-stack', () => {
  const five = [
    'Anna Berger',
    'Jonas Becker',
    'Max Sample',
    'Lena Vogel',
    'Ivan Petrov',
  ];

  it('shows max 3 avatars + "+N" (fr-avatar--more), and is ONE image with the given label', async () => {
    await render(
      `<fr-avatar-stack [names]="names" ariaLabel="Signers: Anna Berger, Jonas Becker, Max Sample and 2 more" />`,
      { imports: [AvatarStackComponent], componentProperties: { names: five } },
    );

    // only the stack is in the accessibility tree: names are not read twice
    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(1);
    const stack = screen.getByRole('img', {
      name: 'Signers: Anna Berger, Jonas Becker, Max Sample and 2 more',
    });
    expect(stack).toHaveClass('fr-avatar-stack');

    const items = [...stack.querySelectorAll('.fr-avatar')];
    expect(items.map((item) => item.textContent?.trim())).toEqual([
      'AB',
      'JB',
      'MS',
      '+2',
    ]);
    expect(items[3]).toHaveClass('fr-avatar--more');
    expect(stack.querySelectorAll('.fr-avatar--more')).toHaveLength(1);
  });

  it('no "+N" when all names fit', async () => {
    await render(`<fr-avatar-stack [names]="names" ariaLabel="Signers" />`, {
      imports: [AvatarStackComponent],
      componentProperties: { names: five.slice(0, 3) },
    });

    const stack = screen.getByRole('img', { name: 'Signers' });
    expect(stack.querySelectorAll('.fr-avatar')).toHaveLength(3);
    expect(stack.querySelector('.fr-avatar--more')).toBeNull();
  });

  it('max is configurable: max 2 of 3 → 2 avatars + "+1"', async () => {
    await render(
      `<fr-avatar-stack [names]="names" [max]="2" ariaLabel="Signers" />`,
      {
        imports: [AvatarStackComponent],
        componentProperties: { names: five.slice(0, 3) },
      },
    );

    const stack = screen.getByRole('img', { name: 'Signers' });
    expect(
      [...stack.querySelectorAll('.fr-avatar')].map((item) =>
        item.textContent?.trim(),
      ),
    ).toEqual(['AB', 'JB', '+1']);
  });

  it('size "sm" makes every circle small, "+N" included; md (default) adds no modifier', async () => {
    await render(
      `<fr-avatar-stack [names]="names" size="sm" ariaLabel="Small" />
       <fr-avatar-stack [names]="names" ariaLabel="Normal" />`,
      { imports: [AvatarStackComponent], componentProperties: { names: five } },
    );

    const small = screen.getByRole('img', { name: 'Small' });
    const circles = [...small.querySelectorAll('.fr-avatar')];
    expect(circles).toHaveLength(4);
    for (const circle of circles) expect(circle).toHaveClass('fr-avatar--sm');

    const normal = screen.getByRole('img', { name: 'Normal' });
    expect(normal.querySelector('.fr-avatar--sm')).toBeNull();
  });
});
