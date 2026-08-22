// Глобальные объекты из других файлов
const CHARACTERS = window.CHARACTERS || {};
const NODES = window.ALL_NODES || {};
const GAME_STATE = window.GAME_STATE;
const MinigameManager = window.MinigameManager;

// Начальное состояние
const state = {
  nodeId: "curator_intro",
  lineIndex: 0,
  isLocked: false,
  showStats: false,
  voiceQueued: true,
};

const CURATOR_BG = "assets/common/bg_hq.webp";

// DOM-элементы
const bgEl = document.getElementById("scene-bg");
const spriteEl = document.getElementById("character-sprite");
const nameEl = document.getElementById("speaker-name");
const textEl = document.getElementById("dialog-text");
const choicesEl = document.getElementById("choices");
const nextBtn = document.getElementById("next-btn");
const restartBtn = document.getElementById("restart-btn");
const phaseLabel = document.getElementById("phase-label");
const progressLabel = document.getElementById("progress-label");
const menuBtn = document.getElementById("menu-btn");
const statsPanel = document.getElementById("stats-panel");
const transitionVeil = document.getElementById("transition-veil");
const preloadOverlay = document.getElementById("preload-overlay");
const choiceTimerEl = document.getElementById("choice-timer");
const choiceTimerFill = document.getElementById("choice-timer-fill");
const choiceTimerLabel = document.getElementById("choice-timer-label");
const statBars = {
  trust: {
    bar: document.querySelector('[data-stat="trust"]'),
    fill: document.getElementById("stat-trust-fill"),
    value: document.getElementById("stat-trust-value"),
  },
  tension: {
    bar: document.querySelector('[data-stat="tension"]'),
    fill: document.getElementById("stat-tension-fill"),
    value: document.getElementById("stat-tension-value"),
  },
  intel: {
    bar: document.querySelector('[data-stat="intel"]'),
    fill: document.getElementById("stat-intel-fill"),
    value: document.getElementById("stat-intel-value"),
  },
  analytics: {
    bar: document.querySelector('[data-stat="analytics"]'),
    fill: document.getElementById("stat-analytics-fill"),
    value: document.getElementById("stat-analytics-value"),
  },
  recon: {
    bar: document.querySelector('[data-stat="recon"]'),
    fill: document.getElementById("stat-recon-fill"),
    value: document.getElementById("stat-recon-value"),
  },
  decision: {
    bar: document.querySelector('[data-stat="decision"]'),
    fill: document.getElementById("stat-decision-fill"),
    value: document.getElementById("stat-decision-value"),
  },
  speed: {
    bar: document.querySelector('[data-stat="speed"]'),
    fill: document.getElementById("stat-speed-fill"),
    value: document.getElementById("stat-speed-value"),
  },
  confidence: {
    bar: document.querySelector('[data-stat="confidence"]'),
    fill: document.getElementById("stat-confidence-fill"),
    value: document.getElementById("stat-confidence-value"),
  },
};

const DEFAULT_TIMEOUT = {
  durationMs: 30000,
  effects: { tension: +2, trust: -1 },
};

let lastSpeakerSide = "right"; // значение не важно, фиксируем правую сторону

let assetLoadToken = 0;
let choiceTimerId = null;
let choiceTimerDeadline = 0;
let choiceTimerDuration = DEFAULT_TIMEOUT.durationMs;
let choiceTimerTargetNext = null;
let choiceTimerEffects = DEFAULT_TIMEOUT.effects;
let veilStartTs = 0;
const preloadedAssets = new Set();
const SCENARIO_PREFIXES = {
  flashRoyale: ["fr_"],
  nabat: ["nb_"],
  corruption: ["cr_"],
  antiterror: ["at_"],
  silentChannel: ["sc_"],
  drugTraffic: ["dt_"],
  borderGuard: ["bg_"],
  ntkCase: ["ntk_"],
};
const VEIL_FADE_MS = 550;
// Для каждого сценария перечислены ровно те статы (из 8 общих), которые
// реально меняются его choices/effects — чтобы на панели не было "мёртвых"
// полосок и не было скрытых изменений, которые игрок не видит.
const SCENARIO_STATS = {
  default: [
    { key: "trust", label: "Доверие" },
    { key: "tension", label: "Напряжённость" },
    { key: "intel", label: "Разведданные" },
  ],
  antiterror: [
    { key: "trust", label: "Доверие" },
    { key: "tension", label: "Напряжённость" },
    { key: "intel", label: "Разведданные" },
  ],
  corruption: [
    { key: "recon", label: "Разведка" },
    { key: "analytics", label: "Аналитика" },
    { key: "decision", label: "Решительность" },
    { key: "tension", label: "Напряжённость" },
    { key: "trust", label: "Доверие" },
  ],
  nabat: [
    { key: "trust", label: "Доверие" },
    { key: "tension", label: "Напряжённость" },
    { key: "confidence", label: "Уверенность" },
    { key: "speed", label: "Скорость" },
  ],
  silentChannel: [
    { key: "analytics", label: "Аналитика" },
    { key: "recon", label: "Разведка" },
    { key: "decision", label: "Решительность" },
    { key: "speed", label: "Скорость" },
  ],
  drugTraffic: [
    { key: "trust", label: "Доверие" },
    { key: "tension", label: "Напряжённость" },
    { key: "intel", label: "Данные" },
  ],
  borderGuard: [
    { key: "trust", label: "Доверие" },
    { key: "tension", label: "Напряжённость" },
    { key: "decision", label: "Решительность" },
    { key: "confidence", label: "Уверенность" },
    { key: "speed", label: "Скорость" },
  ],
  flashRoyale: [
    { key: "trust", label: "Доверие" },
    { key: "tension", label: "Напряжённость" },
    { key: "confidence", label: "Уверенность" },
    { key: "analytics", label: "Аналитика" },
    { key: "recon", label: "Разведка" },
    { key: "intel", label: "Данные" },
    { key: "decision", label: "Решительность" },
  ],
  ntkCase: [
    { key: "analytics", label: "Доказательная база" },
    { key: "decision", label: "Процессуальная устойчивость" },
    { key: "intel", label: "Подтверждение ущерба" },
    { key: "recon", label: "Разведка" },
    { key: "trust", label: "Доверие руководителя" },
  ],
};
const voicePlayer = new Audio();
const VOICE_MUTE_SPEAKERS = new Set(["system", "sfx"]);
const VOICE_ALIASES = {
  jandos: "zhandos",
  cybermentor: "mentor",
  mentor2: "mentor",
  phone_voice: "call",
};

function normalizeSpeakerId(speakerId) {
  const raw = String(speakerId || "").trim().toLowerCase();
  return VOICE_ALIASES[raw] || raw;
}

function safeSpeakerToken(speakerId) {
  return normalizeSpeakerId(speakerId).replace(/[^a-z0-9_-]/gi, "_");
}

function stopVoice() {
  voicePlayer.pause();
  voicePlayer.currentTime = 0;
  voicePlayer.onerror = null;
}

function buildGeneratedVoicePath(nodeId, lineIndex, speakerId) {
  const index = Number(lineIndex) + 1;
  const token = safeSpeakerToken(speakerId || "unknown");
  return `assets/voices/generated/${nodeId}/l${String(index).padStart(3, "0")}_${token}.mp3`;
}

function resolveLineVoicePath(line, nodeId, lineIndex) {
  if (line?.voice) return line.voice;
  const speakerId = normalizeSpeakerId(line?.speaker);
  if (VOICE_MUTE_SPEAKERS.has(speakerId)) return "";
  return buildGeneratedVoicePath(nodeId, lineIndex, speakerId);
}

function playLineVoice(line, nodeId, lineIndex) {
  stopVoice();
  const voicePath = resolveLineVoicePath(line, nodeId, lineIndex);
  if (!voicePath) return;
  voicePlayer.src = voicePath;
  voicePlayer.play().catch(() => {});
}

function valueToColor(value) {
  if (value >= 70) return "#22c55e"; // зелёный
  if (value >= 30) return "#eab308"; // жёлтый
  return "#ef4444"; // красный
}

function updateUIVisibility() {
  if (statsPanel) {
    statsPanel.classList.toggle("hidden", !state.showStats);
  }
  if (menuBtn) {
    menuBtn.classList.toggle("hidden", !state.showStats);
  }
  if (choiceTimerEl) {
    choiceTimerEl.classList.add("hidden");
  }
}

function renderStats() {
  if (!GAME_STATE || !GAME_STATE.stats) return;
  // Если статы скрыты для выбранного сценария — не обновляем панель и не показываем таймер
  if (!state.showStats) {
    updateUIVisibility();
    return;
  }
  updateUIVisibility();
  const scenarioKey = GAME_STATE.currentScenario || "default";
  const activeStats = SCENARIO_STATS[scenarioKey] || SCENARIO_STATS.default;
  const activeKeys = new Set(activeStats.map((stat) => stat.key));

  Object.entries(statBars).forEach(([key, els]) => {
    if (!els.bar) return;
    els.bar.classList.toggle("hidden", !activeKeys.has(key));
  });

  activeStats.forEach(({ key }) => {
    const value = Number(GAME_STATE.stats[key] || 0);
    const { fill, value: valueEl } = statBars[key] || {};
    if (fill) {
      fill.style.width = `${Math.max(0, Math.min(100, value))}%`;
      fill.style.backgroundColor = valueToColor(value);
    }
    if (valueEl) {
      valueEl.textContent = value;
      valueEl.style.color = valueToColor(value);
    }
  });
}

function clearChoiceTimer() {
  if (choiceTimerId) {
    clearInterval(choiceTimerId);
    choiceTimerId = null;
  }
  if (choiceTimerEl) {
    choiceTimerEl.classList.add("hidden");
  }
}

function getTimeoutNodeId() {
  const scenario = GAME_STATE?.currentScenario;
  if (scenario === "antiterror") return "at_timeout";
  if (scenario === "nabat") return "nb_timeout";
  if (scenario === "corruption") return "cr_timeout";
  if (scenario === "drugTraffic") return "dt_timeout";
  if (scenario === "borderGuard") return "bg_timeout";
  if (scenario === "ntkCase") return "ntk_timeout";
  return "intro_timeout";
}

function formatSeconds(msRemaining) {
  const secs = Math.max(0, Math.ceil(msRemaining / 1000));
  return `00:${secs.toString().padStart(2, "0")}`;
}

function startChoiceTimer(node) {
  clearChoiceTimer();
  if (!choiceTimerEl || !choiceTimerFill || !choiceTimerLabel) return;
  // Не запускаем таймер, пока не выбран сценарий/направление
  if (!state.showStats || !GAME_STATE?.currentScenario) return;

  choiceTimerDuration = node?.choiceTimeoutMs || DEFAULT_TIMEOUT.durationMs;
  choiceTimerEffects = node?.timeoutEffects || DEFAULT_TIMEOUT.effects;
  choiceTimerTargetNext = node?.timeoutNext || getTimeoutNodeId();

  choiceTimerDeadline = performance.now() + choiceTimerDuration;
  choiceTimerEl.classList.remove("hidden");

  choiceTimerId = setInterval(() => {
    const now = performance.now();
    const remaining = choiceTimerDeadline - now;
    const ratio = Math.max(0, Math.min(1, remaining / choiceTimerDuration));
    choiceTimerFill.style.width = `${ratio * 100}%`;
    choiceTimerLabel.textContent = formatSeconds(remaining);

    if (remaining <= 0) {
      clearChoiceTimer();
      if (choiceTimerEffects) {
        GAME_STATE.applyEffects(choiceTimerEffects);
        renderStats();
      }
      if (choiceTimerTargetNext && NODES[choiceTimerTargetNext]) {
        goToNode(choiceTimerTargetNext);
      } else {
        goToNode(state.nodeId);
      }
    }
  }, 100);
}

function preloadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve();
      return;
    }
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

function getSpeakerSide(speakerId) {
  if (
    speakerId === "curator" ||
    speakerId === "zhandos" ||
    speakerId === "mentor" ||
    speakerId === "klaus2"
  ) {
    return "left";
  }
  return "right";
}

function applySpeakerSide(side) {
  if (!spriteEl || !spriteEl.parentElement) return;
  const layer = spriteEl.parentElement;
  layer.classList.remove("character-left", "character-right");
  layer.classList.add(side === "right" ? "character-right" : "character-left");
}

function toggleVeil(active) {
  if (!transitionVeil) return;
  if (active) transitionVeil.classList.add("active");
  else transitionVeil.classList.remove("active");
}

function togglePreloadOverlay(active, label = "Загружаем сцену...") {
  if (!preloadOverlay) return;
  preloadOverlay.classList.toggle("hidden", !active);
  const textEl = preloadOverlay.querySelector(".preload-text");
  if (textEl) textEl.textContent = label;
}

function collectAssetsForScenario(scenarioId) {
  const prefixes = SCENARIO_PREFIXES[scenarioId] || [];
  if (!prefixes.length) return [];

  const assets = new Set();

  Object.values(NODES).forEach((node) => {
    const nodeId = node?.id || "";
    if (!prefixes.some((p) => nodeId.startsWith(p))) return;

    if (node.background) assets.add(node.background);

    // Собираем спрайты из строк
    if (Array.isArray(node.lines)) {
      node.lines.forEach((line) => {
        if (line.sprite) assets.add(line.sprite);
        const ch = CHARACTERS[line.speaker];
        if (ch?.sprite) assets.add(ch.sprite);
      });
    }
  });

  return Array.from(assets);
}

function preloadAssets(urls = []) {
  const unique = urls.filter((u) => u && !preloadedAssets.has(u));
  if (unique.length === 0) return Promise.resolve();

  return Promise.all(
    unique.map((src) =>
      preloadImage(src).then(() => {
        preloadedAssets.add(src);
      })
    )
  );
}

function startScenarioPreload(scenarioId, targetNext) {
  const assets = collectAssetsForScenario(scenarioId);
  if (!assets.length) {
    if (targetNext) goToNode(targetNext);
    return Promise.resolve();
  }

  togglePreloadOverlay(true, "Загружаем сцену...");
  return preloadAssets(assets)
    .catch(() => {})
    .finally(() => {
      togglePreloadOverlay(false);
      if (targetNext) goToNode(targetNext);
    });
}


function getCurrentNode() {
  return NODES[state.nodeId];
}

function showCurrentLine() {
  const node = getCurrentNode();
  if (!node) {
    textEl.textContent = "Ошибка: узел не найден.";
    nameEl.textContent = "";
    return;
  }
  stopVoice();


  nameEl.style.opacity = "0";
  textEl.style.opacity = "0";


  if (node.type === "minigame") {
    clearChoiceTimer();
    runMinigameNode(node);
    return;
  }

  const line = node.lines[state.lineIndex];
  const shouldPlayVoice = state.voiceQueued;
  state.voiceQueued = false;


  let bgPath = node.background || "";
  if (line.speaker === "curator") {
    bgPath = CURATOR_BG;
  }

  const ch =
    CHARACTERS[line.speaker] || CHARACTERS["narrator"] || { name: "", sprite: "" };
  const speakerId = line.speaker;
  const spritePath = ch.sprite || "";
  const isSameSprite =
    spriteEl.dataset.speakerId === speakerId &&
    spriteEl.dataset.spritePath === spritePath;


  phaseLabel.textContent = node.phase || "";
  progressLabel.textContent = node.progress || "";
  restartBtn.classList.toggle("hidden", !node.ending);
  choicesEl.innerHTML = "";
  nextBtn.disabled = false;
  nextBtn.textContent = node.ending ? "СЦЕНАРИЙ ЗАВЕРШЁН" : "ДАЛЬШЕ";
  clearChoiceTimer();
  renderStats();

  const bgChanged = bgPath && bgEl.dataset.currentBg !== bgPath;
  const needWaitAssets = bgChanged || !isSameSprite;

  applySpeakerSide(getSpeakerSide(speakerId));

  if (needWaitAssets) {
    nameEl.style.opacity = "0";
    textEl.style.opacity = "0";
    if (bgChanged) {
      veilStartTs = performance.now();
      toggleVeil(true);
    }
    if (!isSameSprite) {
      spriteEl.style.opacity = "0";
      spriteEl.style.transform = "translateY(30px)";
      spriteEl.removeAttribute("src");
    }
  } else {
    nameEl.textContent = ch.name || "";
    textEl.textContent = line.text;
    nameEl.style.opacity = "1";
    textEl.style.opacity = "1";
    if (shouldPlayVoice) {
      playLineVoice(line, node.id, state.lineIndex);
    }
    if (bgChanged) {
      veilStartTs = 0;
      toggleVeil(false);
    }
    return;
  }

  const loadToken = ++assetLoadToken;

  Promise.all([
    preloadImage(bgPath),
    isSameSprite ? Promise.resolve() : preloadImage(spritePath),
  ]).then(() => {
    if (loadToken !== assetLoadToken) return; // устаревшая загрузка

    const elapsedFade = bgChanged ? performance.now() - veilStartTs : 0;
    const waitForBlack = bgChanged ? Math.max(0, VEIL_FADE_MS - elapsedFade) : 0;

    setTimeout(() => {
      if (loadToken !== assetLoadToken) return;

      if (bgPath && bgEl.dataset.currentBg !== bgPath) {
        bgEl.dataset.currentBg = bgPath;
        bgEl.style.backgroundImage = `url("${bgPath}")`;
        bgEl.style.opacity = "0";
        requestAnimationFrame(() => {
          bgEl.style.opacity = "1";
        });
      }

      setTimeout(() => {
        if (loadToken !== assetLoadToken) return;

        if (spritePath) {
          spriteEl.dataset.speakerId = speakerId || "";
          spriteEl.dataset.spritePath = spritePath;
          if (!isSameSprite) {
            spriteEl.src = spritePath;
            spriteEl.style.transform = "translateY(20px)";
            void spriteEl.offsetHeight;
          }
          requestAnimationFrame(() => {
            spriteEl.style.opacity = "1";
            spriteEl.style.transform = "translateY(0)";
          });
        } else {
          spriteEl.removeAttribute("src");
          spriteEl.dataset.speakerId = speakerId || "";
          spriteEl.dataset.spritePath = "";
          spriteEl.style.opacity = "0";
          spriteEl.style.transform = "translateY(30px)";
        }

        nameEl.textContent = ch.name || "";
        textEl.textContent = line.text;
        requestAnimationFrame(() => {
          nameEl.style.opacity = "1";
          textEl.style.opacity = "1";
          if (shouldPlayVoice) {
            playLineVoice(line, node.id, state.lineIndex);
          }
          if (bgChanged) {
            const elapsed = performance.now() - veilStartTs;
            const rest = Math.max(0, VEIL_FADE_MS - elapsed);
            setTimeout(() => toggleVeil(false), rest);
          }
        });
      }, isSameSprite ? 0 : 80);
    }, waitForBlack);
  });
}
function runMinigameNode(node) {
  state.isLocked = true;
  nextBtn.disabled = true;
  choicesEl.innerHTML = "";
  textEl.textContent = "Мини-упражнение...";

  MinigameManager.start(node.minigame, (result) => {
    state.isLocked = false;

    if (!result) {
      if (node.next) {
        goToNode(node.next);
      } else {
        nextBtn.disabled = true;
        nextBtn.textContent = "СЦЕНАРИЙ ЗАВЕРШЁН";
      }
      return;
    }

    if (result.effects) {
      GAME_STATE.applyEffects(result.effects);
      renderStats();
    }

    if (result.nextNodeId) {
      goToNode(result.nextNodeId);
    } else if (node.next) {
      goToNode(node.next);
    } else {
      nextBtn.disabled = true;
      nextBtn.textContent = "СЦЕНАРИЙ ЗАВЕРШЁН";
    }
  });
}

// Перейти к узлу
function goToNode(id) {
  if (!NODES[id]) {
    console.warn("Узел не найден:", id);
    return;
  }
  state.nodeId = id;
  state.lineIndex = 0;
  showCurrentLine();

  if (window.Auth?.isLoggedIn()) {
    window.Auth.scheduleSaveProgress(GAME_STATE.stats);
  }
}

// Обработка клика "Дальше"
function handleNext() {
  if (state.isLocked) return;

  const node = getCurrentNode();
  if (!node) return;

  if (node.type === "minigame") {
    return;
  }

  if (state.lineIndex < node.lines.length - 1) {
    state.lineIndex += 1;
    state.voiceQueued = true;
    showCurrentLine();
    if (window.Auth?.isLoggedIn()) {
      window.Auth.scheduleSaveProgress(GAME_STATE.stats);
    }
    return;
  }

  if (node.choices && node.choices.length > 0) {
    renderChoices(node.choices);
    nextBtn.disabled = true;
    nextBtn.textContent = "ВЫБЕРИТЕ ОТВЕТ";
    return;
  }

  if (node.ending) {
    nextBtn.disabled = true;
    nextBtn.textContent = "СЦЕНАРИЙ ЗАВЕРШЁН";
    return;
  }

  if (node.next) {
    state.voiceQueued = true;
    goToNode(node.next);
  } else {
    nextBtn.disabled = true;
    nextBtn.textContent = "СЦЕНАРИЙ ЗАВЕРШЁН";
  }
}

function renderChoices(choices) {
  choicesEl.innerHTML = "";
  startChoiceTimer(getCurrentNode());

    choices.forEach((choice) => {
      const allowed = GAME_STATE
        ? GAME_STATE.checkRequirements(choice.require || {})
        : true;

    const btn = document.createElement("button");
    btn.className = "choice-btn";

    const label = document.createElement("div");
    label.className = "choice-label";
    label.textContent = choice.label;

    const note = document.createElement("div");
    note.className = "choice-note";
    note.textContent = choice.note || "";

    btn.appendChild(label);
    btn.appendChild(note);

    if (!allowed) {
      btn.disabled = true;
      btn.style.opacity = "0.5";
    } else {
      btn.addEventListener("click", () => {
        clearChoiceTimer();
        if (choice.effects) {
          GAME_STATE.applyEffects(choice.effects);
          renderStats();
        }

        state.voiceQueued = true;

        if (choice.scenario && GAME_STATE) {
          GAME_STATE.resetScenario(choice.scenario, choice.next);
          state.showStats = true;
          updateUIVisibility();
          startScenarioPreload(choice.scenario, choice.next);
          return;
        }

        goToNode(choice.next);
      });
    }

    choicesEl.appendChild(btn);
  });
}

function restart() {
  state.isLocked = false;
  nextBtn.disabled = false;
  nextBtn.textContent = "ДАЛЬШЕ";
  state.voiceQueued = true;

  if (GAME_STATE && GAME_STATE.startNodeForCurrent) {
    GAME_STATE.resetScenario(GAME_STATE.currentScenario, GAME_STATE.startNodeForCurrent);
    state.nodeId = GAME_STATE.startNodeForCurrent;
    state.showStats = Boolean(GAME_STATE.currentScenario);
    updateUIVisibility();
  } else {
    if (GAME_STATE) {
      GAME_STATE.resetScenario(null, null);
    }
    state.nodeId = "curator_intro";
    state.showStats = false;
    updateUIVisibility();
  }

  state.lineIndex = 0;
  goToNode(state.nodeId);
}

function goToMainMenu() {
  state.isLocked = false;
  nextBtn.disabled = false;
  nextBtn.textContent = "ДАЛЬШЕ";
  state.voiceQueued = true;

  if (GAME_STATE) {
    GAME_STATE.resetScenario(null, null);
  }

  state.nodeId = "direction_menu";
  state.lineIndex = 0;
  state.showStats = false;
  updateUIVisibility();
  goToNode("direction_menu");
}

nextBtn.addEventListener("click", handleNext);
restartBtn.addEventListener("click", restart);
if (menuBtn) {
  menuBtn.addEventListener("click", goToMainMenu);
}

function getGameProgress() {
  return {
    nodeId: state.nodeId,
    lineIndex: state.lineIndex,
    currentScenario: GAME_STATE?.currentScenario ?? null,
    startNodeForCurrent: GAME_STATE?.startNodeForCurrent ?? null,
  };
}

function restoreGameProgress(progress) {
  if (!progress || typeof progress !== "object") {
    if (GAME_STATE) {
      GAME_STATE.currentScenario = null;
      GAME_STATE.startNodeForCurrent = null;
    }
    state.nodeId = "curator_intro";
    state.lineIndex = 0;
    state.showStats = false;
    updateUIVisibility();
    return;
  }

  if (GAME_STATE) {
    GAME_STATE.currentScenario = progress.currentScenario ?? null;
    GAME_STATE.startNodeForCurrent = progress.startNodeForCurrent ?? null;
  }

  state.nodeId =
    progress.nodeId && NODES[progress.nodeId] ? progress.nodeId : "curator_intro";
  state.lineIndex =
    typeof progress.lineIndex === "number" ? progress.lineIndex : 0;
  state.showStats = Boolean(GAME_STATE?.currentScenario);
  updateUIVisibility();
}

window.getGameProgress = getGameProgress;
window.renderGameStats = renderStats;

window.initGame = function initGame(savedProgress) {
  restoreGameProgress(savedProgress);
  showCurrentLine();
  renderStats();
};

window.addEventListener("beforeunload", () => {
  if (window.Auth?.isLoggedIn() && typeof window.saveProgress === "function") {
    window.saveProgress(GAME_STATE.stats);
  }
});
