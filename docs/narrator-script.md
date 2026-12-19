# Narrator & word clips — recording script

Every spoken line in the app is an MP3 file. To change the voice, record the lines below on any
text-to-speech website (ElevenLabs, TTSMaker, NaturalReader, Speechify, …), export **MP3**, and
save each one into the folder shown **with the exact file name**. No code change is needed —
the app loads the files by name.

After replacing files: `cd client && npm run build && npm run preview` (or just reload `npm run dev`).

---

## A. Narrator prompts — REQUIRED (14 files)

Folder: `client/public/audio/narrator/`

| File name | Exact text to record | When it plays |
| --- | --- | --- |
| `who.mp3` | Who is learning today? Tap your picture. | Sign-in screen → "🔊 Hear the question" |
| `pin.mp3` | Tap your three pictures in order. | PIN pad → "🔊 Hear the instruction" |
| `try-again.mp3` | Let's try again. | Wrong picture PIN |
| `almost.mp3` | Almost! Try again. | Wrong answer in an activity |
| `well-done.mp3` | Well done! | Correct answer (flashcard "I said it!") |
| `hello-aisyah.mp3` | Hello Aisyah! Tap your three pictures in order. | Aisyah is tapped on the sign-in screen |
| `hello-danish.mp3` | Hello Danish! Tap your three pictures in order. | Danish is tapped on the sign-in screen |
| `hello-meiling.mp3` | Hello Mei Ling! Tap your three pictures in order. | Mei Ling is tapped on the sign-in screen |
| `packs-aisyah.mp3` | Hello Aisyah. Which pack shall we play? Tap a picture. | Pack list → "🔊 Hear the question" (Aisyah) |
| `packs-danish.mp3` | Hello Danish. Which pack shall we play? Tap a picture. | Pack list → "🔊 Hear the question" (Danish) |
| `packs-meiling.mp3` | Hello Mei Ling. Which pack shall we play? Tap a picture. | Pack list → "🔊 Hear the question" (Mei Ling) |
| `well-done-aisyah.mp3` | Well done, Aisyah! | Aisyah signs in correctly |
| `well-done-danish.mp3` | Well done, Danish! | Danish signs in correctly |
| `well-done-meiling.mp3` | Well done, Mei Ling! | Mei Ling signs in correctly |

---

## B. PIN picture names — OPTIONAL (6 files)

Folder: `client/public/audio/narrator/`
Played the first time a picture on the PIN pad is tapped. If a file is missing, the browser voice
says the word instead — so these are safe to skip or add later.

| File name | Exact text to record |
| --- | --- |
| `symbol-apple.mp3` | apple |
| `symbol-banana.mp3` | banana |
| `symbol-star.mp3` | star |
| `symbol-cat.mp3` | cat |
| `symbol-sun.mp3` | sun |
| `symbol-ball.mp3` | ball |

---

## C. Word clips — OPTIONAL (24 files, for one consistent voice)

Folder: `client/public/audio/`
Each file says the single word below (the same word the card shows). Replace only if you want the
word clips in the same new voice as the narrator; otherwise leave the existing clips.

| File name | Text | File name | Text |
| --- | --- | --- | --- |
| `cat.mp3` | cat | `apple.mp3` | apple |
| `dog.mp3` | dog | `banana.mp3` | banana |
| `fish.mp3` | fish | `orange.mp3` | orange |
| `bird.mp3` | bird | `grapes.mp3` | grapes |
| `duck.mp3` | duck | `mango.mp3` | mango |
| `cow.mp3` | cow | `pear.mp3` | pear |
| `frog.mp3` | frog | `watermelon.mp3` | watermelon |
| `bee.mp3` | bee | `strawberry.mp3` | strawberry |
| `run.mp3` | run | `sleep.mp3` | sleep |
| `jump.mp3` | jump | `wash.mp3` | wash |
| `eat.mp3` | eat | `wave.mp3` | wave |
| `drink.mp3` | drink | `clap.mp3` | clap |

`chime.wav` (reward sound) is a bell tone, not speech — leave it as it is.

---

## Rules for the files

- **Format:** MP3 (`.mp3`). If the website only gives WAV/M4A, convert to MP3 first.
- **Names:** exactly as in the tables — lower case, hyphens, no spaces, no `(1)` suffixes.
- **Length:** keep each clip tight (trim leading/trailing silence) so the sound feels immediate.
- **Voice:** one voice for everything is best. For children, a warm American girl/female voice works
  well; keep the delivery slow and friendly, like a teacher reading to a 5-year-old.
- **Do not rename the folders.** The app looks for `audio/narrator/*.mp3` and `audio/*.mp3`.

## Quick check after replacing

```bash
cd client
npm run build && npm run preview     # http://localhost:4173
```

Then: tap "🔊 Hear the question" on the sign-in screen, pick Aisyah, tap a PIN picture, get the PIN
wrong once, sign in, and press "I said it!" on one card — you should hear every new clip in order.

Regenerating the default clips (only if you ever need to start over): `python scripts/make_narrator.py`
and `python scripts/make_audio.py` (needs `pip install edge-tts`).
