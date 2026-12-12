# English Learning App — for Shay

An English-learning app for a friend, **Shay** (שי; he may spell it Shai), a Hebrew speaker.
Sibling of the user's French/Spanish apps (Le Français en Débat, Español Cotidiano): static pages,
vanilla JS, no build step, hosted on GitHub Pages from this repo (`barnoy99/english-check-in`).

## Where things stand

1. **Done — intake quiz** (`index.html`, live at https://barnoy99.github.io/english-check-in/).
   About 30 min, Hebrew UI. Part 1: about him, goals, time and habits (driving, phone, minutes a day).
   Part 2: graded English check A1→C1: vocabulary 13, grammar 13, listening 7 + dictation
   (browser TTS, questions in Hebrew), reading 7, writing 2, speaking as a WhatsApp voice note.
   At the end he taps "send on WhatsApp", which sends an English text report to the user.
2. **Next — read his results.** The user pastes the report here and describes the voice note.
   From it: his level per skill, goals, when and how he can learn (car? phone? minutes).
3. **Then — design and build the app** around those answers.

## Rules

- **Don't move or break the quiz URL** (`/` in this repo) until Shay has sent his results:
  he has the link. Put the app in a subfolder (e.g. `app/`) or a new repo when the time comes.
- The quiz keeps answers in `localStorage` key `shay-en-check-1`; changing question ids or
  order would break a half-finished run on his phone.
- Results come only by WhatsApp. The page stores nothing on a server.
- UI text for Shay in Hebrew; English content in natural spoken register.
- Comments in English.

## Ofer's check-in (`ofer/`)

A second intake quiz, for **Ofer** (עופר), live at https://barnoy99.github.io/english-check-in/ofer/.
Goal: confident social speaking abroad with friends; learns on the train.
- **v2 (current, 12 Dec 2026): short and simple**, after he found v1 too hard and long. ~20 min:
  about him, goals and trips, conversations, time and the train, then simple English (10 words,
  6 slow listening items, 6 natural replies; A1→B1) and a 1-minute voice note with Hebrew hints.
  No level labels shown to him; the report gives right answers per level, read by hand.
- `localStorage` key `ofer-en-check-2`. On first load it copies his v1 answers (`ofer-en-check-1`)
  for the Hebrew questions that v2 kept with the same ids and options. Keep those ids and option
  lists unchanged, and don't reorder questions while he is answering.
- v1 (long, A2→C2) is in git history (commit 55f9244).
- **His app** is built in the private repo `barnoy99/ofer-english` and published here at `ofer/app/`
  (https://barnoy99.github.io/english-check-in/ofer/app/) by that repo's `build/publish.sh`.
  Don't edit `ofer/app/` by hand: change it there and republish.
