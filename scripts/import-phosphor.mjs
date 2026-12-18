// Optional maintainer tool. The offline templates use only the selected SVG paths.
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { renderToStaticMarkup } = require("react-dom/server");
const defs = join(dirname(require.resolve("@phosphor-icons/react")), "defs");
const source = ["icons", "scene", "admin", "commerce", "production", "hiring"]
  .map((id) => fs.readFileSync(new URL("../demo/" + id + ".js", import.meta.url), "utf8"))
  .join("\n");
const names = new Set([...source.matchAll(/["'`]([a-z0-9-]+)["'`]/g)].map((m) => m[1]));
for (const name of [
  "eye",
  "eye-slash",
  "lock-key",
  "lock-key-open",
  "sign-in",
  "sign-out",
  "music-notes",
  "microphone",
  "speaker-high",
  "speaker-slash",
  "film-slate",
  "clock",
  "folder-simple",
  "closed-captioning",
  "magic-wand",
  "sliders",
  "minus",
  "skip-back",
  "skip-forward",
  "arrows-out",
  "arrow-u-up-left",
  "arrow-u-up-right",
  "floppy-disk",
  "cursor",
  "stack",
  "play-circle",
  "video",
  "music-note-simple",
  "waveform",
  "scissors",
  "frame-corners",
  "arrow-line-right",
  "arrow-line-left",
  "caret-double-left",
])
  names.add(name);
const library = {};
for (const file of fs.readdirSync(defs).filter((f) => f.endsWith(".es.js"))) {
  const key = file
    .replace(".es.js", "")
    .replace(/([a-z\d])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
  if (!names.has(key)) continue;
  const shapes = (await import(join(defs, file))).default;
  if (!shapes?.get) continue;
  library[key] = Object.fromEntries(
    ["regular", "duotone", "bold", "fill"].map((weight) => [
      weight,
      renderToStaticMarkup(shapes.get(weight)),
    ]),
  );
}
const target = new URL("../demo/phosphor.json", import.meta.url);
const temp = new URL("../demo/phosphor." + process.pid + ".tmp", import.meta.url);
fs.writeFileSync(temp, JSON.stringify(library) + "\n");
fs.renameSync(temp, target);
console.log(Object.keys(library).length, "Phosphor symbols indexed");
