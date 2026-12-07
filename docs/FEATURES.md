# Feature Guide

A page-by-page description of everything in Navix.

## Public pages
**Landing (`/`)** — sticky navbar, hero ("Compare Transport Costs Instantly") with CTAs, four highlight tiles, nine feature cards, "How it works", a closing call to action and footer.

**Login (`/login`)** — email + password with show/hide toggle, validation, loading state, and **Continue as Guest**. Demo authentication: nothing is verified or sent anywhere.

**Sign up (`/signup`)** — name, email, password + confirmation, password-strength meter, validation messages.

## Authenticated pages
**Dashboard** — greeting by time of day; stat cards (total trips, average commute, CO₂ saved, total distance) computed from real trips; quick route planner with autocomplete and "use my location"; Home⇄Work quick-commute buttons (shown once Home and Work are saved); recent trips; saved-places preview; empty states for new users.

**Route Planner** — origin/destination search with suggestion dropdowns (Google Places when configured, otherwise 20 built-in Jaipur locations), use-my-location with permission-error handling, swap button, four preference chips (Fastest, Cheapest, Comfort, Eco), live map preview.

**Results** — route summary (distance, estimated time); a card per transport option showing time, cost, CO₂, tags, savings vs. cab and expandable pros / cons / tips; actions: Navigate, Book Uber (deep link with pickup/drop coordinates), Ola, Bookmark; map with the route.

**Live Navigation** — GPS-active badge, step list with highlighted current step, bottom sheet (current instruction, distance, minutes, ETA, km left), Next/Done button, voice mute toggle, recenter, end trip, save origin/destination as Home/Work/Favourite. Completed GPS trips are written to history; the labelled "Simulating" fallback (no GPS) is not.

**Saved Routes** — bookmarked routes with mode icon, cost / time / distance, saved date, one-click Navigate and delete; empty state.

**Saved Places** — Home, Work and Favourites sections; add through location search (name optional for Home/Work; one Home and one Work at a time), rename, delete, one-click navigate from your current location.

**Travel Assistant** — chat with typing indicator and four quick-action chips. Understands routes/fares to Jaipur places, cheapest and eco-friendly options, current traffic level and landmarks, using the app's own cost model. Rule-based, not an LLM.

**Analytics** — summary cards, last-7-days bar chart (trips + km), transport-mode donut, 6-month CO₂ trend, empty states when there is no data.

**Profile** — initials avatar, editable display name, real stats (member since, total trips, most frequent route), quick links, JSON data download.

**Settings** — account email (read-only), language (8), appearance (light / dark / system), download my data (JSON), delete my data (with confirmation), app version.

## Cross-cutting
- Light/dark/system theme · responsive (sidebar ↔ bottom nav with "More" menu) · toasts (Sonner) · empty states
- Per-user persisted data · 8-language navigation + settings · rate-limited API proxy · works with no API key

## Supported languages
English, Hindi (हिन्दी), Tamil (தமிழ்), Telugu (తెలుగు), Bengali (বাংলা), Marathi (मराठी), Gujarati (ગુજરાતી), Kannada (ಕನ್ನಡ)
