// ============ GAME ENGINE ============
let currentLevel = 1, coins = parseInt(localStorage.getItem("coins")||"0");
let currentState = "q0", interval = null, isRunning = false, currentMode = "DFA";

// ===== DFA LEVEL DEFINITIONS =====
const DFA_LEVELS = {
  1: {
    desc: "DFA: Accepts the single character 'a'",
    alphabet: "a",
    states: [{id:"q0",x:120,y:200},{id:"q1",x:480,y:200}],
    transitions: { q0:{a:"q1"}, q1:{a:"q1"} },
    accept: ["q1"], start: "q0"
  },
  2: {
    desc: "DFA: Accepts the string 'ab'",
    alphabet: "ab",
    states: [{id:"q0",x:80,y:200},{id:"q1",x:300,y:200},{id:"q2",x:520,y:200}],
    transitions: { q0:{a:"q1",b:"q0"}, q1:{a:"q1",b:"q2"}, q2:{a:"q1",b:"q0"} },
    accept: ["q2"], start: "q0"
  },
  3: {
    desc: "DFA: Accepts strings ending with '01'",
    alphabet: "01",
    states: [{id:"q0",x:80,y:200},{id:"q1",x:300,y:200},{id:"q2",x:520,y:200}],
    transitions: { q0:{"0":"q1","1":"q0"}, q1:{"0":"q1","1":"q2"}, q2:{"0":"q1","1":"q0"} },
    accept: ["q2"], start: "q0"
  }
};

// ===== NFA LEVEL DEFINITIONS =====
const NFA_LEVELS = {
  1: {
    desc: "NFA: Accepts strings ending with 'a' (alphabet: a, b)",
    alphabet: "ab",
    states: [{id:"q0",x:120,y:200},{id:"q1",x:480,y:200}],
    transitions: { q0:{a:["q0","q1"],b:["q0"]}, q1:{a:[],b:[]} },
    accept: ["q1"], start: "q0"
  },
  2: {
    desc: "NFA: Accepts strings containing 'ab'",
    alphabet: "ab",
    states: [{id:"q0",x:80,y:200},{id:"q1",x:300,y:200},{id:"q2",x:520,y:200}],
    transitions: { q0:{a:["q0","q1"],b:["q0"]}, q1:{a:[],b:["q2"]}, q2:{a:["q2"],b:["q2"]} },
    accept: ["q2"], start: "q0"
  },
  3: {
    desc: "NFA: Accepts strings ending with '01' or '10'",
    alphabet: "01",
    states: [{id:"q0",x:60,y:200},{id:"q1",x:210,y:120},{id:"q2",x:380,y:120},{id:"q3",x:210,y:300},{id:"q4",x:380,y:300}],
    transitions: {
      q0:{"0":["q0","q1"],"1":["q0","q3"]},
      q1:{"0":[],"1":["q2"]}, q2:{"0":[],"1":[]},
      q3:{"0":["q4"],"1":[]}, q4:{"0":[],"1":[]}
    },
    accept: ["q2","q4"], start: "q0"
  }
};

document.addEventListener("DOMContentLoaded", () => {
  currentLevel = parseInt(localStorage.getItem("currentLevel")||"1");
  currentMode = localStorage.getItem("currentMode") || "DFA";
  document.getElementById("modeDisplay").textContent = `Mode: ${currentMode}`;
  document.getElementById("levelDisplay").textContent = `Level: ${currentLevel}`;
  document.getElementById("coins").textContent = coins;

  if (currentLevel <= 3) {
    setupSimulatorLevel();
  } else if (currentLevel === 4) {
    startBuilderLevel4();
  } else if (currentLevel === 5) {
    startBuilderLevel5();
  }
});

// ========== LEVELS 1-3: SIMULATOR ==========
function setupSimulatorLevel() {
  const levelData = currentMode === "DFA" ? DFA_LEVELS[currentLevel] : NFA_LEVELS[currentLevel];
  const descEl = document.getElementById("levelDescription");
  if (descEl) {
    descEl.textContent = levelData.desc;
    if (currentMode === "NFA") descEl.classList.add("nfa-desc");
  }
  const tracker = document.getElementById("stateTracker");
  if (currentMode === "NFA" && tracker) tracker.style.display = "block";

  drawAutomata(levelData);
  document.getElementById("runBtn").addEventListener("click", () => runSim(levelData));
  document.getElementById("pauseBtn").addEventListener("click", pauseSim);
  document.getElementById("resetBtn").addEventListener("click", () => resetSim(levelData));
}

function drawAutomata(level) {
  const canvas = document.getElementById("automataCanvas");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw transitions
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = 2;
  ctx.fillStyle = currentMode === "NFA" ? "#a855f7" : "#00C9FF";
  ctx.font = "bold 14px Outfit, sans-serif";
  ctx.textAlign = "center";

  const stateMap = {};
  level.states.forEach(s => stateMap[s.id] = s);

  if (currentMode === "DFA") {
    for (const from in level.transitions) {
      for (const sym in level.transitions[from]) {
        const to = level.transitions[from][sym];
        if (stateMap[from] && stateMap[to]) {
          drawArrow(ctx, stateMap[from].x, stateMap[from].y, stateMap[to].x, stateMap[to].y, sym, from === to);
        }
      }
    }
  } else {
    for (const from in level.transitions) {
      for (const sym in level.transitions[from]) {
        const targets = level.transitions[from][sym];
        targets.forEach(to => {
          if (stateMap[from] && stateMap[to]) {
            drawArrow(ctx, stateMap[from].x, stateMap[from].y, stateMap[to].x, stateMap[to].y, sym, from === to);
          }
        });
      }
    }
  }

  // Draw states
  level.states.forEach(s => {
    const isAccept = level.accept.includes(s.id);
    ctx.beginPath();
    ctx.arc(s.x, s.y, 32, 0, 2 * Math.PI);
    ctx.fillStyle = currentMode === "NFA" ? "rgba(168,85,247,0.3)" : "rgba(0,201,255,0.3)";
    ctx.fill();
    ctx.strokeStyle = isAccept ? "#00FF88" : (currentMode === "NFA" ? "#a855f7" : "#00C9FF");
    ctx.lineWidth = isAccept ? 4 : 2;
    ctx.stroke();
    if (isAccept) {
      ctx.beginPath(); ctx.arc(s.x, s.y, 26, 0, 2*Math.PI); ctx.stroke();
    }
    // Start arrow
    if (s.id === level.start) {
      ctx.beginPath(); ctx.moveTo(s.x-65, s.y); ctx.lineTo(s.x-35, s.y);
      ctx.strokeStyle = "#FFD700"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s.x-35, s.y); ctx.lineTo(s.x-42, s.y-5); ctx.lineTo(s.x-42, s.y+5);
      ctx.fillStyle = "#FFD700"; ctx.fill();
    }
    ctx.fillStyle = "white";
    ctx.font = "bold 16px Outfit, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(s.id, s.x, s.y);
  });
}

function drawArrow(ctx, x1, y1, x2, y2, label, isSelf) {
  ctx.save();
  if (isSelf) {
    ctx.beginPath();
    ctx.arc(x1, y1-40, 20, 0.5*Math.PI, 2.5*Math.PI);
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#FFD700"; ctx.font = "bold 13px Outfit"; ctx.textAlign = "center";
    ctx.fillText(label, x1, y1 - 68);
  } else {
    const angle = Math.atan2(y2-y1, x2-x1);
    const sx = x1 + 34*Math.cos(angle), sy = y1 + 34*Math.sin(angle);
    const ex = x2 - 34*Math.cos(angle), ey = y2 - 34*Math.sin(angle);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey);
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2; ctx.stroke();
    // Arrowhead
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex-10*Math.cos(angle-0.4), ey-10*Math.sin(angle-0.4));
    ctx.lineTo(ex-10*Math.cos(angle+0.4), ey-10*Math.sin(angle+0.4));
    ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fill();
    // Label
    const mx = (sx+ex)/2 - 15*Math.sin(angle), my = (sy+ey)/2 + 15*Math.cos(angle);
    ctx.fillStyle = "#FFD700"; ctx.font = "bold 13px Outfit"; ctx.textAlign = "center";
    ctx.fillText(label, mx, my);
  }
  ctx.restore();
}

function highlightStates(level, activeStates) {
  drawAutomata(level);
  const canvas = document.getElementById("automataCanvas");
  const ctx = canvas.getContext("2d");
  const stateMap = {};
  level.states.forEach(s => stateMap[s.id] = s);

  (Array.isArray(activeStates) ? activeStates : [activeStates]).forEach(sid => {
    const s = stateMap[sid];
    if (!s) return;
    ctx.beginPath(); ctx.arc(s.x, s.y, 36, 0, 2*Math.PI);
    ctx.strokeStyle = "#FFD700"; ctx.lineWidth = 4; ctx.stroke();
    ctx.shadowColor = "#FFD700"; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.arc(s.x, s.y, 32, 0, 2*Math.PI);
    ctx.fillStyle = "rgba(255,215,0,0.25)"; ctx.fill();
    ctx.shadowBlur = 0;
  });
}

// ===== DFA SIMULATION =====
function runDFA(level) {
  const input = document.getElementById("inputString").value.trim();
  const result = document.getElementById("resultDisplay");
  if (!input) return alert("Enter an input string!");
  const validChars = new Set(level.alphabet.split(""));
  for (const c of input) { if (!validChars.has(c)) return alert(`Invalid character '${c}'. Use: ${level.alphabet}`); }

  let idx = 0; currentState = level.start; isRunning = true;
  result.textContent = ""; result.className = "result";
  highlightStates(level, [currentState]);

  interval = setInterval(() => {
    if (idx < input.length) {
      const sym = input[idx];
      const next = level.transitions[currentState] && level.transitions[currentState][sym];
      currentState = next || "dead";
      highlightStates(level, [currentState]);
      idx++;
    } else {
      clearInterval(interval); isRunning = false;
      if (level.accept.includes(currentState)) {
        result.textContent = "✅ Accepted!"; result.className = "result accepted";
        coins += 10; localStorage.setItem("coins", coins);
        document.getElementById("coins").textContent = coins;
        unlockNext(); showNextBtn();
      } else {
        result.textContent = "❌ Rejected!"; result.className = "result rejected";
      }
    }
  }, 600);
}

// ===== NFA SIMULATION (set of states) =====
function runNFA(level) {
  const input = document.getElementById("inputString").value.trim();
  const result = document.getElementById("resultDisplay");
  const trackerDisp = document.getElementById("currentStatesDisplay");
  if (!input) return alert("Enter an input string!");
  const validChars = new Set(level.alphabet.split(""));
  for (const c of input) { if (!validChars.has(c)) return alert(`Invalid character '${c}'. Use: ${level.alphabet}`); }

  let idx = 0;
  let currentStates = new Set([level.start]);
  isRunning = true;
  result.textContent = ""; result.className = "result";
  if (trackerDisp) trackerDisp.textContent = `{${[...currentStates].join(", ")}}`;
  highlightStates(level, [...currentStates]);

  interval = setInterval(() => {
    if (idx < input.length) {
      const sym = input[idx];
      const nextStates = new Set();
      currentStates.forEach(st => {
        const targets = level.transitions[st] && level.transitions[st][sym];
        if (targets) targets.forEach(t => nextStates.add(t));
      });
      currentStates = nextStates;
      if (trackerDisp) trackerDisp.textContent = currentStates.size ? `{${[...currentStates].join(", ")}}` : "∅ (dead)";
      highlightStates(level, [...currentStates]);
      idx++;
    } else {
      clearInterval(interval); isRunning = false;
      const accepted = [...currentStates].some(s => level.accept.includes(s));
      if (accepted) {
        result.textContent = "✅ Accepted! (NFA found valid path)"; result.className = "result accepted";
        coins += 10; localStorage.setItem("coins", coins);
        document.getElementById("coins").textContent = coins;
        unlockNext(); showNextBtn();
      } else {
        result.textContent = "❌ Rejected! (No accepting path)"; result.className = "result rejected";
      }
    }
  }, 600);
}

function runSim(level) {
  if (isRunning) return;
  currentMode === "DFA" ? runDFA(level) : runNFA(level);
}

function pauseSim() { clearInterval(interval); isRunning = false; }

function resetSim(level) {
  clearInterval(interval); isRunning = false; currentState = level.start;
  document.getElementById("inputString").value = "";
  document.getElementById("resultDisplay").textContent = "";
  document.getElementById("resultDisplay").className = "result";
  const trackerDisp = document.getElementById("currentStatesDisplay");
  if (trackerDisp) trackerDisp.textContent = `{${level.start}}`;
  const nextBtn = document.querySelector(".next-btn");
  if (nextBtn) nextBtn.remove();
  drawAutomata(level);
}

function unlockNext() {
  const key = `unlockedLevels_${currentMode}`;
  const unlocked = parseInt(localStorage.getItem(key) || "1");
  if (currentLevel >= unlocked) localStorage.setItem(key, currentLevel + 1);
}

function showNextBtn() {
  if (document.querySelector(".next-btn")) return;
  if (currentLevel >= 5) return;
  const btn = document.createElement("button");
  btn.textContent = "➡ Next Level"; btn.className = "next-btn";
  btn.style.display = "inline-block";
  btn.onclick = () => {
    localStorage.setItem("currentLevel", currentLevel + 1);
    window.location.href = "game.html";
  };
  document.querySelector(".controls").appendChild(btn);
}

// ========== LEVEL 4: BUILDER ==========
function startBuilderLevel4() {
  const container = document.querySelector(".container");
  const isDFA = currentMode === "DFA";
  const title = isDFA ? "Build DFA: Ends with '10'" : "Build NFA: Ends with 'a'";
  const statesHTML = isDFA
    ? `<div class="state" draggable="true" id="q0" style="position:static;">q0</div>
       <div class="state" draggable="true" id="q1" style="position:static;">q1</div>
       <div class="state" draggable="true" id="q2" style="position:static;">q2</div>`
    : `<div class="state nfa-state" draggable="true" id="q0" style="position:static;">q0</div>
       <div class="state nfa-state" draggable="true" id="q1" style="position:static;">q1</div>`;

  container.innerHTML = `
    <h1 class="title">Level 4 - ${title}</h1>
    <div class="level-description ${isDFA?'':'nfa-desc'}">${isDFA ? 'Drag states into the workspace. DFA accepts binary strings ending with "10".' : 'Drag states into the workspace. NFA accepts strings ending with "a".'}</div>
    <div id="statePanel">${statesHTML}</div>
    <div class="workspace" id="workspace"><svg id="connectionLines" width="620" height="400"></svg></div>
    <div class="controls">
      <input type="text" id="inputString" placeholder="${isDFA?'Enter binary (0s,1s)':'Enter string (a,b)'}">
      <button id="runTestBtn" disabled>▶ Run</button>
      <button id="resetBtn">🔁 Reset</button>
      <button id="nextLevelBtn">➡ Next Level</button>
    </div>
    <div class="resultBox" id="resultDisplay"></div>
    <button class="back-btn" onclick="window.location.href='levels.html'">⬅ Back</button>`;

  setupBuilder(isDFA ? {
    neededStates: ["q0","q1","q2"],
    transitions: { q0:{"0":"q0","1":"q1"}, q1:{"0":"q2","1":"q1"}, q2:{"0":"q0","1":"q1"} },
    accept: ["q2"], testRegex: /^[01]+$/, validMsg: "Enter binary!", mode: "DFA"
  } : {
    neededStates: ["q0","q1"],
    transitions: { q0:{a:["q0","q1"],b:["q0"]}, q1:{a:[],b:[]} },
    accept: ["q1"], testRegex: /^[ab]+$/, validMsg: "Enter a/b only!", mode: "NFA"
  });
}

function startBuilderLevel5() {
  const container = document.querySelector(".container");
  const isDFA = currentMode === "DFA";
  const title = isDFA ? "Build DFA: Contains '101'" : "Build NFA: Contains 'ab'";
  const statesHTML = isDFA
    ? `<div class="state" draggable="true" id="q0" style="position:static;">q0</div>
       <div class="state" draggable="true" id="q1" style="position:static;">q1</div>
       <div class="state" draggable="true" id="q2" style="position:static;">q2</div>
       <div class="state" draggable="true" id="q3" style="position:static;">q3</div>`
    : `<div class="state nfa-state" draggable="true" id="q0" style="position:static;">q0</div>
       <div class="state nfa-state" draggable="true" id="q1" style="position:static;">q1</div>
       <div class="state nfa-state" draggable="true" id="q2" style="position:static;">q2</div>`;

  container.innerHTML = `
    <h1 class="title">Level 5 - ${title}</h1>
    <div class="level-description ${isDFA?'':'nfa-desc'}">${isDFA ? 'DFA accepts binary strings containing "101".' : 'NFA accepts strings containing "ab".'}</div>
    <div id="statePanel">${statesHTML}</div>
    <div class="workspace" id="workspace"><svg id="connectionLines" width="620" height="400"></svg></div>
    <div class="controls">
      <input type="text" id="inputString" placeholder="${isDFA?'Enter binary (0s,1s)':'Enter string (a,b)'}">
      <button id="runTestBtn" disabled>▶ Run</button>
      <button id="resetBtn">🔁 Reset</button>
      <button id="nextLevelBtn">🏆 Finish</button>
    </div>
    <div class="resultBox" id="resultDisplay"></div>
    <button class="back-btn" onclick="window.location.href='levels.html'">⬅ Back</button>`;

  setupBuilder(isDFA ? {
    neededStates: ["q0","q1","q2","q3"],
    transitions: { q0:{"0":"q0","1":"q1"}, q1:{"0":"q2","1":"q1"}, q2:{"0":"q0","1":"q3"}, q3:{"0":"q3","1":"q3"} },
    accept: ["q3"], testRegex: /^[01]+$/, validMsg: "Enter binary!", mode: "DFA"
  } : {
    neededStates: ["q0","q1","q2"],
    transitions: { q0:{a:["q0","q1"],b:["q0"]}, q1:{a:[],b:["q2"]}, q2:{a:["q2"],b:["q2"]} },
    accept: ["q2"], testRegex: /^[ab]+$/, validMsg: "Enter a/b only!", mode: "NFA"
  });
}

function setupBuilder(config) {
  let placed = {};
  const ws = document.getElementById("workspace");
  const svg = document.getElementById("connectionLines");
  const runBtn = document.getElementById("runTestBtn");
  const nextBtn = document.getElementById("nextLevelBtn");
  const resultDisp = document.getElementById("resultDisplay");

  document.querySelectorAll(".state").forEach(s => s.addEventListener("dragstart", e => e.dataTransfer.setData("text/plain", e.target.id)));
  ws.addEventListener("dragover", e => e.preventDefault());
  ws.addEventListener("drop", e => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text");
    const el = document.getElementById(id);
    const rect = ws.getBoundingClientRect();
    const x = e.clientX - rect.left - 30, y = e.clientY - rect.top - 30;
    el.style.left = `${x}px`; el.style.top = `${y}px`;
    ws.appendChild(el); placed[id] = {x, y};
    if (config.neededStates.every(s => placed[s])) { drawBuilderLines(svg, placed, config); runBtn.disabled = false; }
  });

  runBtn.addEventListener("click", () => {
    const input = document.getElementById("inputString").value.trim();
    if (!config.testRegex.test(input)) return alert(config.validMsg);

    if (config.mode === "DFA") {
      let cur = "q0";
      for (const ch of input) cur = config.transitions[cur][ch] || "dead";
      if (config.accept.includes(cur)) {
        resultDisp.textContent = "✅ Accepted!"; resultDisp.style.color = "#00FF88";
        nextBtn.style.display = "inline-block";
      } else { resultDisp.textContent = "❌ Rejected"; resultDisp.style.color = "#FF5555"; }
    } else {
      let states = new Set(["q0"]);
      for (const ch of input) {
        const next = new Set();
        states.forEach(s => { const t = config.transitions[s] && config.transitions[s][ch]; if (t) t.forEach(x => next.add(x)); });
        states = next;
      }
      if ([...states].some(s => config.accept.includes(s))) {
        resultDisp.textContent = "✅ Accepted! (NFA path found)"; resultDisp.style.color = "#00FF88";
        nextBtn.style.display = "inline-block";
      } else { resultDisp.textContent = "❌ Rejected (no path)"; resultDisp.style.color = "#FF5555"; }
    }
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    svg.innerHTML = ""; resultDisp.textContent = ""; runBtn.disabled = true;
    nextBtn.style.display = "none"; placed = {};
    const panel = document.getElementById("statePanel");
    document.querySelectorAll(".state").forEach(s => { s.style.left=""; s.style.top=""; panel.appendChild(s); });
  });

  nextBtn.addEventListener("click", () => {
    unlockNext();
    if (currentLevel >= 5) { alert("🎉 All levels complete! Congratulations!"); }
    else { alert("🎉 Level complete! Next unlocked!"); }
    window.location.href = "levels.html";
  });
}

function drawBuilderLines(svg, placed, config) {
  svg.innerHTML = `<defs><marker id="ah" markerWidth="10" markerHeight="7" refX="5" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="white"/></marker></defs>`;
  const drawn = new Set();
  for (const from in config.transitions) {
    const t = config.transitions[from];
    if (config.mode === "DFA") {
      for (const sym in t) {
        const to = t[sym]; const key = `${from}-${to}-${sym}`;
        if (!drawn.has(key) && placed[from] && placed[to]) {
          drawn.add(key); svgArrow(svg, placed[from], placed[to], sym);
        }
      }
    } else {
      for (const sym in t) {
        t[sym].forEach(to => {
          const key = `${from}-${to}-${sym}`;
          if (!drawn.has(key) && placed[from] && placed[to]) {
            drawn.add(key); svgArrow(svg, placed[from], placed[to], sym);
          }
        });
      }
    }
  }
}

function svgArrow(svg, from, to, label) {
  const line = document.createElementNS("http://www.w3.org/2000/svg","line");
  line.setAttribute("x1",from.x+30); line.setAttribute("y1",from.y+30);
  line.setAttribute("x2",to.x+30); line.setAttribute("y2",to.y+30);
  line.setAttribute("stroke","rgba(255,255,255,0.6)"); line.setAttribute("stroke-width","2");
  line.setAttribute("marker-end","url(#ah)"); svg.appendChild(line);
  const txt = document.createElementNS("http://www.w3.org/2000/svg","text");
  txt.setAttribute("x",(from.x+to.x)/2+30); txt.setAttribute("y",(from.y+to.y)/2+20);
  txt.setAttribute("fill","#FFD700"); txt.setAttribute("font-size","14"); txt.setAttribute("font-weight","bold");
  txt.textContent = label; svg.appendChild(txt);
}
