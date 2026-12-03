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
