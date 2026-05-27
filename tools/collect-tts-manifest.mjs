import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "output", "tts");
const MANIFEST_PATH = path.join(OUT_DIR, "manifest.json");

const SCRIPT_FILES = [
  "src/data/characters.js",
  "src/data/nodes/intro.js",
  "src/data/nodes/stub.js",
  "src/data/nodes/antiterror.js",
  "src/data/nodes/corruption.js",
  "src/data/nodes/nabat.js",
  "src/data/nodes/flash-royale.js",
  "src/data/nodes/silent-channel.js",
  "src/data/nodes/drug-traffic.js",
  "src/data/nodes/border-guard.js",
  "src/data/nodes/index.js"
];

const VOICE_MUTE_SPEAKERS = new Set(["system", "sfx"]);
const VOICE_ALIASES = {
  jandos: "zhandos",
  cybermentor: "mentor",
  mentor2: "mentor",
  phone_voice: "call"
};

function normalizeSpeakerId(speakerId) {
  const raw = String(speakerId || "").trim().toLowerCase();
  return VOICE_ALIASES[raw] || raw;
}

function safeSpeakerToken(speakerId) {
  return normalizeSpeakerId(speakerId).replace(/[^a-z0-9_-]/gi, "_");
}

function inferScenario(nodeId) {
  if (nodeId.startsWith("cr_")) return "corruption";
  if (nodeId.startsWith("fr_")) return "flashRoyale";
  if (nodeId.startsWith("nb_")) return "nabat";
  if (nodeId.startsWith("at_")) return "antiterror";
  if (nodeId.startsWith("sc_")) return "silentChannel";
  if (nodeId.startsWith("dt_")) return "drugTraffic";
  if (nodeId.startsWith("bg_")) return "borderGuard";
  if (nodeId.startsWith("curator_") || nodeId.includes("menu") || nodeId.startsWith("intro")) return "intro";
  return "other";
}

function loadGameData() {
  const context = {
    window: {},
    console,
    setTimeout,
    clearTimeout,
    performance: { now: () => Date.now() }
  };
  context.globalThis = context;
  vm.createContext(context);

  for (const rel of SCRIPT_FILES) {
    const filePath = path.join(ROOT, rel);
    const code = fs.readFileSync(filePath, "utf8");
    vm.runInContext(code, context, { filename: filePath });
  }

  return {
    characters: context.window.CHARACTERS || {},
    nodes: context.window.ALL_NODES || {}
  };
}

function buildManifest({ characters, nodes }) {
  const nodeList = Object.values(nodes)
    .filter((node) => node && node.id && Array.isArray(node.lines))
    .sort((a, b) => String(a.id).localeCompare(String(b.id), "ru"));

  const items = [];
  for (const node of nodeList) {
    node.lines.forEach((line, index) => {
      if (!line || typeof line.text !== "string") return;
      if (line.voice) return;

      const text = line.text.replace(/\s+/g, " ").trim();
      if (!text) return;

      const speakerRaw = String(line.speaker || "narrator").trim();
      const speakerNormalized = normalizeSpeakerId(speakerRaw);
      if (VOICE_MUTE_SPEAKERS.has(speakerNormalized)) return;

      const speakerCharacter = characters[speakerRaw] || characters[speakerNormalized] || {};
      const speakerName = String(speakerCharacter.name || speakerRaw || "Unknown").trim();
      const outputRelPath = path.posix.join(
        "assets/voices/generated",
        node.id,
        `l${String(index + 1).padStart(3, "0")}_${safeSpeakerToken(speakerRaw)}.mp3`
      );

      items.push({
        nodeId: node.id,
        lineIndex: index,
        speakerId: speakerRaw,
        speakerNormalized,
        speakerName,
        scenario: inferScenario(node.id),
        text,
        outputRelPath
      });
    });
  }

  return items;
}

function main() {
  const data = loadGameData();
  const items = buildManifest(data);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(items, null, 2)}\n`, "utf8");

  const byScenario = items.reduce((acc, item) => {
    acc[item.scenario] = (acc[item.scenario] || 0) + 1;
    return acc;
  }, {});

  console.log(`Manifest written: ${path.relative(ROOT, MANIFEST_PATH)}`);
  console.log(`Total lines: ${items.length}`);
  Object.entries(byScenario)
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([scenario, count]) => {
      console.log(`- ${scenario}: ${count}`);
    });
}

main();
