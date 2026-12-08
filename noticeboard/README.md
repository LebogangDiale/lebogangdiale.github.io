# NeighbourNet

Community noticeboard for South African neighbourhoods. Static website (GitHub Pages) with Firebase for sign-in and data.

## Files
- `index.html`, `style.css`, `app.js`: the site. `app.js` is a module, so the site must be opened from the web, not by double-clicking.
- `firebase-config.js`: your Firebase settings. See `FIREBASE-SETUP.md`.
- `firestore.rules`: the security rules. Paste them into Firebase > Firestore > Rules. They are what stop people cheating, so keep them up to date.
- `locations/`: the provinces, municipalities and towns.
- `images/`, `logo-mark.svg`, `manifest.webmanifest`: pictures, logo and install icons.

## How accounts work
- Anyone can read. To post or say "Me too" you must sign in with Google, or with email and password and open the verification link.
- Posts go live straight away, with no approval step.
- Signed-in people can suggest a missing area under a municipality or town (up to 3 waiting at a time). The admin approves, renames or rejects each one in the Admin panel. Approved areas are saved in Firestore (`areas`), not in the `locations` files.
- Signed-in people can report any post or comment. Only the admin sees reports, in the Admin panel, where they can delete the content, suspend the author or dismiss the report.
- `rules.html` (community rules) and `privacy.html` (POPIA privacy notice) are linked from the footer and the sign-in box. Keep their contact details up to date, and add your full name and Information Officer registration details to the privacy notice once you have registered.
- Signed-in people can comment on any post. Comments are public, up to 300 characters. Owners can delete their own comments and the admin can delete any.
- The super admin is lm.diale.ld@gmail.com (set in `firestore.rules` and `app.js`). The admin can suspend accounts, delete any post and add areas. Suspended accounts cannot post or vote.
- To add another admin later, create a document `admins/{their user id}` in Firestore by hand.

## Locations
Every province, municipality, metro, city and town has its own folder with an `index.json` listing what is inside it. Extensions and sections are the smallest unit, so they are just lines in their town's list.

```
locations/
  index.json                          the 9 provinces
  gauteng/
    index.json                        Gauteng's municipalities
    city-of-johannesburg/index.json   a metro: add its suburbs and townships here
    west-rand-district/
      index.json
      mogale-city/
        index.json
        kagiso/index.json             Kagiso's extensions
        krugersdorp/index.json
```
- A place with a `"dir"` value has its own folder inside the current one. The page loads that folder only when someone picks the place.
- A folder with `{"c": []}` is an empty placeholder. If the file is missing, the page treats the place as empty and carries on, so you can create placeholders as you need them.
- To add places inside a place, put them in that place's `index.json`. To give one of those new places its own folder, make a folder named like it (lowercase, dashes) with an `index.json`, and add `"dir": "that-name/"` and a `"kids"` label (what to call the places inside it) to its entry.
- Never change a place's `id` after people have posted with it. Names can change.
- The lists were written from memory. Check municipality names against the Municipal Demarcation Board before going live. Towns and extensions in Gauteng are samples.
- The page only loads these files when opened from the web (GitHub Pages), not by double-clicking `index.html`.
- In admin mode, "Add an area here" saves new areas in this browser only (demo). With Firebase they will be shared.
- Posts store the full chosen path, so picking "Gauteng" shows everything in Gauteng, and picking "Kagiso" shows only Kagiso.

## Share preview, SEO and installing
- In `index.html`, the `og:url` and `og:image` lines hold the address of the noticeboard (`https://lebogangdiale.github.io/noticeboard/`). If it moves to your own domain, change those two lines, otherwise WhatsApp will not show the preview picture (`images/og-share.jpg`).
- Test a link by pasting it into a WhatsApp chat to yourself. WhatsApp remembers old previews for a while, so test after you have set the final address.
- `manifest.webmanifest` and the icons in `images/` let people use "Add to Home Screen" and get an app-style icon.
- When you buy your domain: add a `robots.txt` and `sitemap.xml` at the top of the site, and register the site in Google Search Console (free).
- Dark mode: the button is in the footer. The choice is remembered on that device.
