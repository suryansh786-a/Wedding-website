# Indian Wedding Website Template

A premium, animated wedding invitation website for Indian weddings, built to be sold to couples.
The guest opens a link, palace doors swing open, marigold petals fall, and the invitation unfolds
as they scroll. After the wedding, the same link turns into the couple's **memories** page.

Plain HTML, CSS and JavaScript. No build step, no framework, so it deploys anywhere in minutes.

## Features

| Feature | Detail |
|---|---|
| Palace-door opening | 3D doors with a gold seal showing the couple's initials, then a petal shower |
| Personalised invites | `?to=Sharma%20Family` shows "Dear Sharma Family," on the doors and fills in the RSVP name |
| Per-guest events | `&e=sangeet,wedding` shows a guest only the functions they're invited to |
| Invocation | Shri Ganesh invocation and shloka (editable or hidden) |
| Countdown | Live countdown with a "Save the Date" button that opens Google Calendar |
| Our Story | Timeline whose line draws itself as you scroll |
| Families | Grandparents, parents and siblings on both sides |
| Events | Haldi, Mehndi, Sangeet, Wedding, Reception as cards that scroll sideways on desktop. Each has its own colour, icon, dress code, map link and Add to Calendar. Times always show in IST, which matters for NRI guests. |
| Travel & stay | Info cards |
| RSVP | Per-event choices; sends to the couple's WhatsApp, and can optionally log to a Google Sheet |
| Memories mode | Switches on automatically a few days after the wedding: countdown, RSVP and travel are hidden, the gallery moves to the top, and guests get a photo-upload link |
| 3 themes | `royal` (maroon & gold), `temple` (marigold & green), `blush` (pastel) |
| Music | Optional background track with an animated equaliser button |
| Accessibility | Respects "reduced motion", works with the keyboard, has focus styles |
| Invite link generator | `invite-links.html` creates a personalised link and WhatsApp message for each guest |

## Set up a new client (about 15 minutes)

1. Copy this folder (or create a new repo from it).
2. Edit **`assets/js/config.js`**. Every name, date, event, family member and photo lives there.
3. Add the couple's photos to `assets/img/` and set `bride.photo`, `groom.photo` and `memories.photos[].src`.
4. Optional: add an mp3 to `assets/audio/` and set `music: "assets/audio/song.mp3"`.
5. Update the `og:` tags in `index.html` (title, description, image). These control the WhatsApp link preview.
   WhatsApp needs a **JPG/PNG** for `og:image`, not SVG, and an absolute URL, for example `https://wedding-website-ews-1.vercel.app/assets/img/og-cover.png`.
6. Deploy (see below) and send the couple `/invite-links.html` so they can make links for each guest.

## Preview links (useful for sales demos and Instagram reels)

| URL | Shows |
|---|---|
| `/` | The standard invitation |
| `/?to=Sharma%20Family` | Personalised doors |
| `/?to=Rohan%20%26%20Priya&e=sangeet,wedding` | Personalised, with only two events |
| `/?mode=memories` | Memories mode (after the wedding) |
| `/?theme=temple` or `/?theme=blush` | Another theme |

## Deploy

Any static host works:

- **Vercel / Netlify**: drag and drop the folder, or connect the repo. Add the client's custom domain.
- **GitHub Pages**: Settings → Pages → deploy from branch.

## RSVP to Google Sheets (optional)

1. Create a Google Sheet, then open Extensions → Apps Script and paste:

   ```js
   function doPost(e) {
     const d = JSON.parse(e.postData.contents);
     SpreadsheetApp.getActiveSheet().appendRow([d.submittedAt, d.name, d.count, d.attending, d.events, d.message]);
     return ContentService.createTextOutput("ok");
   }
   ```
2. Deploy → New deployment → Web app → *Execute as: Me*, *Who has access: Anyone*.
3. Paste the web-app URL into `rsvp.sheetEndpoint` in `config.js`.

The WhatsApp message to the couple is sent either way.

## Making new themes

Themes are just CSS variables. Copy a `[data-theme="royal"]` block in `assets/css/style.css`,
rename it (for example `bengali`) and change the colours. Then set `theme: "bengali"` in the config.

## Files

```
index.html            the invitation
invite-links.html     personalised link generator for the couple
assets/js/config.js   ← edit this for each client
assets/js/app.js      rendering + animations
assets/css/style.css  styles + themes
assets/vendor/        GSAP 3.15 + ScrollTrigger (free for commercial use under the GSAP standard license)
```

---

Designed and developed by [Excellence Web Services](https://www.excellencegroupofinstitutes.com/web-services).
