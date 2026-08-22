window.GAME_STATE = {
  currentScenario: null,        // например: "antiterror"
  startNodeForCurrent: null,    // например: "at_intro"

  stats: {
    trust: 50,    // доверие командира
    tension: 50,  // напряжённость захватчиков
    intel: 50,    // качество разведданных
    analytics: 50,
    recon: 50,
    speed: 50,
    confidence: 50,
    decision: 50,
  },


  // Сброс стата при начале сценария
  resetScenario(scenarioId, startNodeId) {
    this.currentScenario = scenarioId || null;
    if (startNodeId) {
      this.startNodeForCurrent = startNodeId;
    }

    Object.keys(this.stats).forEach((key) => {
      this.stats[key] = 50;
    });

    if (window.Auth?.isLoggedIn()) {
      if (typeof window.Auth.scheduleSaveProgress === "function") {
        window.Auth.scheduleSaveProgress(this.stats);
      }
    }
  },

  applyEffects(effects = {}) {
    Object.keys(effects).forEach((key) => {
      const delta = effects[key];
      if (typeof this.stats[key] === "number" && typeof delta === "number") {
        this.stats[key] += delta;
        this.stats[key] = Math.max(0, Math.min(100, this.stats[key]));
      }
    });

    if (window.Auth?.isLoggedIn()) {
      if (typeof window.Auth.scheduleSaveProgress === "function") {
        window.Auth.scheduleSaveProgress(this.stats);
      } else if (typeof window.saveProgress === "function") {
        window.saveProgress(this.stats);
      }
    }
  },

  checkRequirements(require = {}) {
    const s = this.stats;
    const entries = Object.entries(require);

    for (const [key, value] of entries) {
      if (typeof value !== "number") continue;
      if (key.endsWith("Min")) {
        const statKey = key.slice(0, -3);
        if (typeof s[statKey] === "number" && s[statKey] < value) return false;
      }
      if (key.endsWith("Max")) {
        const statKey = key.slice(0, -3);
        if (typeof s[statKey] === "number" && s[statKey] > value) return false;
      }
    }

    return true;
  },
};
