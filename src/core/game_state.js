// Глобальное состояние игры и сценариев
window.GAME_STATE = {
  currentScenario: null,        // например: "antiterror"
  startNodeForCurrent: null,    // например: "at_intro"

  // Базовые статы. Можно расширять для других сценариев.
  stats: {
    trust: 50,    // доверие командира
    tension: 50,  // напряжённость захватчиков
    intel: 50,    // качество разведданных
    analytics: 50,
    recon: 50,
    speed: 50,
    confidence: 50,
    fatigue: 50,
    alertness: 50,
    involvement: 50,
    caution: 50,  
    discipline: 50,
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
  },

  // Применить эффекты от выбора / мини-игры
  applyEffects(effects = {}) {
    Object.keys(effects).forEach((key) => {
      const delta = effects[key];
      if (typeof this.stats[key] === "number" && typeof delta === "number") {
        this.stats[key] += delta;
        this.stats[key] = Math.max(0, Math.min(100, this.stats[key]));
      }
    });
    // console.log("GAME_STATE stats:", this.stats);
  },

  // Проверка условий для выбора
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

// На старте мы ещё не в конкретном направлении
window.GAME_STATE.resetScenario(null, null);
