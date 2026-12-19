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

Spoken lines play bundled German clips from the Thorsten CC0 Piper voice. The clips live in `public/speech`. Web Speech is only a fallback, and only when a German voice is present. Pictures and chimes still work if speech cannot play.

To regenerate the clips, download `de_DE-thorsten_cc0-medium.onnx` and its `.onnx.json` from Thorsten-Voice/Piper-Thorsten-CC0, install `piper-tts`, and run `python3 scripts/generate-speech.py`. The license is in `LICENSES/thorsten-piper-cc0.txt`.

Curriculum text follows the 2011 Kerncurricula for Deutsch and Mathematik (Primarstufe) from the Hessisches Kultusministerium, plus the matching Leitfäden where a card says so.
