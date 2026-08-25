# The contact form handler

**This directory is empty on purpose, and the contact form does not work yet.**

`/contact` posts to `/api/contact`. Nothing serves that path, so a submission
currently 404s. That is the one incomplete thing on the site, and it is
incomplete because it cannot be finished before a host is chosen.

## Why it is not written

A static site cannot process a form. The handler is host-side code, and the
two candidates want different shapes:

| Host | Shape |
|---|---|
| **Cloudflare Pages** | a Function at `functions/api/contact.ts`, which is why this directory exists |
| **Netlify** | either Netlify Forms (a `netlify` attribute plus a hidden `form-name` input on the form) or a function under `netlify/functions/` |

Cloudflare is the strong implication of everything already decided: Cloudflare
Email Routing supplies the address in `business.yml`, Cloudflare Web Analytics
is the analytics choice, and the pre-development checklist opens a Cloudflare
account in B1. But the account does not exist yet, and writing a handler
against an account nobody has created is how you get a handler nobody has
ever run.

## What the handler has to do

Whoever writes it, these are constraints rather than preferences:

1. **Accept a normal form POST.** No JSON, no fetch. There is no JavaScript on
   the contact page and there should not be: N1 means the form has to work
   with scripting off, and a crawler that cannot see the form is a crawler
   that cannot see the page it is on.

2. **Redirect to `/thank-you` on success.** The form carries the target in a
   hidden `_redirect` field. The success state is a real page because there is
   no script to swap a message in.

3. **Drop anything with the `company` field filled in.** It is a honeypot, it
   is off-screen, and no person will ever complete it. N4 forbids a bot
   challenge in front of content, so this is the alternative: nothing a
   visitor sees, nothing anyone has to solve.

4. **Send to the address in `business.yml`**, read from there rather than
   typed into the handler. N3 applies to the handler as much as to a template:
   the address feeds the Contact page, the structured data, the llms.txt, and
   the Google Business Profile, and a fifth hard-coded copy is a fifth thing
   to forget when it changes.

5. **Fail loudly rather than silently.** A contact form that quietly discards
   messages is worse than one that visibly errors, because the family thinks
   they have reached her. If sending fails, return an error page that names
   the email address in text.

## Until then

The Contact page carries the real email address as text, twice: once in the
opening passage and once beneath the form, in the paragraph that says what to
do if the form does not work. Both are in the initial HTML. So the page keeps
its promise even with no handler at all, which is the reason that paragraph is
prose and not a script-revealed error state.
