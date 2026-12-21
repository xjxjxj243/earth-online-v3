'use strict';
/* 校验脚本：需要 Node.js，网站本身不依赖它。
   用法：node tools/verify-paths.js
   1. 对四个服务器穷举全部 4^8 = 65536 条选择路径，统计结局分布，检查 16 个结局是否都可达；
   2. 检查"专精型玩家"（每一步都朝目标结局选）是否真能解锁每个结局；
   3. 检查选项顺序是否出现"同一位次固定对应同一策略"的规律；
   4. 检查属性取值范围、事件与结局的字段完整性、文献与插画引用是否都能解析。 */
const path = require('path');
const base = path.join(__dirname, '..', 'js');

/* 这些脚本按浏览器普通 <script> 编写，依赖全局的 window 与 EO。 */
global.window = {};
Object.defineProperty(global, 'EO', { get: () => global.window.EO });

for (const f of ['core.js', 'refs.js', 'story/human.js', 'story/cat.js', 'story/ant.js', 'story/plant.js', 'lab.js', 'art.js']) {
  require(path.join(base, f));
}
const EO = global.window.EO;

let problems = 0;
const warn = (m) => { problems++; console.log('  ✗ ' + m); };

function simulate(sv, picks) {
  const attrs = Object.fromEntries(sv.attrs.map((a) => [a.id, 0]));
  const flags = {};
  const prim = [];
  sv.events.forEach((ev, i) => {
    const o = ev.options[picks[i]];
    Object.entries(o.delta || {}).forEach(([k, v]) => { attrs[k] += v; });
    Object.entries(o.set || {}).forEach(([k, v]) => { flags[k] = v; });
    const top = Object.entries(o.delta || {}).sort((a, b) => b[1] - a[1])[0];
    prim.push(top ? top[0] : null);
  });
  return { attrs, flags, picks: prim };
}

for (const id of ['human', 'cat', 'ant', 'plant']) {
  const sv = EO.servers[id];
  const n = sv.events.length;
  const optionCount = sv.events[0].options.length;
  const total = Math.pow(optionCount, n);
  const counts = Object.fromEntries(sv.endings.map((e) => [e.id, 0]));

  for (let code = 0; code < total; code++) {
    let c = code;
    const picks = [];
    for (let i = 0; i < n; i++) { picks.push(c % optionCount); c = Math.floor(c / optionCount); }
    const res = sv.decide(simulate(sv, picks));
    if (!(res.id in counts)) { warn(`${id}: 判定返回未知结局 ${res.id}`); continue; }
    counts[res.id]++;
  }

  console.log(`\n${sv.name}（${total} 条路径）`);
  Object.entries(counts).forEach(([k, v]) => {
    const pct = ((v / total) * 100).toFixed(1);
    console.log(`  ${k} ${String(v).padStart(6)}  ${pct}%`);
    if (v === 0) warn(`${id}: 结局 ${k} 不可达`);
    if (v / total < 0.1) warn(`${id}: 结局 ${k} 占比过低（${pct}%）`);
  });

  sv.endings.forEach((target) => {
    const attrs = Object.fromEntries(sv.attrs.map((a) => [a.id, 0]));
    const flags = {};
    sv.events.forEach((ev) => {
      let best = 0, bestScore = -Infinity;
      ev.options.forEach((o, i) => {
        const a2 = { ...attrs }, f2 = { ...flags };
        Object.entries(o.delta || {}).forEach(([k, v]) => { a2[k] += v; });
        Object.entries(o.set || {}).forEach(([k, v]) => { f2[k] = v; });
        const sc = sv.decide({ attrs: a2, flags: f2, picks: [] }).id === target.id ? 1 : 0;
        if (sc > bestScore) { bestScore = sc; best = i; }
      });
      const o = ev.options[best];
      Object.entries(o.delta || {}).forEach(([k, v]) => { attrs[k] += v; });
      Object.entries(o.set || {}).forEach(([k, v]) => { flags[k] = v; });
    });
    const got = sv.decide({ attrs, flags, picks: [] }).id;
    if (got !== target.id) warn(`${id}: 专精型玩家无法解锁 ${target.id}（得到 ${got}）`);
  });

  const posAttr = Array.from({ length: optionCount }, () => ({}));
  sv.events.forEach((ev) => {
    ev.options.forEach((o, i) => {
      const top = Object.entries(o.delta || {}).sort((a, b) => b[1] - a[1])[0];
      const k = top ? top[0] : 'none';
      posAttr[i][k] = (posAttr[i][k] || 0) + 1;
    });
  });
  console.log('  选项位次 → 主要投入分布：');
  posAttr.forEach((m, i) => console.log(`    第 ${i + 1} 个选项: ` + Object.entries(m).map(([k, v]) => `${k}×${v}`).join('  ')));
  posAttr.forEach((m, i) => Object.entries(m).forEach(([k, v]) => {
    if (v >= sv.events.length) warn(`${id}: 第 ${i + 1} 个选项固定对应 ${k}`);
  }));

  const max = Object.fromEntries(sv.attrs.map((a) => [a.id, 0]));
  const min = Object.fromEntries(sv.attrs.map((a) => [a.id, 0]));
  sv.events.forEach((ev) => sv.attrs.forEach((a) => {
    max[a.id] += Math.max(0, ...ev.options.map((o) => (o.delta || {})[a.id] || 0));
    min[a.id] += Math.min(0, ...ev.options.map((o) => (o.delta || {})[a.id] || 0));
  }));
  console.log('  属性理论范围：' + sv.attrs.map((a) => `${a.id}[${min[a.id]}, ${max[a.id]}]`).join('  '));
  const attrMax = EO.attrMax(sv);
  sv.attrs.forEach((a) => {
    if (max[a.id] <= 0) warn(`${id}: 属性 ${a.id} 永远无法增长`);
    if (attrMax[a.id] !== max[a.id]) warn(`${id}: EO.attrMax 与 ${a.id} 的实际上限不一致`);
  });

  sv.events.forEach((ev) => {
    if (!ev.theory || !ev.theory.title || !Array.isArray(ev.theory.body) || !ev.theory.body.length) warn(`${ev.id}: 缺少理论说明`);
    if (!ev.theory.refs.every((r) => EO.refs[r])) warn(`${ev.id}: 引用了不存在的文献 ${ev.theory.refs}`);
    if (ev.variants && !ev.variants.every((v) => typeof v.when === 'function' && typeof v.text === 'string')) warn(`${ev.id}: 变体定义不完整`);
    ev.options.forEach((o, i) => {
      if (!o.label || !o.result || !o.delta) warn(`${ev.id} 选项 ${i}: 字段缺失`);
      Object.keys(o.delta).forEach((k) => { if (!sv.attrs.some((a) => a.id === k)) warn(`${ev.id} 选项 ${i}: 未知属性 ${k}`); });
    });
  });
  sv.endings.forEach((e) => {
    ['name', 'ref', 'summary', 'why', 'pros', 'cons', 'theory', 'refs', 'art'].forEach((k) => {
      if (!e[k] || !e[k].length) warn(`${e.id}: 缺少字段 ${k}`);
    });
    if (typeof EO.art[e.art] !== 'function') warn(`${e.id}: 缺少插画 ${e.art}`);
    if (!e.refs.every((r) => EO.refs[r])) warn(`${e.id}: 引用了不存在的文献`);
  });
}

Object.entries(EO.experiments).forEach(([id, e]) => {
  if (!e.refs.every((r) => EO.refs[r])) warn(`实验 ${id}: 引用了不存在的文献`);
  const p = Object.fromEntries(e.params.map(([k, , , , , v]) => [k, v]));
  const r = e.run(p);
  if (!r.series.every((s) => s[1].every(Number.isFinite))) warn(`实验 ${id}: 默认参数产生非有限数值`);
  e.params.forEach(([k]) => { if (!EO.guidance[id][k]) warn(`实验 ${id}: 变量 ${k} 缺少说明`); });
  if (!EO.deeper[id]) warn(`实验 ${id}: 缺少深入解释`);
});
['human', 'cat', 'ant', 'plant'].forEach((id) => { if (typeof EO.cover[id] !== 'function') warn(`缺少封面 ${id}`); });

console.log(`\n${problems ? `发现 ${problems} 个问题` : '全部检查通过'}`);
process.exit(problems ? 1 : 0);
