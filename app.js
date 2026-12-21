'use strict';
/* 主程序：状态与存档、路由、各页面渲染。 */
(function () {
  const EO = window.EO;
  const $ = (s) => document.querySelector(s);
  const app = $('#app');
  const modal = $('#modal');
  const esc = EO.esc;
  const SAVE_KEY = 'earth-online-v3';
  const LEGACY_KEY = 'earth-online-v1';
  const SERVER_IDS = ['human', 'cat', 'ant', 'plant'];

  /* ———————————— 状态 ———————————— */

  function newRun(id) {
    const sv = EO.servers[id];
    return {
      step: 0,
      pending: null,
      attrs: Object.fromEntries(sv.attrs.map((a) => [a.id, 0])),
      flags: {},
      picks: [],
      log: [],
      done: false,
      ending: null,
      decided: null
    };
  }

  function defaults() {
    const d = {
      v: 3,
      runs: {},
      gallery: {},
      lab: { cur: 'population', params: {}, done: [] },
      personal: { notes: ['', '', '', '', ''], resources: [50, 30, 20], removed: -1, time: {} }
    };
    SERVER_IDS.forEach((id) => (d.runs[id] = newRun(id)));
    Object.keys(EO.experiments).forEach((id) => {
      d.lab.params[id] = Object.fromEntries(EO.experiments[id].params.map(([k, , , , , v]) => [k, v]));
    });
    return d;
  }

  /* 校验并修复读入的存档。任何不符合范围的值都退回默认，而不是直接信任文件内容。 */
  function normalize(o) {
    const d = defaults();
    if (!o || typeof o !== 'object' || o.v !== 3) throw new Error('不支持的存档版本');

    SERVER_IDS.forEach((id) => {
      const r = o.runs?.[id];
      if (!r || typeof r !== 'object') return;
      const fresh = newRun(id);
      const sv = EO.servers[id];
      fresh.step = Number.isInteger(r.step) ? Math.min(Math.max(r.step, 0), sv.events.length) : 0;
      fresh.pending = Number.isInteger(r.pending) && r.pending >= 0 && r.pending < sv.events[fresh.step]?.options.length ? r.pending : null;
      sv.attrs.forEach((a) => {
        const v = r.attrs?.[a.id];
        fresh.attrs[a.id] = typeof v === 'number' && Number.isFinite(v) ? v : 0;
      });
      if (r.flags && typeof r.flags === 'object') {
        Object.entries(r.flags).forEach(([k, v]) => {
          if (typeof v === 'number' || typeof v === 'string') fresh.flags[k] = v;
        });
      }
      fresh.picks = Array.isArray(r.picks) ? r.picks.filter((p) => sv.attrs.some((a) => a.id === p)) : [];
      fresh.log = Array.isArray(r.log)
        ? r.log
            .filter((e) => e && sv.events.some((ev) => ev.id === e.id) && typeof e.label === 'string')
            .slice(0, sv.events.length)
            .map((e) => ({ id: e.id, label: e.label.slice(0, 200) }))
        : [];
      fresh.done = r.done === true && typeof r.ending === 'string' && sv.endings.some((e) => e.id === r.ending);
      fresh.ending = fresh.done ? r.ending : null;
      fresh.decided = fresh.done && r.decided && typeof r.decided === 'object' ? { rule: String(r.decided.rule || ''), scores: r.decided.scores || null, shares: r.decided.shares || null, blocked: r.decided.blocked || null } : null;
      d.runs[id] = fresh;
    });

    if (o.gallery && typeof o.gallery === 'object') {
      Object.entries(o.gallery).forEach(([k, v]) => {
        const known = SERVER_IDS.some((id) => EO.servers[id].endings.some((e) => e.id === k));
        if (!known || !v || typeof v !== 'object') return;
        d.gallery[k] = {
          at: typeof v.at === 'number' && Number.isFinite(v.at) ? v.at : 0,
          log: Array.isArray(v.log) ? v.log.filter((e) => e && typeof e.label === 'string').slice(0, 16).map((e) => ({ id: String(e.id || ''), label: e.label.slice(0, 200) })) : []
        };
      });
    }

    if (EO.experiments[o.lab?.cur]) d.lab.cur = o.lab.cur;
    Object.entries(EO.experiments).forEach(([id, e]) => {
      e.params.forEach(([k, , min, max, , dflt]) => {
        const n = o.lab?.params?.[id]?.[k];
        d.lab.params[id][k] = typeof n === 'number' && Number.isFinite(n) ? EO.clamp(n, min, max) : dflt;
      });
    });
    d.lab.done = Array.isArray(o.lab?.done) ? [...new Set(o.lab.done.filter((k) => Object.hasOwn(EO.experiments, k)))] : [];

    const p = o.personal || {};
    d.personal.notes = d.personal.notes.map((_, i) => (typeof p.notes?.[i] === 'string' ? p.notes[i].slice(0, 2000) : ''));
    d.personal.resources = d.personal.resources.map((dflt, i) => (typeof p.resources?.[i] === 'number' && Number.isFinite(p.resources[i]) ? EO.clamp(p.resources[i], 0, 100) : dflt));
    d.personal.removed = [-1, 0, 1, 2].includes(p.removed) ? p.removed : -1;
    EO.personal.timeItems.forEach(([k, , dflt, min, max]) => {
      const n = p.time?.[k];
      d.personal.time[k] = typeof n === 'number' && Number.isFinite(n) ? EO.clamp(n, min, max) : dflt;
    });
    return d;
  }

  /* 从第二版存档迁移：只带走实验参数、实验完成标记与个人记录，剧情数据重新开始。 */
  function migrateLegacy() {
    try {
      const raw = localStorage.getItem(LEGACY_KEY);
      if (!raw) return null;
      const old = JSON.parse(raw);
      if (!old || typeof old !== 'object') return null;
      const d = defaults();
      if (EO.experiments[old.lab]) d.lab.cur = old.lab;
      Object.entries(EO.experiments).forEach(([id, e]) => {
        e.params.forEach(([k, , min, max, , dflt]) => {
          const n = old.params?.[id]?.[k];
          if (typeof n === 'number' && Number.isFinite(n)) d.lab.params[id][k] = EO.clamp(n, min, max);
        });
      });
      if (Array.isArray(old.completed)) d.lab.done = old.completed.filter((k) => Object.hasOwn(EO.experiments, k));
      if (old.personal && typeof old.personal === 'object') {
        d.personal.notes = d.personal.notes.map((_, i) => (typeof old.personal.notes?.[i] === 'string' ? old.personal.notes[i].slice(0, 2000) : ''));
        d.personal.resources = d.personal.resources.map((dflt, i) => (typeof old.personal.resources?.[i] === 'number' ? EO.clamp(old.personal.resources[i], 0, 100) : dflt));
        d.personal.removed = [-1, 0, 1, 2].includes(old.personal.removed) ? old.personal.removed : -1;
      }
      return d;
    } catch {
      return null;
    }
  }

  let state;
  let migrated = false;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) state = normalize(JSON.parse(raw));
    else {
      const legacy = migrateLegacy();
      state = legacy || defaults();
      migrated = !!legacy;
    }
  } catch {
    state = defaults();
  }

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      $('#save-status').textContent = '已保存于本浏览器';
    } catch {
      $('#save-status').textContent = '保存失败，请导出备份';
    }
  }

  /* ———————————— 通用界面部件 ———————————— */

  function show(title, body) {
    $('#modal-content').innerHTML = `<h2>${esc(title)}</h2>${body}`;
    if (!modal.open) modal.showModal();
  }
  $('.close').onclick = () => modal.close();
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });

  function chart(series, x) {
    const colors = ['#526d4b', '#a25b41', '#547b84'];
    const vals = series.flatMap((s) => s[1]);
    const lo = Math.min(0, ...vals), hi = Math.max(1, ...vals);
    const y = (v) => 250 - ((v - lo) / (hi - lo)) * 210;
    const grid = Array.from({ length: 5 }, (_, i) => {
      const v = lo + ((hi - lo) * i) / 4;
      return `<path d="M55 ${y(v)}H570" stroke="#ccc3a9" stroke-dasharray="4 4"/><text x="48" y="${y(v) + 4}" text-anchor="end" font-size="11">${EO.fmt(v)}</text>`;
    }).join('');
    return `<svg class="chart" viewBox="0 0 600 310" role="img" aria-label="模拟结果曲线">${grid}<path d="M55 35V250H570" fill="none" stroke="#777"/>${series
      .map((s, i) => `<polyline fill="none" stroke="${colors[i]}" stroke-width="2.5" points="${s[1].map((v, j) => `${55 + (j * 515) / (s[1].length - 1)},${y(v)}`).join(' ')}"/>`)
      .join('')}<text x="570" y="272" text-anchor="end" font-size="12">${esc(x)}</text>${series
      .map((s, i) => `<text x="${60 + i * 175}" y="295" fill="${colors[i]}" font-size="12">● ${esc(s[0])}</text>`)
      .join('')}</svg>`;
  }

  /* 属性条：只表示"在剧情中的行为倾向"，不显示百分制，也不评价高低好坏。 */
  function attrPanel(sv, run, lastDelta) {
    const max = EO.attrMax(sv);
    return `<div class="attrs">${sv.attrs
      .map((a) => {
        const v = Math.max(0, run.attrs[a.id]);
        const w = Math.min(100, (v / (max[a.id] || 1)) * 100);
        const d = lastDelta?.[a.id];
        return `<div class="attr"><div class="attr-head"><span>${esc(a.name)}</span>${
          d ? `<span class="delta ${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d}</span>` : ''
        }</div><div class="attr-bar"><i style="width:${w.toFixed(1)}%"></i></div><p class="note">${esc(a.desc)}</p></div>`;
      })
      .join('')}</div>`;
  }

  /* ———————————— 首页 ———————————— */

  const totalEndings = SERVER_IDS.reduce((n, id) => n + EO.servers[id].endings.length, 0);

  function home() {
    const unlocked = Object.keys(state.gallery).length;
    app.innerHTML = `
      <section class="hero">
        <div>
          <div class="eyebrow">生态学导论 × 社会科学</div>
          <h1>地球 Online</h1>
          <h2>非官方玩家手册</h2>
          <p>如果你能切换物种、改变资源条件和竞争规则，会看到怎样的世界？地球没有统一的胜利条件，也没有中央开发者。</p>
          <p>本站包含两套体验：<strong>物种生存</strong>让你以四种生命形式各自经历八章选择，最终认识一种真实存在的生态策略；<strong>开发者实验</strong>让你修改参数，观察模型的计算结果。</p>
          <a class="button primary" href="#play">选择物种</a>
          <a class="button" href="#lab">进入实验</a>
        </div>
        <img src="landscape.svg" alt="手绘风格的河谷、森林和人类聚落">
      </section>
      <h2>从这里开始</h2>
      <div class="grid">
        ${[
          ['play', '物种生存', '四个服务器、32 个事件、16 种结局。以生命个体的身份作出选择。'],
          ['gallery', '结局图鉴', '查看已经解锁的生存策略卡片，以及它们背后的生态学解释。'],
          ['lab', '开发者实验', '五项与课程相关的数学模型，修改参数并观察曲线。'],
          ['me', '个人生态', '记录自己所处的环境结构，并比较环境条件如何改变机会。'],
          ['map', '课程地图', '十三讲内容分别对应网站的哪一部分。'],
          ['sources', '参考文献', '全部引用条目，以及尚未覆盖的内容说明。']
        ]
          .map(([id, t, d]) => `<article class="panel"><h3>${t}</h3><p>${d}</p><a href="#${id}">进入 →</a></article>`)
          .join('')}
      </div>
      <p class="note">已解锁结局 ${unlocked} / ${totalEndings}；已完成实验 ${state.lab.done.length} / ${Object.keys(EO.experiments).length}。所有默认参数均为教学假设，不是实测数据。</p>`;
  }

  /* ———————————— 物种生存 ———————————— */

  function playSelect() {
    app.innerHTML = `
      <div class="eyebrow">互动叙事 · 四个服务器</div>
      <h2>选择服务器</h2>
      <p>四个服务器拥有各自独立的属性体系与结局分类，彼此之间不能对应或迁移。蚂蚁服与植物服采用跨世代叙事：你的选择代表一个谱系在许多世代中逐渐固定下来的方向，而不是某个个体临时学会的技能。</p>
      <div class="grid">
        ${SERVER_IDS.map((id) => {
          const sv = EO.servers[id];
          const run = state.runs[id];
          const got = sv.endings.filter((e) => state.gallery[e.id]).length;
          const started = run.log.length > 0;
          const status = run.done ? '已通关' : started ? `进行到第 ${run.step + 1} 章` : '尚未开始';
          return `<article class="panel server">
            ${EO.cover[id]()}
            <h3>${esc(sv.name)}</h3>
            <p class="note"><i>${esc(sv.latin)}</i> · ${esc(sv.unit)}</p>
            <p>${esc(sv.tagline)}</p>
            <p class="note">${status} · 已解锁结局 ${got} / ${sv.endings.length}</p>
            <button class="primary" data-start="${id}">${started && !run.done ? '继续' : run.done ? '再来一次' : '开始'}</button>
            <button data-intro="${id}">设定说明</button>
          </article>`;
        }).join('')}
      </div>`;

    app.querySelectorAll('[data-start]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.start;
        const run = state.runs[id];
        if (run.done) state.runs[id] = newRun(id);
        save();
        location.hash = `#play/${id}`;
      };
    });
    app.querySelectorAll('[data-intro]').forEach((b) => {
      b.onclick = () => {
        const sv = EO.servers[b.dataset.intro];
        show(`${sv.name} · 设定说明`, EO.paras(sv.intro) + `<h3>属性</h3>${EO.paras(sv.attrs.map((a) => `${a.name}：${a.desc}`))}<p class="note">这些属性只记录你在剧情中的行为倾向，不代表真实动物的能力测量，也不分高低好坏。</p>`);
      };
    });
  }

  function eventText(ev, run) {
    if (ev.variants) {
      const v = ev.variants.find((x) => x.when({ attrs: run.attrs, flags: run.flags }));
      if (v) return v.text;
    }
    return ev.text;
  }

  function playStory(id) {
    const sv = EO.servers[id];
    const run = state.runs[id];

    if (run.done) return playEnding(id);

    const ev = sv.events[run.step];
    const pending = run.pending;
    const chosen = pending !== null ? ev.options[pending] : null;

    app.innerHTML = `
      <div class="eyebrow">${esc(sv.name)} · 第 ${run.step + 1} / ${sv.events.length} 章 · ${esc(ev.time)}</div>
      <div class="progress-dots">${sv.events.map((_, i) => `<i class="${i < run.step ? 'done' : i === run.step ? 'now' : ''}"></i>`).join('')}</div>
      <h2>${esc(ev.title)}</h2>
      <div class="layout">
        <article class="panel story">
          <p class="story-text">${esc(eventText(ev, run))}</p>
          ${
            chosen
              ? `<div class="result">
                   <p class="note">你的选择：${esc(chosen.label)}</p>
                   <p><strong>${esc(chosen.result)}</strong></p>
                   <div class="actions">
                     <button id="theory">这一章在讲什么</button>
                     <button class="primary" id="next">${run.step + 1 === sv.events.length ? '进入结局' : '继续 →'}</button>
                   </div>
                 </div>`
              : `<div class="options">${ev.options.map((o, i) => `<button class="option" data-opt="${i}">${esc(o.label)}</button>`).join('')}</div>
                 <p class="note">选项没有正确答案。不同的选择会改变后续章节的处境，也会影响最终解锁的结局。</p>`
          }
        </article>
        <aside class="panel">
          <h3>当前生存状态</h3>
          ${attrPanel(sv, run, chosen ? chosen.delta : null)}
          <p class="note">属性条只记录你在剧情中的行为倾向，不代表真实动物的能力测量，也不分高低好坏。</p>
          <div class="actions">
            <button id="restart">重新开始</button>
            <button id="back">返回服务器选择</button>
          </div>
        </aside>
      </div>`;

    app.querySelectorAll('[data-opt]').forEach((b) => {
      b.onclick = () => choose(id, Number(b.dataset.opt));
    });
    const th = $('#theory');
    if (th) th.onclick = () => showTheory(ev);
    const nx = $('#next');
    if (nx) nx.onclick = () => advance(id);
    $('#restart').onclick = () => {
      if (confirm('重新开始这一服？当前进度会被清空，已解锁的结局保留。')) {
        state.runs[id] = newRun(id);
        save();
        playStory(id);
      }
    };
    $('#back').onclick = () => (location.hash = '#play');
  }

  function showTheory(ev) {
    show(ev.theory.title, EO.paras(ev.theory.body) + `<p class="note">关联课程：${esc(ev.theory.lessons)}</p>` + EO.refLinks(ev.theory.refs));
  }

  function choose(id, i) {
    const sv = EO.servers[id];
    const run = state.runs[id];
    if (run.pending !== null) return;
    const ev = sv.events[run.step];
    const o = ev.options[i];
    if (!o) return;

    Object.entries(o.delta || {}).forEach(([k, v]) => {
      if (k in run.attrs) run.attrs[k] += v;
    });
    Object.entries(o.set || {}).forEach(([k, v]) => (run.flags[k] = v));

    /* 主要投入：本次选择中增量最大的属性，用于并列时的判定 */
    const primary = Object.entries(o.delta || {}).sort((a, b) => b[1] - a[1])[0];
    run.picks.push(primary ? primary[0] : null);
    run.log.push({ id: ev.id, label: o.label });
    run.pending = i;
    save();
    playStory(id);
  }

  function advance(id) {
    const sv = EO.servers[id];
    const run = state.runs[id];
    if (run.pending === null) return;
    run.pending = null;
    run.step += 1;
    if (run.step >= sv.events.length) {
      const res = sv.decide({ attrs: run.attrs, flags: run.flags, picks: run.picks });
      run.done = true;
      run.ending = res.id;
      run.decided = { rule: res.rule, scores: res.scores || null, shares: res.shares || null, blocked: res.blocked || null };
      const prev = state.gallery[res.id];
      state.gallery[res.id] = { at: prev?.at || Date.now(), log: run.log.slice() };
    }
    save();
    playStory(id);
    window.scrollTo(0, 0);
  }

  function endingCardBody(sv, ending, log) {
    return `
      ${EO.paras(ending.summary)}
      <h3>为什么这种策略能够存在？</h3>
      ${EO.paras(ending.why)}
      <div class="proscons">
        <div><h4>优势</h4><ul>${ending.pros.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
        <div><h4>代价</h4><ul>${ending.cons.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
      </div>
      <h3>对应的理论</h3>
      <p>${esc(ending.theory)}</p>
      ${ending.modern ? `<h3>现代生活中的对应</h3><p>${esc(ending.modern)}</p>` : ''}
      <h3>延伸阅读</h3>
      ${EO.refLinks(ending.refs)}
      <p class="note">物种参照仅用于说明策略特征，不表示你的角色真的演化成了该物种。</p>
      ${
        log && log.length
          ? `<h3>你走过的路</h3><ol class="path">${log
              .map((e) => {
                const ev = sv.events.find((x) => x.id === e.id);
                return `<li><span class="note">${esc(ev ? ev.title : '')}</span><br>${esc(e.label)}</li>`;
              })
              .join('')}</ol>`
          : ''
      }`;
  }

  function playEnding(id) {
    const sv = EO.servers[id];
    const run = state.runs[id];
    const ending = sv.endings.find((e) => e.id === run.ending) || sv.endings[0];
    const isNew = !state.gallery[ending.id] || state.gallery[ending.id].log.length === 0;

    app.innerHTML = `
      <div class="eyebrow">${esc(sv.name)} · 结局 ${esc(ending.id)} / ${sv.endings.length}</div>
      <h2>${esc(ending.name)}</h2>
      <p class="note">${esc(ending.ref)}</p>
      <div class="layout ending">
        <div class="card">${EO.art[ending.art]()}</div>
        <article class="panel">${endingCardBody(sv, ending, run.log)}</article>
      </div>
      <details class="reading">
        <summary>这个结局是怎么判定的（游戏规则）</summary>
        <p>${esc(run.decided?.rule || sv.decide({ attrs: run.attrs, flags: run.flags, picks: run.picks }).rule)}</p>
        <p>你最终的属性：${sv.attrs.map((a) => `${esc(a.name)} ${run.attrs[a.id]}`).join('，')}。</p>
        ${
          run.decided?.shares
            ? `<p>相对投入比例：${Object.entries(run.decided.shares).map(([k, v]) => `${esc(k)} ${(v * 100).toFixed(0)}%`).join('，')}。</p>`
            : ''
        }
        ${
          run.decided?.blocked?.length
            ? `<p class="note">因剧情条件被排除的结局：${run.decided.blocked.map(esc).join('、')}。</p>`
            : ''
        }
        <p class="note">这是透明的游戏计分规则，不是生态学论文中的公式。通关后公开，是为了让人能够核对，而不是把结局伪装成科学结论。</p>
      </details>
      <div class="actions">
        <button class="primary" id="again">再玩一次</button>
        <a class="button" href="#gallery">查看图鉴</a>
        <a class="button" href="#play">换一个服务器</a>
      </div>
      <p class="note">${isNew ? '已收入结局图鉴。' : '结局卡片已更新为最近一次通关的路径。'}本服还有 ${sv.endings.filter((e) => !state.gallery[e.id]).length} 个结局未解锁。</p>`;

    $('#again').onclick = () => {
      state.runs[id] = newRun(id);
      save();
      playStory(id);
      window.scrollTo(0, 0);
    };
  }

  function play() {
    const id = location.hash.split('/')[1];
    if (id && EO.servers[id]) return playStory(id);
    playSelect();
  }

  /* ———————————— 结局图鉴 ———————————— */

  function gallery() {
    const unlocked = Object.keys(state.gallery).length;
    app.innerHTML = `
      <div class="eyebrow">收藏</div>
      <h2>结局图鉴</h2>
      <p>已解锁 ${unlocked} / ${totalEndings}。四个服务器采用四种不同的分类依据，结局之间不能相互对应或迁移。</p>
      ${SERVER_IDS.map((id) => {
        const sv = EO.servers[id];
        return `<h3>${esc(sv.name)} · ${esc(sv.tagline)}</h3>
        <div class="cards">${sv.endings
          .map((e) => {
            const has = !!state.gallery[e.id];
            return `<button class="card ${has ? '' : 'locked'}" ${has ? `data-card="${e.id}"` : 'disabled'}>
              ${has ? EO.art[e.art]() : `<div class="art-locked">${esc(e.id)}</div>`}
              <div class="card-body">
                <div class="note">${esc(e.id)}</div>
                <h4>${has ? esc(e.name) : '尚未解锁'}</h4>
                <p class="note">${has ? esc(e.ref) : '完成该服务器的全部八章后解锁'}</p>
              </div>
            </button>`;
          })
          .join('')}</div>`;
      }).join('')}`;

    app.querySelectorAll('[data-card]').forEach((b) => {
      b.onclick = () => {
        const eid = b.dataset.card;
        const sv = SERVER_IDS.map((id) => EO.servers[id]).find((s) => s.endings.some((e) => e.id === eid));
        const ending = sv.endings.find((e) => e.id === eid);
        show(`${sv.name} · ${ending.name}`, `<div class="card-inline">${EO.art[ending.art]()}</div><p class="note">${esc(ending.ref)}</p>` + endingCardBody(sv, ending, state.gallery[eid].log));
      };
    });
  }

  /* ———————————— 开发者实验 ———————————— */

  function lab() {
    const id = state.lab.cur;
    const e = EO.experiments[id];
    const p = state.lab.params[id];
    app.innerHTML = `
      <div class="eyebrow">开发者视角</div>
      <h2>生态学实验</h2>
      <div class="tabs">${Object.entries(EO.experiments)
        .map(([k, v]) => `<button data-lab="${k}" class="${id === k ? 'active' : ''}">${esc(v.lesson)}</button>`)
        .join('')}</div>
      <h2>${esc(e.title)}</h2>
      <p>${esc(e.intro)}</p>
      <details class="reading"><summary>实验前：理解现象与模型</summary><p>${esc(EO.deeper[id])}</p></details>
      <div class="layout">
        <article class="panel">
          <div id="plot"></div>
          <div id="result" class="result" aria-live="polite"></div>
        </article>
        <article class="panel">
          <h3>改变条件</h3>
          ${e.params
            .map(([k, t, min, max, step, , unit]) => `<div class="control">
              <label for="p-${k}">${esc(t)}<output id="o-${k}">${p[k]} ${esc(unit)}</output></label>
              <input id="p-${k}" data-param="${k}" type="range" min="${min}" max="${max}" step="${step}" value="${p[k]}">
              <p class="parameter-help">${esc(EO.guidance[id][k][0])}</p>
              <p class="note">${esc(EO.guidance[id][k][1])}</p>
              <button data-variable="${k}">变量说明</button>
            </div>`)
            .join('')}
          <div class="actions">
            <button id="formula">计算公式</button>
            <button id="theory">理论介绍</button>
            <button id="reset">重置参数</button>
          </div>
          <p class="note">参数为教学设定，不是原论文实测数据。滑块变化时实时重算。</p>
          <button class="primary" id="done">${state.lab.done.includes(id) ? '已标记完成' : '标记为已完成'}</button>
        </article>
      </div>`;

    function update() {
      const r = e.run(p);
      $('#plot').innerHTML = chart(r.series, r.x);
      $('#result').innerHTML = `<strong>${esc(r.result)}</strong><p>${esc(r.insight)}</p><details><summary>查看本次计算</summary><div class="formula">${esc(r.calc)}</div></details>`;
    }
    update();

    app.querySelectorAll('[data-lab]').forEach((b) => {
      b.onclick = () => {
        state.lab.cur = b.dataset.lab;
        save();
        lab();
      };
    });
    app.querySelectorAll('[data-param]').forEach((el) => {
      el.oninput = () => {
        const k = el.dataset.param;
        p[k] = Number(el.value);
        $('#o-' + k).textContent = p[k] + ' ' + e.params.find((a) => a[0] === k)[6];
        update();
        save();
      };
    });
    app.querySelectorAll('[data-variable]').forEach((b) => {
      b.onclick = () => {
        const a = e.params.find((x) => x[0] === b.dataset.variable);
        show(a[1], `<p>${esc(EO.guidance[id][a[0]][0])}</p><p>${esc(EO.guidance[id][a[0]][1])}</p><p>当前值 ${p[a[0]]} ${esc(a[6])}；教学范围 ${a[2]}—${a[3]}，默认 ${a[5]}。此范围为交互设计选定，不代表实测范围。</p><div class="formula">${esc(e.formula)}</div><p>${esc(e.theory)}</p>`);
      };
    });
    $('#formula').onclick = () => show('计算公式', `<div class="formula">${esc(e.formula)}</div><h3>当前参数代入</h3><div class="formula">${esc(e.run(p).calc)}</div><p>参数来源：教学设定及用户输入。</p>`);
    $('#theory').onclick = () => show('理论介绍', `<p>${esc(e.theory)}</p><h3>为什么会这样？</h3><p>${esc(EO.deeper[id])}</p>${EO.refLinks(e.refs)}`);
    $('#reset').onclick = () => {
      e.params.forEach((a) => (p[a[0]] = a[5]));
      save();
      lab();
    };
    $('#done').onclick = () => {
      if (!state.lab.done.includes(id)) state.lab.done.push(id);
      save();
      $('#done').textContent = '已标记完成';
    };
  }

  /* ———————————— 个人生态 ———————————— */

  function personal() {
    const P = state.personal;
    const labels = EO.personal.labels;
    app.innerHTML = `
      <div class="eyebrow">第 12—13 讲 · 个人与环境</div>
      <h2>我的生态结构</h2>
      <p>布朗芬布伦纳的理论强调人的发展与多层环境及时间的关系。这里记录你自己的观察，不计算幸福值，也不进行心理诊断。</p>
      <div class="layout">
        <article class="panel">
          <h3>环境记录</h3>
          ${labels.map((l, i) => `<label for="note${i}">${esc(l)}</label><textarea id="note${i}" data-note="${i}" maxlength="2000" placeholder="可留空，不必填写敏感信息">${esc(P.notes[i])}</textarea>`).join('')}
          <button id="bron">理论介绍</button>
        </article>
        <article class="panel">
          <h3>经济资源依赖</h3>
          <p>输入同一时期三种经济资源的相对供给量。单位可自行统一；无需填写真实金额。</p>
          ${['家庭支持', '个人收入', '其他来源']
            .map((l, i) => `<div class="control"><label for="res${i}">${l}<output id="rout${i}">${P.resources[i]}</output></label><input id="res${i}" data-res="${i}" type="range" min="0" max="100" value="${P.resources[i]}"></div>`)
            .join('')}
          <label for="remove">假设一个来源中断</label>
          <select id="remove">${['不中断', '家庭支持', '个人收入', '其他来源'].map((l, i) => `<option value="${i - 1}" ${P.removed === i - 1 ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <div id="personal-result"></div>
          <button id="personal-formula">计算公式</button> <button id="resilience">生态韧性</button>
          <p class="note">这里只计算资源直接保留比例，不考虑替代和长期适应。</p>
        </article>
      </div>
      <section class="panel scenario">
        <h2>个人与环境：同样的努力，为什么结果不同？</h2>
        <p>布朗芬布伦纳的生物生态系统理论认为，发展不是个体属性的简单结果。持续、反复发生的互动（近端过程）是发展的重要机制，但互动能否发生取决于个人、情境和时间。以学习为例：学校开放时间、家庭照护责任和交通制度会共同决定实际学习机会。</p>
        <h3>比较两个生活环境</h3>
        <p>设定自己每天希望投入的学习时间。以下是时间约束的教学情景，不计算成绩或幸福。</p>
        ${EO.personal.timeItems.map(([k, l, , min, max]) => `<div class="control"><label>${esc(l)}<output id="time-${k}"></output></label><input data-time="${k}" type="range" min="${min}" max="${max}" step="0.5" value="${P.time[k]}"></div>`).join('')}
        <div class="tabs">
          <button id="bus">比较：通勤减少 1 小时</button>
          <button id="care">比较：照护减少 1 小时</button>
          <button id="baseline">取消比较</button>
        </div>
        <div id="time-result" class="result"></div>
        <button id="time-formula">计算公式</button> <button id="time-theory">理论介绍</button>
        <h3>从个体到制度</h3>
        <p>家庭照护属于直接生活情境；家庭与学校安排的冲突属于中间系统；交通规划和照护服务可能属于间接影响的外系统。文化对照护责任的分配则涉及宏系统。长期重复的时间限制可能改变互动机会，但本模型不预测发展结果。</p>
      </section>`;

    function result() {
      const a = P.resources;
      const t = a.reduce((x, y) => x + y, 0);
      const s = a.map((v) => (t ? v / t : 0));
      const h = s.reduce((x, y) => x + y * y, 0);
      const keep = t ? 1 - (s[P.removed] || 0) : 0;
      $('#personal-result').innerHTML = `
        <svg class="chart" viewBox="0 0 330 200" role="img" aria-label="资源依赖网络">
          ${s
            .map((v, i) => `<line x1="${55 + i * 110}" y1="50" x2="165" y2="150" stroke="#82936f" stroke-width="${v * 15 + 1}" opacity="${P.removed === i ? 0.15 : 0.8}"/><circle cx="${55 + i * 110}" cy="50" r="23" fill="${P.removed === i ? '#c5bdad' : '#83936f'}"/><text x="${55 + i * 110}" y="54" text-anchor="middle" fill="white" font-size="11">${['家庭', '收入', '其他'][i]}</text>`)
            .join('')}
          <circle cx="165" cy="150" r="26" fill="#526d4b"/><text x="165" y="154" text-anchor="middle" fill="white">我</text>
        </svg>
        <p>资源集中度 HHI：<strong>${t ? EO.fmt(h) : '未定义'}</strong>；直接保留率：<strong>${t ? EO.fmt(keep * 100) + '%' : '未定义'}</strong></p>`;
      return { t, s, h, keep };
    }
    result();

    app.querySelectorAll('[data-note]').forEach((el) => {
      el.oninput = () => {
        P.notes[Number(el.dataset.note)] = el.value;
        save();
      };
    });
    app.querySelectorAll('[data-res]').forEach((el) => {
      el.oninput = () => {
        const i = Number(el.dataset.res);
        P.resources[i] = Number(el.value);
        $('#rout' + i).textContent = el.value;
        result();
        save();
      };
    });
    $('#remove').onchange = (ev) => {
      P.removed = Number(ev.target.value);
      result();
      save();
    };
    $('#bron').onclick = () => show('生态系统理论', `<p>微系统是直接参与的情境；中间系统是这些情境间的关系；外系统间接影响个体；宏系统涉及文化与制度；时间维度关注生命及历史变化。此页面采用简化框架，不是完整的 PPCT 发展模型。</p>${EO.refLinks(['bron', 'bron2'])}`);
    $('#personal-formula').onclick = () => {
      const r = result();
      show('计算公式', `<div class="formula">sᵢ = Rᵢ / ΣRⱼ\nHHI = Σsᵢ²\n直接保留率 = 1 − s₍中断来源₎</div><p>${r.t ? `当前份额：${r.s.map(EO.fmt).join('、')}；HHI=${EO.fmt(r.h)}；保留率=${EO.fmt(r.keep * 100)}%。` : '总资源为零，比例未定义。'}</p><p>HHI 是经济学集中度指标，移用于描述资源来源，不是布朗芬布伦纳或 Holling 提出的个人健康公式。</p>`);
    };
    $('#resilience').onclick = () => show('生态韧性', `<p>Holling 区分系统稳定性和承受扰动后维持关系与功能的能力。直接资源保留率只是一个静态情景指标，不能代表完整韧性。</p>${EO.refLinks(['hol'])}`);

    let comparison = '';
    const box = app.querySelector('.scenario');
    const values = () => Object.fromEntries([...box.querySelectorAll('[data-time]')].map((el) => [el.dataset.time, Number(el.value)]));
    function updateTime() {
      const p = values();
      Object.entries(p).forEach(([k, v]) => ($('#time-' + k).textContent = v + ' 小时'));
      const used = p.sleep + p.work + p.care + p.travel + p.basic;
      const free = Math.max(0, 24 - used);
      const feasible = Math.min(free, p.goal);
      const saving = comparison ? Math.min(1, p[comparison]) : 0;
      const alternative = Math.min(p.goal, Math.max(0, 24 - used + saving));
      $('#time-result').innerHTML = `
        <p>必要活动共 ${used} 小时；${used > 24 ? '已超过一天可用时间，当前安排不可行。' : `剩余 ${free} 小时。`}</p>
        <p>在这些约束下可安排的学习时间：<strong>${feasible} 小时</strong>；距离目标 ${p.goal - feasible} 小时。</p>
        ${comparison ? `<p>如果${comparison === 'travel' ? '通勤' : '照护'}减少 ${saving} 小时：可安排学习 ${alternative} 小时，增加 ${alternative - feasible} 小时。${used - saving > 24 ? '调整后仍超过 24 小时。' : ''}</p>` : ''}
        <p>可安排时间不等于实际学习时间，也不能推断学习效果。环境变化可以改变机会，不必假设个人意愿改变。</p>`;
      return p;
    }
    box.querySelectorAll('[data-time]').forEach((el) => {
      el.oninput = () => {
        P.time = values();
        save();
        updateTime();
      };
    });
    $('#bus').onclick = () => {
      comparison = 'travel';
      updateTime();
    };
    $('#care').onclick = () => {
      comparison = 'care';
      updateTime();
    };
    $('#baseline').onclick = () => {
      comparison = '';
      updateTime();
    };
    $('#time-formula').onclick = () => {
      const p = updateTime();
      show('时间约束', `<div class="formula">T = max(0, 24 − 睡眠 − 工作 − 照护 − 通勤 − 必要活动)\nL = min(T, 希望学习时间)</div><p>当前代入：T=max(0,24−${p.sleep}−${p.work}−${p.care}−${p.travel}−${p.basic})。</p><p>这是时间预算恒等式，不是布朗芬布伦纳的原始数学模型。各项需互不重叠；超过 24 小时表示输入不可行。</p>`);
    };
    $('#time-theory').onclick = () => show('生物生态系统理论与近端过程', `<p>近端过程是人与周围的人、事物及符号长期反复发生的互动，例如持续与教师讨论和练习，而不是一次偶然接触。理论强调过程、个人、情境与时间（PPCT）的共同作用。这里仅展示环境如何改变互动机会，不把时间直接等同于发展。</p>${EO.refLinks(['bron2', 'bron'])}`);
    updateTime();
  }

  /* ———————————— 课程地图 ———————————— */

  const COURSE_MAP = [
    ['第 1 讲', '人是衡量万物的尺度吗？——生态学的哲学棱镜', '猫猫服第 8 章（栖息地破碎化）', 'play/cat', '深层生态学立场见"参考文献"页的 Næss 条目；本站在剧情中不给出物种优劣排序。'],
    ['第 2 讲', '复杂系统的生命感：生态学的思维范式', '蚂蚁服第 2 章（自组织与涌现）', 'play/ant', '人类服第 7 章讨论韧性与相关性风险。'],
    ['第 3 讲', '静默的智慧：植物会思考吗？', '植物服第 2 章（光敏色素与避荫反应）', 'play/plant', '植物服第 3、4 章讨论气孔调节与防御反应，均为生理响应而非意识。'],
    ['第 4 讲', '自然之网：生物与环境的相互塑造', '人类服第 6 章（生态位建构）', 'play/human', '四个服务器的第 1 章都从生态位与资源分布切入。'],
    ['第 5 讲', '爱情与婚姻是利益权衡的结果吗？', '人类服第 4 章（亲代投资理论）', 'play/human', '猫猫服第 5 章讨论共同育幼；不预设性别角色，不评价关系优劣。'],
    ['第 6 讲', '从鼠类乌托邦到人类理想国', '实验：Logistic 种群模型', 'lab', '人类服第 3 章讨论密度制约与生态位分化；Calhoun 实验仅作理论对照。'],
    ['第 7 讲', '自私的基因，合作的物种', '实验：Hamilton 法则与直接互惠', 'lab', '人类服第 2、5 章；蚂蚁服第 2、6 章。'],
    ['第 8 讲', '利齿与律法：竞争与捕食', '实验：Lotka–Volterra 竞争模型', 'lab', '猫猫服第 3、6 章；蚂蚁服第 5 章；植物服第 2、6 章。'],
    ['第 9 讲', '黑暗森林之外：寄生、共生与宇宙博弈论', '蚂蚁服第 4、7 章（互利共生与多营养级）', 'play/ant', '植物服第 5 章（菌根与根瘤）；猫猫服第 4、6 章（跨物种关系）。'],
    ['第 10 讲', '何以丰饶：红皇后、灰姑娘与寂静旁观者', '实验：红皇后社会类比', 'lab', '植物服第 6 章（CSR 理论）；蚂蚁服第 8 章（协同演化）。灰姑娘假说未单独建模。'],
    ['第 11 讲', '死与生的交换：从叶落、鲸落到天葬', '实验：三库养分循环', 'lab', '植物服第 8 章（衰老、养分回收与物质循环）。'],
    ['第 12 讲', '你是谁：连接万物的生态脚本', '个人生态：环境结构记录', 'me', '人类服第 8 章（生态继承与文化传递）。'],
    ['第 13 讲', '幸福的生态诊断与系统疗法', '个人生态：时间约束对照实验', 'me', '人类服第 7 章（生态韧性）。本站不计算幸福值，也不做心理诊断。']
  ];

  function courseMap() {
    app.innerHTML = `
      <div class="eyebrow">对照</div>
      <h2>课程地图</h2>
      <p>十三讲内容在网站中的落点。点击链接可直接跳转。</p>
      <table>
        <thead><tr><th>讲次</th><th>主题</th><th>对应模块</th><th>说明</th></tr></thead>
        <tbody>
          ${COURSE_MAP.map(([n, t, m, href, note]) => `<tr><th>${esc(n)}</th><td>${esc(t)}</td><td><a href="#${href}">${esc(m)}</a></td><td class="note">${esc(note)}</td></tr>`).join('')}
        </tbody>
      </table>
      <h3>覆盖情况</h3>
      <p>剧情部分覆盖第 1—12 讲中的大部分主题，第 13 讲通过个人生态模块的对照实验呈现。尚未单独建模的内容：灰姑娘假说、鲸落与天葬的具体机制、亲代投资的定量模型。</p>`;
  }

  /* ———————————— 参考文献 ———————————— */

  function sources() {
    const groups = [
      ['通用与实验', ['ver', 'cal', 'now', 'lv', 'hol', 'lin', 'van', 'naess', 'niche', 'gause']],
      ['人类服', ['winterhalder', 'trivers1971', 'trivers1972', 'hardin', 'ostrom', 'bron', 'bron2']],
      ['猫猫服', ['cat', 'catdom', 'catpred', 'foraging', 'frag']],
      ['蚂蚁服', ['ant', 'antfarm', 'antdew', 'socialimm']],
      ['植物服', ['plant', 'shade', 'ballare1990', 'grime1977', 'pierce2017', 'bethedge', 'resorption', 'mycorrhiza', 'lifehistory']]
    ];
    app.innerHTML = `
      <h2>参考文献</h2>
      <p>原论文、学术著作及教材。标注"文献检索入口"的链接指向学术搜索，而非论文页面——这是为了避免给出可能失效或错误的永久链接。剧情中的属性计分、结局判定与默认参数均为教学设计，不来自这些文献。</p>
      ${groups.map(([t, ids]) => `<h3>${esc(t)}</h3>${EO.refLinks(ids)}`).join('')}
      <h3>使用说明</h3>
      <p>本站所有模型与剧情均为教学演示。结局参照的真实物种用于说明策略特征，不表示玩家角色演化成了该物种；物种的 CSR 分类依赖实测性状与具体方法，文中对应关系为教学示例。</p>`;
  }

  /* ———————————— 路由与存档操作 ———————————— */

  function route() {
    const parts = location.hash.slice(1).split('/');
    const k = parts[0];
    ({ home, play, gallery, lab, me: personal, map: courseMap, sources }[k] || home)();
    if (!parts[1]) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  $('#export').onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'earth-online-save.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  $('#import').onclick = () => $('#file').click();
  $('#file').onchange = async (e) => {
    try {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > 1000000) throw new Error('存档过大');
      const next = normalize(JSON.parse(await f.text()));
      if (confirm('导入会覆盖当前存档，继续？')) {
        state = next;
        save();
        route();
      }
    } catch (err) {
      alert('无法导入：' + err.message);
    } finally {
      e.target.value = '';
    }
  };
  $('#clear').onclick = () => {
    if (confirm('确定清除所有本地记录？包括已解锁的结局图鉴。')) {
      state = defaults();
      try {
        localStorage.removeItem(SAVE_KEY);
      } catch {}
      $('#save-status').textContent = '已清除';
      route();
    }
  };

  save();
  route();
  if (migrated) $('#save-status').textContent = '已从第二版存档迁移实验与个人记录';
})();
