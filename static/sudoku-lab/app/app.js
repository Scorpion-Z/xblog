import {
  generate, solve, analyze, teachHint, applyTeachStep, candidatesFromBoard,
  TEACH_MODE, DIFFICULTIES, TACTICS, getUniqueSolution, SOLVE_ERROR,
} from "../sudoku-core/dist/index.mjs";

/* ---------------- constants ---------------- */

const rc = (i) => `${Math.floor(i / 9) + 1}行${(i % 9) + 1}列`;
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
  "x-wing": ["X 翼（矩形删减）", "某数字在两行中各恰有两个候选格，且四角同列成矩形 → 每列必被其中一角占据，这些列的其它格划消该数字。"],
  "hidden-pair": ["隐性数对", "宫内两个数字各自只出现在两个格子里 → 这两格被它们锁定，格内其它候选划消。"],
  "hidden-groups": ["隐性数组", "宫内 n 个数字的候选合计只落在 n 个格子里（集体锁定）→ 这 n 格划掉其余所有候选。含隐性三数组/四数组。"],
  "naked-triple": ["显性三数组", "同宫三格的候选合起来恰好只有三个数字 → 三数被锁死，其余格划消这三个数。"],
  "naked-quad": ["显性四数组", "同宫四格的候选合起来恰好只有四个数字 → 四数锁死，其余格划消。"],
  "swordfish": ["剑鱼", "X-Wing 的三线版：某数字在三行中各占 2–3 个候选格、恰好覆盖三列 → 这三列的其它格划消该数字。"],
  "skyscraper": ["摩天楼", "两把同方向的『X-Wing 半梯』共柱（或同行）→ 两『顶』必有一真，同时看见两顶的格子划消该数字。"],
  "two-string-kite": ["双线风筝", "一行一列各有一对共轭候选，相交于同一宫（风筝）→ 两端至少一真，同时看见『风筝尾』与另一端的格划消该数字。"],
  "crane": ["鹤", "风筝的变体：宫内共轭对 + 线上共轭对，远程端同时看见风筝尾 → 划消公共格中的该数字。"],
  "y-wing": ["Y 翼（双值翼）", "三格双值：枢轴格 {a,b}，两翼格分别 {a,c}、{b,c} → 同时看见两翼的格子划消公共数字 c。"],
  "w-wing": ["W 翼（双值桥）", "两个内容相同的雙值格 {a,b}，由数字 a 的一对共轭候选连通，且两格同看一格 → 该公共格划消 b（或 a，视连通数字而定）。"],
  "xyz-wing": ["XYZ 翼（三值翼）", "三值枢轴格 {a,b,c} + 两个雙值翼 {a,c}、{b,c} → 同时看见三格的格子划消枢轴的『多余数字』。"],
  "wxyz-wing": ["WXYZ 翼（四值锁）", "三值格 + 三个雙值格的组合锁定 → 看见三值格的额外数字与全部翼的格子，划消该额外数字。"],
  "simple-colouring": ["简单染色法", "某数字的共轭对连成链，可两色染色；若一色导致矛盾（同宫两同色）→ 该色全灭，划消所有该色候选。"],
  "empty-rectangle": ["空矩形", "宫内某数字的候选行与列不相交，形成『空矩形』；配合宫外的共轭对 → 划消交叠视野中的候选。"],
  "unique-rectangle": ["唯一矩形", "四格成矩形、同宫两角共享雙值 {a,b} → 若四点全留 {a,b} 将双解，违反唯一解 → 用强链破型（划消或锁定）。"],
  "finned-x-wing": ["带鳍 X-Wing", "X-Wing 矩形某一角的宫内多出一个『鳍』候选 → 同时看见鳍与对应角的格子划消该数字。"],
  "finned-swordfish": ["带鳍剑鱼", "剑鱼带鳍：鳍格与鱼身同宫 → 看见鳍及鱼身覆盖格的公共格划消该数字。"],
  "jellyfish": ["蜇鱼", "剑鱼的四线版：某数字在四行中各占 2–3 个候选格、覆盖四列 → 这四列的其它格划消该数字。"],
  "finned-jellyfish": ["带鳍蜇鱼", "蜇鱼带鳍的推广 elimination，思路同带鳍剑鱼。"],
  "bug-plus-one": ["虫加一（BUG+1）", "全盘只剩一个格子有 3 个候选、其余全是雙值格 → 唯一解原理下，这个『虫+1』格的多余数字必为答案（否则雙值环无解可停）。"],
  "x-chain": ["X-链", "同一数字的共轭对串成强弱交替链 → 链两端同时看见的格子（或链内某数字出现两次处的共视格）划消该数字。"],
  "xy-chain": ["XY-链", "雙值格串成的链（相邻格共享一个数字）→ 同时看见链首、链尾『结论数字』的格子划消它。"],
  "3d-medusa": ["美杜莎（3D-Medusa）", "把染色法升级到『格×数字』节点，强弱关系全盘传导 → 一次性大批量划消。精通之路的分水岭。"],
  "aic": ["交替推理链 (AIC)", "强推理与弱推理交替的通用链框架：链上任意两点若能『看见』同一格，即可对该格划消——高级链技巧的统一语言。"],
  "nishio": ["试数法 (Nishio)", "假设某候选为真，沿链推出矛盾 → 划消该假设候选。唯一带『试错』色彩的技巧，L10 的看家本领。"],
  "impossible-candidate": ["非法候选", "你笔记里标了某个数，但同排/同列/同宫的同伴格已经放了它 → 这条笔记必非法，擦掉。"],
  "missing-candidate": ["缺失候选", "某个候选没有任何排除依据却被擦掉了 → 补回笔记，免得后面的技巧漏看它。"],
  "hidden-quad": ["隐性四数组", "宫内四个数字的候选合计只落在四个格子里（集体锁定）→ 这四格划掉其余所有候选。"],
};

/* ---- 技巧中文名查询 ----
   引擎 step.strategy 带 " Strategy" 后缀、tip.label 可能带 "(Box)" 等 house 后缀；
   统一去后缀查 STRAT2ID → CN 表。查不到就原样返回（不吞信息）。 */
const STRAT2ID = {
  "3D-Medusa Strategy": "3d-medusa", "AIC Strategy": "aic",
  "BUG+1 Strategy": "bug-plus-one", "Crane Strategy": "crane",
  "Empty Rectangle Strategy": "empty-rectangle",
  "Finned Jellyfish Strategy": "finned-jellyfish",
  "Finned Swordfish Strategy": "finned-swordfish",
  "Finned X-Wing Strategy": "finned-x-wing",
  "Hidden Groups Strategy": "hidden-groups",
  "Hidden Pair Strategy": "hidden-pair", "Hidden Quad Strategy": "hidden-quad",
  "Single Candidate Strategy": "hidden-single",
  "Hidden Triple Strategy": "hidden-triple", "Jellyfish Strategy": "jellyfish",
  "Naked Pair Strategy": "naked-pair", "Naked Quadruple Strategy": "naked-quad",
  "Visual Elimination Strategy": "naked-single",
  "Naked Triplet Strategy": "naked-triple",
  "Nishio Forcing Chain Strategy": "nishio", "Open Singles Strategy": "open-singles",
  "Pointing Elimination Strategy": "pointing-elimination",
  "Simple Colouring Strategy": "simple-colouring",
  "Skyscraper Strategy": "skyscraper", "Swordfish Strategy": "swordfish",
  "Two-String-Kite Strategy": "two-string-kite",
  "Unique Rectangle Strategy": "unique-rectangle",
  "W-Wing Strategy": "w-wing", "WXYZ-Wing Strategy": "wxyz-wing",
  "X-Chain Strategy": "x-chain", "X-Wing Strategy": "x-wing",
  "XY-Chain Strategy": "xy-chain", "XYZ-Wing Strategy": "xyz-wing",
  "Y-Wing Strategy": "y-wing",
  // 教学伪策略（teachHint 自产，非求解器技巧）
  "Naked Single": "naked-single", "Hidden Single": "hidden-single",
  "Impossible Candidate": "impossible-candidate",
  "Missing Candidate": "missing-candidate",
};
function cnOf(label) {
  if (!label) return null;
  const id = STRAT2ID[label] || STRAT2ID[label.replace(/\s*\([^)]*\)\s*$/, "")];
  return id ? (CN[id] || null) : null;
}
const cnName = (label) => (cnOf(label) || [])[0] || label;
const cnDesc = (label) => (cnOf(label) || [])[1] || "";
/** 实例说明：examples.json 的 caption 形如 "Pointing Elimination Strategy: …"，
    开头换成中文名，冒号后原文保留；无 caption 回退技巧中文名。 */
function cnCaption(e) {
  const cap = e.caption || "";
  const st = e.step?.strategy || "";
  if (cap && st && cap.startsWith(st)) return cnName(st) + cap.slice(st.length);
  return cap || cnName(st);
}

/* ---------------- 这一步的推理叙述（教学卡） ----------------
   引擎只给技巧名 + 定义（"某数字在某宫里只剩一格可放"），学习者看不出
   「这一盘、这一步」为什么成立。这里用 tip 自带的快照（previewBoard /
   previewCandidates / digitCells / elimMarks / regionCells）把推理重建出来：
   隐性单数逐格列排除来源，显性单数按行/列/宫列同伴占用，划消步列
   划消清单 + 图形格 + 区域，指向排除补一句「线内锁定」。 */
function whyText(tip) {
  const V = tip.previewBoard || S.vals;
  const C = tip.previewCandidates || [];
  const rowOf = (i) => (i / 9) | 0;
  const colOf = (i) => i % 9;
  const boxOf = (i) => (((rowOf(i) / 3) | 0) * 3) + (((colOf(i) / 3) | 0));
  const peersOf = (i) => {
    const r = rowOf(i), c = colOf(i), s = [];
    const br = ((r / 3) | 0) * 3, bc = ((c / 3) | 0) * 3;
    for (let k = 0; k < 9; k++) { s.push(r * 9 + k, k * 9 + c); }
    for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) s.push((br + dr) * 9 + bc + dc);
    return s.filter((x) => x !== i);
  };
  const unitOf = (e, p) => (rowOf(p) === rowOf(e) ? "行" : colOf(p) === colOf(e) ? "列" : "宫");
  const houseCells = (f, kind) => {
    const r = rowOf(f), c = colOf(f), a = [];
    if (kind === "Row") for (let k = 0; k < 9; k++) a.push(r * 9 + k);
    else if (kind === "Column") for (let k = 0; k < 9; k++) a.push(k * 9 + c);
    else {
      const br = ((r / 3) | 0) * 3, bc = ((c / 3) | 0) * 3;
      for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) a.push((br + dr) * 9 + bc + dc);
    }
    return a;
  };
  const d = tip.digit, f = tip.focusCell;
  const lines = (arr) => arr.map((s) => `· ${s}`).join("<br>");

  // A. 隐性单数：逐格回答「别的格为什么不能放」
  const hm = /^Hidden Single \((Row|Column|Box)\)/.exec(tip.label || "");
  if (hm && d != null && f != null) {
    const r = rowOf(f), c = colOf(f);
    const kind = hm[1] === "Row" ? `第 ${r + 1} 行` : hm[1] === "Column" ? `第 ${c + 1} 列` : `宫 ${boxOf(f) + 1}`;
    const excl = [];
    for (const e of houseCells(f, hm[1])) {
      if (e === f || V[e] !== 0 || (C[e] || []).includes(d)) continue;
      const bs = peersOf(e).filter((p) => V[p] === d);
      if (!bs.length) continue;
      const b = bs[0], u = unitOf(e, b);
      const uIdx = u === "行" ? `第 ${rowOf(b) + 1} 行` : u === "列" ? `第 ${colOf(b) + 1} 列` : `宫 ${boxOf(b) + 1}`;
      excl.push(`· ${rc(e)} ← ${rc(b)}（同${u}）：${uIdx} 已经有了 ${d}，本格再放就重复`);
    }
    return `<div class="why-h">这一步的推理 · 隐性单数</div>` +
      `<div class="why-rule">规则：一行/列/宫里 1–9 每个数字恰好出现一次 —— 一个家里已经落了 ${d}，就等于把它其余格子的 ${d} 全扫掉。</div>` +
      lines(excl) +
      `<br>${kind} 的 8 个非焦点格逐个看，没有一个能放 ${d}；但 ${kind} 迟早必须有一个 ${d} → 只能落在 <b>${rc(f)}</b> → 填 <b>${d}</b>。`;
  }

  // B. 显性单数：同伴格按行/列/宫列占用数字
  if (tip.label === "Naked Single" && d != null && f != null) {
    const g = { 行: [], 列: [], 宫: [] };
    for (const p of peersOf(f)) {
      if (V[p] !== 0) g[unitOf(f, p) === "行" ? "行" : unitOf(f, p) === "列" ? "列" : "宫"].push(V[p]);
    }
    const used = new Set([...g.行, ...g.列, ...g.宫]);
    const rem = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => !used.has(x));
    return `<div class="why-h">这一步的推理 · 显性单数</div>` +
      `<div class="why-rule">规则：一个家每数字至多一次；${rc(f)} 的 20 个同伴（同行 8 + 同列 8 + 同宫 7）各占掉一个数字。</div>` +
      lines([
        `· 同行（第 ${rowOf(f) + 1} 行）已落：${[...new Set(g.行)].sort().join(", ") || "无"} → 这些数字${rc(f)} 放不下`,
        `· 同列（第 ${colOf(f) + 1} 列）已落：${[...new Set(g.列)].sort().join(", ") || "无"} → 同上`,
        `· 同宫（宫 ${boxOf(f) + 1}）已落：${[...new Set(g.宫)].sort().join(", ") || "无"} → 同上`,
      ]) +
      `<br>9 个数字被占掉 ${used.size} 个，只剩 <b>${rem.join(",")}</b> → 填 <b>${rem[0] ?? d}</b>。`;
  }

  // C. 划消步：划消清单 + 图形格 + 区域；指向排除补线内锁定一句
  if ((tip.elimMarks || []).length) {
    const byDigit = {};
    for (const m of tip.elimMarks) (byDigit[m.digit] ||= []).push(m.index);
    const elimLine = Object.entries(byDigit)
      .map(([dg, cs]) => `从 ${cs.map(rc).join("、")} 划消 <b style="color:var(--red)">${dg}</b>`).join("；");
    const pat = (tip.digitCells || []).map(rc).join("、");
    const rows = [...new Set((tip.regionCells || []).map(rowOf))].sort();
    const cols = [...new Set((tip.regionCells || []).map(colOf))].sort();
    const boxes = [...new Set((tip.regionCells || []).map(boxOf))].sort();
    const cont = (a) => a.length > 0 && a[a.length - 1] - a[0] === a.length - 1;
    const rng = (a) => (a.length === 1 ? `${a[0] + 1}` : `${a[0] + 1}–${a[a.length - 1] + 1}`);
    const HROW = ["上带", "中带", "下带"], HCOL = ["左带", "中带", "右带"];
    let reg;
    if (cols.length === 9 && rows.length === 3 && boxes.length === 3 && cont(rows) && cont(boxes)) {
      reg = `${HROW[(rows[0] / 3) | 0]}（第 ${rng(rows)} 行）`;
    } else if (rows.length === 9 && cols.length === 3 && boxes.length === 3 && cont(cols) && cont(boxes)) {
      reg = `${HCOL[(cols[0] / 3) | 0]}（第 ${rng(cols)} 列）`;
    } else {
      reg = [...(cont(rows) ? [`行 ${rng(rows)}`] : rows.map((x) => `第 ${x + 1} 行`)),
        ...(cont(cols) ? [`列 ${rng(cols)}`] : cols.map((x) => `第 ${x + 1} 列`)),
        ...(cont(boxes) ? [`宫 ${rng(boxes)}`] : boxes.map((x) => `宫 ${x + 1}`))].join(" + ");
    }
    const extra = [];
    const dcs = tip.digitCells || [];
    if (dcs.length >= 2) {
      const rr = [...new Set(dcs.map(rowOf))], bb = [...new Set(dcs.map(boxOf))];
      const cc = [...new Set(dcs.map(colOf))];
      if (rr.length === 1 && bb.length === 1) extra.push(`${d} 在宫 ${bb[0] + 1} 里只落在第 ${rr[0] + 1} 行 → 第 ${rr[0] + 1} 行其余格的 ${d} 全划消`);
      else if (cc.length === 1 && bb.length === 1) extra.push(`${d} 在宫 ${bb[0] + 1} 里只落在第 ${cc[0] + 1} 列 → 第 ${cc[0] + 1} 列其余格的 ${d} 全划消`);
    }
    return `<div class="why-h">这一步的推理 · 图形划消</div>` +
      `<div class="why-rule">规则：图形格（绿）是 ${d} 在这个图形里能落的位置；被它们看见的格（红）再放 ${d} 就和图形格里的 ${d} 撞车。</div>` +
      elimLine +
      (pat ? `<br>图形格（绿）：${pat}` : "") +
      (reg ? `<br>区域（蓝）：${reg}` : "") +
      (extra.length ? `<br>${lines(extra)}` : "");
  }

  // D. 笔记调和步
  if (tip.label === "Missing Candidate" && f != null) {
    return `<div class="why-h">这一步的推理</div>${rc(f)} 缺候选 ${d}，且没有任何排除技巧 justify 擦掉它 → 应补记进笔记。`;
  }
  if (tip.label === "Impossible Candidate" && (tip.elimMarks || []).length) {
    const m = tip.elimMarks[0];
    const bl = (tip.relatedCells || [])[0];
    return `<div class="why-h">这一步的推理</div>${rc(m.index)} 记着 ${m.digit}，但${bl != null ? `同伴 ${rc(bl)} 已经放了 ${m.digit}，` : ""}这条笔记必非法 → 擦掉。`;
  }
  return "";
}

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
    d.dataset.i = i;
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
        else if (legal.has(dg)) s.className = showCands ? "on" : "off";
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
      <div><span class="k">最难技巧</span><br><span class="v">${a.hardestTechnique ? cnName(a.hardestTechnique) : "—"}</span></div>
      <div><span class="k">工作量 score</span><br><span class="v">${a.score?.toFixed(1) ?? "—"}</span></div>
      <div><span class="k">繁琐度 tedium</span><br><span class="v">${a.tedium?.toFixed(2) ?? "—"}</span></div>
    </div>
    <div class="k muted" style="font-size:12px;margin-bottom:4px">用到的技巧（频次）</div>
    ${bars.map((b) => `
      <div class="strat-row">
        <span class="nm" title="${b.title}">${cnName(b.title)}</span>
        <span class="bar" style="width:${Math.max(6, (b.freq / maxF) * 140)}px"></span>
        <span class="fq">×${b.freq}</span>
      </div>`).join("")}`;
  if (!silent) banner(`分析完成：评级 <b>${a.difficulty}</b>，最难技巧 <b>${cnName(a.hardestTechnique)}</b>，score ${a.score?.toFixed(0)}。`);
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
    <div class="tip-label"><b>${cnName(tip.label)}</b>${tip.digit ? `<span class="tip-digit">${tip.digit}</span>` : ""}<span class="small muted" style="margin-left:6px" title="${tip.label}">${tip.label}</span></div>
    ${tip.focusCell != null ? `<div class="muted small">焦点格：${rc(tip.focusCell)}</div>` : ""}
    ${whyText(tip) ? `<div class="tip-why">${whyText(tip)}</div>` : ""}
    <div class="small muted" style="margin-top:8px">技巧原理（通用定义）</div>
    <div class="tip-expl">${cnDesc(tip.label) || tip.explanation}</div>
    ${cnDesc(tip.label) && tip.explanation ? `<div class="small muted" style="margin-top:4px">引擎原文：${tip.explanation}</div>` : ""}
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
  else    setHintCard(`<div class="tip-label">✓ 已应用：<b>${cnName(lab)}</b></div>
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
  pushUndo({ kind: "val", i, prev: S.vals[i], mis,
    prevNotes: S.userNotes.get(i) ? [...S.userNotes.get(i)] : null });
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
    // 填数会清笔记 → 撤销填数要还原填前笔记（u.prevNotes），而非一律删
    if (u.prevNotes) S.userNotes.set(u.i, new Set(u.prevNotes));
    else S.userNotes.delete(u.i);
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
    `<span style="color:var(--purple)" title="${step.strategy}">${cnName(step.strategy)}</span> — ` +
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
  if (R.open) closeRadial();   // 起演示前先收盘，免得盘悬在演示盘上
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

/* ---------------- radial menu · 圆形 1–9 盘 ---------------- */
/* 左键点空格 = 填数盘，右键点空格 = 笔记盘（辅助标记）。
   单个 #radial overlay fixed 定位在格心，9 键 40° 各一、1 在顶顺时针。
   关闭：点数字 / 点 hub / 盘外 pointerdown / Esc。
   候选可见时点格内会命中 cands span（点候选=直填），不经此处——两路并存。 */

const R = { open: false, i: -1, mode: "fill", el: null };
const RADIAL_R = 64;   // 圆周半径 px（键心距盘心）

function openRadial(i, mode) {
  closeRadial();
  R.open = true; R.i = i; R.mode = mode;
  const el = document.createElement("div");
  el.id = "radial";
  el.className = mode;
  for (let d = 1; d <= 9; d++) {
    const a = ((-90 + (d - 1) * 40) * Math.PI) / 180;
    let cnt = 0;
    for (const v of S.vals) if (v === d) cnt++;
    const noted = S.userNotes.get(i)?.has(d);
    const b = document.createElement("button");
    b.className = "rnb" + (cnt >= 9 && mode === "fill" ? " done" : "");
    b.style.setProperty("--k", d - 1);
    b.style.left = `${Math.cos(a) * RADIAL_R}px`;
    b.style.top = `${Math.sin(a) * RADIAL_R}px`;
    b.innerHTML = `<b${mode === "note" && noted ? ' class="on"' : ""}>${d}</b>`;
    b.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (mode === "note") toggleNote(i, d);
      else setVal(i, d);
      closeRadial();
    });
    el.appendChild(b);
  }
  const hub = document.createElement("div");
  hub.className = "rhub";
  hub.textContent = mode === "note" ? "笔记" : rc(i);
  hub.title = mode === "note" ? "笔记盘 · 点击关闭" : `${rc(i)} · 点击关闭`;
  hub.addEventListener("click", (ev) => { ev.stopPropagation(); closeRadial(); });
  el.appendChild(hub);
  document.body.appendChild(el);
  R.el = el;
  // 格心定位 + 视口钳制（整圆不出屏）
  const rect = P.cells[i].root.getBoundingClientRect();
  const half = RADIAL_R + 26;
  const cx = Math.min(Math.max(rect.left + rect.width / 2, half + 6), innerWidth - half - 6);
  const cy = Math.min(Math.max(rect.top + rect.height / 2, half + 6), innerHeight - half - 6);
  el.style.left = `${cx}px`;
  el.style.top = `${cy}px`;
  void el.offsetWidth;   // 冲刷初始样式再上 .in：transition 不依赖 rAF（后台 tab 也稳）
  el.classList.add("in");
}

function closeRadial() {
  if (!R.open) return;
  R.open = false;
  R.el?.remove();
  R.el = null;
}

/* ---------------- practice events ---------------- */

function bindPractice() {
  P.cells = makeBoard(boardEl, null, (i) => {
    if (S.demo) { S.sel = S.sel === i ? -1 : i; renderAll(); return; }
    S.sel = i;
    renderAll();
    if (!S.vals[i]) {
      // 空格：选中 + 填数盘；手指点只选中（输入走底部数字盘，不弹菜单）
      if (lastPT === "touch") closeRadial();
      else openRadial(i, "fill");
    } else closeRadial();                    // 已填格：纯选中（Esc 取消）
  }, (i, d) => {
    // 点格内候选直接填数（笔记模式下 = 切换笔记）
    S.sel = i;
    if (S.notes) toggleNote(i, d); else setVal(i, d);
  });

  // 右键空格 = 笔记盘；右键已填/已知格仅吞掉系统菜单
  let lastPT = "mouse";   // 最近一次 pointerdown 的 pointerType：手指长按吞菜单、鼠标右键仍开径向盘
  document.addEventListener("pointerdown", (e) => { lastPT = e.pointerType; if (e.pointerType === "touch" && !S.touch) applyTouch(); }, true);
  boardEl.addEventListener("contextmenu", (e) => {
    const cellEl = e.target.closest(".cell");
    if (!cellEl) return;
    e.preventDefault();
    if (S.demo) return;   // 演示播放中：只吞系统菜单，不在演示盘上叠笔记盘
    if (lastPT === "touch") return;  // 手指长按：只吞系统菜单，输入走底部数字盘（长按数字=笔记）
    const i = Number(cellEl.dataset.i);
    S.sel = i;
    renderAll();
    if (!S.vals[i]) openRadial(i, "note");
    else closeRadial();
  });

  /* 右键落在菜单体自身（hub/键）时 target 不是 .cell、进不了上面的 board 处理器
     （菜单中心=格心，hub 正好压在光标下）：这里兜底压掉系统菜单；
     fill 盘开着时右键本体 → 同格切笔记盘 */
  document.addEventListener("contextmenu", (e) => {
    if (!R.open || !e.target.closest("#radial")) return;
    e.preventDefault();
    if (R.mode !== "note") openRadial(R.i, "note");
  });

  // 盘外按下即收（点别的格时会先收、再由该格 click 重开/移动）
  document.addEventListener("pointerdown", (e) => {
    if (R.open && !e.target.closest("#radial")) closeRadial();
  }, true);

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
      if (b.dataset.tdone) { delete b.dataset.tdone; return; }  // touch pointerup 已作用过，防双触
      if (S.sel < 0) { banner("先点一个格子，再填数。"); return; }
      if (S.notes) toggleNote(S.sel, d);
      else setVal(S.sel, d);
    });
    // 触摸：轻点=填数，长按 380ms=候选笔记（免切模式）；preventDefault 挡 click 防双触
    b.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "touch") return;
      e.preventDefault();
      let note = false;
      const timer = setTimeout(() => { note = true; b.classList.add("nlp"); if (navigator.vibrate) navigator.vibrate(12); }, 380);
      const up = (ev) => {
        clearTimeout(timer);
        b.classList.remove("nlp");
        b.removeEventListener("pointerup", up);
        b.removeEventListener("pointercancel", up);
        // pointercancel = 浏览器收回指针（滚动接管）：只清场，不落子
        if (ev && ev.type === "pointercancel") return;
        // 有的引擎 touch pointerup 后仍发 click → 吞一次防双作用（长按笔记被填数覆盖）
        b.dataset.tdone = "1";
        setTimeout(() => { delete b.dataset.tdone; }, 700);
        if (S.sel < 0) { banner("先点一个格子，再填数。"); return; }
        if (note || S.notes) toggleNote(S.sel, d);
        else setVal(S.sel, d);
      };
      b.addEventListener("pointerup", up);
      b.addEventListener("pointercancel", up);
    });
    padEl.appendChild(b);
  }

  // 明暗主题切换（localStorage 持久化；head 内联脚本已防首屏闪烁）
  const themeBtn = $("#btnTheme");
  if (themeBtn) {
    let lastFlip = 0;
    const applyTheme = (t) => {
      document.documentElement.dataset.theme = t;
      themeBtn.textContent = t === "dark" ? "🌙" : "☀️";
      try { localStorage.setItem("dojo-theme", t); } catch (e) { /* file:// 等隐私模式 */ }
    };
    const flipTheme = () => {
      const now = performance.now();
      if (now - lastFlip < 400) return;  // 去抖：touch 下 click/pointerup 双触或 bounce 重发只翻一次
      lastFlip = now;
      applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    };
    applyTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    themeBtn.addEventListener("click", flipTheme);
    // 触屏兜底：iOS sticky 头 bounce/微滚会吞 click → pointerup 补翻（去抖防双翻）
    themeBtn.addEventListener("pointerup", (e) => { if (e.pointerType === "touch") flipTheme(); });
  }

  $("#btnGen").addEventListener("click", doGenerate);
  // 触屏探测：coarse pointer → 长按吞径向盘（不弹菜单），输入走底部数字盘
  const TOUCHMQ = window.matchMedia("(pointer: coarse)");
  const applyTouch = () => { S.touch = TOUCHMQ.matches || navigator.maxTouchPoints > 0; document.body.classList.toggle("touch", S.touch); };
  TOUCHMQ.addEventListener("change", applyTouch);
  applyTouch();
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
    if (S.sel < 0) { banner("先点一个格子，再擦除。"); return; }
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
    if (e.key === "Escape") { if (R.open) closeRadial(); else S.sel = -1; renderAll(); e.preventDefault(); return; }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === "n") { toggleNotes(); e.preventDefault(); return; }
    if (/^[1-9]$/.test(e.key)) {
      const d = Number(e.key);
      if (i < 0) { banner("先点一个格子，再填数。"); e.preventDefault(); return; }
      if (S.notes) toggleNote(i, d); else setVal(i, d);
      if (R.open) closeRadial();   // 盘开着时键盘填数 → 收盘，免得角标/余数陈旧
      e.preventDefault();
    }
    else if (e.key === "0" || e.key === "Backspace" || e.key === "Delete") {
      if (S.notes && S.userNotes.has(i)) clearNotes(i); else setVal(i, 0);
      if (R.open) closeRadial();
      e.preventDefault();
    }
    else if (e.key.startsWith("Arrow") && i >= 0) {
      const r = Math.floor(i / 9), c = i % 9;
      let nr = r, nc = c;
      if (e.key === "ArrowUp") nr = (r + 8) % 9;
      if (e.key === "ArrowDown") nr = (r + 1) % 9;
      if (e.key === "ArrowLeft") nc = (c + 8) % 9;
      if (e.key === "ArrowRight") nc = (c + 1) % 9;
      S.sel = nr * 9 + nc; renderAll();
      if (R.open) closeRadial();   // 选中移走 → 盘不再压在旧格上
      e.preventDefault();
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
        <div class="ex-caption">${cnCaption(e)}</div>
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
