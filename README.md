# Halfway Trips

Live at **https://halfwaytrips.com** (GitHub Pages; the old github.io address
redirects there).

Add two or more departures (yours, a partner's, friends', family's — up to 8,
with how many people leave from each) and get a ranked list of places you could
all fly to **on the same dates**, cheapest first — with flight times for each
traveller and a light world map behind the page showing everyone's route to
the meeting point. On wide screens the map fills the window and stays put as
you scroll; you see and drag it in the open space right of the results (on
tablets it is a block under them). On phones the results are compact rows
(the exact flight times are on the trip page), and a floating **Map** button
opens the map full screen, with a card for the selected place ("Select",
"← List"). Every result is also a dot on the
map: hover it for the city and total price, click it to select that
destination. On a trip's page (or a good place's), clicking another dot opens a
small box next to it — that place's dates and prices — with **See this trip →**
or **Choose dates →** to go to its page. Zoom with + / −, a pinch, or Ctrl (⌘ on a Mac) + scroll;
"Recentre" brings back the view of every result.

While a search runs, a bar fills and a line changes every few seconds above
grey "ghost" rows the shape of the results (so the box fills the screen on a
phone). When a search finds no exact match, one short line says so, with one
tap for other dates ("Try a full week instead", "Try flexible dates"), and
the good places follow straight away.

Before the first search, the results box tells the idea in three small
pictures joined by dotted lines — you live apart → we find the middle → you
meet there (drawn in `index.html`, coloured by the variables in `styles.css`;
on phones one row per picture). The search replaces it.

The results come in **two kinds**, in the same simple rows: the place and
its country, the dates, a "Direct for both" / "1 stop from Paris" tag, and
the total big on the right with each departure's share small under it
("737 kr + 1 159 kr"). The flight times and how far apart you land are on
the page the row opens. **Exact matches**: flights for everyone on dates that
work together (the row → the trip page with the Book buttons). **Good places
for both of you**: everyone has a cheap flight there, just not on the same
dates in the prices we have — "from" the total of everyone's lowest prices,
with "Direct for both" / "Cheapest in Nov" tags (8 shown, then "Show N more
places"; on the map they are hollow dots). The row opens that place's page:
the coming weekends (or weeks) as cards with everyone's cheapest prices
added up, or your own dates on a calendar — then each traveller has a **See
live prices on Aviasales** button (the same partner link as Book). On
phones, when there are good places, only 3 exact matches show before "Show
more", so the good places stay close.

Once you've searched and scrolled down, a thin white line at the top of the
screen keeps your search in view — "Stockholm + Paris → Anywhere · Full
week" — and a tap on a part (or the pencil) opens the search bar right there,
under the line, with that part ready to change; a new search (or ×, Escape,
a tap elsewhere) puts it back in the banner.

Right above the results, **"Everyone lands within − 3 h +"** sets how far
apart everyone may land (and fly home). It appears with the first results.
A search that finds nothing within 3 h widens the limit by itself — 4 h,
5 h, 6 h, then any — so there is always something to show first ("widened
from 3 h · 4 trips found"); the − / + buttons then let you tighten or loosen
it (they never widen by themselves). The hint also offers a looser limit
when it would help ("Allow 4 h → +2 weekends, up to €23 less").

Already know where you're going? Pick it in **Going to** (left empty, it means
"Anywhere" — find the middle). On a computer, "Anywhere" shows as a yellow tag
that is already picked, with "or type a city" after it; on a phone, the box is
"Where to meet" with two choices, **Anywhere | A city I choose** (the second
turns into the city box; left empty, it goes back). The page then compares **dates** instead of
places: the coming weekends as a small price chart, and for the chosen
weekend the other ways to do it (Thu → Sun, Fri → Mon, ...) cheapest first,
each with how much it saves compared with the usual Fri → Sun.

The look is design 57, "Retro Travel Poster": a terracotta banner with sun rays, a cream page and map, and mustard on everything you click. All its colours are the variables at the top of `styles.css` (the map reads them too), so trying another palette is a single edit there.

## Running it

No installation needed. Open `index.html` in your browser (double-click it).
The page talks to the Supabase function below, so you need internet.

The live site is published by GitHub Pages from the `main` branch: every push
updates it within a few minutes. Browsers may keep a file for 10 minutes, so
`index.html` links our files with a version (`styles.css?v=2026-12-06.4`): change
that date in all its links (and in the other pages') whenever `styles.css`, `auth.js`, `geo.js` or `app.js`
change, so nobody gets the new page with an old stylesheet. The `CNAME` file holds the domain
(`halfwaytrips.com`, bought separately); its DNS points to GitHub Pages.

## The files — and where to change things

| File | What it is | Easy things to change |
|---|---|---|
| `index.html` | The page structure, including the logo (the "meeting point": two dotted routes meeting in the middle). The banner is kept short on purpose: the title, one line, the search. Before the first search, the results box shows three numbered steps; under the results, **Places people meet** shows four photo cards (from `images/destinations/`, credited on the Destinations page), each opening a search — room for more later (hotels...) | Texts, headline, labels; which four places |
| `how-it-works.html`, `destinations.html`, `about.html`, `privacy.html`, `terms.html`, `contact.html` | The other pages (same top bar and footer as the home page, styles under "The other pages" in `styles.css`). Destination cards open the search with "Going to" filled in (`index.html?to=LIS&name=Lisbon`) | Their texts. **Keep `privacy.html` and `terms.html` (terms of use) in step** when a new service, partner (hotels...), cookie or kind of data is added; add the company name to both once it is registered. The top bar (with the phones' ☰ menu, `<details class="nav-menu">`, and its small closing script) and the footer (a dark band across the whole width: logo, the pages, the small print) are repeated in every page: change a link in all nine files (with `index.html`, `account.html` and `404.html`), then run `node tools/city-pairs.mjs --offline` so the city-pair pages follow |
| `share-2.jpg`, `tools/share-image.html` | The picture in link previews (WhatsApp, Messenger, iMessage, Facebook...), 1200 × 630, and the page it is made from. Every page names it in its `og:` tags (title, description, picture) | Change the picture in `tools/share-image.html`, then remake `share.jpg` (the steps are at the top of that file) **under a new name** and update the `og:image` tags in all six pages: apps keep showing an old picture for a long time |
| `images/destinations/` | The photos on the Destinations cards, one per city (`copenhagen.jpg`...): 640 × 400 JPEGs, cropped from Wikimedia Commons photos with free licences, served by the site itself. Their licences ask us to name each photographer: the small "Photos from Wikimedia Commons" line at the end of `destinations.html` | A new city: a 640 × 400 JPEG here (about 60 KB), an `<img class="dc-photo">` at the top of its card, and its credit (link to the photo's page, photographer, licence) in that line — or a photo of your own |
| `fonts/` | The two fonts, served by the site itself (no Google Fonts): Outfit for titles and prices, Manrope for the rest, one "variable" file each with all the weights (`-latin`, plus `-latin-ext` for letters like Ł or ș, fetched only when needed), and their free licences (`ofl-*.txt`). Set up at the top of `styles.css`; every page preloads the two `-latin` files | To change a font: put its `.woff2` files here and update the `@font-face` rules at the top of `styles.css`, the `--font-display` / `--font-body` variables, and the two `preload` lines in every page |
| `city-pairs.html`, `meet/`, `city-pairs.js`, `tools/city-pairs.mjs`, `tools/city-pairs-data.json` | The city-pair pages, for people who search Google for a place to meet: "Brussels and Stockholm: where to meet halfway" (`meet/brussels-stockholm.html`...) — the cheapest places to meet with the price for both, a map (`city-pairs.js`: pointing at a city moves the two routes there), **See live prices** (the search, filled in) and **Compare dates** for each city. `city-pairs.html` lists them all (linked from the footer and the Destinations page). All of it is written by `tools/city-pairs.mjs` from the prices it saves in `tools/city-pairs-data.json`: 9 cities (London, Paris, Brussels, Berlin, Stockholm, Oslo, Madrid, Rome, Nice), 29 pairs (not the ones a short train ride apart). Their look: "City-pair pages" in `styles.css` | **Once a month:** `node tools/city-pairs.mjs` (new prices, every page and the sitemap; about 10 minutes), then commit and push. After changing the words or the layout (in the script) or the top bar or footer (in `destinations.html`): `node tools/city-pairs.mjs --offline`. Cities and pairs: `CITIES` and `CLOSE` at the top of the script. Never edit the pages in `meet/` by hand |
| `404.html`, `robots.txt`, `sitemap.xml` | The page GitHub Pages shows for an address that doesn't exist (its links start with "/", as it can appear at any address), and what search engines read: which pages to look at, and the list of pages | Add a new page to `sitemap.xml` (the city-pair lines are written by `tools/city-pairs.mjs`, between two markers); the 404 page has the same top bar and footer as the others |
| `about.html` (its story) | The About page tells the story as a route: five pictures in white circles towards the right, joined by a dotted route that swings in wide curves (you and them in two colours, meeting at the idea), the words following the curves. A small script at the end of the page draws the route and shapes the words along it (CSS `shape-outside`); phones get the same, with smaller pictures and slightly tighter settings (`tune()` in the script) | The words: in the page. The pictures: the small drawings inside each `ab-pic`; where they sit: `--x` of `.ab-pic.at-1` ... `at-5` in `styles.css`; how much the words follow the route: `HALO`, `SWAY`, `MAX_TEXT` in the script |
| `favicon.svg` | The browser-tab icon (the logo on cream, with thicker dots) | Its colours are written in the file itself |
| `CNAME` | The site's domain for GitHub Pages | Only if the domain changes |
| `styles.css` | How it looks | **The colours are the variables at the very top** (`--hero-bg`, `--action`, `--accent`...). Change them and the whole site follows. |
| `app.js` | The behaviour: autocomplete, the departures (add/remove, people counter), the "When" pop-up, the search (while it runs: two planes flying to the middle, `flyToTheMiddle`), the "Everyone lands within" stepper, the results (exact matches, then good places), the trip page after "Select" (one card per traveller — "To Kraków" and "Back home" one above the other on phones, side by side on wider screens, a Book button each; the arrival gap in the banner; the small print at the end of the page), a good place's page after "Choose dates" (the trip page's banner and traveller cards, with dates but no times, and a "See live prices" button each), the map | Settings are in section 1 at the top (map zoom limits, the stepper's steps `GAP_STEPS`, how many rows show before "Show more": `EXACT_SHOWN`, `EXACT_SHOWN_PHONE`, `GOOD_SHOWN`); the trip page is section 7d, a good place's page 7e |
| `supabase/calendar_cache.sql` | One-time SQL that creates the table where answers are remembered | Run once, then leave it |
| `account.html`, `account.js`, `auth.js` | Accounts. **Sign in** (top bar; in the ☰ menu on phones) opens `account.html`: your email → a link (or a code) by email, no password. Signed in, it has two columns: your account and **New price alert** on the left, and on the right your price alerts (what each one's last check found: Edit, Pause, Delete), your saved trips (a trip still to come opens again on its own page — **See this trip**, with today's prices and the price you saved it at; a good place opens its dates; a trip whose dates have passed searches the same kind of stay), your 5 latest searches (each with **Search again**), Sign out and Delete my account. `auth.js` (on every page) does the signing in with Supabase Auth, keeps the session in the browser until you sign out, talks to your rows in the database, and turns "Sign in" into "Account". On the home page (`app.js` section 9): **♡ Save** on a trip's and a good place's page; each search from the bar goes to your latest searches (`rememberSearch`), and the airports of the newest one are filled in when you come back | The texts are in `account.html` and `account.js`. The setup in Supabase: "Setting up accounts" below |
| `supabase/emails/` | The two sign-in emails: `welcome.html` (the first one, Supabase's "Confirm sign up") and `sign-in.html` ("Magic link or OTP"). Their logo is `images/email-logo.png` (made from the site's logo, transparent PNG) | Edit the file, then paste it again into Supabase (see "Setting up accounts") |
| `supabase/search-log.sql` | The anonymous search log: the `search_log` table (one row per search on the live site, nothing about who) and ready-made views (top city pairs, destinations, searches per day...) | Run once; read the views in the dashboard ("The anonymous search log" below) |
| `supabase/alerts.sql`, `supabase/functions/price-alerts/index.ts` | Price alerts: the `price_alerts` table (each person sees only their own, at most 5) and the function that checks them every morning and emails through Resend | Setup: "Setting up price alerts" below. In the function: `PER_RUN`, `MAX_MATCHES`, the email's words in `emailHtml` / `emailText` |
| `supabase/accounts.sql` | One-time SQL for the accounts: the `saved_trips` and `profiles` tables, the rules that let each person see only their own rows, and `delete_my_account()` | Run once (see "Setting up accounts") |
| `geo.js` | The flat world map: real countries and borders (free Natural Earth data via the `world-atlas` package, drawn with the small `d3-geo` and `topojson-client` libraries loaded in `index.html` from a CDN). It is a Mercator map, as on Google Maps: it repeats left and right, and `app.js` (section 8, `keepInView`) stops it at the far north and south, so it always fills the screen | Rarely needs changes. How far north and south it goes: `MAP_TOP` / `MAP_BOTTOM` in `app.js`. The map colours are `--map-sea`, `--map-land`, `--map-borders`, `--map-grid` in `styles.css` |
| `supabase/functions/search-flights/index.ts` | The server-side function that talks to Travelpayouts. Deployed on Supabase, not run from this folder. | At the top: `MAX_DESTINATIONS`, `MAX_GOOD_PLACES`, `MAX_STOPS`, `DEFAULT_MAX_GAP_HOURS`, `DAY_APART_FROM_NIGHTS`, `DAY_APART_PENALTY_USD`, `MAX_CALLS_PER_SEARCH`, `QUOTA_RESERVE`, `CACHE_TTL_MS`; `TRIP_TYPES`, `TRIP_WEEKS`, `TRIP_VARIATIONS` for the one-destination search |

## How a search works

1. **Phase 1 (broad):** the function asks Travelpayouts for each departure's
   cheapest cached fare to every destination and keeps the destinations
   **everyone** can reach (e.g. 229 for Paris + Stockholm).
2. **Phase 2 (dates):** for **every** one of those (up to `MAX_DESTINATIONS`)
   it looks for dates that work for all of you ("Flexible" scans the next 4
   months; "Specific dates" checks your dates). The prices come from:
   * **broad answers** — Travelpayouts' `prices_for_dates` with only a
     departure city: the cheapest round trips from that city to *any*
     destination, one month at a time (about 16 requests cover everything,
     with the real flight durations and the stops each way);
   * **day-by-day calendars** (`/v1/prices/calendar`) for the cheapest places
     not yet known in detail — they have dates the broad answers miss.
   Everything is saved in the `calendar_cache` table for 24 hours, so what the
   site already knows costs nothing. New requests are paced to stay within
   Travelpayouts' limits (10 a second, 300 a minute for calendars): at most
   `MAX_CALLS_PER_SEARCH` per search, and none once their counter says fewer
   than `QUOTA_RESERVE` are left this minute — the next search continues
   where this one stopped. Only **direct flights and flights with one stop**
   are used (`MAX_STOPS`).
   Each Aviasales site keeps its own saved prices (its "market"); the broad
   requests ask the markets in `BROAD_MARKETS`. To compare markets, add
   `&markets=default,us,fr&details=0&debug=1` to a search request: the report's
   `byMarket` shows the trips and places each market brings (`details=0` skips
   the slower day-by-day checks).
3. **The time rule** depends on the stay:
   * **Short stays (up to 3 nights, e.g. a weekend):** the same days for
     everyone, and everyone's **arrival times** AND **return-flight times**
     within **3 hours** of each other — on a weekend, leaving hours apart costs
     a day. If nothing fits, the page asks again with 4 h, and never more.
   * **Longer stays (4 nights or more):** only the **arrivals** are timed, and
     any traveller may **arrive or leave one day apart** from the others
     (never both; at least one of you keeps the group's days; nobody is two
     days from anyone). It's only chosen when it saves money or is the only
     way (`DAY_APART_PENALTY_USD`), and the result says so ("arrives a day
     later · Sun Nov 8"); that traveller's Book button uses their own dates.
     If nothing fits, the page widens the arrivals to 4 h, 5 h, 6 h, then any.
   Change the limit with the − / + above the results (1h to 6h, or any), or
   the default in `DEFAULT_MAX_GAP_HOURS` (server) / `maxGapHours` in the
   page's `state` (`app.js`; the short-stay limits are `SHORT_STAY_NIGHTS` and
   `SHORT_STAY_MAX_GAP`).
4. **Widening (short stays, fewer than 6 matches):** it also tries the whole
   group a night shorter/longer (the "±1 night" checkbox). Rows show the real
   number of nights. The page gets the 50 cheapest places (`MAX_RESULTS`).
5. **Good places:** every other destination where **each** traveller has a
   fare for this kind of trip (direct or one stop, in the months searched —
   or around your dates), just not on days or at times that work together.
   From what the function already knows, so no extra requests: each
   traveller's lowest price, whether a direct flight exists (also from phase
   1), and the cheapest month for everyone together when there is a choice.
   The page gets the 100 cheapest (`MAX_GOOD_PLACES`). A good place's page
   then makes a one-destination search (below), whose answer also gives each
   traveller's cheapest fare around every weekend or week (`each`), even when
   no day works for everyone.

### Searching towards one destination ("Going to")

With a destination, the function skips phase 1 and prices **dates**:

- **Which dates:** the next 10 weekends (Fri → Sun), long weekends
  (Fri → Mon) or weeks (Sat → Sat), following the chips above the results
  (or the "Trip length" in the When pop-up). With "Specific dates" it prices
  your dates instead.
- **Around each one** it also prices leaving a day earlier, coming back a day
  later, and the whole trip a day earlier or later (`TRIP_VARIATIONS`). Each
  weekend's options come back **cheapest first**; options whose arrival or
  return times break the time rule are shown greyed with the reason, and
  combinations without a cached fare say "No fare yet".
- **It's cheap on the data:** one calendar call per departure × month × stay
  length — about 12 calls for two people — so it's fast and rarely hits the
  rate limit. Results are still only as complete as the cached data.

### Searching from more than two places

Press **+ Add a departure** (the small box under the search bar, up to 8); use
the **− / +** next to the little avatars on a departure when several people
leave from the same place (prices are
multiplied by it). Every extra departure needs a cached fare on the *same
day*, so with the free data results get rare quickly beyond 3 departures
(the page says so when that happens). A live flight-search API would remove
that limit — this is the main reason to move to one later. The function also
checks fewer destinations when there are many departures, to stay within
Travelpayouts' rate limit.

### Why you can get few results (or none)

The free Travelpayouts data is a **cache of other people's past searches**.
For a given route, stay length and day, there is often simply no cached fare,
and you need one for *both* travelers on the *same* day. On top of that the
time rule removes more. With the rule off, a Stockholm–Brussels week search
typically has only a handful of usable days.

A different problem is **rate limiting**: Travelpayouts answers
`HTTP 429 – too many requests` when we ask for too much too fast (a wide
search can need hundreds of calls). The function protects itself:

- **It remembers every answer** — in memory, and permanently in a small
  database table (`supabase/calendar_cache.sql`) for 12 hours — so repeating
  or varying a search costs few or no new calls, and the memory fills up as
  more searches are made.
- **It caps one search at 260 new calls** and stops widening once it hits
  that, or runs out of time.
- **After a few 429s it stops immediately** and tells you ("the flight-data
  service is limiting our requests — wait about a minute"), instead of
  retrying for ages. If it is only partly blocked you get the options it
  found, plus a "Try again" notice.
- All lookups are made in **USD** and converted to your currency at the end
  (using the free open.er-api.com rates), so switching currency uses the
  same remembered answers and is quick.

Add `&debug=1` to a request to see the full report (`debug.travelpayouts`,
`debug.database`, `debug.stages`, raw example fares).

### Important: arrival times are estimates

The free price data only contains each flight's **departure** time (with its
UTC offset, e.g. `+02:00`) — no arrival time, no duration. So the function
**estimates** flight times from the distance between the airports (plus ~2h
per connection) and converts between time zones using Travelpayouts' free
airport list. It is accurate enough for a "within 3 hours" rule (checked:
Stockholm–Dubai ≈ 6h 40, Tokyo–Dubai ≈ 10h 45) but not exact, which is why
the page shows `≈` in front of arrival times and durations. A live
flight-search API would give exact times.

## Setting up the flight data

Travelpayouts doesn't allow calling their API directly from browser
JavaScript — the token would be exposed to anyone who opens dev tools.
So the real request happens on a small server we control instead:

1. Create a free Supabase project.
2. On the project's **Edge Function Secrets** page, add a secret named
   `TRAVELPAYOUTS_TOKEN` with your token as the value.
3. On the **Edge Functions** page, deploy a function named `search-flights`
   using the code in `supabase/functions/search-flights/index.ts` (paste it
   into the dashboard's editor).
4. Put the function URL (looks like
   `https://abcdefgh.supabase.co/functions/v1/search-flights`) into
   `SEARCH_FUNCTION_URL` at the top of `app.js`.
5. **Create the memory table (once):** in the Supabase dashboard open
   **SQL Editor → New query**, paste the contents of
   `supabase/calendar_cache.sql`, and press **Run**. Without it everything
   still works, but nothing is remembered between searches and you will hit
   Travelpayouts' rate limit much sooner. (The function reads the secret
   service key Supabase gives every Edge Function automatically — you don't
   add anything.)

6. **Booking links (how the site earns):** pressing **Select** on a result
   opens the trip page (everyone's flights, "where to stay" — for now a "coming soon" card, `staySoonHtml` in app.js, until a hotel partner is chosen: Kayak, or Booking.com once the site has enough visitors — and room for
   more), where every traveller gets a **Book on Aviasales** button. When
   pressed, the function turns that
   Aviasales search into your Travelpayouts **partner link**, so a booking
   made after the click is credited to you (Travelpayouts requires this step;
   just adding your ID to an Aviasales address isn't enough). For that, add
   two more **Edge Function Secrets**, next to the token:
   - `TRAVELPAYOUTS_MARKER` — your Travelpayouts partner ID (a number, shown
     in your Travelpayouts account/profile).
   - `TRAVELPAYOUTS_TRS` — the ID of your Travelpayouts **project** (in the
     project list). That project must be connected to the **Aviasales**
     program.

   To check: press a Book button. The new tab should pass through a
   Travelpayouts address (e.g. `tp.media`) before landing on Aviasales. If it
   goes straight to `aviasales.com/search/...`, the booking would NOT be
   credited; open the browser console (F12) on the Halfway Trips page — it says
   why (missing secret, wrong token, project not connected to Aviasales...).
   Bookings show up in your Travelpayouts statistics with the sub ID
   `book-button`.

**Whenever `index.ts` changes, redeploy it the same way** (paste the new code
into the dashboard's editor). If the page shows "the deployed function is
running older code", that is what it means.

## Setting up accounts

Signing in uses Supabase Auth (already part of the Supabase project); the
saved trips live in two small tables. Do this once, in the Supabase dashboard:

1. **The tables:** SQL Editor → New query → paste all of
   `supabase/accounts.sql` → Run. (Set up before 21 November 2026? Run it
   once more, or just its `alter table … add column if not exists searches`
   line: it adds the latest searches.)
2. **Where the email links go:** Authentication → URL Configuration. Site URL:
   `https://halfwaytrips.com`. Redirect URLs: add
   `https://halfwaytrips.com/account.html` (and, to test on your computer,
   `http://localhost:5197/account.html`).
3. **The emails** (they can be changed once step 4 is done): Authentication →
   Emails → Templates. In **Confirm sign up** paste all of
   `supabase/emails/welcome.html` (subject: "Welcome to Halfway Trips: your
   sign-in link"); in **Magic link or OTP** paste all of
   `supabase/emails/sign-in.html` (subject: "Your Halfway Trips sign-in
   link"). Both have the link and the code (`{{ .Token }}`, for people who
   read their email on another device).
4. **Sending the emails (before telling people about it):** Supabase's own
   email service only sends to the project's team (your own address) and a
   few emails an hour — fine for testing. For everyone, connect an email
   service under Authentication → Emails → SMTP Settings (for example Resend
   or Brevo, both free for small numbers; they ask you to add a few DNS
   records at Porkbun so the emails come from halfwaytrips.com). Its password
   / API key goes only into that Supabase form.

Then try it: Sign in → your email → the link (or the code) → Account. Save
a trip with ♡ on its page; it shows on the Account page.

**A test account, to sign in quickly while testing:** Authentication → Users
→ Add user → Create new user: an email (yours with `+test`, e.g.
`name+test@gmail.com`, still arrives in your inbox), a password of your
choice, and tick **Auto Confirm User**. The Account page then has a
"Testing: sign in with a password" box on your computer (localhost), or on the
live site with `#password` at the end of the address
(`halfwaytrips.com/account.html#password`). Visitors never see it, and
their accounts have no password.

## Setting up price alerts

On the Account page, signed in, anyone can make up to 5 price alerts
(everyone's airports, where or Anywhere, the kind of trip, the months, the
most they'd pay in total). Every morning the `price-alerts` function checks
each alert with the same search as the site (it asks `search-flights`) and
emails the person through Resend when a trip is under their price — at most
once a day, and only when the trip is new or cheaper than in the last email
("once a week": at most one email a week); each alert has an **Email me**
switch (off: it is still checked and its card shows what we find, but no
emails — the inbox's own Unsubscribe button turns it off too). Right after an alert is made or
changed, it is checked once straight away. Do this once:

1. **The table:** SQL Editor → New query → paste all of `supabase/alerts.sql`
   → Run. (Set up before 23 November 2026? Run just its `alter table …
   add column if not exists email_me` line — the email switch — and paste the
   function in again, step 2.)
2. **The function:** Edge Functions → Deploy a new function → Via Editor →
   name it `price-alerts` → paste `supabase/functions/price-alerts/index.ts`
   → Deploy. Then, in that function's settings, turn **off** "Verify JWT"
   (the email's Pause / Stop links and the inbox's own Unsubscribe button
   arrive without a sign-in; the function checks everything itself).
3. **Two secrets** (Edge Functions → Secrets; never paste them anywhere else):
   * `RESEND_API_KEY`: in Resend → API Keys → Create API key, "Sending
     access", domain halfwaytrips.com.
   * `ALERTS_CRON_SECRET`: a long random text you make up (a password
     manager can make one). The Cron job below sends it, so nobody else can
     start the morning check.
   * (optional) `ALERTS_FROM`: the sender, by default
     `Halfway Trips <alerts@halfwaytrips.com>`.
4. **The morning check:** Integrations → Cron → enable it → Create job:
   name `price-alerts`, schedule `*/10 5-9 * * *` (every 10 minutes from
   05:00 to 09:59 UTC — 06:00 to 10:59 in Sweden in winter), type
   "Supabase Edge Function", method POST, function `price-alerts`, a header
   `x-alerts-secret` with the same secret, body `{"action":"run"}`. (The timeout can stay
   as it is: the function answers at once and finishes the checks in the
   background.) Each run
   checks up to 4 alerts (`PER_RUN`), so the 30 runs cover about 120 alerts
   every morning; for more, run it more often or raise `PER_RUN`.
5. **Try it:** make an alert on the Account page with a generous price: its
   card shows what the first check found within about 20 seconds, and the
   email arrives.

Good to know: an Anywhere search gives each place's cheapest dates in the
coming 4 months, so with a narrower choice of months a place whose cheapest
dates fall outside them is left out (a later improvement: let the search take
a window of dates). The prices are the same remembered prices as on the site.

## The anonymous search log

Every search made on halfwaytrips.com adds one row to the `search_log` table
(written by the `search-flights` function, after it has answered): the
airports, how many people, where to (or Anywhere), the kind of stay, the dates
and how far ahead, how many trips it found, the cheapest place. Never who: no
IP address, no account, and the time is rounded to the hour. Searches on your
computer and the price alerts' morning checks are not counted (only requests
from the site itself, by their Origin header); the automatic re-runs with a
wider gap are marked `why = wider` and left out of the views.

To set it up: SQL Editor → run `supabase/search-log.sql`, then paste
`supabase/functions/search-flights/index.ts` into the function again (Edge
Functions → search-flights → Code → Deploy). To read it: Table Editor (or
SQL Editor, `select * from …`) — `search_overview` (everything in one row),
`search_top_pairs`, `search_top_destinations`, `search_top_meeting_places`,
`search_daily`, `search_stays`, `search_group_sizes`, `search_lead_time`.
Nobody can read it through the website's keys.

## Visitor statistics (Umami)

The live site counts its visitors with [Umami Cloud](https://cloud.umami.is)
(free plan: 100,000 events a month, 6 months of history). It uses no cookies
and nothing personal, so no cookie banner is needed. The script is in the
`<head>` of `index.html`; `data-domains` makes it count only the live site
(`halfwaytrips.com` and www), so testing on your
computer is never counted.

Besides visits (pages, countries, devices, where people came from), `app.js`
sends five events through its small `track()` helper:

| Event | When | Details sent |
|---|---|---|
| `search` | a search finishes | `source` (bar, gap, stay, currency, retry, suggest — the "Try a full week instead" button), `kind` (anywhere / destination), `from`, `to` (airport codes), `departures`, `travellers`, `when`, `gap` (the limit the results are for), `startGap` (the limit it started from, before widening), `found` (exact matches), `good` (good places), `outcome` (results / good-places / none / error) |
| `select` | A trip page opens (its row in the list, "Select", "See this trip" on the map) | `kind`, `to`, `nights`, `travellers`, `total`, `currency` |
| `choose-dates` | A good place's page opens (its row, or "Choose dates" on the map) | `to`, `travellers`, `total`, `currency` |
| `book-click` | a "Book" or "See live prices" press (both go to Aviasales) | `kind` (trip / good-place), `from`, `to`, `seats`, `nights` |
| `share` | "Share" on a trip's or good place's page, once shared (or the link copied) | `kind` (trip / place), `to`, `how` (menu = the device's share menu, copy) |
| `alert-create`, `alert-change` | a price alert made or changed on the Account page (`account.js`) | `kind` (anywhere / city), `to`, `stay`, `travellers`, `currency`, `direct`, `often` |
| `city-pair-search`, `city-pair-dates` | **See live prices** / **Compare dates** on a city-pair page (sent by Umami itself, from the links' `data-umami-event` attributes) | `pair` (e.g. brussels-stockholm), `to` (Compare dates only) |

Compare `book-click` with the clicks and sales in Travelpayouts. To keep your
own visits out, open the console (F12) on the live site once per browser and
run `localStorage.setItem('umami.disabled', 1)`.

## Ideas for later

- Exact flight times and prices with a live flight-search API.
- A shared live dashboard, price alerts (with accounts, now there).
