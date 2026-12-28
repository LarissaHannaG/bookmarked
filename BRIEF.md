# Week 04 brief: bookmarked

Fill this in on Monday, in about 10 minutes. Rough notes are fine.

## The build
- **What is it, in one sentence?** A reading app built around your own book lists: see how far you are through each list, rate what you finish, and see what your friends are reading right now.
- **Who is it for, and what's the one moment it should nail?** Me and friends who read. The moment: opening the app and seeing at a glance how far along each list is, and what friends are reading right now.
- **The core flow** (the only thing v1 must do, start to finish):
  1. Sign up / log in
  2. Make your own lists (e.g. "Literary classics", "Fun books"). Lists are the main thing in the app.
  3. Add a book to a list by title and author (titles are suggested while you type, from Open Library). Inside a list, books are split into **to read** and **read**.
  4. Mark the books you're reading right now, one or several (that's what friends see, with how many days you've been reading), then mark a book read: a quick 1–5 rating, worded playfully (that's the whole review), then the date you finished it (today by default, can be changed; stats use it).
  5. Start page: your lists with progress for each (e.g. 4 of 9 read), which books your friends are reading right now, and which ones you are.
  6. Stats: books read per year (and per month), and how long a book takes you, plus which books were finished this month / this year. Nothing else.
  7. Pick your top 3 from the books you've read (a line on the start page asks you to until you have)
  8. Follow a friend and see their top 3, their lists and what they're reading now (all lists are visible to friends in v1)
- **Explicitly not in v1:** (park ideas here so they don't sneak in)
  - Shelves (want to read / reading / read as a separate system): replaced by lists
  - Real book covers: every book is a striped rectangle instead
  - Sending recommendations to friends
  - Private lists
  - Written reviews (rating only)
  - More stats (pages, genres, etc.)
  - Reading goals / challenges
  - Push notifications
  - Importing from Goodreads / StoryGraph

## The look
- **Mood, in three adjectives:** playful, clean, easy to read
- **References** (paste screenshots or links: apps, posters, packaging, anything):
  - `design/references/palette-clouds.png`: four colour blobs: Cloudy Sky `#BAD6FD`, Merlot `#570301`, Rose Mist `#F5BAD5`, Butter Cream `#F7E594`.
  - `design/references/stationery-posts.png`: a grid of social posts: cream backgrounds, dashed red borders, red/cream and blue/cream stripes, small hand-drawn doodles, one full Merlot post with cream text. Style inspiration only.
  - `design/references/gingham-posts.png`: social posts with gingham / grid-line backgrounds (red, yellow, blue, pink) and white blocks sitting on top, light lowercase headlines, small spaced-out caps labels, thin rules, a little sticker illustration overlapping the block. Also a plain yellow screen with black text. Love the patterns with white blocks and the yellow screen.
  - (Earlier, dropped: `design/references/sunday-reset.png`)
- **The one bold choice** that makes it feel unlike last week's build:
  No real book covers: every book is a rectangle with stripes in randomly rotating colours.
- **Anything to avoid:** chunky, heavy fonts; pulling real cover images

## Practical
- **Platform:** web, as an installable PWA (add to home screen, opens full screen like an app)
- **Timebox:** 8–10 hours (accounts + shared database)
- **Data:** needs a backend: real user accounts and shared data (Supabase: auth + Postgres)
