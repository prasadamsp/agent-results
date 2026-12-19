# Bopsi

A small play app for Hessen primary school. The frog is Bopsi. Klasse 1 Deutsch and Mathematik is the first area. Classes 2 to 5 are not built yet. The child plays. Parents get an English card for each game.

The picture path on `/` opens seven games:

- `/play/anlaut` — first sound (Anlaut)
- `/play/silben` — speaking beats (Silben)
- `/play/lesen` — first words, then a short sentence
- `/play/wie-viele` — how many, from 1 to 20
- `/play/zahlenhaus` — split a number into two parts
- `/play/rechnen` — plus and minus, answers from 0 to 20
- `/play/formen` — shapes and where the ball is

Parent pages live under `/parents`, including `/parents/about` for the Hessen sources and the gaps in them. Progress stays in the browser. No account, and no child’s name in the saved data.

```bash
npm install
npm run dev
```

The speaking voice is the device’s German voice (`de-DE` through the Web Speech API). Pictures and chimes still work if that voice is missing.

Curriculum text follows the 2011 Kerncurricula for Deutsch and Mathematik (Primarstufe) from the Hessisches Kultusministerium, plus the matching Leitfäden where a card says so.
