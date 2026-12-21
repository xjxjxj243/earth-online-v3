'use strict';
/* 结局插画。全部为本项目手写的 SVG，不使用外部图片素材。
   画风沿用自然博物志图版：平涂色块 + 细线描边 + 纸色底。 */
(function () {
  const EO = window.EO;
  const INK = '#30392c', GREEN = '#526d4b', RUST = '#a25b41', BLUE = '#547b84', SAND = '#c7ad73', LINE = '#8d9873';

  const frame = (label, bg, body) =>
    `<svg class="art" viewBox="0 0 300 400" role="img" aria-label="${EO.esc(label)}"><rect width="300" height="400" fill="${bg}"/>${body}<rect x="8" y="8" width="284" height="384" fill="none" stroke="${LINE}" stroke-width="1.5"/></svg>`;

  const sun = (x, y, r, fill = '#e2c078') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const ground = (y, fill, q = 18) => `<path d="M0 ${y} Q150 ${y - q} 300 ${y} V400 H0Z" fill="${fill}"/>`;

  const cat = (x, y, s, fill = INK) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="18" ry="11" fill="${fill}"/><circle cx="16" cy="-9" r="8.5" fill="${fill}"/><path d="M9 -14 l3 -10 l5 7z M19 -16 l5 -9 l2 9z" fill="${fill}"/><path d="M-16 -2 q-15 -6 -11 -19" stroke="${fill}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;

  const ant = (x, y, s, fill = INK) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-7" cy="0" rx="6" ry="4.5" fill="${fill}"/><ellipse cx="0" cy="0" rx="4" ry="3.2" fill="${fill}"/><ellipse cx="7" cy="0" rx="4.5" ry="3.6" fill="${fill}"/><path d="M-2 -3 l-4 -6 M2 -3 l4 -6 M-2 3 l-4 6 M2 3 l4 6" stroke="${fill}" stroke-width="1.3"/><path d="M9 -2 q5 -5 8 -3 M9 2 q5 5 8 3" stroke="${fill}" stroke-width="1.1" fill="none"/></g>`;

  const sprout = (x, y, h, fill = GREEN, w = 4) =>
    `<path d="M${x} ${y} V${y - h}" stroke="${fill}" stroke-width="${w}" fill="none"/><path d="M${x} ${y - h * 0.55} q-14 -6 -18 -17 M${x} ${y - h * 0.8} q14 -6 18 -17" stroke="${fill}" stroke-width="${w - 0.6}" fill="none" stroke-linecap="round"/>`;

  const hut = (x, y, s = 1, roof = RUST) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-22" y="-26" width="44" height="26" fill="#d9c79b" stroke="${LINE}"/><path d="M-30 -26 L0 -52 L30 -26Z" fill="${roof}"/><rect x="-6" y="-16" width="12" height="16" fill="#6b5a44"/></g>`;

  const tree = (x, y, s = 1, fill = GREEN) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-14" width="6" height="16" fill="#6b5a44"/><path d="M0 -62 L-20 -14 H20Z" fill="${fill}"/><path d="M0 -80 L-15 -40 H15Z" fill="${fill}"/></g>`;

  const A = (EO.art = {});

  /* ———— 人类服 ———— */
  A.h01 = () =>
    frame('粮仓与谷物', '#ece5cb',
      sun(232, 74, 26) +
      ground(250, '#b9c39a') + ground(300, '#a3b084', 26) +
      `<rect x="92" y="168" width="90" height="68" fill="${SAND}" stroke="${LINE}"/><path d="M82 168 L137 122 L192 168Z" fill="${RUST}"/><rect x="127" y="196" width="30" height="40" fill="#6b5a44"/><rect x="100" y="236" width="8" height="22" fill="${LINE}"/><rect x="166" y="236" width="8" height="22" fill="${LINE}"/>` +
      `<ellipse cx="212" cy="288" rx="21" ry="14" fill="#d9c79b" stroke="${LINE}"/><ellipse cx="243" cy="304" rx="19" ry="12" fill="#d9c79b" stroke="${LINE}"/>` +
      `<path d="M24 340 H276 M24 362 H276 M24 384 H276" stroke="${LINE}" stroke-width="2" stroke-dasharray="6 8"/>`);

  A.h02 = () =>
    frame('相互连接的聚落', '#e9e3cd',
      sun(66, 70, 22) +
      ground(262, '#b9c39a') +
      `<path d="M70 232 L150 208 L230 232 M70 232 L150 290 L230 232" stroke="${RUST}" stroke-width="2.5" fill="none" stroke-dasharray="5 6"/>` +
      hut(70, 238) + hut(150, 214) + hut(230, 238) +
      `<circle cx="150" cy="292" r="9" fill="${GREEN}"/><path d="M110 262 l6 -10 l6 10z M196 262 l6 -10 l6 10z" fill="${INK}"/>` +
      `<path d="M40 340 H260" stroke="${LINE}" stroke-width="2" stroke-dasharray="4 9"/>`);

  A.h03 = () =>
    frame('山路与远处的山口', '#e4e6d8',
      `<path d="M0 190 L70 110 L140 180 L210 90 L300 170 V400 H0Z" fill="#c3cbb2"/><path d="M0 230 L90 170 L180 225 L300 160 V400 H0Z" fill="#b1bb9a"/>` +
      ground(280, '#a3b084', 24) +
      `<path d="M150 400 C120 340 200 320 150 290 S100 250 140 232" stroke="#d9c79b" stroke-width="9" fill="none" stroke-linecap="round"/>` +
      `<path d="M120 250 L138 214 L156 250Z" fill="${RUST}"/>` +
      `<path d="M60 70 q10 -10 20 0 q10 -10 20 0 M210 60 q10 -10 20 0 q10 -10 20 0" stroke="${INK}" stroke-width="2" fill="none"/>`);

  A.h04 = () =>
    frame('四种生计的拼贴', '#ece5cb',
      `<rect x="20" y="20" width="128" height="176" fill="#b9c39a"/><rect x="152" y="20" width="128" height="176" fill="#cfe0e0"/><rect x="20" y="204" width="128" height="176" fill="#c9d4b6"/><rect x="152" y="204" width="128" height="176" fill="#dccfa8"/>` +
      `<path d="M36 60 H132 M36 90 H132 M36 120 H132 M36 150 H132" stroke="#7d8f68" stroke-width="3" stroke-dasharray="8 8"/>` +
      `<path d="M170 120 q20 -24 40 0 q20 24 40 0 M170 160 q20 -24 40 0 q20 24 40 0" stroke="${BLUE}" stroke-width="3" fill="none"/><ellipse cx="196" cy="78" rx="16" ry="7" fill="${BLUE}"/><path d="M180 78 l-8 -6 M180 78 l-8 6" stroke="${BLUE}" stroke-width="2"/>` +
      tree(60, 320, 1.1) + tree(100, 340, 0.8, '#6f8a5f') +
      `<path d="M180 300 l40 -40 M180 300 l0 -46 M180 300 l40 0" stroke="#6b5a44" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="242" cy="330" r="20" fill="${RUST}" opacity=".75"/>` +
      `<path d="M20 20 H280 M20 380 H280 M20 20 V380 M280 20 V380 M150 20 V380 M20 200 H280" stroke="${LINE}" stroke-width="1.5"/>`);

  /* ———— 猫猫服 ———— */
  A.c01 = () =>
    frame('林间与月色', '#dfe3e0',
      sun(228, 78, 24, '#f1ead2') +
      `<path d="M0 300 Q150 270 300 300 V400 H0Z" fill="#8fa07f"/>` +
      tree(60, 300, 1.5, '#5f7a56') + tree(120, 296, 1.1, '#6f8a5f') + tree(250, 302, 1.3, '#5f7a56') +
      cat(160, 300, 1.5) +
      `<path d="M40 360 H260" stroke="#5f7a56" stroke-width="2" stroke-dasharray="3 9"/>`);

  A.c02 = () =>
    frame('粮仓旁的猫群', '#ece5cb',
      sun(70, 72, 22) +
      ground(292, '#b9c39a') +
      `<rect x="86" y="150" width="128" height="120" fill="#d9c79b" stroke="${LINE}"/><path d="M74 150 L150 96 L226 150Z" fill="${RUST}"/><rect x="132" y="200" width="36" height="70" fill="#6b5a44"/>` +
      cat(110, 320, 1.1) + cat(152, 332, 1.1) + cat(196, 318, 1.1) + cat(150, 356, 1.0, '#6b5a44') +
      `<ellipse cx="236" cy="330" rx="18" ry="8" fill="#8d9873"/>`);

  A.c03 = () =>
    frame('窗台与屋檐', '#ece5cb',
      `<rect x="40" y="40" width="220" height="340" fill="#d9c79b" stroke="${LINE}"/>` +
      `<rect x="82" y="110" width="136" height="150" fill="#cfe0e0" stroke="${LINE}" stroke-width="3"/><path d="M150 110 V260 M82 185 H218" stroke="${LINE}" stroke-width="2"/>` +
      `<rect x="70" y="258" width="160" height="16" fill="#a25b41"/>` +
      cat(150, 248, 1.2) +
      `<ellipse cx="100" cy="330" rx="22" ry="9" fill="#8d9873"/><path d="M40 40 H260" stroke="${LINE}" stroke-width="2"/>`);

  A.c04 = () =>
    frame('村庄边缘', '#e7dfc6',
      sun(64, 96, 30, '#e8b98a') +
      ground(250, '#b9c39a') +
      hut(74, 252, 1.1) + hut(132, 244, 0.85, '#8d6f56') +
      `<path d="M0 290 Q150 268 300 290 V400 H0Z" fill="#a3b084"/>` +
      `<path d="M180 300 l0 -40 M196 300 l0 -46 M212 300 l0 -38 M228 300 l0 -44" stroke="#7d8f68" stroke-width="3"/>` +
      cat(196, 330, 1.3) +
      `<path d="M20 368 H280" stroke="${LINE}" stroke-width="2" stroke-dasharray="10 8"/>`);

  /* ———— 蚂蚁服 ———— */
  A.a01 = () =>
    frame('行进中的蚁群', '#ece5cb',
      ground(120, '#d9c79b', 10) +
      `<path d="M20 90 q40 -20 80 0 q40 20 80 0 q40 -20 80 0" stroke="${LINE}" stroke-width="2" fill="none"/>` +
      ant(60, 150, 2.0) + ant(110, 168, 2.0) + ant(160, 150, 2.0) + ant(210, 168, 2.0) + ant(250, 150, 2.0) +
      `<ellipse cx="150" cy="250" rx="46" ry="20" fill="#a25b41" opacity=".85"/><path d="M110 250 l-16 -18 M190 250 l16 -18 M150 230 l0 -18" stroke="#6b5a44" stroke-width="3"/>` +
      ant(96, 300, 2.0) + ant(150, 316, 2.0) + ant(204, 300, 2.0) +
      `<path d="M20 356 H280" stroke="${LINE}" stroke-width="2" stroke-dasharray="4 8"/>`);

  A.a02 = () =>
    frame('地下巢穴与种子', '#ece5cb',
      `<rect x="0" y="0" width="300" height="130" fill="#dfe6e0"/><rect x="0" y="130" width="300" height="270" fill="#d9c79b"/>` +
      `<path d="M150 130 V200 M150 200 H80 V250 M150 200 H220 V250" stroke="#6b5a44" stroke-width="5" fill="none"/>` +
      `<ellipse cx="80" cy="290" rx="44" ry="34" fill="#f3eddd" stroke="${LINE}" stroke-width="2"/><ellipse cx="220" cy="290" rx="44" ry="34" fill="#f3eddd" stroke="${LINE}" stroke-width="2"/><ellipse cx="150" cy="350" rx="52" ry="30" fill="#f3eddd" stroke="${LINE}" stroke-width="2"/>` +
      [70, 90, 60, 84, 96].map((x, i) => `<ellipse cx="${x}" cy="${284 + (i % 3) * 8}" rx="6" ry="4" fill="#8d6f56"/>`).join('') +
      [208, 228, 216, 240].map((x, i) => `<ellipse cx="${x}" cy="${286 + (i % 2) * 9}" rx="6" ry="4" fill="#8d6f56"/>`).join('') +
      ant(150, 150, 1.6));

  A.a03 = () =>
    frame('地下真菌培养室', '#ece5cb',
      `<rect x="0" y="0" width="300" height="110" fill="#dfe6e0"/><rect x="0" y="110" width="300" height="290" fill="#d9c79b"/>` +
      `<path d="M150 110 V170" stroke="#6b5a44" stroke-width="5"/>` +
      `<ellipse cx="150" cy="270" rx="98" ry="70" fill="#f3eddd" stroke="${LINE}" stroke-width="2"/>` +
      `<path d="M90 280 q12 -40 34 -30 q10 -34 34 -22 q26 -10 32 22 q22 4 18 30 z" fill="#e6dcc0" stroke="${LINE}"/>` +
      `<circle cx="120" cy="262" r="4" fill="#a25b41"/><circle cx="160" cy="248" r="4" fill="#a25b41"/><circle cx="188" cy="270" r="4" fill="#a25b41"/>` +
      ant(60, 190, 1.5) + ant(240, 200, 1.5) +
      `<path d="M40 160 q10 -16 22 -6 q-10 12 -22 6z M238 168 q10 -16 22 -6 q-10 12 -22 6z" fill="#6f8a5f"/>`);

  A.a04 = () =>
    frame('植物茎上的蚜虫与蚂蚁', '#e9e6d3',
      `<path d="M150 400 V60" stroke="#5f7a56" stroke-width="8"/>` +
      `<path d="M150 200 q-60 -30 -80 -80 q50 10 80 80z M150 150 q60 -30 80 -80 q-50 10 -80 80z M150 280 q-60 -20 -76 -66 q46 8 76 66z" fill="#7d9a6c"/>` +
      [110, 190, 124, 176, 138].map((x, i) => `<ellipse cx="${x}" cy="${120 + i * 26}" rx="8" ry="5" fill="#c9d47a"/>`).join('') +
      ant(96, 150, 1.5) + ant(206, 200, 1.5) + ant(98, 260, 1.5) +
      `<circle cx="132" cy="150" r="4" fill="#e8b98a"/>`);

  /* ———— 植物服 ———— */
  A.p01 = () =>
    frame('高处的阳光', '#ece5cb',
      sun(232, 64, 30) +
      `<path d="M232 64 L60 380 M232 64 L140 380 M232 64 L220 380" stroke="#e2c078" stroke-width="2" opacity=".7"/>` +
      ground(330, '#a3b084') +
      sprout(70, 340, 190) + sprout(110, 340, 240) + sprout(150, 340, 270) + sprout(190, 340, 220, '#6f8a5f') + sprout(230, 340, 150, '#6f8a5f') +
      `<path d="M20 370 H280" stroke="${LINE}" stroke-width="2" stroke-dasharray="4 8"/>`);

  A.p02 = () =>
    frame('贫瘠土地上的低矮植株', '#e2e2d8',
      `<path d="M0 300 L60 250 L120 290 L190 240 L300 300 V400 H0Z" fill="#c9c5b4"/>` +
      ground(330, '#b7b3a0', 12) +
      `<path d="M150 340 q-30 -40 -10 -70 q10 -20 30 -10 q22 -8 28 14 q22 14 6 44 q-16 26 -54 22z" fill="#6f8a5f"/>` +
      `<path d="M70 340 q-14 -22 0 -40 q14 18 0 40z M232 344 q-14 -22 0 -40 q14 18 0 40z" fill="#8a9a7a"/>` +
      `<path d="M40 90 q30 -16 60 0 M180 70 q30 -16 60 0" stroke="#b9b6a6" stroke-width="2" fill="none"/>`);

  A.p03 = () =>
    frame('风雨来临前的开花植株', '#e4e2d6',
      `<path d="M40 70 q30 -30 70 -10 q30 -24 60 0 q40 -14 60 14 q-30 22 -80 12 q-50 20 -110 -16z" fill="#c9cbbd"/>` +
      ground(320, '#b9c39a', 14) +
      sprout(150, 330, 130, '#5f7a56') +
      `<circle cx="150" cy="190" r="9" fill="#f3eddd" stroke="${LINE}"/><circle cx="120" cy="214" r="7" fill="#f3eddd" stroke="${LINE}"/><circle cx="182" cy="214" r="7" fill="#f3eddd" stroke="${LINE}"/>` +
      `<path d="M120 180 l-10 -16 M180 180 l10 -16" stroke="#5f7a56" stroke-width="2"/>` +
      `<path d="M30 130 q30 -10 50 0 M210 150 q30 -10 50 0 M40 260 q30 -10 50 0" stroke="${BLUE}" stroke-width="2" fill="none" opacity=".7"/>`);

  A.p04 = () =>
    frame('草地与多种植物', '#ece5cb',
      sun(66, 70, 24) +
      ground(300, '#b9c39a', 20) + ground(340, '#a3b084', 14) +
      sprout(70, 330, 90, '#5f7a56') + sprout(110, 336, 130, '#6f8a5f') + sprout(150, 332, 100) +
      `<path d="M190 330 q-16 -30 0 -52 q16 22 0 52z" fill="#8a9a7a"/>` +
      `<path d="M220 332 q-20 -26 -6 -50 q20 16 6 50z M244 332 q14 -24 4 -44 q-16 16 -4 44z" fill="#7d9a6c"/>` +
      `<path d="M150 330 q-10 30 0 50 M150 380 q-24 6 -34 -6 M150 380 q24 6 34 -6" stroke="#8d6f56" stroke-width="2.5" fill="none"/>` +
      `<circle cx="120" cy="196" r="5" fill="#e2c078"/><circle cx="176" cy="206" r="5" fill="#e2c078"/>`);

  /* 服务器封面 */
  EO.cover = {
    human: () => frame('山地河谷与聚落', '#ece5cb', sun(232, 74, 26) + `<path d="M0 210 L80 130 L160 200 L240 120 L300 180 V400 H0Z" fill="#c3cbb2"/>` + ground(250, '#b9c39a') + ground(300, '#a3b084', 24) + hut(90, 262, 1.1) + hut(150, 252, 0.9, '#8d6f56') + `<path d="M20 340 q60 -20 120 0 q60 20 140 0" stroke="${BLUE}" stroke-width="4" fill="none"/>`),
    cat: () => frame('村庄边缘的黄昏', '#e7dfc6', sun(64, 96, 30, '#e8b98a') + ground(250, '#b9c39a') + hut(74, 252, 1.1) + hut(132, 244, 0.85, '#8d6f56') + cat(196, 320, 1.3)),
    ant: () => frame('地面与地下', '#ece5cb', `<rect width="300" height="150" fill="#dfe6e0"/><rect y="150" width="300" height="250" fill="#d9c79b"/>` + `<path d="M150 150 V220" stroke="#6b5a44" stroke-width="5"/>` + `<ellipse cx="150" cy="290" rx="90" ry="56" fill="#f3eddd" stroke="${LINE}"/>` + ant(110, 120, 1.8) + ant(180, 110, 1.8) + ant(150, 280, 1.6)),
    plant: () => frame('草地与阳光', '#ece5cb', sun(66, 70, 24) + ground(300, '#b9c39a', 20) + ground(340, '#a3b084', 14) + sprout(90, 330, 120) + sprout(150, 334, 170) + sprout(210, 330, 100, '#6f8a5f'))
  };
})();
