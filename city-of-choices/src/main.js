import { createWorld } from "./world.js";
import { missions, skillMeta } from "./story.js";

const $ = (id) => document.getElementById(id);
const skillNames = Object.keys(skillMeta);
const initialSkills = () => Object.fromEntries(skillNames.map((s) => [s, 35]));
let state = {
  missionIndex: 0, xp: 0, skills: initialSkills(), log: [], decisions: [],
  relationships: { maya: 0, thabo: 0, lebo: 0, amara: 0 }, flags: {}, started: false
};
let world, nearbyMission = null, currentMission = null, chosen = false, ambienceOn = false;

const startScreen = $("startScreen"), gameScreen = $("gameScreen"), dashboard = $("dashboard");
const overlay = $("dialogOverlay"), reflectionOverlay = $("reflectionOverlay");
const choiceList = $("choiceList"), feedbackPanel = $("feedbackPanel"), continueButton = $("continueButton");

function clamp(value, min = 0, max = 100) { return Math.max(min, Math.min(max, value)); }
function addLog(title, detail) {
  state.log.unshift({ title, detail });
  state.log = state.log.slice(0, 7);
  renderLog();
}
function renderSkills(container = $("skillList"), final = false) {
  container.innerHTML = "";
  skillNames.forEach((name) => {
    const value = Math.round(state.skills[name]);
    const row = document.createElement("div");
    row.className = final ? "final-skill-row" : "skill-row";
    if (final) {
      row.innerHTML = `<span>${name}</span><div class="final-meter"><span style="width:${value}%"></span></div><b>${value}</b>`;
    } else {
      row.innerHTML = `<span class="skill-icon">${skillMeta[name].icon}</span><div class="skill-info"><strong>${name}</strong><div class="skill-meter"><span style="width:${value}%;background:${skillMeta[name].color}"></span></div></div><span class="skill-score">${value}</span>`;
    }
    container.appendChild(row);
  });
}
function renderLog() {
  $("eventLog").innerHTML = "";
  $("logCount").textContent = `${state.log.length} EVENTS`;
  if (!state.log.length) {
    $("eventLog").innerHTML = '<p class="empty-log">Your decisions will appear here.</p>';
    return;
  }
  state.log.forEach((event) => {
    const item = document.createElement("div");
    item.className = "log-item";
    item.innerHTML = `<div><b>${escapeHtml(event.title)}</b>${escapeHtml(event.detail)}</div>`;
    $("eventLog").appendChild(item);
  });
}
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function updateDashboard() {
  renderSkills();
  $("xpValue").textContent = state.xp;
  $("levelChip").textContent = `LVL ${String(1 + Math.floor(state.xp / 90)).padStart(2, "0")}`;
  $("playerMood").textContent = state.missionIndex === 0 ? "Ready for the day" : state.missionIndex >= 5 ? "Day complete" : "Learning in real time";
  $("progressText").textContent = `${Math.min(state.missionIndex, 5)} / 5 missions`;
  $("progressBar").style.width = `${Math.min(state.missionIndex, 5) * 20}%`;
  renderLog();
}
function startGame() {
  state = { missionIndex: 0, xp: 0, skills: initialSkills(), log: [], decisions: [], relationships: { maya: 0, thabo: 0, lebo: 0, amara: 0 }, flags: {}, started: true };
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  dashboard.classList.remove("hidden");
  overlay.classList.add("hidden");
  reflectionOverlay.classList.add("hidden");
  world = createWorld($("world"), {
    onNearby: (mission) => { nearbyMission = mission; $("interactPrompt").classList.toggle("hidden", !mission || mission.done); },
    onLocation: (location) => $("locationName").textContent = location.toUpperCase(),
    onInteract: (mission) => openMission(mission)
  });
  world.attachMissions(missions);
  world.setCompleted([]);
  updateDashboard();
  setScene(0);
  world.start();
}
function setScene(index) {
  const mission = missions[index];
  if (!mission) return;
  $("sceneTime").textContent = `${mission.time} · ${mission.daypart}`;
  $("sceneTitle").textContent = mission.sceneTitle;
  $("objectiveText").textContent = mission.objective;
  $("locationName").textContent = mission.location.toUpperCase();
}
function openMission(mission) {
  if (mission.done || overlay.classList.contains("hidden") === false) return;
  currentMission = mission;
  chosen = false;
  const idx = missions.indexOf(mission);
  setScene(idx);
  $("dialogTag").textContent = `MISSION 0${idx + 1} / 05`;
  $("npcAvatar").textContent = mission.npc.initial;
  $("npcName").textContent = mission.npc.name;
  $("npcRole").textContent = mission.npc.role;
  $("dialogLocation").textContent = mission.location.toUpperCase();
  $("dialogTitle").textContent = mission.title;
  $("dialogStory").textContent = mission.getStory(state);
  choiceList.innerHTML = "";
  feedbackPanel.classList.add("hidden");
  continueButton.classList.add("hidden");
  $("dialogHint").textContent = "CHOOSE A RESPONSE TO CONTINUE";
  mission.choices.forEach((choice, i) => {
    const button = document.createElement("button");
    button.className = "choice-button";
    button.innerHTML = `<span class="choice-letter">${String.fromCharCode(65 + i)}</span><span><b>${escapeHtml(choice.label)}</b><small>${escapeHtml(choice.preview)}</small></span>`;
    button.addEventListener("click", () => chooseOption(choice, i));
    choiceList.appendChild(button);
  });
  overlay.classList.remove("hidden");
}
function chooseOption(choice, index) {
  if (chosen) return;
  chosen = true;
  const effects = choice.effects;
  Object.entries(effects.skills || {}).forEach(([skill, delta]) => state.skills[skill] = clamp(state.skills[skill] + delta));
  Object.entries(effects.relationships || {}).forEach(([person, delta]) => state.relationships[person] = (state.relationships[person] || 0) + delta);
  Object.entries(effects.flags || {}).forEach(([flag, value]) => state.flags[flag] = value);
  state.xp += choice.xp;
  state.decisions.push({ mission: currentMission.id, title: currentMission.title, choice: choice.label, consequence: choice.consequence, effects: effects.skills, xp: choice.xp });
  addLog(currentMission.title, choice.log);
  $("feedbackText").textContent = choice.consequence;
  $("skillImpact").innerHTML = "";
  Object.entries(effects.skills || {}).forEach(([skill, delta]) => {
    const chip = document.createElement("span");
    chip.className = "impact-chip";
    chip.textContent = `${delta >= 0 ? "+" : ""}${delta} ${skill}`;
    $("skillImpact").appendChild(chip);
  });
  choiceList.querySelectorAll("button").forEach((button, i) => {
    button.disabled = true;
    if (i === index) button.style.borderColor = "#e27663";
    button.style.opacity = i === index ? "1" : ".47";
  });
  feedbackPanel.classList.remove("hidden");
  continueButton.classList.remove("hidden");
  $("dialogHint").textContent = "YOUR CHOICE HAS BEEN RECORDED";
  updateDashboard();
}
function continueMission() {
  if (!chosen) return;
  const idx = missions.indexOf(currentMission);
  currentMission.done = true;
  state.missionIndex = idx + 1;
  world.setCompleted(missions.filter((m) => m.done).map((m) => m.id));
  overlay.classList.add("hidden");
  if (state.missionIndex >= missions.length) {
    setTimeout(showReflection, 350);
  } else {
    const next = missions[state.missionIndex];
    world.setPlayerPosition(next.spawn.x, next.spawn.y);
    setScene(state.missionIndex);
    updateDashboard();
  }
}
function getStrongestSkill() {
  return [...skillNames].sort((a,b) => state.skills[b] - state.skills[a])[0];
}
function getGrowthSkill() {
  return [...skillNames].sort((a,b) => state.skills[a] - state.skills[b])[0];
}
function buildReflection() {
  const strong = getStrongestSkill(), growth = getGrowthSkill();
  const positive = state.decisions.filter((d) => Object.values(d.effects || {}).some((v) => v > 0)).length;
  const challenges = state.decisions.filter((d) => Object.values(d.effects || {}).some((v) => v < 0));
  const daySummary = state.decisions.map((d) => d.choice).join(" ");
  const teamworkLine = state.skills.Teamwork >= 55
    ? "You made space for other people to contribute and helped the team move forward."
    : "There were moments when shared ownership could have been stronger. Bringing people in earlier may help the whole team deliver.";
  const communicationLine = state.skills.Communication >= 55
    ? "Your choices showed that clear, respectful communication can protect trust even when the pressure rises."
    : "Some conversations could have been clearer or more curious. Try checking what the other person means before deciding how to respond.";
  const timeLine = state.skills["Time Management"] >= 55
    ? "You kept deadlines visible and made deliberate trade-offs instead of treating every task as equally urgent."
    : "Competing demands put pressure on your planning. Tomorrow, write down deadlines, estimate effort, and agree on what can move before work piles up.";
  const problemLine = state.skills["Problem-Solving"] >= 55
    ? "You looked for practical next steps instead of getting stuck on the first obstacle."
    : "When plans shifted, pausing to identify the cause and compare two workable options could make your response more effective.";
  const emotionalLine = state.skills["Emotional Intelligence"] >= 55
    ? "You showed awareness of how pressure affects people and made room for a thoughtful response."
    : "Pressure sometimes narrowed your response. A short pause, a clarifying question, and a calm reply can help you stay in control without ignoring the issue.";
  const decisions = state.decisions.map((d) => `<div class="reflection-block"><h3><span>↗</span>${escapeHtml(d.title)}</h3><p><b>You chose:</b> ${escapeHtml(d.choice)}. ${escapeHtml(d.consequence)}</p></div>`).join("");
  const recommendation = {
    "Time Management": "Before opening your inbox, list your three most important outcomes, block time for the hardest one, and tell your team early if a deadline is at risk.",
    "Teamwork": "Agree on owners and check-in times together. Ask whose input is missing before locking in a plan.",
    "Communication": "Use a simple pattern: describe what happened, explain the impact, then ask a clear question or propose a next step.",
    "Emotional Intelligence": "When you feel defensive, pause for one breath, name the concern, and respond to the feedback rather than the feeling it triggered.",
    "Problem-Solving": "Define the problem, separate facts from assumptions, compare at least two options, then communicate your chosen fallback."
  }[growth];
  return { strong, growth, positive, challenges, decisions, recommendation, teamworkLine, communicationLine, timeLine, problemLine, emotionalLine, daySummary };
}
function showReflection() {
  const r = buildReflection();
  $("reflectionBody").innerHTML = `
    <div class="reflection-block"><h3><span>✦</span>The day you built</h3><p>You navigated five connected workplace moments, from the first deadline to the final conversation. ${r.positive} of your decisions showed at least one constructive behaviour. Your choices—not a random script—shaped this report.</p></div>
    <div class="reflection-block"><h3><span>◎</span>What your choices revealed</h3><p>${r.teamworkLine} ${r.communicationLine} ${r.timeLine} ${r.problemLine} ${r.emotionalLine}</p></div>
    <div class="reflection-block"><h3><span>↗</span>Your decision trail</h3>${r.decisions}</div>
    <div class="reflection-block"><h3><span>★</span>Your strongest skill: ${r.strong}</h3><p>Your current score is ${Math.round(state.skills[r.strong])}/100. This was the strongest area in today's decision profile. Keep practising it in different situations so it becomes a reliable habit.</p></div>
    <div class="reflection-block"><h3><span>⌁</span>Your growth edge: ${r.growth}</h3><p>Your current score is ${Math.round(state.skills[r.growth])}/100. This is the skill with the most room to grow in this playthrough. It is not a fixed label—it is a useful place to start tomorrow.</p></div>`;
  renderSkills($("finalSkillList"), true);
  const badges = [];
  if (state.skills.Teamwork >= 55) badges.push(["♧","Team Builder"]);
  if (state.skills["Problem-Solving"] >= 55) badges.push(["⌘","Calm in the Chaos"]);
  if (state.skills.Communication >= 55) badges.push(["↗","Clear Signal"]);
  if (state.skills["Time Management"] >= 55) badges.push(["◷","Deadline Navigator"]);
  if (state.skills["Emotional Intelligence"] >= 55) badges.push(["♡","Steady Under Pressure"]);
  if (!badges.length) badges.push(["✦","Growth in Progress"]);
  $("badgeArea").innerHTML = badges.map(([icon,label]) => `<span class="badge"><span>${icon}</span>${label}</span>`).join("");
  $("tomorrowText").textContent = `Start with ${r.growth.toLowerCase()}: ${r.recommendation}`;
  overlay.classList.add("hidden");
  reflectionOverlay.classList.remove("hidden");
  updateDashboard();
}
function downloadReflection() {
  const r = buildReflection();
  const report = [
    "CITY OF CHOICES — END-OF-DAY REFLECTION",
    "========================================",
    `Experience points: ${state.xp}`,
    "",
    "DECISIONS",
    ...state.decisions.map((d, i) => `${i + 1}. ${d.title}\n   Choice: ${d.choice}\n   Consequence: ${d.consequence}`),
    "",
    "SKILL PROFILE",
    ...skillNames.map((s) => `${s}: ${Math.round(state.skills[s])}/100`),
    "",
    `Strongest skill: ${r.strong}`,
    `Growth edge: ${r.growth}`,
    `Tomorrow's action: ${r.recommendation}`,
    "",
    "Your code shows what you can build. Your behaviour shows who you are becoming."
  ].join("\n");
  const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "city-of-choices-reflection.txt"; a.click();
  URL.revokeObjectURL(url);
}

$("beginButton").addEventListener("click", startGame);
$("continueButton").addEventListener("click", continueMission);
$("closeDialog").addEventListener("click", () => { if (!chosen) overlay.classList.add("hidden"); });
$("restartButton").addEventListener("click", () => { missions.forEach((m) => m.done = false); startGame(); });
$("downloadReport").addEventListener("click", downloadReflection);
$("soundToggle").addEventListener("click", () => {
  ambienceOn = !ambienceOn;
  $("soundToggle").textContent = ambienceOn ? "♫ ON" : "♫";
  $("soundToggle").style.color = ambienceOn ? "var(--coral)" : "var(--cyan)";
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !chosen) overlay.classList.add("hidden");
});
