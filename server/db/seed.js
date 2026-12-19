// Seeds SayIt Smart from an empty database: schema + demo accounts + 3 packs x 8 cards.
// Run with: npm run db:seed     (safe to re-run — it drops and recreates the five tables)
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATABASE_URL =
  process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/sayit_smart';

// The six pictures on the child PIN pad. A PIN is a 3-picture sequence of indices, e.g. "0-2-3".
// The client shows them in this exact order (client/src/pages/SignIn.jsx -> PIN_SYMBOLS).
export const PIN_SYMBOLS = ['🍎', '🍌', '⭐', '🐱', '☀️', '⚽'];

// Three packs, one per activity type. `options` becomes cards.meta.options for the client activities.
const PACKS = [
  {
    slug: 'animals',
    title: 'Animals',
    subtitle: 'Say the animal you see',
    emoji: '🐾',
    accent: 'mint',
    activityType: 'flashcard',
    cards: [
      { word: 'cat', image: '🐱' },
      { word: 'dog', image: '🐶' },
      { word: 'fish', image: '🐟' },
      { word: 'bird', image: '🐦' },
      { word: 'duck', image: '🦆' },
      { word: 'cow', image: '🐮' },
      { word: 'frog', image: '🐸' },
      { word: 'bee', image: '🐝' },
    ],
  },
  {
    slug: 'fruits',
    title: 'Fruits',
    subtitle: 'Pick the word that matches the picture',
    emoji: '🍓',
    accent: 'sun',
    activityType: 'matching',
    cards: [
      { word: 'apple', image: '🍎', options: ['apple', 'banana', 'grapes'] },
      { word: 'banana', image: '🍌', options: ['mango', 'banana', 'apple'] },
      { word: 'orange', image: '🍊', options: ['orange', 'pear', 'strawberry'] },
      { word: 'grapes', image: '🍇', options: ['watermelon', 'grapes', 'orange'] },
      { word: 'mango', image: '🥭', options: ['pear', 'mango', 'banana'] },
      { word: 'pear', image: '🍐', options: ['apple', 'pear', 'watermelon'] },
      { word: 'watermelon', image: '🍉', options: ['strawberry', 'grapes', 'watermelon'] },
      { word: 'strawberry', image: '🍓', options: ['banana', 'strawberry', 'pear'] },
    ],
  },
  {
    slug: 'actions',
    title: 'Daily Actions',
    subtitle: 'Listen, then pick the right picture',
    emoji: '🏃',
    accent: 'coral',
    activityType: 'listen-choose',
    cards: [
      { word: 'run', image: '🏃', options: [{ word: 'run', image: '🏃' }, { word: 'sleep', image: '😴' }, { word: 'eat', image: '🍽️' }] },
      { word: 'jump', image: '🤸', options: [{ word: 'clap', image: '👏' }, { word: 'jump', image: '🤸' }, { word: 'wash', image: '🧼' }] },
      { word: 'eat', image: '🍽️', options: [{ word: 'drink', image: '🥤' }, { word: 'wave', image: '👋' }, { word: 'eat', image: '🍽️' }] },
      { word: 'drink', image: '🥤', options: [{ word: 'drink', image: '🥤' }, { word: 'run', image: '🏃' }, { word: 'sleep', image: '😴' }] },
      { word: 'sleep', image: '😴', options: [{ word: 'wash', image: '🧼' }, { word: 'eat', image: '🍽️' }, { word: 'sleep', image: '😴' }] },
      { word: 'wash', image: '🧼', options: [{ word: 'wash', image: '🧼' }, { word: 'clap', image: '👏' }, { word: 'jump', image: '🤸' }] },
      { word: 'wave', image: '👋', options: [{ word: 'drink', image: '🥤' }, { word: 'wave', image: '👋' }, { word: 'run', image: '🏃' }] },
      { word: 'clap', image: '👏', options: [{ word: 'jump', image: '🤸' }, { word: 'wave', image: '👋' }, { word: 'clap', image: '👏' }] },
    ],
  },
];

// The four demo accounts (staff / parent / admin). Passwords are bcrypt-hashed below.
const USERS = [
  { username: 'cikgu.siti', password: 'Teach@123', role: 'teacher', displayName: 'Cikgu Siti' },
  { username: 'ibu.aisyah', password: 'Parent@123', role: 'parent', displayName: 'Puan Faridah' },
  { username: 'admin', password: 'Admin@123', role: 'admin', displayName: 'Centre Admin' },
];

// Three child profiles; `pin` is the 3-symbol picture PIN (indices into PIN_SYMBOLS).
const CHILDREN = [
  { username: 'aisyah', displayName: 'Aisyah', avatar: '👧', pin: '0-2-3', parent: 'ibu.aisyah' },
  { username: 'danish', displayName: 'Danish', avatar: '👦', pin: '1-4-5', parent: null },
  { username: 'meiling', displayName: 'Mei Ling', avatar: '🧒🏽', pin: '2-0-4', parent: null },
];

async function seed() {
  const client = new pg.Client({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    await client.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

    // --- accounts ---
    const userIds = {};
    for (const u of USERS) {
      const hash = await bcrypt.hash(u.password, 10);
      const { rows } = await client.query(
        `INSERT INTO users (username, password_hash, role, display_name) VALUES ($1,$2,$3,$4) RETURNING id`,
        [u.username, hash, u.role, u.displayName]
      );
      userIds[u.username] = rows[0].id;
    }

    // --- children (each gets a login row with an unusable random password) ---
    for (const c of CHILDREN) {
      const randomSecret = await bcrypt.hash(`${c.username}-${crypto.randomUUID()}`, 10);
      const { rows } = await client.query(
        `INSERT INTO users (username, password_hash, role, display_name) VALUES ($1,$2,'child',$3) RETURNING id`,
        [c.username, randomSecret, c.displayName]
      );
      userIds[c.username] = rows[0].id;
      await client.query(
        `INSERT INTO children (user_id, parent_user_id, display_name, avatar, pin_hash) VALUES ($1,$2,$3,$4,$5)`,
        [rows[0].id, c.parent ? userIds[c.parent] : null, c.displayName, c.avatar, await bcrypt.hash(c.pin, 10)]
      );
    }

    // --- packs + cards ---
    let cardCount = 0;
    for (const [index, p] of PACKS.entries()) {
      const { rows } = await client.query(
        `INSERT INTO packs (slug, title, subtitle, emoji, accent, sort_order) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
        [p.slug, p.title, p.subtitle, p.emoji, p.accent, index + 1]
      );
      let order = 0;
      for (const card of p.cards) {
        order += 1;
        const meta = card.options ? { options: card.options } : {};
        await client.query(
          `INSERT INTO cards (pack_id, word, image, audio_file, activity_type, sort_order, meta)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [rows[0].id, card.word, card.image, `/audio/${card.word}.mp3`, p.activityType, order, JSON.stringify(meta)]
        );
        cardCount += 1;
      }
    }

    console.log('SayIt Smart database seeded.');
    console.log(`  users: ${USERS.length + CHILDREN.length} · children: ${CHILDREN.length} · packs: ${PACKS.length} · cards: ${cardCount}`);
    console.log('\nDemo accounts');
    console.log('  Child   : Aisyah  -> picture PIN 🍎 ⭐ 🐱  (tap 0, 2, 3)');
    console.log('  Teacher : cikgu.siti / Teach@123');
    console.log('  Parent  : ibu.aisyah / Parent@123  (linked to Aisyah only)');
    console.log('  Admin   : admin / Admin@123');
    console.log('  Other child profiles for the dashboard: Danish (PIN 🍌 ☀️ ⚽ = 1-4-5), Mei Ling (PIN ⭐ 🍎 ☀️ = 2-0-4)');
  } finally {
    await client.end();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
