# Klasse 1 Hessen

A small play app for Klasse 1 Deutsch and Mathematik in Hessen. The child plays. Parents get an English card for each game.

Phase 1 has two games:

- `/play/anlaut` — first sound (Anlaut)
- `/play/wie-viele` — how many, from 1 to 20

Parent pages live under `/parents`, including `/parents/about` for the Hessen sources and the gaps in them. Progress stays in the browser. No account, and no child’s name in the saved data.

```bash
npm install
npm run dev
```

The speaking voice is the device’s German voice (`de-DE` through the Web Speech API). Pictures and chimes still work if that voice is missing.

Curriculum text follows the 2011 Kerncurricula for Deutsch and Mathematik (Primarstufe) from the Hessisches Kultusministerium, plus the matching Leitfäden where a card says so.
