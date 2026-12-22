/*
 * Icons of the page dressed up for the season, on a 1 px grid. The usual ones stay in place,
 * hidden, for when the decor goes away.
 */
import { CELL, stamp } from '../../lib/pixel-art';
import type { Season } from '../../lib/season';

// Christmas: Santa hats, a gift, a candy cane, a letter. Same width for the last three, so that the labels line up.
const SANTA_SUN = [
  '.......rrrr.....',
  '......rRrrrrr...',
  '.....rRrrrrrWW..',
  '.....rrrrrr.WW..',
  '....WWWWWWWW....',
  '....wwwwwwww....',
  '...AAAAAAAAAA...',
  '.A.AAAAAAAAAA.A.',
  '.A.AAAAAAAAAA.A.',
  '...AAAAAAAAAA...',
  '...AAAAAAAAAA...',
  '....AAAAAAAA....',
  '..A..AAAAAA..A..',
  '.A............A.',
  '.......AA.......',
  '.......AA.......',
];
const SANTA_MOON = [
  '....rrrr........',
  '...rRrrrrr......',
  '..rRrrrrrWW.....',
  '..rrrrrr.WW.....',
  '.WWWWWWWW.......',
  '.wwwwwwww.......',
  '...AAA..........',
  '..AAAA..........',
  '..AAAA..........',
  '..AAAA..........',
  '..AAAAA.........',
  '..AAAAAA........',
  '..AAAAAAA.......',
  '...AAAAAAAAAA...',
  '....AAAAAAAA....',
  '......AAAA......',
];
const GIFT = [
  '.............',
  '..AA...AA....',
  '.A..A.A..A...',
  '..AAAAAAA....',
  'rrrrrArrrrr..',
  'rRrrrArrrrr..',
  '.EEEEAEEEE...',
  '.rRrrArrrr...',
  '.rRrrArrrr...',
  '.rrrrArrrr...',
  '.rrrrArrrr...',
  '.rrrrArrrr...',
];
const CANDY_CANE = [
  '..rWWrr......',
  '.rWWrrrW.....',
  'rWW...WWr....',
  'WWr...Wrr....',
  '......rrr....',
  '......rrW....',
  '......rWW....',
  '......WWr....',
  '......Wrr....',
  '......rrr....',
  '......rrW....',
  '......rWW....',
];
const LETTER = [
  '.............',
  '.............',
  '.............',
  'mmmmmmmmmmmmm',
  'mmWWWWWWWWWmm',
  'mWmWWWWWWWmWm',
  'mWWmWWWWWmWWm',
  'mWWWmrrrmWWWm',
  'mWWWWrrrWWWWm',
  'mWWWWrrrWWWWm',
  'mWWWWWWWWWWWm',
  'mmmmmmmmmmmmm',
];

// New Year: party hats, a sparkler as the handle of the magnifying glass, a party popper, a sparkler, a glass.
const PARTY_SUN = [
  '.......a........',
  '.......v........',
  '......vvv.......',
  '......aaa.......',
  '..A..vvvvv..A...',
  '...A..aAA..A....',
  '....aaaAAAA.....',
  '....aaaAAAA.....',
  '...aaaAAAAAe....',
  'AA.aaAAAAAAe.AA.',
  '...aAAAAAAAe....',
  '....AAAAAAe.....',
  '....AAAAAee.....',
  '...A..eee..A....',
  '..A....A....A...',
  '.......A........',
];
const PARTY_MOON = [
  '....a...........',
  '....v...........',
  '...vvv..........',
  '...aaa..........',
  '..vvvvva........',
  '...aaaa.........',
  '...aaa..........',
  '..aaaa..........',
  '..aaaa..........',
  '.aaaaa..........',
  '.aaaaa..........',
  '..aaaaa.........',
  '..aaaaaaa...A...',
  '...aaaaaaaaA....',
  '...AAaaaaaAA....',
  '.....AAAAA......',
];
const SPARKLER_SEARCH = [
  '................',
  '....cccc........',
  '..cc....cc......',
  '..c......c......',
  '.c........c.....',
  '.c........c.....',
  '.c........c.....',
  '.c........c.....',
  '..c......c......',
  '..cc....cc......',
  '....cccc..e...v.',
  '...........e....',
  '............Aa.A',
  '............aA..',
  '..........v...a.',
  '............A..v',
];
const POPPER = [
  '.....v...A..',
  '..A.....j...',
  '......v....v',
  '...ii...A...',
  '...iiii...j.',
  '..AAiii.v...',
  '..AAAiii....',
  '.vvAAAii..A.',
  '.vvvAA......',
  'AAvvv...v...',
  'AAA.........',
  '............',
];
const SPARKLER = [
  '.......v....',
  '....v..A..v.',
  '.....A...A..',
  '.......A....',
  '...vA.AaA.Av',
  '......mA....',
  '.....m...A..',
  '....m..A..v.',
  '...m........',
  '..m.........',
  '.m..........',
  'm...........',
];
const GLASS = [
  '....a...a...',
  '......a.....',
  '..i......i..',
  '..iAaAAAAi..',
  '..iAAAAaAi..',
  '...iAAAAi...',
  '....iiii....',
  '.....ii.....',
  '.....ii.....',
  '.....ii.....',
  '...iiiiii...',
  '............',
];

type Icon = { name: string; sprite: string[] };

/** For each season: the elements whose icon changes, and those that get one. */
const ICONS: Record<Season, { replaced: [string, Icon[]][]; added: [string, Icon][] }> = {
  christmas: {
    replaced: [
      [
        '[data-appearance-trigger]',
        [
          { name: 'sun', sprite: SANTA_SUN },
          { name: 'moon', sprite: SANTA_MOON },
        ],
      ],
    ],
    added: [
      ['[data-kind="project"]', { name: 'kind', sprite: GIFT }],
      ['[data-kind="cheatsheet"]', { name: 'kind', sprite: CANDY_CANE }],
      ['[data-kind="article"]', { name: 'kind', sprite: LETTER }],
    ],
  },
  'new-year': {
    replaced: [
      [
        '[data-appearance-trigger]',
        [
          { name: 'sun', sprite: PARTY_SUN },
          { name: 'moon', sprite: PARTY_MOON },
        ],
      ],
      ['.tools [data-search-open]', [{ name: 'search', sprite: SPARKLER_SEARCH }]],
    ],
    added: [
      ['[data-kind="project"]', { name: 'kind', sprite: POPPER }],
      ['[data-kind="cheatsheet"]', { name: 'kind', sprite: SPARKLER }],
      ['[data-kind="article"]', { name: 'kind', sprite: GLASS }],
    ],
  },
};

const draw = ({ name, sprite }: Icon) => {
  const width = sprite[0].length;
  const height = sprite.length;
  return `<svg class="decor-icon decor-icon-${name}" width="${width}" height="${height}" viewBox="0 0 ${width * CELL} ${height * CELL}" aria-hidden="true">${stamp(sprite, 0, 0)}</svg>`;
};

/** Dresses up the icons of the page. Returns the function that puts the usual ones back. */
export function showIcons(season: Season): () => void {
  const icons = ICONS[season];
  const drawn: Element[] = [];
  const insert = (host: Element, icon: Icon) => {
    host.insertAdjacentHTML('afterbegin', draw(icon));
    drawn.push(host.firstElementChild!);
  };
  const hosts: Element[] = [];
  for (const [selector, sprites] of icons.replaced) {
    document.querySelectorAll(selector).forEach((host) => {
      sprites.forEach((icon) => insert(host, icon));
      host.setAttribute('data-decor-icon', '');
      hosts.push(host);
    });
  }
  for (const [selector, icon] of icons.added) {
    document.querySelectorAll(selector).forEach((host) => insert(host, icon));
  }

  return () => {
    drawn.forEach((icon) => icon.remove());
    hosts.forEach((host) => host.removeAttribute('data-decor-icon'));
  };
}
