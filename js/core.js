'use strict';
/* 命名空间与通用工具。所有脚本都是普通脚本（非 ES module），因此直接双击 index.html 也能运行。 */
(function () {
  const EO = (window.EO = window.EO || {});

  EO.esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  EO.fmt = (x) => Number(x).toFixed(2);
  EO.clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* 把字符串或字符串数组渲染成段落 */
  EO.paras = (arr) => (Array.isArray(arr) ? arr : [arr]).filter(Boolean).map((p) => `<p>${EO.esc(p)}</p>`).join('');

  /* 文献链接。scholar.google 链接是检索入口，不是论文页面。 */
  EO.refLinks = (ids) =>
    (ids || [])
      .map((id) => {
        const r = EO.refs[id];
        if (!r) return '';
        const search = r.u.includes('scholar.google');
        return `<p class="note"><a href="${EO.esc(r.u)}" target="_blank" rel="noopener noreferrer">${EO.esc(r.t)}</a>${
          search ? '（文献检索入口）' : ''
        }</p>`;
      })
      .join('');

  EO.servers = EO.servers || {};

  /* 某项属性在全部章节中理论上能够达到的上限。
     结局判定用它做归一化，这样调整剧情数值后判定权重不需要跟着手改。 */
  EO.attrMax = (sv) => {
    const m = Object.fromEntries(sv.attrs.map((a) => [a.id, 0]));
    sv.events.forEach((e) => {
      sv.attrs.forEach((a) => {
        m[a.id] += Math.max(0, ...e.options.map((o) => (o.delta || {})[a.id] || 0));
      });
    });
    return m;
  };
})();
