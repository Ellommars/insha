# Insha

A preview website that helps students, especially in Kenya and across Africa, prepare applications for the Common App.

**Open it:** https://ellommars.github.io/insha/

## What it does
- Essay editor with a live word count, marked-up view, saved versions and comparison
- Activities, honors, context answers and school supplements, each with its own limit
- Deadlines that can be added to a calendar
- Reading links: a mentor opens a link, taps sentences to leave notes, and sends a link back
- A whole check for limits, repeated wording and shared themes
- Works offline and can be installed on a phone

## What is not connected yet
- **AI review.** The marks are simple pattern checks. The full review on the sample student was written by hand.
- **Payments.** Prices are shown, but nothing can be charged.
- **Accounts.** Work is saved only in the visitor's own browser.

## Files
| File | What to change there |
| --- | --- |
| `content.js` | Words, examples, prompts, questions and the sample student |
| `engine.js` | The checks |
| `app.js` | How the pages behave |
| `style.css` | How it looks and moves |

When you change any file, raise the number in `const V` in `sw.js` and the `?v=` numbers in `index.html`, so that phones drop the old copy.

The sample student and every example are invented. Not affiliated with Common App or any university. Fonts: Archivo, Literata and Kalam, under the SIL Open Font License.
