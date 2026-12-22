// Turbo Tide Karts — make.fun entry builder.
// Validates the offline game, copies it to out/, and writes dossier.json.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = new URL(".", import.meta.url).pathname;
const gameDir = join(root, "game");
const shotDir = join(root, "screenshots");
const outDir = join(root, "out");

const html = readFileSync(join(gameDir, "index.html"), "utf8");
const checks: Array<[string, boolean]> = [
  ["single-file game present", html.length > 10000],
  ["no network references", !/https?:\/\//.test(html.replace("www.w3.org", ""))],
  ["canvas renderer", html.includes("getContext('2d')")],
  ["keyboard controls", html.includes("ArrowUp") && html.includes("Space")],
  ["lap counter", html.includes("LAP ")],
  ["item boxes", html.includes("'item'")],
  ["rival karts", html.includes("RIVALS")],
  ["finish state", html.includes("drawFinish")],
];
for (const [name, ok] of checks) {
  if (!ok) throw new Error("check failed: " + name);
  console.log("ok -", name);
}

const shots = existsSync(shotDir)
  ? readdirSync(shotDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort()
  : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error("need 3 or 4 screenshots, found " + shots.length);
}
for (const s of shots) {
  const size = statSync(join(shotDir, s)).size;
  if (size < 5000) throw new Error("screenshot too small: " + s);
  console.log("ok - screenshot", s, size, "bytes");
}

mkdirSync(outDir, { recursive: true });
cpSync(gameDir, join(outDir, "game"), { recursive: true });
cpSync(shotDir, join(outDir, "screenshots"), { recursive: true });

const dossier = {
  title: "Turbo Tide Karts — Harbor Grand Prix",
  summary:
    "A complete offline pseudo-3D kart racer in one HTML file: sunset harbor circuit with hills and a lighthouse hairpin, 8-kart grid against 7 AI rivals, 3 laps, item boxes (turbo, shield, slick), coins, drift-boost charging, minimap, live standings, lap timer, engine sound, pause/restart and touch controls. Open game/index.html in a desktop browser; no network needed.",
  controls:
    "Arrows/WASD drive, Shift drift (release for boost), Space use item, P pause, R restart, M mute, Enter start.",
  files: ["game/index.html", ...shots.map((s) => "screenshots/" + s)],
  screenshots: shots,
};
writeFileSync(join(outDir, "dossier.json"), buildDossier(dossier));
writeFileSync(join(root, "dossier.json"), buildDossier(dossier));
console.log("wrote out/ and dossier.json");
