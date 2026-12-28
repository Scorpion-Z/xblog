import {
  generate, solve, analyze, teachHint, applyTeachStep, candidatesFromBoard,
  TEACH_MODE, DIFFICULTIES, TACTICS, getUniqueSolution, SOLVE_ERROR,
} from "../sudoku-core/dist/index.mjs";

/* ---------------- constants ---------------- */

const rc = (i) => `r${Math.floor(i / 9) + 1}c${(i % 9) + 1}`;
const toNull = (b) => b.map((v) => (v == null || v === 0 ? null : v));

const DIFF_CN = {
  L1: "L1 · 入门｜开放单数", L2: "L2｜隐性单数", L3: "L3｜显性单数",
  L4: "L4｜指向排除", L5: "L5｜显性数对", L6: "L6｜数组 & X-Wing",
  L7: "L7｜摩天楼 / 风筝 / 鹤", L8: "L8｜翼 / 染色 / 矩形",
  L9: "L9｜鱼 / BUG+1 / 链", L10: "L10｜美杜莎 / AIC / 试数",
};

const LEVEL = {
  "open-singles": 1, "hidden-single": 2, "naked-single": 3,
  "pointing-elimination": 4, "naked-pair": 5,
  "hidden-pair": 6, "hidden-groups": 6, "naked-triple": 6, "naked-quad": 6,
  "x-wing": 6, "swordfish": 6,
  "skyscraper": 7, "two-string-kite": 7, "crane": 7,
  "y-wing": 8, "w-wing": 8, "xyz-wing": 8, "wxyz-wing": 8,
  "simple-colouring": 8, "empty-rectangle": 8, "unique-rectangle": 8, "finned-x-wing": 8,
  "jellyfish": 9, "finned-swordfish": 9, "finned-jellyfish": 9,
  "bug-plus-one": 9, "x-chain": 9, "xy-chain": 9,
  "3d-medusa": 10, "aic": 10, "nishio": 10,
};

const CN = {
  "open-singles": ["开放单数", "行、列或宫里最后一个空格——缺什么填什么。一切技巧的起点。"],
  "hidden-single": ["隐性单数", "某数字在一个行/列/宫里只剩一个格子可放（其它格都被同伴排除）→ 该格必是它。引擎里叫 Single Candidate。"],
  "naked-single": ["显性单数", "一个格子的候选数被划到只剩一个 → 直接填上。引擎里叫 Visual Elimination。"],
  "pointing-elimination": ["指向排除", "宫内某数字的候选只落在同一行（或列）上 → 它必在这一线的宫内某格，于是该行/列的其余格都划消它。"],
  "naked-pair": ["显性数对", "同宫两格候选恰好都是 {a,b} → 这两个数字被这两格锁死，宫内其它格划消 a、b。"],
  "x-wing": ["X-Wing", "某数字在两行中各恰有两个候选格，且四角同列成矩形 → 每列必被其中一角占据，这些列的其它格划消该数字。"],
  "hidden-pair": ["隐性数对", "宫内两个数字各自只出现在两个格子里 → 这两格被它们锁定，格内其它候选划消。"],
  "hidden-groups": ["隐性数组", "宫内 n 个数字的候选合计只落在 n 个格子里（集体锁定）→ 这 n 格划掉其余所有候选。含隐性三数组/四数组。"],
  "naked-triple": ["显性三数组", "同宫三格的候选合起来恰好只有三个数字 → 三数被锁死，其余格划消这三个数。"],
  "naked-quad": ["显性四数组", "同宫四格的候选合起来恰好只有四个数字 → 四数锁死，其余格划消。"],
  "swordfish": ["剑鱼", "X-Wing 的三线版：某数字在三行中各占 2–3 个候选格、恰好覆盖三列 → 这三列的其它格划消该数字。"],
  "skyscraper": ["摩天楼", "两把同方向的『X-Wing 半梯』共柱（或同行）→ 两『顶』必有一真，同时看见两顶的格子划消该数字。"],
  "two-string-kite": ["双线风筝", "一行一列各有一对共轭候选，相交于同一宫（风筝）→ 两端至少一真，同时看见『风筝尾』与另一端的格划消该数字。"],
  "crane": ["鹤", "风筝的变体：宫内共轭对 + 线上共轭对，远程端同时看见风筝尾 → 划消公共格中的该数字。"],
  "y-wing": ["Y-Wing", "三格双值：枢轴格 {a,b}，两翼格分别 {a,c}、{b,c} → 同时看见两翼的格子划消公共数字 c。"],
  "w-wing": ["W-Wing", "两个内容相同的雙值格 {a,b}，由数字 a 的一对共轭候选连通，且两格同看一格 → 该公共格划消 b（或 a，视连通数字而定）。"],
  "xyz-wing": ["XYZ-Wing", "三值枢轴格 {a,b,c} + 两个雙值翼 {a,c}、{b,c} → 同时看见三格的格子划消枢轴的『多余数字』。"],
  "wxyz-wing": ["WXYZ-Wing", "三值格 + 三个雙值格的组合锁定 → 看见三值格的额外数字与全部翼的格子，划消该额外数字。"],
  "simple-colouring": ["简单染色法", "某数字的共轭对连成链，可两色染色；若一色导致矛盾（同宫两同色）→ 该色全灭，划消所有该色候选。"],
  "empty-rectangle": ["空矩形", "宫内某数字的候选行与列不相交，形成『空矩形』；配合宫外的共轭对 → 划消交叠视野中的候选。"],
  "unique-rectangle": ["唯一矩形", "四格成矩形、同宫两角共享雙值 {a,b} → 若四点全留 {a,b} 将双解，违反唯一解 → 用强链破型（划消或锁定）。"],
  "finned-x-wing": ["带鳍 X-Wing", "X-Wing 矩形某一角的宫内多出一个『鳍』候选 → 同时看见鳍与对应角的格子划消该数字。"],
  "finned-swordfish": ["带鳍剑鱼", "剑鱼带鳍：鳍格与鱼身同宫 → 看见鳍及鱼身覆盖格的公共格划消该数字。"],
  "jellyfish": ["蜇鱼", "剑鱼的四线版：某数字在四行中各占 2–3 个候选格、覆盖四列 → 这四列的其它格划消该数字。"],
  "finned-jellyfish": ["带鳍蜇鱼", "蜇鱼带鳍的推广 elimination，思路同带鳍剑鱼。"],
  "bug-plus-one": ["BUG+1", "全盘只剩一个格子有 3 个候选、其余全是雙值格 → 唯一解原理下，这个『虫+1』格的多余数字必为答案（否则雙值环无解可停）。"],
  "x-chain": ["X-链", "同一数字的共轭对串成强弱交替链 → 链两端同时看见的格子（或链内某数字出现两次处的共视格）划消该数字。"],
  "xy-chain": ["XY-链", "雙值格串成的链（相邻格共享一个数字）→ 同时看见链首、链尾『结论数字』的格子划消它。"],
  "3d-medusa": ["3D-Medusa", "把染色法升级到『格×数字』节点，强弱关系全盘传导 → 一次性大批量划消。精通之路的分水岭。"],
  "aic": ["交替推理链 (AIC)", "强推理与弱推理交替的通用链框架：链上任意两点若能『看见』同一格，即可对该格划消——高级链技巧的统一语言。"],
  "nishio": ["试数法 (Nishio)", "假设某候选为真，沿链推出矛盾 → 划消该假设候选。唯一带『试错』色彩的技巧，L10 的看家本领。"],
};

const SOLVE_ERR_CN = {
  [SOLVE_ERROR.INVALID_BOARD]: "盘面非法：不是 81 格、数字越界，或某行/列/宫有重复数字。",
  [SOLVE_ERROR.NO_SOLUTION]: "给定数字彼此不冲突，但无解。",
  [SOLVE_ERROR.NEEDS_GUESSING]: "有解，但人类逻辑技巧走不下去（Everest 级）——需要试数或回溯。",
  [SOLVE_ERROR.MULTIPLE_SOLUTIONS]: "盘面有多解，纯逻辑通常走不完。",
};

/* 27 个单元（9 行 + 9 列 + 9 宫），冲突检测用 */
const GROUPS = (() => {
  const g = [];
  for (let r = 0; r < 9; r++) g.push(Array.from({ length: 9 }, (_, c) => r * 9 + c));
  for (let c = 0; c < 9; c++) g.push(Array.from({ length: 9 }, (_, r) => r * 9 + c));
  for (let b = 0; b < 9; b++) {
    const br = 3 * Math.floor(b / 3), bc = 3 * (b % 3);
    const cells = [];
    for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) cells.push((br + dr) * 9 + bc + dc);
    g.push(cells);
  }
  return g;
})();

/* 候选容错：boardFromPublic 对同宫重复会 throw，candidatesFromBoard 的 catch
   会吞成全空（整盘候选层死掉）。引擎 throw 合法（重复即冲突），壳在这里兜底：
   throw 时退化为纯 27 单元划消（冲突格仍从其单元划掉该数字）。 */
const PEERS = (() => {
  const p = Array.from({ length: 81 }, () => new Set());
  for (const g of GROUPS) for (const a of g) for (const b of g) if (a !== b) p[a].add(b);
  return p.map((x) => [...x]);
})();

function tolerantCands(vals) {
  const sets = Array.from({ length: 81 }, (_, i) =>
    vals[i] ? new Set() : new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]));
  for (let i = 0; i < 81; i++) {
    const v = vals[i];
    if (!v) continue;
    for (const q of PEERS[i]) sets[q].delete(v);
  }
  return sets.map((x) => [...x].sort((a, b) => a - b));
}

function computeCands(vals) {
  let c = null;
  try { c = candidatesFromBoard(toNull(vals)); } catch { c = null; }
  if (c) {
    // 冲突盘全灭检测：boardFromPublic 遇同单元重复时不 throw、直接把
    // 候选全吞空（81 格全 0）。空格全死即判定中毒，退化为纯划消。
    const empt = vals.reduce((n, v) => n + (v ? 0 : 1), 0);
    const dead = c.reduce((n, x, i) => n + (!vals[i] && (x.size ?? x.length) === 0 ? 1 : 0), 0);
    if (empt > 0 && dead === empt) c = tolerantCands(vals);
  } else c = tolerantCands(vals);
  return c;
}

/** 同单元重复数字 → {digit, a, b}（教学前提示先撤冲突格）。 */
function findDuplicate(vals) {
  for (const g of GROUPS) {
    const m = new Map();
    for (const i of g) {
      const v = vals[i];
      if (!v) continue;
      if (m.has(v)) return { digit: v, a: m.get(v), b: i };
      m.set(v, i);
    }
  }
  return null;
}

/* ---------------- board rendering ---------------- */

function baseClass(i) {
  let c = "cell";
  if (i % 9 === 2 || i % 9 === 5) c += " br2";
  const r = Math.floor(i / 9);
  if (r === 2 || r === 5) c += " bb2";
  if (r === 8) c += " nb";
  return c;
}

function makeBoard(el, cellSize, onClick, onSpan) {
  el.innerHTML = "";
  if (cellSize) el.style.setProperty("--cell", cellSize + "px");
  const cells = [];
  for (let i = 0; i < 81; i++) {
    const d = document.createElement("div");
    d.className = baseClass(i);
    const v = document.createElement("span");
    v.className = "v";
    const cw = document.createElement("div");
    cw.className = "cands";
    const spans = [];
    for (let dg = 1; dg <= 9; dg++) {
      const s = document.createElement("span");
      s.textContent = dg;
      cw.appendChild(s);
      spans.push(s);
    }
    d.append(v, cw);
    if (onClick) d.addEventListener("click", () => onClick(i));
    if (onSpan) cw.addEventListener("click", (ev) => {
      const t = ev.target.closest("span");
      if (t && t.className !== "off") { ev.stopPropagation(); onSpan(i, Number(t.textContent), t.className); }
    });
    el.appendChild(d);
    cells.push({ root: d, v, cw, spans, base: baseClass(i) });
  }
  return cells;
}

/**
 * hl: { region:Set, related:Set, pattern:Set, focus, elim:Map<idx,Set>,
 *       patDigit:Map<idx,Set>, flash:idx|-1 }
 * view（仅练习盘）: { same:Set, peer:Set, notes:Map<idx,Set> } | null
 */
function renderBoard(cells, vals, candLists, showCands, givens, hl, sel, view) {
  for (let i = 0; i < 81; i++) {
    const c = cells[i];
    const val = vals[i];
    let cls = c.base;
    if (hl) {
      if (hl.region?.has(i)) cls += " hl-region";
      if (hl.related?.has(i)) cls += " hl-related";
      if (hl.pattern?.has(i)) cls += " hl-pattern";
      if (hl.focus === i) cls += " hl-focus";
      if (hl.flash === i) cls += " flash";
    }
    if (view) {
      if (view.peer?.has(i)) cls += " peer";
      if (view.same?.has(i)) cls += " hl-same";
    }
    if (sel === i) cls += " sel";
    c.root.className = cls;

    c.v.textContent = val || "";
    c.v.style.display = val ? "" : "none";
    c.v.classList.toggle("user", !!val && !givens.has(i));
    c.v.classList.remove("pop");

    /* 候选格显示条件：开关打开 / 有手写笔记 / 教学划消或图形数字。
       笔记独立于开关；非法候选标 off 隐藏（保留 3×3 网格占位） */
    const notes = view?.notes?.get(i);
    const elim = hl?.elim?.get(i);
    const pat = hl?.patDigit?.get(i);
    const show = !val && (showCands || !!(notes && notes.size) || !!elim || !!pat);
    c.cw.style.display = show ? "" : "none";
    if (show) {
      const legal = new Set(candLists?.[i] || []);
      for (let dg = 1; dg <= 9; dg++) {
        const s = c.spans[dg - 1];
        if (pat?.has(dg)) s.className = "pat";
        else if (elim?.has(dg)) s.className = "elim";
        else if (notes?.has(dg)) s.className = "note";
        else if (legal.has(dg)) s.className = "on";
        else s.className = "off";
      }
    }
  }
}

function hlFromTeachHint(tip) {
  const elim = new Map();
  for (const m of tip.elimMarks || []) {
    if (!elim.has(m.index)) elim.set(m.index, new Set());
    elim.get(m.index).add(m.digit);
  }
  const patDigit = new Map();
  for (const i of tip.digitCells || []) {
    patDigit.set(i, new Set(tip.patternDigits || []));
  }
  return {
    region: new Set(tip.regionCells || []),
    related: new Set(tip.relatedCells || []),
    pattern: new Set(tip.patternCells || []),
    focus: tip.focusCell ?? -1,
    elim, patDigit, flash: -1,
  };
}

function hlFromSolveStep(step, vals) {
  const elim = new Map();
  let flash = -1;
  for (const u of step.updates) {
    if (u.filledValue != null) { vals[u.index] = u.filledValue; flash = u.index; }
    else if (u.eliminatedCandidate) {
      if (!elim.has(u.index)) elim.set(u.index, new Set());
      elim.get(u.index).add(u.eliminatedCandidate);
    }
  }
  const patDigit = new Map();
  for (const i of step.patternCells || [])
    patDigit.set(i, new Set(step.patternDigits || []));
  return {
    region: new Set(step.regionCells || []),
    related: new Set(),
    pattern: new Set(step.patternCells || []),
    focus: -1, elim, patDigit, flash,
  };
}

/* ---------------- practice state ---------------- */

const $ = (s) => document.querySelector(s);
const boardEl = $("#board");
const P = { cells: null };
const S = {
  vals: Array(81).fill(0), givens: new Set(), cands: [], origVals: Array(81).fill(0),
  hint: null, sel: -1, showCands: false, demo: null, analysis: null,
  level: "L6",                      // chips 选中难度（默认加难：数组 & X-Wing 档）
  notes: false,                     // 笔记模式
  userNotes: new Map(),             // idx -> Set<digit>（玩家手写候选）
  undo: [],                         // [{kind:'val'|'note'|'clearnotes', i, prev}]
  sol: null,                        // 唯一解（静默错误计数用，通关才结算）
  mistakes: 0,
  done: false, doneMs: 0,           // 通关标记与结算用时
  t0: Date.now(), timerId: null,
};

/* ---- 练习盘视图：同数高亮 / 关联格底纹 / 冲突 / 笔记 ---- */
function practiceView() {
  const same = new Set(), peer = new Set();
  if (S.sel >= 0) {
    const r = Math.floor(S.sel / 9), c = S.sel % 9;
    for (let k = 0; k < 9; k++) { peer.add(r * 9 + k); peer.add(k * 9 + c); }
    const br = 3 * Math.floor(r / 3), bc = 3 * Math.floor(c / 3);
    for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) peer.add((br + dr) * 9 + bc + dc);
    peer.delete(S.sel);
    const v0 = S.vals[S.sel];
    if (v0) for (let i = 0; i < 81; i++) if (S.vals[i] === v0) same.add(i);
  }
  /* 冲突红环已撤（2026-12-28）：填错不再当场提示——
     错误静默计数（setVal 比对唯一解），通关时结算。 */
  return { same, peer, notes: S.userNotes };
}

function renderPractice() {
  let hl = null;
  if (S.hint) hl = hlFromTeachHint(S.hint);
  renderBoard(P.cells, S.vals, S.cands, S.showCands, S.givens, hl, S.sel, practiceView());
}

function renderPad() {
  document.querySelectorAll("#padDigits .padn").forEach((b) => {
    const d = Number(b.dataset.d);
    let cnt = 0;
    for (const v of S.vals) if (v === d) cnt++;
    b.querySelector(".rem").textContent = 9 - cnt;
    b.classList.toggle("done", cnt >= 9);
  });
  $("#btnNotes").classList.toggle("on", S.notes);
  $("#btnUndo").disabled = S.undo.length === 0;
}

function fmtClock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function renderStats() {
  $("#statTime").textContent = fmtClock(S.done ? S.doneMs : Date.now() - S.t0);
  const filled = S.vals.reduce((n, v) => n + (v ? 1 : 0), 0);
  $("#statProg").textContent = `${filled}/81`;
}

function renderAll() { renderPractice(); renderPad(); renderStats(); }

function startTimer(base) {
  clearInterval(S.timerId);
  S.t0 = base ?? Date.now();
  S.timerId = setInterval(renderStats, 1000);
  renderStats();
}
function stopTimer() { clearInterval(S.timerId); S.timerId = null; }

/* 通关判定：填满即结算。填错不当场提示（冲突红环与 ✗错 计数都已撤），
   错误静默计数、通关卡片一次性结算；撤销回非满盘则续表。 */
function checkDone() {
  const full = S.vals.every((x) => x !== 0);
  if (full && !S.done) {
    // 对解校验：满盘但≠解（静默错误藏到结算前）→ 不结算，提示修正。
    // S.sol=null（手动盘无基准）维持旧语义：满盘即通关。
    if (S.sol !== null && !S.vals.every((x, i2) => x === S.sol[i2])) {
      setHintCard(`<div class="tip-label">📋 盘已满</div><div class="small muted" style="margin-top:6px">有格与解不符。填错全程不提示，就藏在这里——擦掉怀疑格修正，或撤销检查。</div>`);
      return;
    }
    S.done = true;
    S.doneMs = Date.now() - S.t0;
    stopTimer();
    renderDone();   // 不再 doAnalyze：满盘平凡可解，会把题目评级刷成 L1
  } else if (!full && S.done) {
    S.done = false;
    startTimer(Date.now() - S.doneMs);   // 续表：base 传入防 startTimer 清零
    setHintCard(`<div class="tip-label">↩ 已撤销一步</div><div class="small muted" style="margin-top:6px">计时已续，继续填。</div>`);
  }
}

function renderDone() {
  const perfect = S.mistakes === 0;
  setHintCard(`
    <div class="tip-label">🎉 通关！</div>
    <div class="tip-expl">难度 <b>${DIFF_CN[S.level] ?? S.level}</b><br>
      用时 <b>${fmtClock(S.doneMs)}</b> · ${S.sol === null ? "手动盘·无唯一解基准，错误不计" : perfect ? "零失误 🏆" : `错误 <b>${S.mistakes}</b> 处`}</div>
    <div class="small muted" style="margin-top:6px">填错全程不提示，只在这里结算。chips 换难度，或点下面再来一盘。</div>
    <div style="margin-top:8px"><button id="btnDoneGen" class="primary">🎲 再来一盘</button></div>`);
  renderStats();
}

function setHintCard(html) { $("#hintBody").innerHTML = html; }

function banner(html) {
  setHintCard(`<div class="err-banner">${html}</div>`);
}

function doAnalyze(silent) {
  const a = analyze(toNull(S.vals));
  S.analysis = a;
  const card = $("#cardAnalysis");
  if (!a.hasSolution) {
    card.hidden = false;
    $("#analysisBody").innerHTML = `<div class="err-banner">盘面无解（或非法）。</div>`;
    if (!silent) banner("分析：该盘面<b>无解或非法</b>。");
    return;
  }
  card.hidden = false;
  const bars = (a.usedStrategies || [])
    .slice().sort((x, y) => y.freq - x.freq);
  const maxF = Math.max(1, ...bars.map((b) => b.freq));
  $("#analysisBody").innerHTML = `
    <div class="an-grid">
      <div><span class="k">难度评级</span><br><span class="v"><span class="lvl-badge">${a.difficulty ?? "?"}</span></span></div>
      <div><span class="k">最难技巧</span><br><span class="v">${a.hardestTechnique ?? "—"}</span></div>
      <div><span class="k">工作量 score</span><br><span class="v">${a.score?.toFixed(1) ?? "—"}</span></div>
      <div><span class="k">繁琐度 tedium</span><br><span class="v">${a.tedium?.toFixed(2) ?? "—"}</span></div>
    </div>
    <div class="k muted" style="font-size:12px;margin-bottom:4px">用到的技巧（频次）</div>
    ${bars.map((b) => `
      <div class="strat-row">
        <span class="nm" title="${b.title}">${b.title}</span>
        <span class="bar" style="width:${Math.max(6, (b.freq / maxF) * 140)}px"></span>
        <span class="fq">×${b.freq}</span>
      </div>`).join("")}`;
  if (!silent) banner(`分析完成：评级 <b>${a.difficulty}</b>，最难技巧 <b>${a.hardestTechnique}</b>，score ${a.score?.toFixed(0)}。`);
}

// 解校验：getUniqueSolution 对非法盘也会返回"表面解"（不查 given 互撞），
// 这里做 27 单元唯一性 + given 兼容校验，不合法则置 null（错误不计、结算不谎称零失误）。
function isConsistentSolution(u, vals) {
  const a = Array.isArray(u) ? u.map(Number)
    : typeof u === "string" ? u.split("").map(Number) : null;
  if (!a || a.length !== 81 || a.some((x) => x < 1 || x > 9)) return false;
  const units = [];
  for (let r = 0; r < 9; r++) units.push(Array.from({ length: 9 }, (_, c) => r * 9 + c));
  for (let c = 0; c < 9; c++) units.push(Array.from({ length: 9 }, (_, r) => r * 9 + c));
  for (let br = 0; br < 3; br++) for (let bc = 0; bc < 3; bc++)
    units.push(Array.from({ length: 9 }, (_, k) => (br * 3 + Math.floor(k / 3)) * 9 + bc * 3 + k % 3));
  for (const u of units) if (new Set(u.map((i) => a[i])).size !== 9) return false;
  for (let i = 0; i < 81; i++) if (vals[i] && a[i] !== Number(vals[i])) return false;
  return true;
}

function loadPuzzle(vals, givens) {
  S.vals = vals; S.givens = givens; S.origVals = vals.slice();
  S.cands = computeCands(vals);
  S.hint = null; S.sel = -1; S.analysis = null;
  S.notes = false; S.userNotes = new Map(); S.undo = []; S.mistakes = 0;
  S.done = false; S.doneMs = 0;
  document.body.classList.remove("notes-on");
  S.sol = null;
  try {
    const u = getUniqueSolution(toNull(vals));
    S.sol = isConsistentSolution(u, vals) ? u : null;
  } catch (e) { S.sol = null; }
  $("#btnApply").disabled = true;
  $("#cardAnalysis").hidden = true;
  exitDemo(true);
  startTimer();
  renderAll();
  checkDone();
}

function doGenerate() {
  const lvl = S.level;
  const raw = $("#seed").value.trim();
  const opts = { timeoutMs: 30000, maxAttempts: 400 };
  if (raw !== "") opts.seed = Number(raw) >>> 0;
  let board;
  try { board = generate(lvl, opts); }
  catch (e) { banner(`生成失败：${e.message}`); return; }
  const givens = new Set();
  board.forEach((v, i) => { if (v) givens.add(i); });
  loadPuzzle(board.map((v) => v ?? 0), givens);
  doAnalyze(true);
  setHintCard(`已生成 <b>${DIFF_CN[lvl] ?? lvl}</b> 题目（${givens.size} 个已知数）。` +
    `点格子选中，用数字面板、键盘或直接点格内候选填数；填错不提示、通关时结算；卡住就点「🎓 教我下一步」。`);
}

function doTeach() {
  exitDemo();
  const dup = findDuplicate(S.vals);
  if (dup) {
    banner(`盘面有重复数字：<b>${rc(dup.a)}</b> 与 <b>${rc(dup.b)}</b> 都是 <b>${dup.digit}</b>（同行/列/宫）。先撤销冲突格，再教学。`);
    return;
  }
  const tip = teachHint(toNull(S.vals), S.cands, TEACH_MODE.CONTINUE);
  if (!tip) {
    if (S.vals.every((v) => v !== 0)) {
      if (S.done) renderDone(); else checkDone();
    } else {
      const a = analyze(toNull(S.vals));
      const sol = getUniqueSolution(toNull(S.vals));
      banner(`逻辑技巧卡住了。${SOLVE_ERR_CN[a.hasSolution ? SOLVE_ERROR.NEEDS_GUESSING : SOLVE_ERROR.MULTIPLE_SOLUTIONS] ?? ""}` +
        (sol ? `<br>完整解法存在（可点「自动演示」用回溯补完，或自行对照）。` : ""));
    }
    return;
  }
  S.hint = tip;
  $("#btnApply").disabled = false;
  const elimTxt = (tip.elimMarks || [])
    .map((m) => `${rc(m.index)} 划消 <b style="color:var(--red)">${m.digit}</b>`).join("，");
  setHintCard(`
    <div class="tip-label">${tip.label}${tip.digit ? `<span class="tip-digit">${tip.digit}</span>` : ""}</div>
    ${tip.focusCell != null ? `<div class="muted small">焦点格：${rc(tip.focusCell)}</div>` : ""}
    <div class="tip-expl">${tip.explanation}</div>
    ${elimTxt ? `<div class="small muted">本步动作：${elimTxt}</div>` : ""}
    <div class="small muted" style="margin-top:6px">看懂后点「✓ 应用这一步」落到盘面（高亮：绿=图形数字，红=划消，紫=节点，蓝=区域）。</div>`);
  renderAll();
}

function doApply() {
  if (!S.hint) return;
  const lab = S.hint.label;
  const next = applyTeachStep(toNull(S.vals), S.cands, S.hint.step);
  if (!next) { banner("应用失败：引擎拒绝该步骤。"); return; }
  S.vals = next.board; S.cands = next.candidates; S.hint = null;
  $("#btnApply").disabled = true;
  renderAll();
  if (S.vals.every((v) => v !== 0)) checkDone();
  else setHintCard(`<div class="tip-label">✓ 已应用：${lab}</div>
    <div class="small muted" style="margin-top:6px">继续「教我下一步」逐步跟学，或点「自动演示」回放完整解法。</div>`);
}

/* ---------------- 填数 / 笔记 / 撤销 ---------------- */

function pushUndo(entry) {
  if (S.undo.length > 200) S.undo.shift();
  S.undo.push(entry);
}

function popCell(i) {
  const el = P.cells[i].v;
  el.classList.remove("pop");
  void el.offsetWidth;
  el.classList.add("pop");
}

function setVal(i, v) {
  if (i < 0 || S.givens.has(i)) return;
  if (S.vals[i] === v) return;
  const mis = v !== 0 && S.sol !== null && v !== S.sol[i];
  pushUndo({ kind: "val", i, prev: S.vals[i], mis });
  S.vals[i] = v;
  if (v) {
    S.userNotes.delete(i);
    if (mis) S.mistakes++;
  } else {
    S.userNotes.delete(i);
  }
  S.cands = computeCands(S.vals);
  S.hint = null;
  $("#btnApply").disabled = true;
  renderAll();
  if (v) popCell(i);
  checkDone();
}

function toggleNote(i, d) {
  if (i < 0 || S.givens.has(i) || S.vals[i]) return;
  pushUndo({ kind: "note", i, prev: S.userNotes.get(i) ? [...S.userNotes.get(i)] : null });
  let s = S.userNotes.get(i);
  if (!s) { s = new Set(); S.userNotes.set(i, s); }
  if (s.has(d)) s.delete(d); else s.add(d);
  if (!s.size) S.userNotes.delete(i);
  renderAll();
}

function clearNotes(i) {
  if (i < 0 || !S.userNotes.has(i)) return;
  pushUndo({ kind: "clearnotes", i, prev: [...S.userNotes.get(i)] });
  S.userNotes.delete(i);
  renderAll();
}

function doUndo() {
  const u = S.undo.pop();
  if (!u) return;
  if (u.kind === "val") {
    S.vals[u.i] = u.prev;
    if (u.mis) S.mistakes = Math.max(0, S.mistakes - 1);
    if (u.prev) S.userNotes.delete(u.i);
    S.cands = computeCands(S.vals);
    S.hint = null;
    $("#btnApply").disabled = true;
  } else if (u.kind === "note") {
    if (u.prev) S.userNotes.set(u.i, new Set(u.prev));
    else S.userNotes.delete(u.i);
  } else if (u.kind === "clearnotes") {
    S.userNotes.set(u.i, new Set(u.prev));
  }
  renderAll();
  checkDone();
}

function toggleNotes() {
  S.notes = !S.notes;
  document.body.classList.toggle("notes-on", S.notes);
  renderPad();
}

/* ---------------- auto demo ---------------- */

function demoStateAt(i) {
  const vals = S.demo.base.slice();
  for (let k = 0; k <= i; k++)
    for (const u of S.demo.steps[k].updates)
      if (u.filledValue != null) vals[u.index] = u.filledValue;
  return vals;
}

function demoRender() {
  const D = S.demo;
  const i = D.i;
  const step = D.steps[i];
  const vals = demoStateAt(i);
  const cands = computeCands(vals);
  const hl = hlFromSolveStep(step, vals);
  renderBoard(P.cells, vals, cands, S.showCands, S.givens, hl, -1, null);
  $("#demoStep").textContent = `第 ${i + 1}/${D.steps.length} 步`;
  $("#scrub").value = i + 1;
  const placed = step.updates.find((u) => u.filledValue != null);
  const elims = [...new Set(step.updates.map((u) => u.eliminatedCandidate).filter(Boolean))];
  $("#demoStrategy").innerHTML =
    `<span style="color:var(--purple)">${step.strategy}</span> — ` +
    (step.type === "value"
      ? `填入 ${rc(placed.index)} = <b style="color:var(--green)">${placed.filledValue}</b>`
      : `划消 ${elims.map((d) => d).join("/")}（红）`);
}

function demoTick() {
  const D = S.demo;
  if (!D || !D.playing) return;
  if (D.i >= D.steps.length - 1) {
    D.playing = false; $("#btnPlay").textContent = "▶";
    $("#demoStrategy").innerHTML += ` <span class="muted">— 演示完成 🎉</span>`;
    return;
  }
  D.i++;
  demoRender();
  D.timer = setTimeout(demoTick, D.speed);
}

function startDemo() {
  if (S.demo) { exitDemo(); return; }
  const r = solve(toNull(S.vals));
  if (!r.solved) {
    banner(`自动演示失败：${SOLVE_ERR_CN[r.errorCode] ?? r.error}`);
    return;
  }
  if (!r.steps.length) { banner("盘面已填满，无需演示。"); return; }
  S.hint = null; $("#btnApply").disabled = true;
  S.demo = { steps: r.steps, i: -1, base: S.vals.slice(), playing: true,
             speed: Number($("#speed").value), timer: null };
  $("#cardDemo").hidden = false;
  $("#scrub").max = r.steps.length;
  $("#btnDemo").textContent = "■ 演示中…";
  $("#btnPlay").textContent = "⏸";
  demoTick();
}

function exitDemo(silent) {
  const D = S.demo;
  if (!D) return;
  clearTimeout(D.timer);
  S.demo = null;
  $("#cardDemo").hidden = true;
  $("#btnDemo").textContent = "▶ 自动演示";
  if (!silent) renderAll();
}

/* ---------------- practice events ---------------- */

function bindPractice() {
  P.cells = makeBoard(boardEl, null, (i) => {
    S.sel = S.sel === i ? -1 : i;   // 再点一次取消选中
    renderAll();
  }, (i, d) => {
    // 点格内候选直接填数（笔记模式下 = 切换笔记）
    S.sel = i;
    if (S.notes) toggleNote(i, d); else setVal(i, d);
  });

  // 难度 chips（点击即切难度并生成）
  const chips = $("#chips");
  for (const d of DIFFICULTIES) {
    const b = document.createElement("button");
    b.className = "chip" + (d === S.level ? " on" : "");
    b.dataset.lv = d;
    b.textContent = d;
    b.title = DIFF_CN[d] ?? d;
    b.addEventListener("click", () => {
      S.level = d;
      chips.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === b));
      doGenerate();
    });
    chips.appendChild(b);
  }

  // 数字面板 1–9
  const padEl = $("#padDigits");
  for (let d = 1; d <= 9; d++) {
    const b = document.createElement("button");
    b.className = "padn";
    b.dataset.d = d;
    b.innerHTML = `<b>${d}</b><i class="rem">9</i>`;
    b.addEventListener("click", () => {
      if (S.sel < 0) { banner("先点一个格子，再填数。"); return; }
      if (S.notes) toggleNote(S.sel, d);
      else setVal(S.sel, d);
    });
    padEl.appendChild(b);
  }

  // 明暗主题切换（localStorage 持久化；head 内联脚本已防首屏闪烁）
  const themeBtn = $("#btnTheme");
  if (themeBtn) {
    const applyTheme = (t) => {
      document.documentElement.dataset.theme = t;
      themeBtn.textContent = t === "dark" ? "🌙" : "☀️";
      try { localStorage.setItem("dojo-theme", t); } catch (e) { /* file:// 等隐私模式 */ }
    };
    applyTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    themeBtn.addEventListener("click", () =>
      applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
  }

  $("#btnGen").addEventListener("click", doGenerate);
  $("#hintBody").addEventListener("click", (e) => {
    if (e.target.id === "btnDoneGen") doGenerate();
  });
  $("#btnTeach").addEventListener("click", doTeach);
  $("#btnApply").addEventListener("click", doApply);
  $("#btnAnalyze").addEventListener("click", () => doAnalyze());
  $("#btnDemo").addEventListener("click", startDemo);
  $("#btnReset").addEventListener("click", () => {
    loadPuzzle(S.origVals.slice(), S.givens);
    setHintCard("已重置为题目原始盘面。");
  });
  $("#btnClear").addEventListener("click", () => {
    const vals = Array(81).fill(0);
    for (const i of S.givens) vals[i] = S.origVals[i];
    loadPuzzle(vals, S.givens);
    setHintCard("已清空手填数字（保留题目已知数）。");
  });
  $("#chkCands").addEventListener("change", (e) => {
    S.showCands = e.target.checked; renderAll();
  });

  $("#btnNotes").addEventListener("click", toggleNotes);
  $("#btnUndo").addEventListener("click", doUndo);
  $("#btnErase").addEventListener("click", () => {
    if (S.notes && S.userNotes.has(S.sel)) clearNotes(S.sel);
    else setVal(S.sel, 0);
  });

  $("#speed").addEventListener("change", (e) => { if (S.demo) S.demo.speed = Number(e.target.value); });
  $("#btnPlay").addEventListener("click", () => {
    const D = S.demo; if (!D) return;
    D.playing = !D.playing;
    $("#btnPlay").textContent = D.playing ? "⏸" : "▶";
    if (D.playing) demoTick();
  });
  $("#scrub").addEventListener("input", (e) => {
    const D = S.demo; if (!D) return;
    D.playing = false; $("#btnPlay").textContent = "▶";
    clearTimeout(D.timer);
    D.i = Math.max(0, Number(e.target.value) - 1);
    demoRender();
  });
  $("#btnDemoExit").addEventListener("click", () => exitDemo());

  $("#btnLoad").addEventListener("click", loadManual);
  $("#manual").addEventListener("keydown", (e) => { if (e.key === "Enter") loadManual(); });

  document.addEventListener("keydown", (e) => {
    if (e.target?.matches?.("input,select,textarea")) return;
    if ($("#tab-atlas") && !$("#tab-atlas").hidden) return;
    if (S.demo) return;
    const i = S.sel;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { doUndo(); e.preventDefault(); return; }
    if (e.key === "Escape") { S.sel = -1; renderAll(); e.preventDefault(); return; }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === "n") { toggleNotes(); e.preventDefault(); return; }
    if (/^[1-9]$/.test(e.key)) {
      const d = Number(e.key);
      if (i < 0) { banner("先点一个格子，再填数。"); e.preventDefault(); return; }
      if (S.notes) toggleNote(i, d); else setVal(i, d);
      e.preventDefault();
    }
    else if (e.key === "0" || e.key === "Backspace" || e.key === "Delete") {
      if (S.notes && S.userNotes.has(i)) clearNotes(i); else setVal(i, 0);
      e.preventDefault();
    }
    else if (e.key.startsWith("Arrow") && i >= 0) {
      const r = Math.floor(i / 9), c = i % 9;
      let nr = r, nc = c;
      if (e.key === "ArrowUp") nr = (r + 8) % 9;
      if (e.key === "ArrowDown") nr = (r + 1) % 9;
      if (e.key === "ArrowLeft") nc = (c + 8) % 9;
      if (e.key === "ArrowRight") nc = (c + 1) % 9;
      S.sel = nr * 9 + nc; renderAll(); e.preventDefault();
    }
  });
}

function loadManual() {
  const raw = $("#manual").value.replace(/\s+/g, "");
  if (raw.length !== 81) { banner(`手动盘需要 81 个字符（当前 ${raw.length}）。`); return; }
  const vals = [];
  for (const ch of raw) {
    if (ch >= "1" && ch <= "9") vals.push(Number(ch));
    else if (ch === "." || ch === "0" || ch === "_") vals.push(0);
    else { banner(`非法字符「${ch}」。`); return; }
  }
  const givens = new Set();
  vals.forEach((v, i) => { if (v) givens.add(i); });
  loadPuzzle(vals, givens);
  doAnalyze(true);
  if (!S.done) setHintCard(`手动盘已载入（${givens.size} 个已知数）。`);
}

/* ---------------- atlas ---------------- */

const A = { registry: [], examples: {}, cur: null, exIdx: 0, cells: null };

async function initAtlas() {
  try {
    const [reg, ex] = await Promise.all([
      fetch("data/registry.json").then((r) => r.json()),
      fetch("data/examples.json").then((r) => r.json()),
    ]);
    A.registry = reg;
    A.examples = ex.tactics || {};
  } catch {
    A.registry = TACTICS;
    A.examples = {};
  }
  buildTacticList();
}

function buildTacticList() {
  const wrap = $("#tacticList");
  wrap.innerHTML = "";
  const sorted = [...A.registry].sort((a, b) => a.rank - b.rank);
  let curLv = 0;
  for (const t of sorted) {
    const lv = LEVEL[t.id] ?? "?";
    if (lv !== curLv) {
      curLv = lv;
      const g = document.createElement("div");
      g.className = "tgroup";
      g.textContent = `L${lv}`;
      wrap.appendChild(g);
    }
    const row = document.createElement("div");
    row.className = "trow";
    row.dataset.id = t.id;
    const n = (A.examples[t.id] || []).length;
    const cn = CN[t.id] || [t.title, ""];
    row.innerHTML = `
      <span class="lv">L${lv}</span>
      <span class="nm"><b>${cn[0]}</b><i>${t.title}</i></span>
      <span class="ex">${n ? n + " 例" : ""}</span>
      <span class="rk">${t.rank}</span>`;
    row.addEventListener("click", () => openTactic(t.id, row));
    wrap.appendChild(row);
  }
}

function openTactic(id, row) {
  document.querySelectorAll(".trow").forEach((r) => r.classList.remove("on"));
  row?.classList.add("on");
  A.cur = id; A.exIdx = 0;
  const t = A.registry.find((x) => x.id === id);
  const cn = CN[id] || [t.title, ""];
  const det = $("#tacticDetail");
  det.innerHTML = `
    <div class="card">
      <div class="detail-head">
        <h2>${cn[0]}</h2>
        <span class="en">${t.title}</span>
        <span class="lvl-badge">L${LEVEL[id] ?? "?"}</span>
        <span class="muted small">rank ${t.rank} · score ${t.score ?? "—"}</span>
      </div>
      <div class="detail-desc">${cn[1]}</div>
      <div id="exArea"></div>
    </div>`;
  renderExample();
}

function renderExample() {
  const area = $("#exArea");
  const id = A.cur;
  const exs = A.examples[id] || [];
  if (!exs.length) {
    area.innerHTML = `<div class="atlas-empty">暂无实例（该技巧的示例生成器未命中）。回到练习页用 L${LEVEL[id]}+ 的题目碰运气，或直接读上面的讲解。</div>`;
    return;
  }
  const e = exs[A.exIdx];
  area.innerHTML = `
    <div class="ex-nav">
      <button id="exPrev" ${A.exIdx === 0 ? "disabled" : ""}>‹</button>
      <span class="muted small">实例 ${A.exIdx + 1}/${exs.length}</span>
      <button id="exNext" ${A.exIdx === exs.length - 1 ? "disabled" : ""}>›</button>
      <span class="muted small">来源：${e.source === "hunter" ? "实战盘提取" : "示例生成器"}</span>
    </div>
    <div class="ex-wrap">
      <div><div id="exBoard" class="board"></div></div>
      <div style="flex:1;min-width:240px">
        <div class="ex-caption">${e.caption || e.step.strategy}</div>
        <div id="exStepDetail"></div>
      </div>
    </div>`;
  $("#exPrev").addEventListener("click", () => { A.exIdx--; renderExample(); });
  $("#exNext").addEventListener("click", () => { A.exIdx++; renderExample(); });

  const cells = makeBoard($("#exBoard"), 36, null);
  A.cells = cells;
  const vals = e.board.slice();
  const hl = hlFromSolveStep(e.step, vals);
  const cands = e.candidates && e.candidates.length === 81 ? e.candidates : computeCands(vals);
  renderBoard(cells, vals, cands, true, new Set(vals.map((v, i) => (v ? i : -1)).filter((i) => i >= 0)), hl, -1, null);

  const step = e.step;
  const rows = step.updates.map((u) => {
    if (u.filledValue != null)
      return `<tr><td>${rc(u.index)}</td><td style="color:var(--green)">填入 ${u.filledValue}</td></tr>`;
    if (u.eliminatedCandidate)
      return `<tr><td>${rc(u.index)}</td><td style="color:var(--red)">划消 ${u.eliminatedCandidate}</td></tr>`;
    return `<tr><td>${rc(u.index)}</td><td>备注 +${u.addedCandidate}</td></tr>`;
  });
  $("#exStepDetail").innerHTML = `
    <div class="muted small" style="margin-bottom:4px">本步动作（${step.type === "value" ? "填数" : "划消"}）：</div>
    <table class="ex-steps"><tr><th>格</th><th>动作</th></tr>${rows.join("")}</table>`;
}

/* ---------------- tabs ---------------- */

function bindTabs() {
  document.querySelectorAll("nav button").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("nav button").forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      const tab = b.dataset.tab;
      $("#tab-practice").hidden = tab !== "practice";
      $("#tab-atlas").hidden = tab !== "atlas";
    });
  });
}

/* ---------------- boot ---------------- */

bindTabs();
bindPractice();
initAtlas();
$("#engineBadge").textContent = "sudoku-core 4.1.1 · 31 techniques · MIT";
doGenerate(); // 开局自动摆一盘 L6

// QA 探针钩子（dev）：只读状态快照
window.__S = S;
