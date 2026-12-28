# Build notes

Jot things down the moment they happen; the Sunday log writes itself from this.
One line each is enough.

## Where the AI went wrong (and how I steered it)
-

## Lessons
-

## Time log
-

## Demo
- [ ] Recorded a 5–10 second clip of the core flow
- Design: picked C (Cover Story) layout with B's oxblood colours. Tried the big stat number in oxblood; Larissa didn't like it, reverted to black.
- Tried oxblood as the background on every screen: too extreme. Back to cream, with oxblood only for the finishing moment.
- Tried an oxblood header band on Home/Stats: too much. Kept the warmer paper (#EADFCB) and just the big italic 'Now reading' in oxblood.
- Restart (11 Dec): dropped the literary-magazine look and the shelves model. Lists are now the core; playful sans serif look with Cloudy Sky / Merlot / Rose Mist / Butter Cream; striped rectangles instead of covers. Old directions archived in design/archive/.
- Round 2: picked Pen Pal, but Figtree 800/900 felt too chunky. Asked for a cleaner style, maybe a serif, and gingham backgrounds with white blocks + a yellow/black screen (design/references/gingham-posts.png).
- Round 3: gingham screens were way too much; Larissa loved only the plain yellow stats screen. Round 4: everything butter yellow + black text, Cloudy Sky as the single highlight.
- Round 4: liked the layout. Round 5: colours + outlined pill button from a new reference (design/references/wavy-panel.png): off-white screen with a big Cloudy Sky panel with wavy edges.
- Round 5 (scallop panel) was too much. Round 6: back to Butter; no accent colour at all (black progress bars, outline-only buttons), colour only on the rotating striped books.
- Book covers: white stripes / black outlines didn't work; picked tonal stripes (two shades of one colour) from six options.
- Locked in: Butter (yellow + black, Fraunces Soft + Figtree, no accent colour, tonal-stripe books in tomato/sage/merlot/sky/rose/lilac).
- Core flow built (11 Dec): Supabase auth, lists, books with to read/read, reading now, playful rating, stats, friends, PWA manifest + icon.
- Tested full flow with two test accounts (tess_test, milo_test): sign up, lists, books, reading now, rating, stats, follow + friend view all work; RLS blocks editing others' data. Fixed: cover hidden on finish screen, land on Read tab after finishing, logout resets to start page.
- Larissa found: search results stayed visible after following someone. Fixed: following clears the search.
- Button label: 'following' → 'unfollow' for people you already follow.
- Book actions: delete looked misplaced (underlined text next to pills) and the arrow in 'finished it' bothered Larissa. Now three matching pills, no arrow, shorter labels.
- Finishing a book is now two steps: rating, then the finish date (today by default, can't be in the future or before the start date). Stats use that date.
- Live (11 Dec): https://larissahannag.github.io/bookmarked/ via GitHub Pages from LarissaHannaG/bookmarked. Commits re-signed with personal email before first push.
- App icon: Larissa picked option 2 from design/icon-options.html, one striped tomato book on butter.
- Splash screen: option I (six spines, no line, name under) for iPhone via apple-touch-startup-image, 13 sizes from design/splash.html. App icon changed to the same six spines without the name.
- Rating texts changed to: meh / it was okay / enjoyed it / loved it / obsessed (old ones felt off). Ratings are stored as 1–5, so existing ratings just show the new words.
- Bug: finished book still showed 'Reading now'. Fix: chip and friends' 'reading now' only count unread books, 'mark as unread' clears it too, and a database trigger (fix-reading-now.sql) clears reading_now whenever a book is read.
- Test accounts (Tess, Milo) deleted in Supabase; removed their local logins file and the demo books script.
- Star rating mockup: the AI added radio circles on the right of each rating option; Larissa found them super weird. Removed, the whole line is the button.
- Star ratings built: 5 stars before the rating text in lists and on the rating screen (replacing the numbers 1–5). The picked line stays black, the others fade.
- Stats now list the books behind the numbers. Two mockups: tabs (this month / this year) or a chart built from the striped books. The AI recommended the chart; Larissa picked the tabs.
- Reading several books at once, mockup round 1: the AI redesigned the friends section and put your own books above it, and put the days inside the badge. Larissa: keep friends at the top and as before (minus the book images), own books below as simple rows, days in grey on the right everywhere.
- Reading now: several books at once, with the day count (start day = day 1), and your own books on the start page. Needs supabase/several-reading-now.sql run once, before going live.
- Top 3 books, mockup round 1: the AI's picking page was one long unsorted list without ratings. Larissa: add a search, show the ratings, sort by highest rating, and use numbered rows instead of big books.
- Top 3 books built: own page with search, ratings and highest rated first; saves on every tap; shown on the friend's page. Needs supabase/top-3.sql run once, before going live.
- Book suggestions while adding a book: Open Library (free, no key; Google Books needs a key). Its own ranking is poor for half-typed titles, so the app re-sorts: titles starting with what you typed, most popular first.
