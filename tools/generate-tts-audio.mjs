import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const DEFAULT_MANIFEST = path.join(ROOT, "output", "tts", "manifest.json");
const PROFILE_PATH = path.join(ROOT, "tools", "voice-profiles.json");
const DEFAULT_MODEL = "gpt-4o-mini-tts-2025-12-15";
const DEFAULT_RPM = 40;

function parseArgs(argv) {
  const opts = {
    manifest: DEFAULT_MANIFEST,
    scenario: "",
    limit: 0,
    overwrite: false,
    dryRun: false,
    rpm: DEFAULT_RPM,
    model: DEFAULT_MODEL
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--manifest") opts.manifest = path.resolve(argv[++i]);
    else if (arg === "--scenario") opts.scenario = String(argv[++i] || "").trim();
    else if (arg === "--limit") opts.limit = Number(argv[++i] || 0);
    else if (arg === "--overwrite") opts.overwrite = true;
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--rpm") opts.rpm = Math.max(1, Math.min(50, Number(argv[++i] || DEFAULT_RPM)));
    else if (arg === "--model") opts.model = String(argv[++i] || DEFAULT_MODEL).trim();
  }

  return opts;
}

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getProfile(profiles, speakerNormalized) {
  return profiles[speakerNormalized] || profiles.default || { voice: "cedar", instructions: "Tone: Clear and natural." };
}

async function responseToBuffer(response) {
  if (!response) return Buffer.alloc(0);
  if (typeof response.arrayBuffer === "function") {
    const ab = await response.arrayBuffer();
    return Buffer.from(ab);
  }
  if (response.output_audio?.data) {
    return Buffer.from(response.output_audio.data, "base64");
  }
  if (response.data) {
    return Buffer.from(response.data);
  }
  return Buffer.alloc(0);
}

async function generateOne(client, model, line, profile) {
  const response = await client.audio.speech.create({
    model,
    voice: profile.voice,
    input: line.text,
    instructions: profile.instructions,
    response_format: "mp3"
  });

  const buffer = await responseToBuffer(response);
  if (!buffer.length) {
    throw new Error("Empty audio response");
  }

  return buffer;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(opts.manifest)) {
    throw new Error(`Manifest not found: ${opts.manifest}. Run: npm run tts:manifest`);
  }
  if (!fs.existsSync(PROFILE_PATH)) {
    throw new Error(`Voice profile map not found: ${PROFILE_PATH}`);
  }

  const manifest = loadJson(opts.manifest);
  const profiles = loadJson(PROFILE_PATH);

  let queue = manifest;
  if (opts.scenario) {
    queue = queue.filter((item) => item.scenario === opts.scenario);
  }
  if (opts.limit > 0) {
    queue = queue.slice(0, opts.limit);
  }

  if (!opts.overwrite) {
    queue = queue.filter((item) => !fs.existsSync(path.join(ROOT, item.outputRelPath)));
  }

  console.log(`Queued lines: ${queue.length}`);
  if (queue.length === 0) return;

  if (opts.dryRun) {
    queue.slice(0, 20).forEach((item) => {
      console.log(`- ${item.scenario} ${item.nodeId}[${item.lineIndex}] ${item.speakerNormalized} -> ${item.outputRelPath}`);
    });
    return;
  }

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not set. Export it in your shell before running generation.");
  }

  const { default: OpenAI } = await import("openai");
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const delayMs = Math.ceil(60000 / Math.max(1, opts.rpm));

  let ok = 0;
  let failed = 0;

  for (let i = 0; i < queue.length; i += 1) {
    const item = queue[i];
    const profile = getProfile(profiles, item.speakerNormalized);
    const absOut = path.join(ROOT, item.outputRelPath);
    fs.mkdirSync(path.dirname(absOut), { recursive: true });

    try {
      const audio = await generateOne(client, opts.model, item, profile);
      fs.writeFileSync(absOut, audio);
      ok += 1;
      console.log(`[${i + 1}/${queue.length}] ok ${item.outputRelPath}`);
    } catch (err) {
      failed += 1;
      console.error(`[${i + 1}/${queue.length}] fail ${item.outputRelPath}: ${err.message}`);
    }

    if (i < queue.length - 1) {
      await sleep(delayMs);
    }
  }

  console.log(`Done. Success: ${ok}, Failed: ${failed}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
