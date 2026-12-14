let tournamentPlayers = [];
let tournamentRounds = [];

// Variables Speed Speedy
let speedyPlayerCount = 3;
let speedyMaxImage = 30;
let speedyScores = [];
let currentSpeedyImage = null;
let speedyCountdownInterval = null;
let speedyCountdownValue = 0;
let isSpeedyWaiting = false;

// Variables mode Duo spécial (1 fois sur 9 en mode 4 joueurs)
let isDuoMode = false;
let duoStep = 0;
let duoPairs = [];
let duoTimerInterval = null;
let duoTimerValue = 0;

function goTo(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function clearSpeedyCountdown() {
  if (speedyCountdownInterval) {
    clearInterval(speedyCountdownInterval);
    speedyCountdownInterval = null;
  }
  speedyCountdownValue = 0;
  isSpeedyWaiting = false;
  const countdownEl = document.getElementById("speedyCountdown");
  if (countdownEl) countdownEl.style.display = "none";
}

function clearDuoMode() {
  if (duoTimerInterval) {
    clearInterval(duoTimerInterval);
    duoTimerInterval = null;
  }
  isDuoMode = false;
  duoStep = 0;
  duoPairs = [];
  duoTimerValue = 0;
  const banner = document.getElementById("speedyDuoBanner");
  if (banner) banner.style.display = "none";
}

function leaveSpeedyGame() {
  clearSpeedyCountdown();
  clearDuoMode();
  goTo("modeJeux");
}

/**************************
- MODE SPEED SPEEDY (CHRONO 3, 2, 1 ENTRE CHAQUE IMAGE)
 **************************/
function startSpeedyGame(playerCount, maxImage, titleText) {
  clearSpeedyCountdown();
  clearDuoMode();
  speedyPlayerCount = playerCount;
  speedyMaxImage = maxImage;
  speedyScores = Array(playerCount).fill(0);
  currentSpeedyImage = null;

  document.getElementById("speedyTitle").textContent = titleText;

  const startBtn = document.getElementById("speedyStartBtn");
  const startHint = document.getElementById("speedyStartHint");
  const imgEl = document.getElementById("speedyCardImage");

  if (playerCount === 4) {
    startBtn.style.display = "block";
    startBtn.textContent = "Démarrer";
    startBtn.disabled = false;
    imgEl.style.display = "none";
    startHint.style.display = "block";
  } else {
    startBtn.style.display = "none";
    startHint.style.display = "none";
    showRandomSpeedyImageNow();
  }

  renderSpeedyPlayers();
  goTo("pageSpeedyGame");
}

function showRandomSpeedyImageNow(minImg = 1, maxImg = speedyMaxImage) {
  const range = maxImg - minImg + 1;
  let nextNum = Math.floor(Math.random() * range) + minImg;
  if (nextNum === currentSpeedyImage && range > 1) {
    nextNum = minImg + ((nextNum - minImg + 1) % range);
  }
  currentSpeedyImage = nextNum;

  const imgEl = document.getElementById("speedyCardImage");
  const countdownEl = document.getElementById("speedyCountdown");
  const startHint = document.getElementById("speedyStartHint");

  countdownEl.style.display = "none";
  if (startHint) startHint.style.display = "none";
  imgEl.src = `${nextNum}.png`;
  imgEl.alt = `Image ${nextNum}`;
  imgEl.style.display = "block";
}

function startThreeSecondCountdown() {
  clearSpeedyCountdown();
  clearDuoMode();
  isSpeedyWaiting = true;
  speedyCountdownValue = 3;
  renderSpeedyPlayers();

  const imgEl = document.getElementById("speedyCardImage");
  const countdownEl = document.getElementById("speedyCountdown");
  const startHint = document.getElementById("speedyStartHint");
  const startBtn = document.getElementById("speedyStartBtn");

  if (startHint) startHint.style.display = "none";
  if (speedyPlayerCount === 4 && startBtn) {
    startBtn.disabled = true;
  }

  imgEl.style.display = "none";
  countdownEl.style.display = "flex";
  countdownEl.textContent = String(speedyCountdownValue);

  speedyCountdownInterval = setInterval(() => {
    speedyCountdownValue--;
    if (speedyCountdownValue > 0) {
      countdownEl.textContent = String(speedyCountdownValue);
    } else {
      clearSpeedyCountdown();

      // 1 fois sur 9 en mode 4 joueurs : déclenche le mode Duo spécial (images > 31, chrono 10s)
      if (speedyPlayerCount === 4 && speedyMaxImage > 31 && Math.floor(Math.random() * 9) === 0) {
        startDuoSpecialEvent();
        return;
      }

      showRandomSpeedyImageNow(1, speedyMaxImage);
      if (speedyPlayerCount === 4 && startBtn) {
        startBtn.disabled = false;
        startBtn.textContent = "Image suivante";
      }
      renderSpeedyPlayers();
    }
  }, 1000);
}

function startDuoSpecialEvent() {
  isDuoMode = true;
  duoStep = 0;

  // Mélange aléatoire des 4 joueurs [0, 1, 2, 3] pour former 2 paires aléatoires
  const shuffled = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
  duoPairs = [
    [shuffled[0], shuffled[1]].sort((a, b) => a - b),
    [shuffled[2], shuffled[3]].sort((a, b) => a - b)
  ];

  const startBtn = document.getElementById("speedyStartBtn");
  if (startBtn) {
    startBtn.disabled = true;
    startBtn.textContent = "Duo en cours...";
  }

  runDuoTurn();
}

function runDuoTurn() {
  if (duoTimerInterval) {
    clearInterval(duoTimerInterval);
    duoTimerInterval = null;
  }

  const pair = duoPairs[duoStep];
  duoTimerValue = 10;

  // Image au-dessus de 31 (donc 32 à speedyMaxImage)
  showRandomSpeedyImageNow(32, speedyMaxImage);
  updateDuoBanner(pair);
  renderSpeedyPlayers();

  duoTimerInterval = setInterval(() => {
    duoTimerValue--;
    if (duoTimerValue > 0) {
      updateDuoBanner(pair);
    } else {
      clearInterval(duoTimerInterval);
      duoTimerInterval = null;

      if (duoStep === 0) {
        // Passe immédiatement aux 2 autres joueurs
        duoStep = 1;
        runDuoTurn();
      } else {
        // Fin du tour duo des 2 équipes, retour au mode normal
        clearDuoMode();
        const startBtn = document.getElementById("speedyStartBtn");
        if (startBtn) {
          startBtn.disabled = false;
          startBtn.textContent = "Image suivante";
        }
        renderSpeedyPlayers();
      }
    }
  }, 1000);
}

function updateDuoBanner(pair) {
  const banner = document.getElementById("speedyDuoBanner");
  if (!banner) return;
  banner.style.display = "block";
  banner.textContent = `DUO : J${pair[0] + 1} + J${pair[1] + 1} — ${duoTimerValue}s`;
}

function triggerSpeedy4Image() {
  if (isSpeedyWaiting || isDuoMode) return;
  startThreeSecondCountdown();
}

function awardPointTo(playerIndex) {
  if (speedyPlayerCount === 4) {
    speedyScores[playerIndex]++;
    renderSpeedyPlayers();
    return;
  }

  if (isSpeedyWaiting) return;
  speedyScores[playerIndex]++;
  startThreeSecondCountdown();
}

function awardDuoPoint(pair) {
  speedyScores[pair[0]]++;
  speedyScores[pair[1]]++;
  renderSpeedyPlayers();
}

function renderSpeedyPlayers() {
  const listEl = document.getElementById("speedyPlayersList");
  listEl.innerHTML = "";

  // Affichage assemblé pendant le mode Duo spécial
  if (speedyPlayerCount === 4 && isDuoMode) {
    const activePair = duoPairs[duoStep];
    const otherPair = duoPairs[duoStep === 0 ? 1 : 0];

    [activePair, otherPair].forEach((pair, idx) => {
      const isCurrentActive = idx === 0;
      const p1 = pair[0];
      const p2 = pair[1];
      const label = `J${p1 + 1} + J${p2 + 1}`;
      const ptsText = `${speedyScores[p1]} / ${speedyScores[p2]}`;

      const row = document.createElement("div");
      row.className = "speedy-player-row" + (isCurrentActive ? " duo-active" : " duo-waiting");

      const info = document.createElement("div");
      info.className = "speedy-player-info";
      info.innerHTML = `<strong>${label}</strong><span>${ptsText}</span>`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "speedy-point-btn";
      btn.textContent = "+1";
      btn.disabled = !isCurrentActive;
      btn.onclick = () => awardDuoPoint(pair);

      row.appendChild(info);
      row.appendChild(btn);
      listEl.appendChild(row);
    });
    return;
  }

  for (let i = 0; i < speedyPlayerCount; i++) {
    const label = `J${i + 1}`;
    const fullLabel = `Joueur ${i + 1}`;
    const pts = speedyScores[i] || 0;

    const row = document.createElement("div");
    row.className = "speedy-player-row";

    const info = document.createElement("div");
    info.className = "speedy-player-info";
    info.innerHTML = `<strong title="${fullLabel}">${label}</strong><span>${pts}</span>`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "speedy-point-btn";
    btn.textContent = "+1";
    btn.disabled = speedyPlayerCount !== 4 && isSpeedyWaiting;
    btn.onclick = () => awardPointTo(i);

    row.appendChild(info);
    row.appendChild(btn);
    listEl.appendChild(row);
  }
}

/**************************
- AUTRES (PDF / TOURNOI)
 **************************/
function openPDF() { window.open("regles.pdf", "_blank"); }

function startTournament() {
  let num = parseInt(prompt("Nombre de joueurs (3 à 8) ?"));
  if (isNaN(num) || num < 3 || num > 8) return alert("Nombre invalide");
  tournamentPlayers = [];
  for (let i = 0; i < num; i++) tournamentPlayers.push(prompt("Nom joueur " + (i + 1)));
  tournamentPlayers.sort(() => Math.random() - 0.5);
  if (tournamentPlayers.length % 2 === 1) tournamentPlayers.unshift(tournamentPlayers.pop());
  generateBracket(tournamentPlayers);
}

function generateBracket(players) {
  goTo("tournament");
  tournamentRounds = [];
  let firstRound = [];
  for (let i = 0; i < players.length; i += 2) firstRound.push([players[i], players[i + 1] || ""]);
  tournamentRounds.push(firstRound);
  let matches = firstRound.length;
  while (matches > 1) {
    matches = Math.ceil(matches / 2);
    let round = [];
    for (let i = 0; i < matches; i++) round.push(["", ""]);
    tournamentRounds.push(round);
  }
  renderBracket();
}

function renderBracket() {
  const container = document.getElementById("tournamentBracket");
  container.innerHTML = "";
  tournamentRounds.forEach((round, rIdx) => {
    const roundDiv = document.createElement("div");
    roundDiv.className = "round";
    round.forEach((match, mIdx) => {
      const matchDiv = document.createElement("div");
      matchDiv.className = "match";
      match.forEach((team, tIdx) => {
        const teamDiv = document.createElement("div");
        teamDiv.className = "team";
        teamDiv.textContent = team || "—";
        teamDiv.onclick = () => selectWinner(rIdx, mIdx, tIdx);
        matchDiv.appendChild(teamDiv);
      });
      roundDiv.appendChild(matchDiv);
    });
    container.appendChild(roundDiv);
  });
}

function selectWinner(rIdx, mIdx, tIdx) {
  const winner = tournamentRounds[rIdx][mIdx][tIdx];
  if (!winner || rIdx + 1 >= tournamentRounds.length) {
    if (winner) alert("Vainqueur du tournoi : " + winner);
    return;
  }
  tournamentRounds[rIdx + 1][Math.floor(mIdx / 2)][mIdx % 2] = winner;
  renderBracket();
}