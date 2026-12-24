const teams = [
  ["Texas","TEX","#bf5700","#fff"],["Oklahoma","OU","#841617","#fdfdfd"],
  ["Notre Dame","ND","#0c2340","#c99700"],["Tennessee","TENN","#ff8200","#fff"],
  ["Ohio State","OSU","#ba0c2f","#fff"],["Alabama","ALA","#9e1b32","#fff"],
  ["LSU","LSU","#461d7c","#fdd023"],["Penn State","PSU","#1e407c","#fff"],
  ["Utah","UTAH","#cc0000","#fff"],["Michigan","MICH","#00274c","#ffcb05"],
  ["Miami","MIA","#f47321","#00843d"],["Florida","FLA","#0021a5","#fa4616"],
  ["Florida State","FSU","#782f40","#ceb888"],["Iowa","IOWA","#000","#ffcd00"],
  ["Texas Tech","TTU","#cc0000","#000"],["Texas A&M","A&M","#500000","#fff"],
  ["Georgia","UGA","#ba0c2f","#000"],["Auburn","AUB","#0c2340","#e87722"],
  ["Oregon","ORE","#154733","#fee11a"],["Boise State","BSU","#0033a0","#d64309"],
  ["Indiana","IU","#990000","#eee"],["SMU","SMU","#c8102e","#0033a0"],
  ["Clemson","CLEM","#f56600","#522d80"],["UCLA","UCLA","#2774ae","#ffd100"],
  ["Michigan State","MSU","#18453b","#fff"],["Wisconsin","WISC","#c5050c","#fff"],
  ["BYU","BYU","#002e5d","#fff"],["USC","USC","#990000","#ffcc00"],
  ["Cal","CAL","#003262","#fdb515"],["Stanford","STAN","#8c1515","#fff"],
  ["Nebraska","NEB","#e41c38","#fff"],["Arkansas","ARK","#9d2235","#fff"],
  ["UTSA","UTSA","#0c2340","#f15a22"],
  ["Arizona Cardinals","ARI","#97233f","#000"],["Atlanta Falcons","ATL","#a71930","#000"],
  ["Baltimore Ravens","BAL","#241773","#9e7c0c"],["Buffalo Bills","BUF","#00338d","#c60c30"],
  ["Carolina Panthers","CAR","#0085ca","#101820"],["Chicago Bears","CHI","#0b162a","#c83803"],
  ["Cincinnati Bengals","CIN","#fb4f14","#000"],["Cleveland Browns","CLE","#311d00","#ff3c00"],
  ["Dallas Cowboys","DAL","#041e42","#869397"],["Denver Broncos","DEN","#fb4f14","#002244"],
  ["Detroit Lions","DET","#0076b6","#b0b7bc"],["Green Bay Packers","GB","#203731","#ffb612"],
  ["Houston Texans","HOU","#03202f","#a71930"],["Indianapolis Colts","IND","#002c5f","#a2aaad"],
  ["Jacksonville Jaguars","JAX","#006778","#9f792c"],["Kansas City Chiefs","KC","#e31837","#ffb81c"],
  ["Las Vegas Raiders","LV","#000","#a5acaf"],["Los Angeles Chargers","LAC","#0080c6","#ffc20e"],
  ["Los Angeles Rams","LAR","#003594","#ffa300"],["Miami Dolphins","MIA","#008e97","#fc4c02"],
  ["Minnesota Vikings","MIN","#4f2683","#ffc62f"],["New England Patriots","NE","#002244","#c60c30"],
  ["New Orleans Saints","NO","#d3bc8d","#000"],["New York Giants","NYG","#0b2265","#a71930"],
  ["New York Jets","NYJ","#125740","#fff"],["Philadelphia Eagles","PHI","#004c54","#a5acaf"],
  ["Pittsburgh Steelers","PIT","#ffb612","#101820"],["San Francisco 49ers","SF","#aa0000","#b3995d"],
  ["Seattle Seahawks","SEA","#002244","#69be28"],["Tampa Bay Buccaneers","TB","#d50a0a","#34302b"],
  ["Tennessee Titans","TEN","#0c2340","#4b92db"],["Washington Commanders","WAS","#5a1414","#ffb612"],
  ["Birmingham Stallions","BHAM","#6a1b9a","#b0a7a3"],["DC Defenders","DC","#e4002b","#101820"],
  ["Houston Roughnecks","HOU","#a6192e","#c5d9e7"],["Memphis Showboats","MEM","#bf0a30","#0c2340"],
  ["Michigan Panthers","MICH","#8b5a2b","#ffd100"],["Arlington Renegades","ARL","#0033a0","#c8102e"],
  ["St Louis Battlehawks","STL","#00539b","#c0c0c0"],["San Antonio Brahmas","SA","#111","#e4002b"]
];

const $ = selector => document.querySelector(selector);
const teamSelect = $("#teamSelect");
const cpuSelect = $("#cpuSelect");
const teamGroups = [["COLLEGE",0,33],["NFL",33,65],["UFL",65,teams.length]];
for (const [label, start, end] of teamGroups) {
  for (const select of [teamSelect, cpuSelect]) {
    const group = document.createElement("optgroup");
    group.label = label;
    for (let i = start; i < end; i++) group.append(new Option(teams[i][0], i));
    select.add(group);
  }
}
teamSelect.value = "0";
cpuSelect.value = "1";

const canvas = $("#field");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = true;
const menu = $("#menu");
const gameScreen = $("#game");
const toast = $("#toast");
const fieldWidth = canvas.width;
const fieldHeight = canvas.height;
const fieldLeft = 76;
const fieldRight = fieldWidth - 76;
const yardWidth = (fieldRight - fieldLeft) / 100;
const sidelineTop = 140;
const sidelineBottom = fieldHeight - 80;
const middleY = (sidelineTop + sidelineBottom) / 2;
const stadiumLayer = document.createElement("canvas");
stadiumLayer.width = fieldWidth;
stadiumLayer.height = fieldHeight;
const stadiumCtx = stadiumLayer.getContext("2d");
drawStadiumLayer(stadiumCtx);
const keys = new Set();
const receivers = [];
const defenders = [];

let home = 0, away = 1, homeScore = 0, awayScore = 0;
let quarter = 1, timeRemaining = 300, playClock = 25;
let ballSpot = 25, down = 1, yardsToGo = 10, possession = "home";
let running = false, paused = false, playActive = false;
let quarterback = { x: fieldLeft + ballSpot * yardWidth, y: middleY };
let passBall = null, dragging = false, dragStart = null, dragPoint = null;
let snapStartedAt = 0, playStartSpot = 25, lastFrame = 0, clockAccumulator = 0, cpuTimeout = 0, touchdownUntil = 0;
let soundOn = true, nflMatchup = false;
let targetReceiverIndex = 0;

const teamName = id => teams[id][0];
const teamAbbr = id => teams[id][1];
const teamColor = id => teams[id][2];
const currentTeam = () => possession === "home" ? home : away;
const opponentTeam = () => possession === "home" ? away : home;
const fieldX = spot => fieldLeft + spot * yardWidth;
const formatClock = seconds => `${String(Math.floor(seconds / 60)).padStart(2,"0")}:${String(seconds % 60).padStart(2,"0")}`;
const ordinal = value => ["1ST","2ND","3RD","4TH"][value - 1] || "4TH";

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => { toast.hidden = true; }, 1600);
}

function beep(frequency = 180, duration = .08) {
  if (!soundOn) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const audio = beep.audio || (beep.audio = new AudioContext());
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = frequency;
    gain.gain.value = .025;
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + duration);
  } catch {}
}

$("#soundButton").addEventListener("click", event => {
  soundOn = !soundOn;
  event.currentTarget.textContent = `SOUND: ${soundOn ? "ON" : "OFF"}`;
});
const scorebugStyles = ["classic", "wide", "light"];
let scorebugStyleIndex = 0;
const scoreboard = $(".scoreboard");
const scorebugButton = $("#scorebugButton");
$("#scorebugButton").addEventListener("click", event => {
  scoreboard.classList.remove(`bug-${scorebugStyles[scorebugStyleIndex]}`);
  scorebugStyleIndex = (scorebugStyleIndex + 1) % scorebugStyles.length;
  scoreboard.classList.add(`bug-${scorebugStyles[scorebugStyleIndex]}`);
  event.currentTarget.textContent = `BUG: ${scorebugStyles[scorebugStyleIndex].toUpperCase()}`;
});
$("#playButton").addEventListener("click", startExhibition);
$("#pauseButton").addEventListener("click", togglePause);

function startExhibition() {
  home = Number(teamSelect.value);
  away = cpuSelect.value === teamSelect.value ? (home + 1) % teams.length : Number(cpuSelect.value);
  cpuSelect.value = String(away);
  nflMatchup = home >= 33 && home < 65 && away >= 33 && away < 65;
  scoreboard.classList.toggle("bug-nfl", nflMatchup);
  scorebugButton.disabled = nflMatchup;
  scorebugButton.textContent = nflMatchup ? "BUG: NFL" : `BUG: ${scorebugStyles[scorebugStyleIndex].toUpperCase()}`;
  homeScore = 0;
  awayScore = 0;
  quarter = 1;
  timeRemaining = 300;
  playClock = 25;
  possession = "home";
  ballSpot = 25;
  down = 1;
  yardsToGo = 10;
  running = true;
  paused = false;
  playActive = false;
  menu.hidden = true;
  gameScreen.hidden = false;
  $("#pauseOverlay").hidden = true;
  setTeamStyles();
  updateScorebug();
  setTimeout(startSnap, 700);
  lastFrame = performance.now();
  requestAnimationFrame(gameLoop);
  showToast(`${teamName(home)} vs ${teamName(away)} · EXHIBITION`);
}

function setTeamStyles() {
  $(".home-team").style.backgroundColor = teamColor(home);
  $(".away-team").style.backgroundColor = teamColor(away);
}

function updateScorebug() {
  $("#homeTeamName").textContent = teamName(home).toUpperCase();
  $("#awayTeamName").textContent = teamName(away).toUpperCase();
  $("#homeLogo").textContent = teamAbbr(home);
  $("#awayLogo").textContent = teamAbbr(away);
  $("#homeLogo").style.backgroundColor = teams[home][3];
  $("#awayLogo").style.backgroundColor = teams[away][3];
  $("#homeLogo").style.color = teamColor(home);
  $("#awayLogo").style.color = teamColor(away);
  $("#homeAbbr").textContent = teamAbbr(home);
  $("#awayAbbr").textContent = teamAbbr(away);
  $("#homeScore").textContent = homeScore;
  $("#awayScore").textContent = awayScore;
  $("#quarter").textContent = `${ordinal(quarter)} QTR`;
  $("#clock").textContent = formatClock(timeRemaining);
  $("#playClock").textContent = `PLAY CLOCK ${String(playClock).padStart(2,"0")}`;
  $("#nflPlayClock").textContent = `PLAY CLOCK ${String(playClock).padStart(2,"0")}`;
  $("#possession").textContent = `${teamAbbr(currentTeam())} BALL`;
  $("#homePossession").classList.toggle("active", possession === "home");
  $("#awayPossession").classList.toggle("active", possession === "away");
  $("#bugDown").textContent = `${ordinal(down)} & ${yardsToGo}`;
  $("#nflDown").textContent = `${ordinal(down)} & ${yardsToGo}`;
  const spot = possession === "home" ? ballSpot : 100 - ballSpot;
  $("#fieldPosition").textContent = `${teamAbbr(currentTeam())} ${spot < 50 ? "OWN" : "OPP"} ${Math.round(spot < 50 ? spot : 100 - spot)}`;
}

function startSnap() {
  if (!running || paused || possession !== "home" || performance.now() < touchdownUntil) return;
  playActive = true;
  playClock = 25;
  const direction = possession === "home" ? 1 : -1;
  const scrimmageX = fieldX(ballSpot);
  playStartSpot = ballSpot;
  quarterback = { x: scrimmageX - direction * 34, y: middleY };
  targetReceiverIndex = 0;
  receivers.length = 0;
  defenders.length = 0;
  const routeOffsets = [-140,-70,0,70,140];
  for (let i = 0; i < 5; i++) {
    receivers.push({
      x: scrimmageX - direction * (20 + (i % 2) * 32),
      y: middleY + routeOffsets[i],
      route: i,
      speed: 38 + Math.random() * 10,
      phase: Math.random() * Math.PI * 2
    });
    defenders.push({
      x: scrimmageX + direction * (100 + (i % 2) * 18),
      y: middleY + routeOffsets[i] * .9,
      speed: 23 + Math.random() * 8,
      phase: i
    });
  }
  snapStartedAt = performance.now();
  passBall = null;
  dragging = false;
  showToast("SNAP! MOVE · FIND A RECEIVER");
  updateScorebug();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height
  };
}

canvas.addEventListener("pointerdown", event => {
  if (!running || paused || !playActive || possession !== "home" || passBall) return;
  const point = canvasPoint(event);
  if (Math.hypot(point.x - quarterback.x, point.y - quarterback.y) > 65) return;
  dragging = true;
  dragStart = { ...quarterback };
  dragPoint = point;
  canvas.setPointerCapture(event.pointerId);
  event.preventDefault();
});
canvas.addEventListener("pointermove", event => {
  if (dragging) dragPoint = canvasPoint(event);
});
canvas.addEventListener("pointerup", event => {
  if (!dragging) return;
  const target = canvasPoint(event);
  dragging = false;
  if (Math.hypot(target.x - dragStart.x, target.y - dragStart.y) > 60) throwPass(target);
});
canvas.addEventListener("pointercancel", () => { dragging = false; });

document.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(key)) event.preventDefault();
  keys.add(key);
  if (key === "p") togglePause();
  if (!playActive || paused || possession !== "home" || event.repeat) return;
  if (key === "q" || key === "e") {
    const step = key === "e" ? 1 : -1;
    targetReceiverIndex = (targetReceiverIndex + step + receivers.length) % receivers.length;
  } else if (key >= "1" && key <= "5") {
    targetReceiverIndex = Number(key) - 1;
  } else if (key === " " && !passBall) {
    throwToSelectedReceiver();
  }
});
document.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());

function throwPass(target) {
  if (!playActive || passBall || possession !== "home") return;
  passBall = { x: quarterback.x, y: quarterback.y, target, progress: 0 };
  dragging = false;
  beep(300, .09);
  showToast("PASS IN THE AIR");
}

function throwToSelectedReceiver() {
  const receiver = receivers[targetReceiverIndex];
  if (!receiver) return;
  const lead = possession === "home" ? 35 : -35;
  throwPass({ x: receiver.x + lead, y: receiver.y });
}

function gameLoop(now) {
  if (!running) return;
  const dt = Math.min((now - lastFrame) / 1000, .05);
  lastFrame = now;
  if (!paused && now >= touchdownUntil) {
    clockAccumulator += dt;
    while (clockAccumulator >= 1) {
      clockAccumulator--;
      tickClock();
    }
    if (playActive && possession === "home") updatePlay(dt, now);
    if (possession === "away" && !playActive && cpuTimeout > 0) {
      cpuTimeout -= dt;
      if (cpuTimeout <= 0) runCpuPlay();
    }
  }
  drawField();
  requestAnimationFrame(gameLoop);
}

function tickClock() {
  if (!running || paused) return;
  if (timeRemaining > 0) timeRemaining--;
  if (playClock > 0 && playActive) playClock--;
  if (timeRemaining === 0) {
    quarter++;
    if (quarter > 4) {
      if (homeScore !== awayScore) {
        finishGame();
        return;
      }
      quarter = 4;
      timeRemaining = 300;
      showToast("OVERTIME · NEXT SCORE WINS");
    } else {
      timeRemaining = 300;
      showToast(`${ordinal(quarter - 1)} QUARTER COMPLETE`);
    }
    playActive = false;
    if (possession === "home") setTimeout(startSnap, 900);
    else cpuTimeout = 2;
  }
  updateScorebug();
}

function updatePlay(dt, now) {
  const direction = possession === "home" ? 1 : -1;
  const dx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  const dy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  const magnitude = Math.hypot(dx, dy) || 1;
  const speed = 110;
  if (!passBall) {
    quarterback.x = clamp(quarterback.x + dx / magnitude * speed * dt, fieldLeft + 16, fieldRight - 16);
    quarterback.y = clamp(quarterback.y + dy / magnitude * speed * dt, sidelineTop + 18, sidelineBottom - 18);
  }

  for (const receiver of receivers) {
    receiver.phase += dt;
    receiver.x += direction * receiver.speed * dt;
    receiver.y += Math.sin(receiver.phase * 1.5) * 22 * dt;
    receiver.y = clamp(receiver.y, sidelineTop + 20, sidelineBottom - 20);
  }
  for (const defender of defenders) {
    const target = passBall ? passBall.target : quarterback;
    const length = Math.hypot(target.x - defender.x, target.y - defender.y) || 1;
    defender.x += (target.x - defender.x) / length * defender.speed * dt;
    defender.y += (target.y - defender.y) / length * defender.speed * dt;
    if (!passBall && Math.hypot(quarterback.x - defender.x, quarterback.y - defender.y) < 27) {
      endPlay("TACKLED");
      return;
    }
  }

  if (passBall) {
    passBall.progress += dt / .8;
    const p = Math.min(passBall.progress, 1);
    passBall.x += (passBall.target.x - passBall.x) * Math.min(dt * 4, 1);
    passBall.y += (passBall.target.y - passBall.y) * Math.min(dt * 4, 1);
    if (p >= 1) finishPass();
  } else {
    const currentSpot = (quarterback.x - fieldLeft) / yardWidth;
    if (direction === 1 && currentSpot >= 100 || direction === -1 && currentSpot <= 0) {
      scoreTouchdown(possession);
      return;
    }
    if (now - snapStartedAt > 9000) {
      endPlay("PLAY DEAD");
      return;
    }
    updateScorebug();
  }
}

function finishPass() {
  const closestReceiver = receivers.reduce((best, receiver) =>
    Math.hypot(receiver.x - passBall.target.x, receiver.y - passBall.target.y) <
    Math.hypot(best.x - passBall.target.x, best.y - passBall.target.y) ? receiver : best
  );
  const separation = Math.min(...defenders.map(defender => Math.hypot(defender.x - passBall.target.x, defender.y - passBall.target.y)));
  const distance = Math.hypot(closestReceiver.x - passBall.target.x, closestReceiver.y - passBall.target.y);
  const caught = distance < 95 && separation > 24 && Math.random() < .9;
  if (caught) {
    const direction = possession === "home" ? 1 : -1;
    const newSpot = Math.round((closestReceiver.x - fieldLeft) / yardWidth);
    const yards = Math.round((newSpot - playStartSpot) * direction);
    passBall = null;
    quarterback.x = closestReceiver.x;
    quarterback.y = closestReceiver.y;
    if (direction === 1 && newSpot >= 100 || direction === -1 && newSpot <= 0) scoreTouchdown(possession);
    else {
      ballSpot = clamp(newSpot, 1, 99);
      endPlay("COMPLETE", yards, true);
    }
  } else {
    passBall = null;
    endPlay(separation < 28 ? "INTERCEPTED" : "INCOMPLETE", 0, false, separation < 28);
  }
}

function endPlay(message, knownYards = null, advanceBall = false, interception = false) {
  if (!playActive) return;
  const oldSpot = playStartSpot;
  if (advanceBall) {
    ballSpot = clamp(Math.round((quarterback.x - fieldLeft) / yardWidth), 1, 99);
  } else if (knownYards === null) {
    const yards = Math.round((quarterback.x - (fieldLeft + oldSpot * yardWidth)) / yardWidth);
    ballSpot = clamp(oldSpot + yards, 1, 99);
  }
  const gain = ballSpot - oldSpot;
  const offenseYards = possession === "home" ? gain : -gain;
  playActive = false;
  playClock = 25;
  passBall = null;
  quarterback.x = fieldX(ballSpot) - (possession === "home" ? 28 : -28);
  if (interception) {
    possession = "away";
    down = 1;
    yardsToGo = 10;
    ballSpot = clamp(ballSpot, 1, 99);
    showToast("INTERCEPTION · CPU BALL");
    cpuTimeout = 2;
  } else {
    const gained = knownYards === null ? offenseYards : knownYards;
    if (message === "INCOMPLETE") {
      down++;
    } else if (gained >= yardsToGo) {
      down = 1;
      yardsToGo = Math.min(10, possession === "home" ? 100 - ballSpot : ballSpot);
    } else {
      down++;
      yardsToGo -= gained;
    }
    if (down > 4) {
      possession = possession === "home" ? "away" : "home";
      down = 1;
      yardsToGo = 10;
      showToast("TURNOVER ON DOWNS");
      cpuTimeout = 2;
    } else {
      showToast(`${message}${message === "COMPLETE" || message === "TACKLED" ? ` · ${gained >= 0 ? "+" : ""}${gained} YDS` : ""}`);
      if (possession === "away") cpuTimeout = 2;
      else setTimeout(startSnap, 1000);
    }
  }
  updateScorebug();
}

function runCpuPlay() {
  if (!running || paused || possession !== "away") return;
  playActive = true;
  const outcome = Math.random();
  if (outcome < .055) {
    possession = "home";
    down = 1;
    yardsToGo = 10;
    showToast("CPU TURNOVER · HOME BALL");
  } else if (outcome < .25) {
    showToast("CPU PASS INCOMPLETE");
    advanceCpuDown(0);
  } else {
    const gain = Math.round(Math.random() * 12 - (down === 3 ? 1 : 0));
    ballSpot = clamp(ballSpot - gain, 1, 99);
    if (ballSpot <= 1) {
      scoreTouchdown("away");
      return;
    }
    if (gain >= yardsToGo) {
      down = 1;
      yardsToGo = Math.min(10, ballSpot);
      showToast("CPU FIRST DOWN");
    } else {
      advanceCpuDown(gain);
      showToast(`CPU RUN · ${gain} YDS`);
    }
  }
  playActive = false;
  if (possession === "home") setTimeout(startSnap, 900);
  else cpuTimeout = 2.2;
  updateScorebug();
}

function advanceCpuDown(gain) {
  down++;
  yardsToGo = Math.max(1, yardsToGo - gain);
  if (down > 4) {
    possession = "home";
    down = 1;
    yardsToGo = 10;
    ballSpot = clamp(ballSpot, 1, 99);
    showToast("TURNOVER ON DOWNS · HOME BALL");
  }
}

function scoreTouchdown(team) {
  if (team === "home") homeScore += 7;
  else awayScore += 7;
  const scoringTeam = team === "home" ? home : away;
  $("#touchdownLogo").textContent = teamAbbr(scoringTeam);
  $("#touchdownLogo").style.backgroundColor = teams[scoringTeam][3];
  $("#touchdownLogo").style.color = teamColor(scoringTeam);
  for (const [selector, teamId] of [["#nflTouchdownHomeLogo", home], ["#nflTouchdownAwayLogo", away]]) {
    const badge = $(selector);
    badge.textContent = teamAbbr(teamId);
    badge.style.backgroundColor = teams[teamId][3];
    badge.style.color = teamColor(teamId);
    badge.classList.toggle("scoring", teamId === scoringTeam);
  }
  $("#touchdownDetails").textContent = `${teamName(scoringTeam).toUpperCase()} · 7 POINTS`;
  $("#touchdownOverlay").classList.toggle("nfl-touchdown", nflMatchup);
  $("#touchdownOverlay").hidden = false;
  toast.hidden = true;
  touchdownUntil = performance.now() + 3000;
  setTimeout(() => { $("#touchdownOverlay").hidden = true; }, 3000);
  beep(440, .22);
  possession = team === "home" ? "away" : "home";
  ballSpot = possession === "home" ? 25 : 75;
  down = 1;
  yardsToGo = 10;
  playActive = false;
  if (possession === "home") setTimeout(startSnap, 3100);
  else cpuTimeout = 3;
  updateScorebug();
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  $("#pauseOverlay").hidden = !paused;
  $("#pauseButton").textContent = paused ? "▶ RESUME" : "Ⅱ PAUSE";
}

function finishGame() {
  running = false;
  const result = homeScore === awayScore ? "TIE GAME" : `${teamAbbr(homeScore > awayScore ? home : away)} WINS`;
  showToast(`FINAL · ${result}`);
  setTimeout(() => {
    gameScreen.hidden = true;
    menu.hidden = false;
  }, 2200);
}

function drawField() {
  const w = fieldWidth, h = fieldHeight;
  ctx.drawImage(stadiumLayer, 0, 0);
  ctx.fillStyle = "#398b36";
  ctx.fillRect(0, sidelineTop, w, sidelineBottom - sidelineTop);
  ctx.fillStyle = "#1a5538";
  for (let x = 0; x < w; x += 112) ctx.fillRect(x, sidelineTop, 56, sidelineBottom - sidelineTop);
  const endZoneWidth = 5 * yardWidth;
  ctx.fillStyle = teamColor(home);
  ctx.fillRect(fieldLeft, sidelineTop, endZoneWidth, sidelineBottom - sidelineTop);
  ctx.fillStyle = teamColor(away);
  ctx.fillRect(fieldRight - endZoneWidth, sidelineTop, endZoneWidth, sidelineBottom - sidelineTop);
  ctx.strokeStyle = "rgba(255,255,255,.82)";
  ctx.lineWidth = 3;
  ctx.strokeRect(fieldLeft, sidelineTop, fieldRight - fieldLeft, sidelineBottom - sidelineTop);
  ctx.fillStyle = "rgba(255,255,255,.52)";
  ctx.font = "900 14px Arial";
  ctx.textAlign = "center";
  for (let yard = 10; yard < 100; yard += 5) {
    const x = fieldX(yard);
    ctx.fillRect(x - (yard % 10 === 0 ? 2 : 1), sidelineTop, yard % 10 === 0 ? 4 : 2, sidelineBottom - sidelineTop);
    if (yard % 10 === 0 && yard !== 50) {
      const label = yard < 50 ? yard : 100 - yard;
      ctx.fillStyle = "rgba(255,255,255,.66)";
      ctx.fillText(String(label), x, sidelineTop + 34);
      ctx.fillText(String(label), x, sidelineBottom - 20);
      ctx.fillStyle = "rgba(255,255,255,.52)";
    }
    for (let y = sidelineTop + 30; y < sidelineBottom - 22; y += 14) ctx.fillRect(x - 2, y, 4, 2);
  }
  ctx.fillStyle = "rgba(255,255,255,.48)";
  ctx.fillRect(fieldX(50) - 2, sidelineTop, 4, sidelineBottom - sidelineTop);
  ctx.save();
  ctx.translate(fieldX(50), middleY);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "rgba(255,255,255,.13)";
  ctx.font = "900 50px Arial";
  ctx.fillText("CFL 27", 0, 16);
  ctx.restore();

  const scrimmage = fieldX(ballSpot);
  const direction = possession === "home" ? 1 : -1;
  const firstDown = fieldX(clamp(ballSpot + direction * yardsToGo, 0, 100));
  ctx.fillStyle = "#f4d24b";
  ctx.fillRect(firstDown - 2, sidelineTop, 5, sidelineBottom - sidelineTop);
  ctx.fillStyle = "#57b5ef";
  ctx.fillRect(scrimmage - 2, sidelineTop, 3, sidelineBottom - sidelineTop);
  ctx.fillStyle = "#f4f0e2";
  ctx.fillRect(scrimmage - 2, middleY - 5, 5, 11);

  if (possession === "home" && playActive) {
    receivers.forEach((receiver, i) => drawPlayer(receiver.x, receiver.y, teamColor(home), `R${i + 1}`, false, i === targetReceiverIndex));
    defenders.forEach((defender, i) => drawPlayer(defender.x, defender.y, teamColor(away), `D${i + 1}`, false));
    drawPlayer(quarterback.x, quarterback.y, teamColor(home), "QB", true);
    if (!passBall) drawFootball(quarterback.x + 19, quarterback.y - 3, .7);
    if (!passBall && receivers[targetReceiverIndex]) drawArrowLine(quarterback, receivers[targetReceiverIndex], "#ffe500", 6);
    if (dragging && dragPoint) drawAimLine(dragStart, dragPoint);
    if (passBall) drawFootball(passBall.x, passBall.y, 1.5);
  } else {
    drawPlayer(fieldX(ballSpot), middleY, teamColor(possession === "home" ? home : away), "BALL", true);
  }
  ctx.fillStyle = "#0e1928";
  ctx.fillRect(0, h - 26, w, 26);
  ctx.fillStyle = "#d9e3e8";
  ctx.font = "900 11px Arial";
  ctx.textAlign = "left";
  ctx.fillText(`${teamName(home).toUpperCase()}  VS  ${teamName(away).toUpperCase()}  ·  CFL 27 EXHIBITION`, 14, h - 9);
}

function drawPlayer(x, y, color, label, user, selected = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(0,0,0,.3)";
  ctx.fillRect(-15, 30, 30, 5);
  const stride = playActive ? Math.round(Math.sin(performance.now() / 95 + x * .03) * 4) : 0;

  ctx.fillStyle = "#17202a";
  ctx.fillRect(-10 + stride, 19, 8, 14);
  ctx.fillRect(2 - stride, 19, 8, 14);
  ctx.fillStyle = "#edece4";
  ctx.fillRect(-9 + stride, 19, 6, 12);
  ctx.fillRect(3 - stride, 19, 6, 12);
  ctx.fillStyle = color;
  ctx.fillRect(-10 + stride, 25, 7, 5);
  ctx.fillRect(3 - stride, 25, 7, 5);
  ctx.fillStyle = "#101820";
  ctx.fillRect(-11 + stride, 31, 10, 4);
  ctx.fillRect(2 - stride, 31, 10, 4);

  ctx.fillStyle = "#101820";
  ctx.fillRect(-16, -12, 32, 18);
  ctx.fillRect(-20, -8 + Math.round(stride * .3), 8, 18);
  ctx.fillRect(12, -8 - Math.round(stride * .3), 8, 18);
  ctx.fillStyle = color;
  ctx.fillRect(-13, -10, 26, 19);
  ctx.fillRect(-18, -6 + Math.round(stride * .3), 6, 13);
  ctx.fillRect(12, -6 - Math.round(stride * .3), 6, 13);
  ctx.fillStyle = "#d7a982";
  ctx.fillRect(-19, 6 + Math.round(stride * .3), 7, 5);
  ctx.fillRect(12, 6 - Math.round(stride * .3), 7, 5);

  ctx.fillStyle = "#101820";
  ctx.fillRect(-11, -30, 22, 16);
  ctx.fillStyle = color;
  ctx.fillRect(-9, -28, 18, 12);
  ctx.fillStyle = "#d7a982";
  ctx.fillRect(-5, -19, 10, 5);
  ctx.fillStyle = "#f4f0e2";
  ctx.fillRect(-9, -22, 18, 3);
  ctx.fillStyle = "#101820";
  ctx.fillRect(6, -23, 8, 3);

  if (selected) {
    ctx.strokeStyle = "#ffe500";
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#101820";
    ctx.beginPath();
    ctx.moveTo(-9, -41);
    ctx.lineTo(9, -41);
    ctx.lineTo(0, -30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffe500";
    ctx.beginPath();
    ctx.moveTo(-5, -39);
    ctx.lineTo(5, -39);
    ctx.lineTo(0, -33);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = color;
  if (user) {
    ctx.strokeStyle = "#fff2a8";
    ctx.lineWidth = 2;
    ctx.strokeRect(-15, -12, 30, 23);
  }
  ctx.fillStyle = "#fff";
  ctx.font = "900 7px monospace";
  ctx.textAlign = "center";
  ctx.fillText(label, 0, 2);
  ctx.restore();
}

function drawStadiumLayer(context) {
  const w = fieldWidth, h = fieldHeight;
  context.fillStyle = "#243248";
  context.fillRect(0, 0, w, h);

  context.fillStyle = "#33445d";
  context.fillRect(0, 0, w, 91);
  const crowdColors = ["#b92732","#e6bd38","#e9e5d7","#49365f","#29538c","#712e32","#d27e32"];
  for (let row = 0; row < 7; row++) {
    for (let seat = 0; seat < 128; seat++) {
      const x = seat * 10 + (row % 2) * 5;
      const y = 5 + row * 12;
      const shirt = crowdColors[(seat * 3 + row * 5 + (seat * row % 7)) % crowdColors.length];
      context.fillStyle = "#dab28d";
      context.fillRect(x + 3, y, 4, 4);
      context.fillStyle = shirt;
      context.fillRect(x + 1, y + 4, 8, 6);
      context.fillStyle = "#182333";
      context.fillRect(x + 2, y + 10, 3, 3);
      context.fillRect(x + 6, y + 10, 3, 3);
    }
  }
  context.fillStyle = "#172437";
  for (let x = 110; x < w; x += 210) {
    context.fillRect(x, 0, 18, 92);
    context.fillStyle = "#74829a";
    for (let step = 5; step < 90; step += 12) context.fillRect(x + 2, step, 14, 3);
    context.fillStyle = "#172437";
  }
  context.fillStyle = "#121d2c";
  context.fillRect(0, 91, w, 11);

  context.fillStyle = "#24663b";
  context.fillRect(0, 102, w, sidelineTop - 102);
  for (let x = 0; x < w; x += 56) {
    context.fillStyle = x % 112 === 0 ? "#52b7d5" : "#edc53c";
    context.fillRect(x + 5, 107, 30, 11);
    context.fillStyle = "#f0eee3";
    context.fillRect(x + 5, 125, 12, 3);
    context.fillRect(x + 24, 125, 12, 3);
  }
  drawSidelineCrowd(context, 116);

  context.fillStyle = "#286c3d";
  context.fillRect(0, sidelineBottom, w, h - sidelineBottom);
  context.fillStyle = "#f1ead4";
  context.fillRect(0, sidelineBottom, w, 4);
  context.fillStyle = "#e5bd31";
  context.fillRect(0, sidelineBottom + 18, w, 3);
  drawSidelineCrowd(context, sidelineBottom + 24);
}

function drawSidelineCrowd(context, y) {
  const shirtColors = ["#e8e5d9","#b62832","#edc83d","#244f7b","#262b35"];
  for (let i = 0; i < 54; i++) {
    const x = 8 + i * 24;
    const color = shirtColors[(i * 3) % shirtColors.length];
    context.fillStyle = "#d6ac85";
    context.fillRect(x + 4, y - 7, 5, 5);
    context.fillStyle = color;
    context.fillRect(x + 1, y - 2, 11, 12);
    context.fillStyle = "#17202a";
    context.fillRect(x + 2, y + 10, 4, 7);
    context.fillRect(x + 8, y + 10, 4, 7);
  }
}

function drawFootball(x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.5);
  ctx.fillStyle = "#8c4a26";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 10 * scale, 6 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawAimLine(from, to) {
  drawArrowLine(from, to, "#fff5b4", 4);
  drawFootball(to.x, to.y, .9);
}

function drawArrowLine(from, to, color, width) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const headLength = 17;
  ctx.save();
  ctx.setLineDash([9, 8]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - headLength * Math.cos(angle - Math.PI / 6), to.y - headLength * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(to.x - headLength * Math.cos(angle + Math.PI / 6), to.y - headLength * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
