window.NODES_NABAT2 = {
  // ------------------------------------------------------------------
  // ГЛОБАЛЬНЫЕ НАСТРОЙКИ СЦЕНАРИЯ
  // ------------------------------------------------------------------
  meta: {
    title: "Операция «Набат»",
    author: "Jandos Satbayev",
    version: "1.0",
    initialNode: "nb2_intro"
  },

  // ------------------------------------------------------------------
  // СЦЕНА 1: ТРЕВОГА (ПРОЛОГ)
  // ------------------------------------------------------------------
  nb2_intro: {
    id: "nb2_intro",
    background: "assets/nabat/bg_office_night.png", // Промпт: First-person view of a messy desk in a generic 1990s Soviet-style office at night...
    phase: "Операция «Набат» · Пролог",
    progress: "Сцена 1 / 5",
    lines: [
      {
        speaker: "narrator",
        text: "22 февраля 1992 года. Кызылорда. Обычное дежурство, которое разделило историю спецслужб Казахстана на «до» и «после».",
      },
      {
        speaker: "sfx",
        text: "*Громкий, резкий звонок старого телефона*",
      },
      {
        speaker: "jandos",
        text: "Дежурный по управлению, лейтенант Сатбаев.",
        sprite: "assets/nabat/spr_jandos_tired.png"
      },
      {
        speaker: "phone_voice",
        text: "Срочно! Побег из ИТК! Особо опасные! Они захватили рейсовый «Икарус»! В салоне женщины и дети! Требуют самолет!",
      },
      {
        speaker: "jandos",
        text: "Принял. Объявляю план «Набат».",
        sprite: "assets/nabat/spr_jandos_shock.png"
      },
    ],
    next: "nb2_corridor_choice",
  },

  nb2_corridor_choice: {
    id: "nb2_corridor_choice",
    background: "assets/nabat/bg_corridor_door.png", // Промпт: First-person point of view (POV) looking at a heavy closed wooden door...
    phase: "Штаб КНБ · Выбор подхода",
    progress: "Сцена 1 / 5",
    lines: [
      {
        speaker: "jandos",
        text: "(Мысли) Мне нужно доложить Полковнику Дауенову. От того, как я это сделаю, зависит начало операции.",
      },
    ],
    choices: [
      {
        label: "Ворваться и кричать: «Товарищ полковник, там террористы! Всех убьют!»",
        note: "Эмоциональный подход. Быстрая реакция, но выглядит как паника.",
        next: "nb2_dauyenov_briefing",
        effects: { authority: -1, tactical_prep: +1 },
      },
      {
        label: "Доложить по форме: «Товарищ полковник, ЧП. Захвачен автобус. Жду приказов.»",
        note: "Профессиональный подход. Повышает авторитет.",
        next: "nb2_dauyenov_briefing",
        effects: { authority: +1 },
      },
    ],
  },

  // ------------------------------------------------------------------
  // СЦЕНА 2: СТРАТЕГИЯ (КАБИНЕТ ДАУЕНОВА)
  // ------------------------------------------------------------------
  nb2_dauyenov_briefing: {
    id: "nb2_dauyenov_briefing",
    background: "assets/nabat/bg_office_dauyenov.png", // Промпт: Background art of a senior KNB officer's office in 1992...
    phase: "Штаб КНБ · Планирование",
    progress: "Сцена 2 / 5",
    lines: [
      {
        speaker: "dauyenov",
        text: "Пятеро рецидивистов. Им терять нечего. Они требуют Ил-76, чтобы улететь за границу. Здесь, в Кызылорде, мы не можем провести штурм безопасно.",
        sprite: "assets/nabat/spr_dauyenov_back.png"
      },
      {
        speaker: "dauyenov",
        text: "Нам нужно заманить их в Чимкент. Там аэропорт, там «Альфа». Но нужно, чтобы они поехали сами. Какую легенду дадим, лейтенант?",
        sprite: "assets/nabat/spr_dauyenov_face.png"
      },
    ],
    choices: [
      {
        label: "«Техническая причина»: Полоса в Кызылорде на ремонте.",
        note: "Звучит логично и сухо.",
        next: "nb2_strategy_set",
        effects: { terrorist_trust: +1 },
      },
      {
        label: "«Ложная забота»: В Чимкенте уже готов самолет с деньгами.",
        note: "Бандиты почувствуют силу и расслабятся.",
        next: "nb2_strategy_set",
        effects: { terrorist_trust: +2 },
      },
      {
        label: "«Давить на жалость»: Попросить отпустить детей в обмен на топливо.",
        note: "Опасно. Бандиты могут разозлиться.",
        next: "nb2_strategy_set",
        effects: { terrorist_trust: -1 },
      },
    ],
  },

  nb2_strategy_set: {
    id: "nb2_strategy_set",
    background: "assets/nabat/bg_map_closeup.png", // Промпт: Close-up background illustration of a vintage topographical paper map...
    phase: "Штаб КНБ · Решение",
    progress: "Сцена 2 / 5",
    lines: [
      {
        speaker: "dauyenov",
        text: "Добро. Работаем по этому плану. Ты едешь в машине сопровождения. Головой отвечаешь за связь.",
      },
    ],
    next: "nb2_highway_scene",
  },

  // ------------------------------------------------------------------
  // СЦЕНА 3: ТРАССА (НОЧЬ)
  // ------------------------------------------------------------------
  nb2_highway_scene: {
    id: "nb2_highway_scene",
    background: "assets/nabat/bg_car_interior_night.png", // Промпт: First-person view from inside a Soviet car driving on a dark highway...
    phase: "Трасса · Преследование",
    progress: "Сцена 3 / 5",
    lines: [
      {
        speaker: "jandos",
        text: "(Мысли) Мы едем уже семь часов. Нервы на пределе. Автобус сворачивает к заправке.",
      },
    ],
    next: "nb2_gas_station",
  },

  nb2_gas_station: {
    id: "nb2_gas_station",
    background: "assets/nabat/bg_gas_station.png", // Промпт: Background illustration of a lonely, dilapidated Soviet gas station...
    phase: "Трасса · Остановка",
    progress: "Сцена 3 / 5",
    lines: [
      {
        speaker: "kaisar",
        text: "Солярку! И жрать! Быстро, или я начну стрелять!",
        sprite: "assets/nabat/spr_kaisar_yelling.png"
      },
      {
        speaker: "jandos",
        text: "(Мысли) Это мой шанс подойти ближе или попытаться успокоить их.",
      },
    ],
    choices: [
      {
        label: "Рискнуть: Переодеться заправщиком и подойти самому",
        note: "Позволит увидеть схему салона, но высокий риск.",
        next: "nb2_gas_outcome_risk",
        effects: { intel_collected: true }, // Логика проверки успеха (trust > 0) реализуется в движке
      },
      {
        label: "Безопасно: Использовать мегафон издалека",
        note: "Успокоит бандитов, но мы не узнаем деталей внутри.",
        next: "nb2_gas_outcome_safe",
        effects: { terrorist_trust: +1, intel_collected: false },
      },
    ],
  },

  nb2_gas_outcome_risk: { // Вставка результата риска
    id: "nb2_gas_outcome_risk",
    background: "assets/nabat/bg_bus_door_view.png", // Вид на дверь
    phase: "Трасса · Разведка",
    progress: "Сцена 3 / 5",
    lines: [
      {
        speaker: "jandos",
        text: "(Мысли) Я вижу их. Главарь у первой двери. Второй — в центре.",
      },
      {
        speaker: "narrator",
        text: "Данные собраны. Автобус уезжает.",
      },
    ],
    next: "nb2_airport_arrival",
  },

  nb2_gas_outcome_safe: { // Вставка безопасного исхода
    id: "nb2_gas_outcome_safe",
    background: "assets/nabat/bg_gas_station.png",
    phase: "Трасса · Переговоры",
    progress: "Сцена 3 / 5",
    lines: [
      {
        speaker: "jandos",
        text: "(В мегафон) Мы выполняем ваши требования. Не делайте глупостей.",
      },
      {
        speaker: "narrator",
        text: "Бандиты успокоились. Автобус заправлен и уезжает.",
      },
    ],
    next: "nb2_airport_arrival",
  },


  // ------------------------------------------------------------------
  // СЦЕНА 4: АЭРОПОРТ (ПОДГОТОВКА)
  // ------------------------------------------------------------------
  nb2_airport_arrival: {
    id: "nb2_airport_arrival",
    background: "assets/nabat/bg_airport_dawn.png", // Промпт: Background illustration of an airport tarmac at dawn...
    phase: "Шымкент · Аэропорт",
    progress: "Сцена 4 / 5",
    lines: [
      {
        speaker: "ibrayev",
        text: "Лейтенант, они подъезжают. Мы готовы. Мои ребята всю ночь тренировались на макете автобуса.",
        sprite: "assets/nabat/spr_ibrayev_tactical.png"
      },
      {
        speaker: "ibrayev",
        text: "У нас три варианта, Жандос. Решать тебе. Автобус подходит к перекрестку.",
      },
    ],
    next: "nb2_tactical_choice",
  },

  nb2_tactical_choice: {
    id: "nb2_tactical_choice",
    background: "assets/nabat/bg_tactical_map.png", // Промпт: Top-down close-up view of a tactical planning map...
    phase: "Шымкент · Финальный выбор",
    progress: "Сцена 4 / 5",
    lines: [
      {
        speaker: "system",
        text: "ВЫБЕРИТЕ ТАКТИКУ ШТУРМА",
      },
    ],
    choices: [
      {
        label: "Снайперский выстрел (Снять водителя)",
        note: "Высокий риск паники и беспорядочной стрельбы.",
        next: "nb2_ending_fail_sniper",
        effects: { outcome: "fail" },
      },
      {
        label: "Засада в Самолете (План Б)",
        note: "Безопасно, но затянет операцию на сутки.",
        next: "nb2_ending_plane_ambush",
        effects: { outcome: "neutral" },
      },
      {
        label: "Таран и Штурм (План А)",
        note: "Исторический выбор. Требует идеального тайминга.",
        next: "nb2_ending_truck_ram",
        effects: { outcome: "success_check" }, // Здесь можно добавить мини-игру на QTE
      },
    ],
  },

  // ------------------------------------------------------------------
  // СЦЕНА 5: ФИНАЛЫ (РАЗВЯЗКА)
  // ------------------------------------------------------------------

  // Ветка А: Снайпер (Плохая концовка)
  nb2_ending_fail_sniper: {
    id: "nb2_ending_fail_sniper",
    background: "assets/nabat/bg_action_sniper.png", // Промпт: Action shot of a yellow Ikarus bus windshield shattering...
    phase: "Финал · Пиррова победа",
    progress: "Исход: Провал",
    ending: true,
    lines: [
      {
        speaker: "narrator",
        text: "Выстрел! Водитель убит. Автобус теряет управление и врезается в ограждение.",
      },
      {
        speaker: "narrator",
        text: "В хаосе второй бандит открыл огонь. Террористы уничтожены, но есть раненые среди заложников.",
      },
      {
        speaker: "jandos",
        text: "Мы победили... но какой ценой?",
      },
    ],
  },

  // Ветка Б: Самолет (Нейтральная концовка)
  nb2_ending_plane_ambush: {
    id: "nb2_ending_plane_ambush",
    background: "assets/nabat/bg_action_plane.png", // Промпт: Interior action scene inside the massive cargo hold of an IL-76...
    phase: "Финал · Осада",
    progress: "Исход: Затяжная операция",
    ending: true,
    lines: [
      {
        speaker: "narrator",
        text: "Автобус заехал в самолет. Рампа закрылась. Группа захвата блокировала выходы.",
      },
      {
        speaker: "narrator",
        text: "Начались изнурительные переговоры. Спустя 24 часа бандиты сдались без боя.",
      },
      {
        speaker: "ibrayev",
        text: "Все живы, это главное. Но мы потеряли время и нервы.",
      },
    ],
  },

  // Ветка В: Таран (Золотая концовка)
  nb2_ending_truck_ram: {
    id: "nb2_ending_truck_ram",
    background: "assets/nabat/bg_action_ram.png", // Промпт: Dynamic action scene on airport tarmac immediately after a crash...
    phase: "Финал · Легенда",
    progress: "Исход: Триумф",
    ending: true,
    lines: [
      {
        speaker: "jandos",
        text: "НАБАТ! ПОШЕЛ!",
      },
      {
        speaker: "narrator",
        text: "УДАР! КамАЗ врезается лоб-в-лоб, останавливая автобус на месте.",
      },
      {
        speaker: "narrator",
        text: "Спецназ влетает в окна, используя спины товарищей как живую лестницу. 4 секунды. Чистая победа.",
      },
      {
        speaker: "ibrayev",
        text: "Ни одной царапины у заложников. Отличная работа, лейтенант. Это войдет в историю.",
      },
    ],
  },
};
