# Mehfooz Rah prototype – code map

Clickable prototype only: HTML, CSS and JavaScript, no back end. All data is sample data.
Open `index.html` in a browser (or use VS Code's Live Server) to run it.

## Files

| File | Lines | What it holds |
| --- | --- | --- |
| `index.html` | 43 | Page skeleton: top bar and an empty `<main id="app">` that JavaScript fills |
| `style.css` | 599 | All styling |
| `app.js` | 699 | All screens, demo data and button actions |

## How it works in one paragraph

`app.js` keeps everything the demo remembers in one object, `S` (made by `fresh()`).
Each page is a function that returns HTML: `home()`, `rider()`, `driver()`, `admin()`.
`render()` picks the page from the address bar (`#rider`, `#driver`, `#admin`) and puts its HTML into `<main id="app">`.
Every button has a `data-a="name"` attribute; one click handler at the bottom of `app.js` changes `S` for that name and calls `render()` again.
Because all three apps share `S`, an approval in the admin portal shows up in the driver and rider apps.

## app.js – where each part is

| Line | Section |
| --- | --- |
| 4 | Demo data: routes, documents, trip phases, face-check steps |
| 26 | App state `fresh()`: login step, Pink Cab, driver status, strikes, complaints |
| 68 | Helpers: `B` button, `T` tag, `C` card, `L` label/value row |
| 96 | Driver list shown to riders (verified, not suspended, nearest first) |
| 149 | Map drawing |
| 153 | Phone frame and bottom tabs |
| 157 | Face check overlay |
| 163 | Login: phone number, then 6-digit OTP (rider and driver) |
| 174 | Home page |
| 213 | Rider app: profile, Pink Cab switch, route, find drivers, driver details, live tracking, account |
| 309 | Driver app: vehicle step, documents, review status, face check, route, earnings |
| 400 | Admin portal: overview, verification, complaints, accounts |
| 460 | Pages from the address bar |
| 466 | `render()` |
| 493 | Moving car and arrival time |
| 509 | Timer that moves the car |
| 529 | Button actions (click handler) |

## Button action names (`data-a`)

| Name | What it does |
| --- | --- |
| `rlog`, `dlog` | Send code / Verify (rider, driver login) |
| `rg:female`, `rg:male` | Gender on the rider profile |
| `pinkset:1`, `pinkset:0` | Pink Cab on / Standard |
| `search` | Find drivers |
| `view:<name>`, `accept:<name>` | Open a driver's details, book that driver |
| `go` | Confirm boarding / drop-off |
| `star:<n>`, `complain` | Rate the trip, send a complaint |
| `sstep`, `up`, `submit` | Driver: save vehicle, upload a document, submit for review |
| `face:<n>` | Face check steps |
| `ok`, `no` | Admin: approve, reject (reason required) |
| `acc:<name>:<action>` | Admin: strike, suspend, ban, restore |
| `case:<n>:<action>` | Admin: act on a complaint |
| `reset` | Start the demo again |

## style.css – where each part is

| Line | Section |
| --- | --- |
| 1 | Colours, fonts, light/dark mode |
| 29 | Base text, buttons, inputs |
| 106 | Top bar |
| 161 | Button colours |
| 188 | Layout helpers `.col`, `.row` |
| 217 | Tags (Verified, Pending) |
| 274 | Home page |
| 325 | Phone frame |
| 368 | OTP boxes |
| 385 | Gender, weekday and choice buttons |
| 417 | Driver cards |
| 450 | Driver status steps |
| 473 | Trip progress chips |
| 493 | Map |
| 501 | Face check screen |
| 533 | Pink Cab theme |
| 541 | Admin portal |
