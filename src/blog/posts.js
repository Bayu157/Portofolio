import cover from '../assets/1395550.png';

export const BLOG_COVER = cover;

export const posts = [
  {
    slug: 'shipping-a-dark-portfolio',
    title: 'Shipping a dark portfolio that stays readable',
    excerpt: 'A simple vertical gradient, charcoal cards, and white type keep the page quiet without losing contrast.',
    author: 'Marcello Bayu',
    date: '2026-10-18',
    views: 186,
    paragraphs: [
      'The page starts from a near-black base and a short vertical gradient. Cards sit one step lighter, so sections separate without a hard divider.',
      'White text and icons replace the earlier accent color. The contrast stays high on titles, and secondary copy drops to white at roughly eighty percent.',
      'The layout is the part that has to stay stable: a fixed hero on the left, a scrolling column on the right, and a footer that spans the full width underneath both.',
    ],
    images: [
      {
        src: cover,
        alt: 'Kartu gelap di halaman portfolio',
        caption: 'Kartu satu tingkat lebih terang dari dasar halaman.',
      },
    ],
    lists: [
      {
        style: 'bullet',
        items: [
          'Dasar halaman hampir hitam',
          'Kartu dipisah tanpa garis keras',
          'Teks putih tetap mudah dibaca',
        ],
      },
    ],
    snippets: [
      {
        filename: 'Hero.jsx',
        language: 'jsx',
        code: `export function Hero() {
  return (
    <section className="hero-dots position-relative isolate">
      <h1 className="text-gradient text-4xl fw-bold">Bayu</h1>
    </section>
  );
}`,
      },
    ],
  },
  {
    slug: 'snap-carousels-on-a-phone',
    title: 'Snap carousels that show one card at a time',
    excerpt: 'A full-width slide with a gap only while it moves keeps the mobile portfolio and tech stack easy to scan.',
    author: 'Marcello Bayu',
    date: '2026-09-22',
    views: 142,
    paragraphs: [
      'On a phone, project and tech cards share one horizontal scroller. At rest, a single card fills the viewport.',
      'The next card sits just past a sixteen-pixel gap, so the transition has air and the resting state stays clean.',
      'Dots under the scroller follow the stride of one card plus that gap, including the last slide.',
    ],
  },
  {
    slug: 'a-sticky-hero-beside-the-work',
    title: 'A sticky hero beside the work',
    excerpt: 'The profile stays in view on desktop while About, Experience, and projects scroll on the right.',
    author: 'Marcello Bayu',
    date: '2026-09-04',
    views: 97,
    paragraphs: [
      'Desktop splits the page into an aside and a content column. The aside is sticky under the header and does not scroll on its own.',
      'The content column holds the sections. Its width is capped, and the padding on both sides is the same so the column does not lean right.',
      'On a phone the aside stacks above the content, and the same header and footer wrap both.',
    ],
  },
  {
    slug: 'local-first-pages',
    title: 'Keeping pages local before the database',
    excerpt: 'Drafts and published pages live in the browser first, with the same shape the later database will use.',
    author: 'Marcello Bayu',
    date: '2026-08-16',
    views: 121,
    paragraphs: [
      'Page metadata stays in local storage and file bytes stay in IndexedDB. The public route only renders a page that is published and not deleted.',
      'Saving in the editor writes the draft. Publishing is a separate action from the page list, so a save does not put a draft online.',
      'The store shape is already close to the later tables, so the screen does not have to change when Postgres arrives.',
    ],
  },
  {
    slug: 'blocks-for-the-home-page',
    title: 'Blocks for the home page',
    excerpt: 'Hero, experience, projects, tech, and contact are editable blocks instead of one hard-coded page.',
    author: 'Marcello Bayu',
    date: '2026-08-02',
    views: 88,
    paragraphs: [
      'Each home section is a block with its own fields. Experience takes a role, a period, and one bullet per line.',
      'Project cards keep a fixed height. Long descriptions clamp, and extra tags collapse after eight.',
      'The contact block is a short intro stacked above the form, in the same charcoal card as the rest of the page.',
    ],
  },
  {
    slug: 'catalogs-that-feel-instant',
    title: 'Catalogs that feel instant',
    excerpt: 'A streaming catalog stays quick when the list, the artwork, and the playback metadata are cached apart.',
    author: 'Marcello Bayu',
    date: '2026-07-11',
    views: 210,
    paragraphs: [
      'The catalog is the screen people open every time. The list should paint before the heavier artwork finishes.',
      'Episode metadata can live next to the player, while the media itself stays in object storage.',
      'That split is what the streaming project on this site is practicing: a small, fast index in front of a large library.',
    ],
  },
  {
    slug: 'type-inside-a-fixed-card',
    title: 'Type inside a fixed card',
    excerpt: 'Desktop project cards keep one height, so titles, descriptions, and tags have to know when to stop.',
    author: 'Marcello Bayu',
    date: '2026-06-09',
    views: 76,
    paragraphs: [
      'A card that grows with its copy makes a two-column grid uneven. A fixed height keeps the row aligned.',
      'The description stops at three lines. Tags stop at eight, and the rest become a single ellipsis chip.',
      'The detail link stays inside that height, so a long description cannot push it out of the card.',
    ],
  },
  {
    slug: 'how-wide-the-column-should-be',
    title: 'How wide the column should be',
    excerpt: 'A 7xl column with equal side padding keeps the writing comfortable next to the hero.',
    author: 'Marcello Bayu',
    date: '2026-05-20',
    views: 64,
    paragraphs: [
      'The row that holds the hero and the content is capped on desktop and centered in the page.',
      'Padding on the left of the hero matches the padding on the right of the content. The gap between them uses the same measure.',
      'Mobile keeps a smaller inset so the stacked hero and the sections still reach the edges of the phone.',
    ],
  },
];

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export function formatPostDate(value) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  const day = String(date.getDate()).padStart(2, '0');
  return `${day} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function postMonth(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '' : String(date.getMonth() + 1);
}

export function postYear(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '' : String(date.getFullYear());
}

export function getPost(slug) {
  return posts.find((post) => post.slug === slug) || null;
}

export const monthOptions = MONTHS.map((label, index) => ({
  value: String(index + 1),
  label,
}));

export const yearOptions = [...new Set(posts.map((post) => postYear(post.date)))];
