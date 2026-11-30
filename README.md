# Manisha's Royal Birthday

A passcode-locked birthday surprise site. Passcode: her birthday, `20122005` (DDMMYYYY).

## Open it
- Double-click `index.html`, or from this folder run `python3 -m http.server 8000` and open http://localhost:8000
- Needs internet once for the Google Fonts. Everything else is local.

## Edit it
All the words live in `config.js`: letter, decrees, memories, report card, scratch cards, terms, captions, passcode.
- `togetherSince: "YYYY-MM-DD"` turns on a "days with you" counter in the hero.
- Photos are in `assets/photos`, clips in `assets/videos`. Add more by dropping files in and listing them under `photos` / `videos`.
- `finalLine` is the last message. Change it to point at her real present.

## Chapters
Gate, Hero + counter, Coronation, Royal Pastry (candle + wish), Our Story, Photos and clips, Letter, Shimla to home, Report card, Scratch cards, Terms and conditions, The question (the "No" button runs away), Finale with fireworks and lanterns.

Easter egg: tap the crown on the first screen 5 times.

## Share it
Upload the whole folder to Netlify Drop, GitHub Pages or any static host, then send her the link. The passcode check runs in the browser, so it keeps a casual snooper out but is not real security.
