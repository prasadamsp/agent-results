const fs = require("fs");
const path = require("path");

const required = [
  "index.html",
  "css/style.css",
  "js/game.js",
  "favicon.svg",
];

const missing = required.filter((file) => !fs.existsSync(path.join(__dirname, "..", file)));
if (missing.length) {
  console.error("Missing files:", missing.join(", "));
  process.exit(1);
}

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
if (!html.includes("js/game.js") || !html.includes("css/style.css")) {
  console.error("index.html is missing game assets.");
  process.exit(1);
}

console.log("Static Space Climb build check passed.");
