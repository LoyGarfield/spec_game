(function () {
  const config = window.SUPABASE_CONFIG || {};
  let supabaseClient = null;
  let currentUser = null;
  let saveTimer = null;

  const authOverlay = document.getElementById("auth-overlay");
  const gameRoot = document.getElementById("game-root");
  const authForm = document.getElementById("auth-form");
  const authEmail = document.getElementById("auth-email");
  const authPassword = document.getElementById("auth-password");
  const authSubmitBtn = document.getElementById("auth-submit-btn");
  const authToggleBtn = document.getElementById("auth-toggle-btn");
  const authError = document.getElementById("auth-error");
  const authTitle = document.getElementById("auth-title");
  const authSubtitle = document.getElementById("auth-subtitle");
  const authLoading = document.getElementById("auth-loading");
  const logoutBtn = document.getElementById("logout-btn");
  const userEmailLabel = document.getElementById("user-email-label");

  let authMode = "login";

  function getDefaultSkills() {
    return {
      trust: 50,
      tension: 50,
      intel: 50,
      analytics: 50,
      recon: 50,
      speed: 50,
      confidence: 50,
      decision: 50,
    };
  }

  function initClient() {
    if (!config.url || !config.anonKey) {
      throw new Error("Заполните SUPABASE_CONFIG в src/config/supabase-config.js");
    }
    if (!window.supabase?.createClient) {
      throw new Error("Supabase SDK не загружен. Проверьте подключение CDN.");
    }
    supabaseClient = window.supabase.createClient(config.url, config.anonKey);
    return supabaseClient;
  }

  function showError(message) {
    if (!authError) return;
    authError.textContent = message || "";
    authError.classList.toggle("hidden", !message);
  }

  function setLoading(active) {
    if (authLoading) {
      authLoading.classList.toggle("hidden", !active);
      authLoading.style.display = active ? "flex" : "none";
    }
    if (authForm) {
      authForm.classList.toggle("hidden", active);
      authForm.style.display = active ? "none" : "";
    }
    if (authSubmitBtn) authSubmitBtn.disabled = active;
  }

  function showAuthScreen() {
    if (authOverlay) authOverlay.classList.remove("hidden");
    if (gameRoot) gameRoot.classList.add("hidden");
    if (logoutBtn) logoutBtn.classList.add("hidden");
  }

  function showGameScreen(email) {
    if (authOverlay) authOverlay.classList.add("hidden");
    if (gameRoot) gameRoot.classList.remove("hidden");
    if (logoutBtn) logoutBtn.classList.remove("hidden");
    if (userEmailLabel) userEmailLabel.textContent = email || "";
  }

  function updateAuthModeUI() {
    const isLogin = authMode === "login";
    if (authTitle) authTitle.textContent = isLogin ? "Вход в систему" : "Регистрация";
    if (authSubtitle) {
      authSubtitle.textContent = isLogin
        ? "Авторизуйтесь, чтобы продолжить обучение"
        : "Создайте аккаунт — сразу начнёте игру с сохранением прогресса";
    }
    if (authSubmitBtn) authSubmitBtn.textContent = isLogin ? "Войти" : "Зарегистрироваться";
    if (authToggleBtn) {
      authToggleBtn.textContent = isLogin
        ? "Нет аккаунта? Зарегистрироваться"
        : "Уже есть аккаунт? Войти";
    }
    showError("");
  }

  async function register(email, password) {
    const { data, error } = await supabaseClient.auth.signUp({ email, password });
    if (error) throw error;

    if (data.session?.user) {
      return data.session.user;
    }

    const loginResult = await login(email, password);
    return loginResult.user;
  }

  async function login(email, password) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  async function logout() {
    stopVoiceIfPlaying();

    // На момент клика "Выйти" последний applyEffects() мог ещё не сохраниться —
    // scheduleSaveProgress() откладывает запись на 500мс. Сохраняем немедленно
    // и только потом завершаем сессию, иначе эффект последнего решения теряется.
    clearTimeout(saveTimer);
    if (currentUser) {
      await saveProgress(window.GAME_STATE?.stats);
    }

    await supabaseClient.auth.signOut();
    currentUser = null;
    showAuthScreen();
    showError("");
  }

  function stopVoiceIfPlaying() {
    const voice = document.querySelector("audio");
    if (voice) {
      voice.pause();
      voice.currentTime = 0;
    }
  }

  async function ensureProfile(user) {
    const { error } = await supabaseClient.from("profiles").upsert(
      {
        id: user.id,
        email: user.email,
      },
      { onConflict: "id", ignoreDuplicates: true }
    );
    if (error) throw error;
  }

  async function loadProgress() {
    if (!currentUser) return null;

    const { data, error } = await supabaseClient
      .from("profiles")
      .select("skills, game_progress")
      .eq("id", currentUser.id)
      .single();

    if (error) throw error;

    const gameState = window.GAME_STATE;
    if (gameState && data?.skills && typeof data.skills === "object") {
      Object.keys(getDefaultSkills()).forEach((key) => {
        if (typeof data.skills[key] === "number") {
          gameState.stats[key] = Math.max(0, Math.min(100, data.skills[key]));
        }
      });
    }

    if (typeof window.renderGameStats === "function") {
      window.renderGameStats();
    }

    return data?.game_progress || null;
  }

  async function saveProgress(currentSkills) {
    if (!currentUser || !supabaseClient) return;

    const skills = currentSkills || window.GAME_STATE?.stats || getDefaultSkills();
    const gameProgress =
      typeof window.getGameProgress === "function" ? window.getGameProgress() : null;

    const { error } = await supabaseClient.from("profiles").upsert(
      {
        id: currentUser.id,
        email: currentUser.email,
        skills,
        game_progress: gameProgress,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (error) {
      console.error("saveProgress error:", error.message);
    }
  }

  function scheduleSaveProgress(currentSkills) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveProgress(currentSkills);
    }, 500);
  }

  async function onAuthSuccess(user) {
    currentUser = user;
    setLoading(true);

    try {
      await ensureProfile(user);
      const gameProgress = await loadProgress();
      showGameScreen(user.email);

      if (typeof window.initGame === "function") {
        window.initGame(gameProgress);
      }
    } catch (err) {
      showAuthScreen();
      showError(err.message || "Не удалось загрузить прогресс");
    } finally {
      setLoading(false);
    }
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    showError("");

    const email = authEmail?.value.trim();
    const password = authPassword?.value;

    if (!email || !password) {
      showError("Введите email и пароль");
      return;
    }

    if (password.length < 6) {
      showError("Пароль должен быть не короче 6 символов");
      return;
    }

    setLoading(true);

    try {
      if (authMode === "register") {
        const user = await register(email, password);
        if (user) {
          await onAuthSuccess(user);
        }
      } else {
        const result = await login(email, password);
        if (result.user) {
          await onAuthSuccess(result.user);
        }
      }
    } catch (err) {
      const msg = err.message || "Ошибка авторизации";
      if (msg.includes("Invalid login credentials")) {
        showError("Неверный email или пароль");
      } else if (msg.includes("User already registered")) {
        showError("Этот email уже зарегистрирован. Войдите.");
      } else if (msg.includes("Email not confirmed")) {
        showError(
          "В Supabase включено подтверждение почты. Отключите: Authentication → Sign In / Providers → Email → Confirm email."
        );
      } else if (msg.includes("schema cache") || msg.includes("profiles")) {
        showError(
          "Таблица profiles не найдена в базе. Выполните файл schema.sql целиком в Supabase → SQL Editor, затем подождите ~30 секунд и попробуйте снова."
        );
      } else {
        showError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  async function bootstrap() {
    try {
      initClient();
    } catch (err) {
      showAuthScreen();
      showError(err.message);
      return;
    }

    showAuthScreen();
    updateAuthModeUI();

    supabaseClient.auth.onAuthStateChange(async (event) => {
      if (event === "SIGNED_OUT") {
        currentUser = null;
        showAuthScreen();
      }
    });

    const {
      data: { session },
    } = await supabaseClient.auth.getSession();
    if (session?.user) {
      await onAuthSuccess(session.user);
    }
  }

  if (authForm) authForm.addEventListener("submit", handleAuthSubmit);

  if (authToggleBtn) {
    authToggleBtn.addEventListener("click", () => {
      authMode = authMode === "login" ? "register" : "login";
      updateAuthModeUI();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      logout().catch((err) => console.error(err));
    });
  }

  window.Auth = {
    isLoggedIn: () => Boolean(currentUser),
    getUser: () => currentUser,
    loadProgress,
    saveProgress,
    scheduleSaveProgress,
    logout,
  };

  window.loadProgress = loadProgress;
  window.saveProgress = saveProgress;

  document.addEventListener("DOMContentLoaded", bootstrap);
})();