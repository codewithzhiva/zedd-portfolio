# Launch

About an hour, plus waiting for the domain. Hosting facts were checked on 26 December 2026.

## 1. Confirm the words

These went in as sensible drafts. Clients will hold you to them, so change anything that isn't true. All of it is in `src/content.ts`.

- [ ] Studio hours: 6 to 9 am and 7 to 11 pm, Indian time
- [ ] Working days for each service, and what each one leaves out
- [ ] Two rounds of changes included
- [ ] You'll sign an NDA before seeing files
- [ ] The client owns all the code
- [ ] What each project taught you, and "Where I'm headed"
- [ ] You're free to take outside work, including any notice your current agreements ask for

## 2. Set up the inquiry form

Without this, the form opens a ready-written email. That works, but some visitors have no email app set up.

1. Create a form at [Formspree](https://formspree.io) that delivers to workwithzhiva@gmail.com. The free plan allows 50 messages a month.
2. Copy its address, which looks like `https://formspree.io/f/abcdwxyz`.
3. You'll paste it into the host's settings in step 3. It's public, not a secret.

## 3. Put it online

Any static host works. **Cloudflare Pages** is a good fit: its free plan includes 500 builds a month. Check its current terms for business use. Avoid Vercel's free Hobby plan, because its terms limit it to non-commercial use.

1. Merge the `night-shift` branch into `main` and push.
2. In Cloudflare, create a Pages project from the GitHub repository.
3. Use these settings:

   | Setting | Value |
   |---|---|
   | Build command | `npm run build` |
   | Output folder | `dist` |
   | `NODE_VERSION` | `22` |
   | `VITE_SITE_URL` | `https://your-domain.com`, with no slash at the end |
   | `VITE_FORM_ENDPOINT` | the Formspree address |

4. Deploy, then connect your domain under Custom domains.
5. If either `VITE_` value changes later, deploy again. They're read when the site is built.

The site must sit at the top of a domain, not in a subfolder. For GitHub Pages without a custom domain you'd also need to set `base` in `vite.config.ts` and change the links that start with `/`.

**To undo a bad release:** open the project's Deployments list and roll back to the previous one.

## 4. Check the live site

- [ ] Send a real inquiry and confirm it arrives. Reply to it, and confirm the reply goes to the sender.
- [ ] Open all three pages on a phone, and in Safari and Firefox
- [ ] Open an address that doesn't exist and see "This window's dark"
- [ ] Paste each page's link into a chat and see its preview image
- [ ] Move through the home page with only the Tab and arrow keys
- [ ] Run Lighthouse in Chrome on all three pages
- [ ] Turn on VoiceOver and listen to the form and the booking calendar

## 5. Tidy what clients will find

- [ ] The old site's code, resume and personal email are still in this public repository's history. Deleting files doesn't remove them. Make the repository private, or publish the site from a fresh one.
- [ ] The `durable-workflows` README links to a folder on your Mac. Fix the link.
- [ ] Check your GitHub profile and pinned projects match the site.
- [ ] Give each project a README that starts with what it does and how to run it.

## Keeping it healthy

- Test the inquiry form once a month.
- Run `npm outdated` every few months, then `npm test` and `npm run build` after any update.
- When real work lands, ask the client before showing it, and put it above the concept work.
