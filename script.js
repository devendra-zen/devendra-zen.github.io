/* =========================================
   DEVENDRA.ZEN + POTTY RUN
   COMPLETE GAME CONTROLLER
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // WEBSITE NAVIGATION
  // =====================================

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("active");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.textContent = isOpen ? "×" : "☰";
    });

    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "☰";
      });
    });
  }

  // =====================================
  // SCROLL REVEAL
  // =====================================

  const revealElements = document.querySelectorAll(
    ".about-card, .interest-card, .journey-card, .quick-link, section h2"
  );

  revealElements.forEach(element => {
    element.classList.add("zen-reveal");
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("zen-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealElements.forEach(element => observer.observe(element));
  } else {
    revealElements.forEach(element => {
      element.classList.add("zen-visible");
    });
  }

  // =====================================
  // FOOTER YEAR
  // =====================================

  const currentYear = document.getElementById("currentYear");

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  // =====================================
  // POTTY RUN GAME
  // =====================================

  const canvas = document.getElementById("crazyGame");

  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  const gameShell = document.getElementById("gameShell");
  const scoreEl = document.getElementById("gameScore");
  const livesEl = document.getElementById("gameLives");
  const bestEl = document.getElementById("gameBest");
  const messageEl = document.getElementById("gameMessage");
  const shayariEl = document.getElementById("shayariText");

  const startButton = document.getElementById("startGame");
  const renameButton = document.getElementById("renameGame");
  const fullscreenButton = document.getElementById("fullscreenGame");
  const rotateButton = document.getElementById("rotateGame");
  const restartButton = document.getElementById("restartGame");
  const jumpButton = document.getElementById("jumpButton");

  const overlay = document.getElementById("gameOverlay");
  const overlayTitle = document.getElementById("gameOverlayTitle");
  const overlayText = document.getElementById("gameOverlayText");

  const nameInput = document.getElementById("pottyPlayerName");

  const sectionTitle = document.getElementById("pottySectionTitle");
  const gameHeadingTitle = document.getElementById("gameHeadingTitle");

  const W = canvas.width;
  const H = canvas.height;
  const GROUND = 272;

  // =====================================
  // CHARACTER IMAGE
  // Keep potty-character.png in same folder
  // =====================================

  const pottyImage = new Image();
  pottyImage.src = "potty-character.png";

  pottyImage.onerror = () => {
    console.warn(
      "potty-character.png nahi mili. Fallback character use hoga."
    );
  };

  // =====================================
  // SHAYARI COLLECTION
  // =====================================

  const shayaris = [
    [
      "घर में माँ ने थाली सजाई, तुमने उसकी कदर न जानी,",
      "टट्टी देखकर टूट पड़े, गज़ब है तुम्हारी मनमानी!",
      "अरे ओ लल्ला, थोड़ा तो शर्म कर ले,",
      "खाने की जगह ये क्या उठा के मुँह में भर ले!"
    ],
    [
      "गली-मोहल्ले में चर्चा है, तुम्हारे बड़े कारनामे की,",
      "रोटी छोड़कर भूख लगी है तुम्हें टट्टी खाने की!",
      "अरे वाह रे छोरे, क्या दिमाग चलाया है,",
      "लगता है घर से भूखा नहीं, पगला के आया है!"
    ],
    [
      "दाल-रोटी घर में रखी, अचार भी था पुराना,",
      "तुमको तो बस टट्टी दिखी, छोड़ दिया सारा खाना!",
      "वाह रे नवाब, तेरी भूख निराली है,",
      "ऐसी पसंद तो भाई, सच में गड़बड़ वाली है!"
    ]
  ];

  const foods = ["🍕", "🍔", "🍟", "🍩", "🍰"];

  // =====================================
  // PLAYER PROFILE / LOCAL SAVE
  // =====================================

  const STORAGE_KEY = "devendraPottyRunProfilesV1";
  const LAST_PLAYER_KEY = "pottyRunLastPlayerName";

  let profiles = {};

  try {
    profiles = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (error) {
    profiles = {};
  }

  let playerName = "";
  let best = 0;
  let lastScore = 0;

  function cleanName(value) {
    return value
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 18);
  }

  function getProfile(name) {
    const key = name.toLowerCase();

    if (!profiles[key]) {
      profiles[key] = {
        name: name,
        best: 0,
        lastScore: 0
      };
    }

    return profiles[key];
  }

  function saveProfiles() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
    } catch (error) {
      messageEl.textContent =
        "Score save nahi ho paya. Browser storage check karo.";
    }
  }

  // =====================================
  // PLAYER NAME DISPLAY
  // =====================================

  function showPlayerTitle(name) {
    const displayName = name || "Player";

    if (sectionTitle) {
      sectionTitle.replaceChildren(
        document.createTextNode(displayName + "'s ")
      );

      const span = document.createElement("span");
      span.className = "gradient-text";
      span.textContent = "Potty Run";

      sectionTitle.appendChild(span);
    }

    if (gameHeadingTitle) {
      gameHeadingTitle.textContent = displayName + "'s Potty Run 💩";
    }
  }

  // Restore last player
  try {
    const savedName = localStorage.getItem(LAST_PLAYER_KEY) || "";

    if (savedName) {
      const previousName = cleanName(savedName);

      nameInput.value = previousName;

      const profile = getProfile(previousName);

      playerName = profile.name;
      best = profile.best || 0;
      lastScore = profile.lastScore || 0;

      showPlayerTitle(playerName);

      messageEl.textContent =
        "Welcome back " + playerName +
        "! Tumhara previous score: " + lastScore;
    }
  } catch (error) {
    console.warn("Previous player load nahi ho paya.");
  }

  // =====================================
  // GAME VARIABLES
  // =====================================

  let player;
  let obstacles = [];
  let foodItems = [];

  let score = 0;
  let lives = 3;
  let foodCount = 0;

  let speed = 340;
  let obstacleTimer = 0;
  let foodTimer = 0;

  let running = false;
  let speaking = false;
  let isGameOver = false;
  let isRotatedLandscape = false;

  let lastTime = 0;
  let animationId = 0;

  let shayariIndex = 0;
  let speechToken = 0;

  // =====================================
  // PLAYER
  // =====================================

  function makePlayer() {
    return {
      x: 95,
      y: GROUND - 66,
      width: 66,
      height: 66,
      velocityY: 0,
      onGround: true
    };
  }

  player = makePlayer();

  function getGrowth() {
    return Math.min(1 + foodCount * 0.045, 1.55);
  }

  function updateHud() {
    scoreEl.textContent = Math.floor(score);
    livesEl.textContent = "❤️❤️❤️".slice(0, Math.max(0, lives) * 2);
    bestEl.textContent = best;
  }

  function updateControlButtons() {
    if (jumpButton) {
      jumpButton.disabled = !running;
    }
  }

  // =====================================
  // JUMP FEATURE
  // =====================================

  function jump() {
    if (!running || speaking || isGameOver) return;

    if (player.onGround) {
      player.velocityY = -700;
      player.onGround = false;
    }
  }

  // =====================================
  // RENAME / NAME CHANGE FEATURE
  // =====================================

  function renamePlayer() {
    const current = playerName || cleanName(nameInput.value) || "";
    const entered = window.prompt("Naya player name likho:", current);

    if (entered === null) return;

    const nextName = cleanName(entered);

    if (!nextName) {
      messageEl.textContent = "Naam khali nahi ho sakta!";
      return;
    }

    playerName = nextName;
    nameInput.value = nextName;

    const profile = getProfile(nextName);
    profile.name = nextName;
    best = profile.best || 0;
    lastScore = profile.lastScore || 0;

    try {
      localStorage.setItem(LAST_PLAYER_KEY, nextName);
    } catch (error) {
      console.warn("Player name save nahi ho paya.");
    }

    saveProfiles();
    showPlayerTitle(playerName);
    updateHud();

    if (isGameOver && !overlay.classList.contains("is-hidden")) {
      overlayTitle.textContent = "Game Over, " + playerName + "!";
      overlayText.textContent =
        "Tumhara score " + Math.floor(score) +
        " hai. Best score " + best +
        " hai. Dobara khelkar record todo!";
    }

    messageEl.textContent = "Naam update ho gaya: " + playerName + "!";
  }

  // =====================================
  // FULLSCREEN & ROTATE (LANDSCAPE)
  // =====================================

  function isFullscreenActive() {
    return Boolean(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      (gameShell && gameShell.classList.contains("is-fullscreen"))
    );
  }

  function syncFullscreenUi() {
    const active = isFullscreenActive();
    if (fullscreenButton) {
      fullscreenButton.textContent = active ? "⛶ EXIT FULL" : "⛶ FULLSCREEN";
    }
  }

  function toggleFullscreen() {
    if (!gameShell) return;

    const nativeFull =
      document.fullscreenElement || document.webkitFullscreenElement;

    if (nativeFull) {
      const exitFn =
        document.exitFullscreen || document.webkitExitFullscreen;
      if (exitFn) {
        Promise.resolve(exitFn.call(document)).catch(() => {});
      }
      gameShell.classList.remove("is-fullscreen");
      syncFullscreenUi();
      return;
    }

    if (gameShell.classList.contains("is-fullscreen")) {
      gameShell.classList.remove("is-fullscreen");
      syncFullscreenUi();
      return;
    }

    gameShell.classList.add("is-fullscreen");

    const reqFn =
      gameShell.requestFullscreen || gameShell.webkitRequestFullscreen;
    if (reqFn) {
      Promise.resolve(reqFn.call(gameShell)).catch(() => {});
    }

    syncFullscreenUi();
  }

  function toggleRotateLandscape() {
    if (!gameShell) return;

    isRotatedLandscape = !isRotatedLandscape;
    gameShell.classList.toggle("is-rotated-landscape", isRotatedLandscape);

    if (rotateButton) {
      rotateButton.textContent = isRotatedLandscape
        ? "↻ PORTRAIT"
        : "↻ ROTATE";
    }

    if (
      screen.orientation &&
      typeof screen.orientation.lock === "function"
    ) {
      if (isRotatedLandscape) {
        screen.orientation.lock("landscape").catch(() => {});
      } else if (typeof screen.orientation.unlock === "function") {
        try {
          screen.orientation.unlock();
        } catch (error) {
          // Ignore unsupported orientation unlock
        }
      }
    }

    messageEl.textContent = isRotatedLandscape
      ? "Landscape rotate mode ON!"
      : "Normal orientation ON!";
  }

  document.addEventListener("fullscreenchange", syncFullscreenUi);
  document.addEventListener("webkitfullscreenchange", syncFullscreenUi);

  // =====================================
  // BACKGROUND
  // =====================================

  function drawCloud(x, y) {
    ctx.fillStyle = "rgba(255,255,255,.88)";
    ctx.beginPath();
    ctx.arc(x, y, 19, 0, Math.PI * 2);
    ctx.arc(x + 22, y - 10, 24, 0, Math.PI * 2);
    ctx.arc(x + 48, y, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, H);

    sky.addColorStop(0, "#bce4ff");
    sky.addColorStop(0.7, "#eaf5db");
    sky.addColorStop(1, "#d7e5bc");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Sun
    ctx.fillStyle = "#ffd779";
    ctx.beginPath();
    ctx.arc(785, 65, 28, 0, Math.PI * 2);
    ctx.fill();

    drawCloud(175, 65);
    drawCloud(570, 92);

    // Hills
    ctx.fillStyle = "#a9c98c";
    ctx.beginPath();
    ctx.moveTo(0, 245);
    ctx.quadraticCurveTo(180, 155, 355, 245);
    ctx.quadraticCurveTo(570, 150, 900, 245);
    ctx.lineTo(900, GROUND);
    ctx.lineTo(0, GROUND);
    ctx.fill();

    // Ground
    ctx.fillStyle = "#bb956d";
    ctx.fillRect(0, GROUND, W, H - GROUND);

    ctx.fillStyle = "#8d6747";
    ctx.fillRect(0, GROUND, W, 5);

    // Moving ground marks
    ctx.fillStyle = "rgba(255,255,255,.7)";

    const offset = (score * 8) % 100;

    for (let x = -100 + offset; x < W; x += 100) {
      ctx.fillRect(x, GROUND + 27, 48, 4);
    }

    // Grass
    ctx.fillStyle = "#6f9854";

    for (let x = 15; x < W; x += 42) {
      ctx.fillRect(x, GROUND - 5, 3, 5);
    }

    ctx.font = "bold 14px Arial";
    ctx.fillStyle = "rgba(52,35,24,.65)";
    ctx.fillText("POTTY RUN", 18, 24);
  }

  // =====================================
  // FALLBACK CHARACTER
  // =====================================

  function drawFallbackPotty(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Body
    const bodyGradient = ctx.createLinearGradient(5, 5, 60, 60);
    bodyGradient.addColorStop(0, "#c87537");
    bodyGradient.addColorStop(1, "#74300e");

    ctx.fillStyle = bodyGradient;
    ctx.beginPath();
    ctx.arc(34, 24, 28, 0, Math.PI * 2);
    ctx.arc(20, 38, 18, 0, Math.PI * 2);
    ctx.arc(48, 38, 18, 0, Math.PI * 2);
    ctx.fill();

    // Blue shorts
    ctx.fillStyle = "#164eae";
    ctx.beginPath();
    ctx.roundRect(11, 46, 46, 19, 6);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.ellipse(24, 26, 7, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(44, 26, 7, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#24170e";
    ctx.beginPath();
    ctx.arc(25, 28, 3, 0, Math.PI * 2);
    ctx.arc(44, 28, 3, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = "#32170b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(34, 37, 9, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Gloves
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(5, 44, 7, 0, Math.PI * 2);
    ctx.arc(63, 44, 7, 0, Math.PI * 2);
    ctx.fill();

    // Shoes
    ctx.fillStyle = "#e8f1ff";
    ctx.beginPath();
    ctx.ellipse(22, 66, 12, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(48, 66, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // =====================================
  // DRAW MAIN CHARACTER
  // =====================================

  function drawPlayer() {
    const growth = getGrowth();

    const drawW = 88 * growth;
    const drawH = 80 * growth;

    ctx.fillStyle = "rgba(45,25,10,.23)";
    ctx.beginPath();

    ctx.ellipse(
      player.x + 32,
      GROUND + 2,
      29 * growth,
      6,
      0,
      0,
      Math.PI * 2
    );

    ctx.fill();

    const drawX = player.x - 11 - (drawW - 88) / 2;
    const drawY = player.y - 10 - (drawH - 80);

    if (pottyImage.complete && pottyImage.naturalWidth > 0) {
      ctx.drawImage(pottyImage, drawX, drawY, drawW, drawH);
    } else {
      drawFallbackPotty(player.x, player.y, growth);
    }
  }

  // =====================================
  // DRAW POTTY OBSTACLE
  // =====================================

  function drawPoop(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 48, size / 48);

    // Shadow
    ctx.fillStyle = "rgba(40,20,10,.3)";
    ctx.beginPath();
    ctx.ellipse(25, 43, 23, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark brown body
    const brown = ctx.createLinearGradient(5, 5, 42, 45);

    brown.addColorStop(0, "#b96827");
    brown.addColorStop(.5, "#8d3e12");
    brown.addColorStop(1, "#54220d");

    ctx.fillStyle = brown;
    ctx.beginPath();

    ctx.moveTo(4, 39);
    ctx.bezierCurveTo(3, 29, 10, 24, 16, 23);
    ctx.bezierCurveTo(8, 13, 18, 8, 25, 17);
    ctx.bezierCurveTo(27, 4, 41, 5, 39, 19);
    ctx.bezierCurveTo(48, 24, 47, 35, 44, 40);
    ctx.quadraticCurveTo(25, 49, 4, 39);

    ctx.fill();

    // Eyes
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(20, 29, 5, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(34, 29, 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#21130c";
    ctx.beginPath();
    ctx.arc(21, 30, 2.5, 0, Math.PI * 2);
    ctx.arc(35, 30, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // =====================================
  // DRAW DARK PLATE
  // =====================================

  function drawPlate(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 50, size / 50);

    ctx.fillStyle = "rgba(30,20,10,.3)";
    ctx.beginPath();
    ctx.ellipse(25, 39, 25, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const plate = ctx.createLinearGradient(0, 5, 0, 42);

    plate.addColorStop(0, "#77716d");
    plate.addColorStop(.35, "#252525");
    plate.addColorStop(1, "#080808");

    ctx.fillStyle = plate;
    ctx.beginPath();
    ctx.ellipse(25, 25, 25, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#171311";
    ctx.beginPath();
    ctx.ellipse(25, 23, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#c9c3bc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(25, 23, 21, 12, 0, Math.PI, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  // =====================================
  // DRAW FOOD
  // =====================================

  function drawFood(food) {
    ctx.save();

    // Dark shadow under food
    ctx.fillStyle = "rgba(20,10,5,.45)";
    ctx.beginPath();

    ctx.ellipse(
      food.x + 21,
      GROUND - 1,
      20,
      5,
      0,
      0,
      Math.PI * 2
    );

    ctx.fill();

    // Small dark background to make food visible
    ctx.fillStyle = "rgba(64,37,19,.78)";
    ctx.beginPath();
    ctx.arc(food.x + 21, food.y + 21, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255,224,180,.8)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Darker food colours
    ctx.filter = "brightness(0.58) saturate(1.7) contrast(1.35)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "38px 'Segoe UI Emoji', 'Apple Color Emoji', Arial";

    ctx.fillText(food.emoji, food.x + 21, food.y + 21);

    ctx.filter = "none";
    ctx.restore();
  }

  // =====================================
  // DRAW COMPLETE GAME SCENE
  // =====================================

  function drawScene() {
    drawBackground();

    foodItems.forEach(food => drawFood(food));

    obstacles.forEach(obstacle => {
      if (obstacle.type === "poop") {
        drawPoop(obstacle.x, obstacle.y, obstacle.size);
      } else {
        drawPlate(obstacle.x, obstacle.y, obstacle.size);
      }
    });

    drawPlayer();
  }

  // =====================================
  // SPAWN OBSTACLES
  // =====================================

  function addObstacle() {
    const type = Math.random() < 0.58 ? "poop" : "plate";

    obstacles.push({
      x: W + 30,
      y: GROUND - 45,
      size: type === "poop" ? 49 : 52,
      width: 48,
      height: 45,
      type: type
    });
  }

  // =====================================
  // SPAWN FOOD
  // =====================================

  function addFood() {
    const emoji = foods[Math.floor(Math.random() * foods.length)];

    foodItems.push({
      x: W + 25,
      y: GROUND - 48 - Math.random() * 30,
      width: 42,
      height: 42,
      emoji: emoji
    });
  }

  // =====================================
  // COLLISION CHECK
  // =====================================

  function touching(a, b) {
    return (
      a.x + a.width - 12 > b.x + 7 &&
      a.x + 12 < b.x + b.width - 7 &&
      a.y + a.height - 8 > b.y + 6 &&
      a.y + 10 < b.y + b.height
    );
  }

  // =====================================
  // SPEECH HELPER
  // =====================================

  function getHindiVoice() {
    if (!("speechSynthesis" in window)) return null;

    const voices = window.speechSynthesis.getVoices();

    return (
      voices.find(voice => /^hi(-|_)/i.test(voice.lang)) ||
      voices.find(voice => voice.lang.toLowerCase().includes("hindi")) ||
      null
    );
  }

  function speakText(text, onFinish) {
    if (!("speechSynthesis" in window)) {
      onFinish();
      return;
    }

    window.speechSynthesis.cancel();

    const thisToken = ++speechToken;

    const utterance = new SpeechSynthesisUtterance(text);
    const hindiVoice = getHindiVoice();

    utterance.lang = "hi-IN";
    utterance.rate = 1.16;
    utterance.pitch = 1.12;
    utterance.volume = 1;

    if (hindiVoice) {
      utterance.voice = hindiVoice;
    }

    let finished = false;

    function complete() {
      if (finished || thisToken !== speechToken) return;

      finished = true;
      onFinish();
    }

    utterance.onend = complete;
    utterance.onerror = complete;

    window.speechSynthesis.speak(utterance);
  }

  // =====================================
  // SHAYARI SPEECH
  // =====================================

  function finishShayari() {
    speaking = false;

    updateControlButtons();

    if (lives <= 0) {
      gameOver();
      return;
    }

    if (running) {
      messageEl.textContent =
        "Chalo " + playerName + ", ab sambhal ke! 😂";

      lastTime = performance.now();
    }
  }

  function playShayari(index) {
    const lines = shayaris[index];

    if (!lines) {
      finishShayari();
      return;
    }

    shayariIndex = index + 1;

    shayariEl.textContent = lines.join("\n");
    messageEl.textContent =
      "ARE BHAI! EK LIFE KAM! SHAYARI SUNO! 😂";

    speaking = true;

    updateControlButtons();

    const spokenText = lines
      .join(" ")
      .replace(/[,\u0964!?।;:]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    speakText(spokenText, finishShayari);
  }

  // =====================================
  // FINAL PLAYER-NAME DIALOGUE
  // =====================================

  function playFinalDialogue() {
    if (!("speechSynthesis" in window)) {
      messageEl.textContent =
        playerName + ", tumhara game over ho gaya! 😂";
      return;
    }

    const finalLine =
      playerName +
      "! टट्टी खा लो टट्टी खा लो ओ मेरे लाल टट्टी खा लो";

    messageEl.textContent =
      playerName + "! TATTI KHA LO! 😂";

    speakText(finalLine, () => {
      messageEl.textContent =
        playerName + ", tumhara game over ho gaya! 😂";
    });
  }

  // =====================================
  // SAVE PLAYER SCORE
  // =====================================

  function savePlayerScore() {
    if (!playerName) return;

    const profile = getProfile(playerName);

    lastScore = Math.floor(score);
    profile.name = playerName;
    profile.lastScore = lastScore;

    if (lastScore > (profile.best || 0)) {
      profile.best = lastScore;
    }

    best = profile.best || 0;

    saveProfiles();
    updateHud();
  }

  // =====================================
  // GAME OVER
  // =====================================

  function gameOver() {
    if (isGameOver) return;

    isGameOver = true;
    running = false;
    speaking = false;

    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = 0;
    }

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    speechToken++;

    savePlayerScore();

    messageEl.textContent =
      playerName + ", tumhara game over ho gaya! 😂";

    shayariEl.textContent =
      "Final Score: " + Math.floor(score) +
      " | Best Score: " + best;

    overlay.classList.remove("is-hidden");

    overlayTitle.textContent =
      "Game Over, " + playerName + "!";

    overlayText.textContent =
      "Tumhara score " + Math.floor(score) +
      " hai. Best score " + best +
      " hai. Dobara khelkar record todo!";

    nameInput.value = playerName;
    startButton.textContent = "PLAY AGAIN";

    updateControlButtons();
    drawScene();

    window.setTimeout(playFinalDialogue, 250);
  }

  // =====================================
  // GAME UPDATE
  // =====================================

  function update(deltaMs) {
    if (!running || speaking || isGameOver) return;

    const dt = Math.min(deltaMs / 1000, 0.035);

    // Gravity
    player.velocityY += 1850 * dt;
    player.y += player.velocityY * dt;

    if (player.y >= GROUND - player.height) {
      player.y = GROUND - player.height;
      player.velocityY = 0;
      player.onGround = true;
    }

    // Score
    score += dt * 10;

    // Increasing speed
    speed = Math.min(340 + score * 2.5, 1050);

    // Obstacle timing
    obstacleTimer += dt;

    const obstacleGap = Math.max(
      0.68,
      1.55 - score / 950
    );

    if (obstacleTimer >= obstacleGap) {
      addObstacle();
      obstacleTimer = 0;
    }

    // Food timing
    foodTimer += dt;

    if (foodTimer >= 1.45) {
      addFood();
      foodTimer = 0;
    }

    // Obstacle movement and collision
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obstacle = obstacles[i];

      obstacle.x -= speed * dt;

      const playerBox = {
        x: player.x + 7,
        y: player.y + 10,
        width: player.width - 12,
        height: player.height - 12
      };

      const obstacleBox = {
        x: obstacle.x,
        y: obstacle.y,
        width: obstacle.width,
        height: obstacle.height
      };

      if (touching(playerBox, obstacleBox)) {
        obstacles.splice(i, 1);

        lives = Math.max(0, lives - 1);

        updateHud();

        playShayari(3 - lives);

        break;
      }

      if (obstacle.x + obstacle.width < 0) {
        obstacles.splice(i, 1);
      }
    }

    // Food movement and collection
    if (!speaking) {
      for (let i = foodItems.length - 1; i >= 0; i--) {
        const food = foodItems[i];

        food.x -= speed * dt;

        const playerBox = {
          x: player.x + 7,
          y: player.y + 8,
          width: player.width - 12,
          height: player.height - 10
        };

        const foodBox = {
          x: food.x,
          y: food.y,
          width: food.width,
          height: food.height
        };

        if (touching(playerBox, foodBox)) {
          foodItems.splice(i, 1);

          foodCount++;
          score += 25;

          messageEl.textContent =
            "Wah " + playerName +
            "! FOOD COLLECTED! +25 🍔";

          updateHud();
          continue;
        }

        if (food.x + food.width < 0) {
          foodItems.splice(i, 1);
        }
      }
    }

    updateHud();
  }

  // =====================================
  // GAME LOOP
  // =====================================

  function gameLoop(timestamp) {
    if (!running) return;

    if (!lastTime) {
      lastTime = timestamp;
    }

    const delta = timestamp - lastTime;
    lastTime = timestamp;

    update(delta);
    drawScene();

    if (running) {
      animationId = requestAnimationFrame(gameLoop);
    }
  }

  // =====================================
  // START GAME
  // =====================================

  function startGame() {
    const enteredName = cleanName(nameInput.value);

    if (!enteredName) {
      messageEl.textContent = "Pehle apna naam likho bhai!";
      nameInput.focus();
      return;
    }

    playerName = enteredName;

    const profile = getProfile(playerName);

    profile.name = playerName;

    best = profile.best || 0;
    lastScore = profile.lastScore || 0;

    try {
      localStorage.setItem(LAST_PLAYER_KEY, playerName);
    } catch (error) {
      console.warn("Player name save nahi ho paya.");
    }

    saveProfiles();
    showPlayerTitle(playerName);

    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = 0;
    }

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    speechToken++;

    obstacles = [];
    foodItems = [];

    score = 0;
    lives = 3;
    foodCount = 0;

    speed = 340;
    obstacleTimer = 0;
    foodTimer = 0;

    shayariIndex = 0;

    speaking = false;
    isGameOver = false;

    lastTime = 0;

    player = makePlayer();

    updateHud();
    updateControlButtons();

    messageEl.textContent =
      "Chalo " + playerName +
      "! Food collect karo aur bachkar bhaago!";

    shayariEl.textContent =
      "Potty Run mein tumhara swagat hai, " +
      playerName + "! 😂";

    overlay.classList.add("is-hidden");

    running = true;

    animationId = requestAnimationFrame(gameLoop);
  }

  // =====================================
  // RESTART GAME
  // =====================================

  function restartGame() {
    if (playerName) {
      nameInput.value = playerName;
      startGame();
    } else {
      overlay.classList.remove("is-hidden");
      nameInput.focus();
    }
  }

  // =====================================
  // BUTTON EVENTS
  // =====================================

  startButton.addEventListener("click", startGame);
  if (renameButton) renameButton.addEventListener("click", renamePlayer);
  if (fullscreenButton) fullscreenButton.addEventListener("click", toggleFullscreen);
  if (rotateButton) rotateButton.addEventListener("click", toggleRotateLandscape);
  restartButton.addEventListener("click", restartGame);
  if (jumpButton) jumpButton.addEventListener("click", jump);

  // =====================================
  // KEYBOARD CONTROLS
  // =====================================

  document.addEventListener("keydown", event => {
    if (
      event.code === "Space" ||
      event.code === "ArrowUp"
    ) {
      if (running) {
        event.preventDefault();
        jump();
      }
    }

    if (
      event.key === "Enter" &&
      !running &&
      !overlay.classList.contains("is-hidden")
    ) {
      startGame();
    }
  });

  // =====================================
  // MOBILE / MOUSE TAP
  // =====================================

  canvas.addEventListener("pointerdown", event => {
    event.preventDefault();
    jump();
  });

  // =====================================
  // INITIAL GAME DISPLAY
  // =====================================

  player = makePlayer();

  updateHud();
  updateControlButtons();
  drawScene();

});