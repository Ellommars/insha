# EssayWing

**College application and essay review**, for students in Kenya and across Africa who apply through the Common App.

**Open it:** https://ellommars.github.io/insha/

## What it does
- Essay editor with a live word count, marked-up view, saved versions and comparison
- Activities, honors, context answers and school supplements, each with its own limit
- Deadlines that can be added to a calendar
- Reading links: a mentor opens a link, taps sentences to leave notes, and sends a link back
- A whole check for limits, repeated wording and shared themes
- PDF upload that sorts a whole application into sections, on the student's own device
- Dream universities, a teacher sheet for recommendation letters, and interview practice
- Ask Wing, a helper with built-in answers, and an AI (DeepSeek) for signed-in people, 20 questions a day each
- Email accounts that keep each person's book private and in step across devices (see `supabase/`)
- Works offline and can be installed on a phone

## What is not connected yet
- **AI review.** The marks are simple pattern checks. The full review on the sample student was written by hand.
- **Payments.** Prices are shown, but nothing can be charged.
- **Emails.** Email confirmation is off for testing, and password reset emails only reach the project owner. Connect an email service and turn confirmation back on before real students join.

## Files
| File | What to change there |
| --- | --- |
| `content.js` | Words, examples, prompts, questions and the sample student |
| `engine.js` | The checks |
| `unis.js`, `photos/` | The universities, their photos, credits and aid notes |
| `answers.js` | What Ask Wing knows |
| `import.js` | Reading a PDF |
| `account.js`, `config.js` | Email accounts |
| `brand/` | Logo and link preview picture |
| `app.js` | How the pages behave |
| `style.css` | How it looks and moves |

When you change any file, raise the number in `const V` in `sw.js` and the `?v=` numbers in `index.html`, so that phones drop the old copy.

The sample student and every example are invented. Not affiliated with Common App or any university. Fonts: Archivo, Literata and Kalam, under the SIL Open Font License. PDF reading: PDF.js, under the Apache License 2.0.
