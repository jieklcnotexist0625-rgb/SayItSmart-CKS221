// Seeds the SayIt Smart database: schema + demo accounts + 3 packs x 8 cards.
// Run with: npm run db:seed
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATABASE_URL =
  process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/sayit_smart';

const client = new pg.Client({ connectionString: DATABASE_URL });

// The six pictures on the child PIN pad. A child's PIN is a 3-picture sequence, e.g. "0-2-3".
export const PIN_SYMBOLS = ['🍎', '🍌', '⭐', '🐱', '☀️', '⚽'];

const PACKS = [
  {
    slug: 'animals',
    title: 'Animals',
    subtitle: 'Say the animal you see',
    emoji: '🐾',
    accent: 'mint',
    sortOrder: 1,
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
    sortOrder: 2,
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
    sortOrder: 3,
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

// Demo accounts. Passwords are hashed with bcrypt before they reach the database.
const USERS = [
  { username: 'cikgu.siti', password: 'Teach@123', role: 'teacher', displayName: 'Cikgu Siti' },
  { username: 'ibu.aisyah', password: 'Parent@123', role: 'parent', displayName: 'Puan Faridah' },
  { username: 'admin', password: 'Admin@123', role: 'admin', displayName: 'Centre Admin' },
];

// Child profiles. `pin` is the 3-symbol picture PIN as indices into PIN_SYMBOLS.
const CHILDREN = [
  { username: 'aisyah', displayName: 'Aisyah', avatar: '👧', pin: '0-2-3', parent: 'ibu.aisyah' },
  { username: 'danish', displayName: 'Danish', avatar: '👦', pin: '1-4-5', parent: null },
  { username: 'meiling', displayName: 'Mei Ling', avatar: '🧒🏽', pin: '2-0-4', parent: null },
];

async function seed() {
  await client.connect();
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await client.query(schema);

  // Users (staff / parent / admin + one login row per child)
  const userIds = {};
  for (const u of USERS) {
    const hash = await bcrypt.hash(u.password, 10);
    const { rows } = await client.query(
      `INSERT INTO users (username, password_hash, role, display_name) VALUES ($1,$2,$3,$4) RETURNING id`,
      [u.username, hash, u.role, u.displayName]
    );
    userIds[u.username] = rows[0].id;
  }

  for (const c of CHILDREN) {
    // Child rows cannot use the password form; give them an unguessable random hash.
    const randomSecret = await bcrypt.hash(`${c.username}-${Math.random()}-${Date.now()}`, 10);
    const { rows } = await client.query(
      `INSERT INTO users (username, password_hash, role, display_name) VALUES ($1,$2,'child',$3) RETURNING id`,
      [c.username, randomSecret, c.displayName]
    );
    userIds[c.username] = rows[0].id;

    const pinHash = await bcrypt.hash(c.pin, 10);
    await client.query(
      `INSERT INTO children (user_id, parent_user_id, display_name, avatar, pin_hash) VALUES ($1,$2,$3,$4,$5)`,
      [rows[0].id, c.parent ? userIds[c.parent] : null, c.displayName, c.avatar, pinHash]
    );
  }

  // Packs + cards
  let cardCount = 0;
  for (const p of PACKS) {
    const { rows } = await client.query(
      `INSERT INTO packs (slug, title, subtitle, emoji, accent, sort_order) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [p.slug, p.title, p.subtitle, p.emoji, p.accent, p.sortOrder]
    );
    const packId = rows[0].id;
    let order = 0;
    for (const card of p.cards) {
      order += 1;
      const meta = {};
      if (p.activityType === 'matching') meta.options = card.options;
      if (p.activityType === 'listen-choose') meta.options = card.options;
      await client.query(
        `INSERT INTO cards (pack_id, word, image, audio_file, activity_type, sort_order, meta)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [packId, card.word, card.image, `/audio/${card.word}.mp3`, p.activityType, order, JSON.stringify(meta)]
      );
      cardCount += 1;
    }
  }

  console.log('SayIt Smart database seeded.');
  console.log(`  users: ${USERS.length + CHILDREN.length} (staff/parent/admin + child logins)`);
  console.log(`  children: ${CHILDREN.length}, packs: ${PACKS.length}, cards: ${cardCount}`);
  console.log('\nDemo accounts');
  console.log('  Child   : Aisyah  -> picture PIN 🍎 ⭐ 🐱  (tap 0, 2, 3)');
  console.log('  Teacher : cikgu.siti / Teach@123');
  console.log('  Parent  : ibu.aisyah / Parent@123  (parent of Aisyah only)');
  console.log('  Admin   : admin / Admin@123');
  console.log('  Extra child profiles for the dashboard: Danish (PIN 🍌 ☀️ ⚽ = 1-4-5), Mei Ling (PIN ⭐ 🍎 ☀️ = 2-0-4)');

  await client.end();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  try {
    await client.end();
  } catch {
    /* ignore */
  }
  process.exit(1);
});
