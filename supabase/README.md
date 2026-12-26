# Turning on real accounts

1. Create a free project at supabase.com.
2. Open **SQL Editor**, paste `setup.sql`, and run it.
3. Under **Authentication > URL Configuration**, set the Site URL to `https://ellommars.github.io/insha/`.
4. Copy the project URL and the **publishable** key into `config.js`.
5. Raise the version numbers in `sw.js` and `index.html`, then push.

## Turning on the AI in Ask Wing

1. Run `ask.sql` in the SQL Editor.
2. Under **Edge Functions**, create a function called `ask` and paste in `functions/ask/index.ts`.
3. Under **Edge Functions > Secrets**, add `DEEPSEEK_API_KEY`. This is the only place the key should ever be.
4. Set `ask: true` in `config.js`, raise the version numbers, and push.

Keep only a small balance on DeepSeek and leave automatic top-up off. Questions go to DeepSeek, which stores data in China, so essays are never sent there.

Before opening sign-up to anyone under 18, decide how parents give consent and publish a privacy notice. Test with two accounts and check that neither can read the other's book.
