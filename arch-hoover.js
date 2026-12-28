/* 후버댐. 125년·1.5m·1933년은 출처가 있는 값, 온도 색과 금은 교육용 가정이다. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var DAM = [[190, 60], [238, 60], [260, 112], [470, 330], [190, 330]], LIFT = 45, COLS = [6, 5, 4, 2], CW = 70, READY = .5;
  var dam = 'M' + DAM.map(function (p) { return p.join(' '); }).join('L') + 'Z';
  function heat(T) { T = Math.max(0, Math.min(1, T)); var a = [174, 182, 182], b = [240, 170, 96], c = [219, 74, 40], u = T < .5 ? T * 2 : T * 2 - 1, p = T < .5 ? a : b, q = T < .5 ? b : c; return 'rgb(' + p.map(function (v, i) { return Math.round(v + (q[i] - v) * u); }) + ')'; }
  function core(s, y) { // 겉(s=0)에서 속(s=1)까지의 온도. 두꺼운 벽이 양쪽에서 식는 계산이고 125년에 거의 다 식게 맞춤
    if (y <= 0) return 1; var T = 0; for (var k = 0; k < 24; k++) { var n = 2 * k + 1; T += 4 / (n * Math.PI) * Math.sin(n * Math.PI * s / 2) * Math.exp(-n * n * 3.74 * y / 125); } return T;
  }
  function scene(k) {
    var s = '<defs><clipPath id="d' + k + '"><path d="' + dam + '"/></clipPath><linearGradient id="sk' + k + '" x2="0" y2="1"><stop offset="0" stop-color="#BFDDE6"/><stop offset="1" stop-color="#F7EAD6"/></linearGradient></defs><rect width="600" height="376" fill="url(#sk' + k + ')"/>' +
      '<path d="M0 96L46 84 74 120 120 108 150 168 172 250 180 340H0Z" fill="#CF9C7A"/><path d="M0 150L60 142 104 190 150 250 170 340H0Z" fill="#BD8663"/><path d="M600 70L560 82 530 134 492 150 470 226 452 340H600Z" fill="#CF9C7A"/><path d="M600 140L548 158 520 214 500 262 486 340H600Z" fill="#BD8663"/>' +
      '<path class="lake" d="M0 96H196V340H0Z" fill="#5E9FB8" opacity="0"/><path d="M0 330H600V376H0Z" fill="#8C6247"/><path d="M0 330H600" stroke="#5B3B27" stroke-width="2"/><path d="M0 346H210M260 352H600M80 364H420" stroke="#734E37" stroke-width="2"/><path class="river" d="M480 323H600V332H474Z" fill="#5E9FB8" opacity="0"/>';
    if (k === 'A') {
      s += '<g clip-path="url(#dA)"><g class="fill">'; var cx = 262, cy = 262;
      for (var i = 0; i < 14; i++) { var f = 1 - i / 14; s += '<path class="iso" d="M' + DAM.map(function (p) { return (cx + (p[0] - cx) * f).toFixed(1) + ' ' + (cy + (p[1] - cy) * f).toFixed(1); }).join('L') + 'Z"/>'; }
      s += '</g></g><g class="cr" fill="none" stroke="#1B1B1B" stroke-width="3" stroke-linejoin="round">' + ['M365 220L340 226 330 246 306 250 296 268', 'M190 150L208 158 214 176 232 184', 'M424 281L400 280 388 296 362 298', 'M190 262L212 258 222 274 244 272', 'M268 119L256 136 262 154 250 172'].map(function (d) { return '<path d="' + d + '" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>'; }).join('') + '</g>';
    } else {
      s += '<g clip-path="url(#dB)">';
      COLS.forEach(function (n, c) { for (var j = 0; j < n; j++) { var x = 190 + c * CW, y = 330 - (j + 1) * LIFT; s += '<g class="bk" data-k="' + c + '-' + j + '" opacity="0"><rect x="' + x + '" y="' + y + '" width="' + CW + '" height="' + LIFT + '"/><path class="pipe" d="M' + (x + 6) + ' ' + (y + 12) + 'H' + (x + 58) + 'a5 5 0 0 1 0 10H' + (x + 12) + 'a5 5 0 0 0 0 10H' + (x + 64) + '" fill="none" stroke-width="3"/><rect class="jt" x="' + x + '" y="' + y + '" width="' + CW + '" height="' + LIFT + '" fill="none" stroke="#4A4F50" stroke-width="2"/></g>'; } });
      s += '</g>';
    }
    s += '<path class="ol" d="' + dam + '" fill="none" stroke="#2B2B2B" stroke-width="2.4" stroke-dasharray="7 6"/>';
    if (k === 'B') s += '<g class="next"></g><g class="bkt" opacity="0"><path d="M0 -300V-26" stroke="#2B2B2B" stroke-width="2"/><path d="M-15 -26H15L10 0H-10Z" fill="#F2B705" stroke="#1B1B1B" stroke-width="2"/><path class="mud" d="M0 0V26" stroke="#8D9393" stroke-width="11"/></g><g class="hit"></g>';
    return s;
  }
  $('sA').innerHTML = scene('A'); $('sB').innerHTML = scene('B');
  var A = $('sA'), B = $('sB'), iso = A.querySelectorAll('.iso'), cr = A.querySelectorAll('.cr path'), st, last = 0;
  COLS.forEach(function (n, c) { var r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); r.setAttribute('class', 'col'); r.setAttribute('x', 190 + c * CW); r.setAttribute('y', 0); r.setAttribute('width', CW); r.setAttribute('height', 376); r.setAttribute('fill', '#000'); r.setAttribute('fill-opacity', 0); r.addEventListener('click', function () { pour(c); }); B.querySelector('.hit').appendChild(r); });

  function say(m, c) { if ($('msg').textContent !== m) $('msg').textContent = m; $('msg').className = 'ax-msg ' + (c || ''); }
  function reset() {
    st = { mode: 'ready', fillA: 0, blocks: {}, h: [0, 0, 0, 0], year: 0, cool: 0, bucket: null, auto: false, clock: 0 };
    $('go').hidden = false; $('go').disabled = false; $('go').textContent = '콘크리트 붓기'; $('go').className = 'ax-big y'; $('act').hidden = false; $('yr').hidden = true; $('end').hidden = true; $('ys').value = 0;
    say('하나는 통째로, 하나는 칸을 나눠서 부어 볼게요.');
  }
  function topT(c) { var b = st.blocks[c + '-' + (st.h[c] - 1)]; return b ? b.T : 0; }
  function pour(c) {
    if (st.mode !== 'pour') return;
    if (st.h[c] >= COLS[c]) { say('이 칸은 다 찼어요. 다른 칸을 눌러 보세요.'); return; }
    if (topT(c) > READY) { say('아직 뜨거워요! 식는 동안 옆 칸부터 부어 보세요.', 'bad'); return; }
    st.blocks[c + '-' + st.h[c]] = { T: 1, a: 0 }; st.h[c]++; st.bucket = { c: c, y: 330 - st.h[c] * LIFT, t: 0 };
    var left = COLS.reduce(function (a, b) { return a + b; }) - st.h.reduce(function (a, b) { return a + b; });
    if (!left) { st.mode = 'wait'; $('go').hidden = false; $('go').disabled = false; $('go').className = 'ax-big y'; $('go').textContent = '찬물 흘리고 틈 메우기'; say('다 부었어요. 이제 관에 찬물을 흘려서 속까지 식혀 봅시다.'); }
    else say('좋아요. 앞으로 ' + left + '번 남았어요.');
  }
  $('go').onclick = function () {
    if (st.mode === 'ready') { st.mode = 'pour'; $('go').textContent = '알아서 붓기'; $('go').className = 'ax-big k'; say('나눠 부은 댐에서 노란 화살표가 있는 칸을 눌러 부어 보세요.'); }
    else if (st.mode === 'pour') { st.auto = true; $('go').disabled = true; }
    else if (st.mode === 'wait') { st.mode = 'cool'; $('go').hidden = true; say('찬물이 관을 돌면서 열을 빼내고 있어요.'); }
  };
  $('ys').oninput = function () { st.year = +this.value; years(); };
  function years() {
    var y = st.year; $('yv').textContent = 1933 + y + '년';
    if (y >= 125) { say('125년이 지나서야 다 식었어요. 금은 그대로 남았고요.', 'good'); $('end').hidden = false; }
    else if (y >= 91 && y <= 95) say('지금까지도 속에 열이 남아 있습니다. 끝까지 밀어 보세요.');
    else if (y >= 4) say('한 번에 부은 댐은 겉만 식고 속은 뜨거워서 금이 갑니다.', 'bad');
    else say('막대를 오른쪽으로 밀어 세월을 보내 보세요.');
  }
  $('again').onclick = function () { reset(); window.scrollTo({ top: 0 }); };

  function loop(now) {
    var dt = Math.min(.05, (now - last) / 1000 || 0); last = now; st.clock += dt;
    if (st.mode !== 'ready') st.fillA = Math.min(1, st.fillA + dt / 1.6);
    Object.keys(st.blocks).forEach(function (k) { var b = st.blocks[k]; b.a = Math.min(1, b.a + dt * 2.6); if (st.mode === 'cool' || st.mode === 'years') b.T = Math.max(0, b.T - dt * .28); else b.T = Math.max(.24, b.T - dt * .3); });
    if (st.auto && st.mode === 'pour' && (!st.bucket || st.bucket.t > .3)) { var best = -1; COLS.forEach(function (n, c) { if (st.h[c] < n && topT(c) <= READY && (best < 0 || (n - st.h[c]) > (COLS[best] - st.h[best]))) best = c; }); if (best >= 0) pour(best); }
    if (st.mode === 'cool') { st.cool = Math.min(1, st.cool + dt / 3.2); if (st.cool === 1) { st.mode = 'years'; $('act').hidden = true; $('yr').hidden = false; years(); } }
    // 한 번에 부은 댐
    var g = A.querySelector('.fill'); g.setAttribute('transform', 'translate(0 ' + (272 * (1 - st.fillA)).toFixed(1) + ')');
    iso.forEach(function (p, i) { p.setAttribute('fill', heat(core((i + .5) / 14, st.year))); });
    cr.forEach(function (p, i) { p.setAttribute('stroke-dashoffset', (1 - Math.max(0, Math.min(1, (st.year - 2 - i * 4) / 14))).toFixed(3)); });
    var T = core(1, st.year); $('vA').textContent = !st.fillA ? '붓기 전' : T > .7 ? '속이 뜨거움' : T > .33 ? '속이 따뜻함' : st.year < 125 ? '속에 열이 남음' : '다 식음, 금이 감';
    // 나눠 부은 댐
    var sum = 0, n = 0;
    B.querySelectorAll('.bk').forEach(function (e) { var b = st.blocks[e.dataset.k]; e.setAttribute('opacity', b ? b.a : 0); if (!b) return; sum += b.T; n++; e.firstChild.setAttribute('fill', heat(b.T)); var w = e.querySelector('.pipe'); w.setAttribute('stroke', st.mode === 'cool' ? '#2F8FC4' : '#5A6A70'); w.setAttribute('stroke-dasharray', st.mode === 'cool' ? '9 5' : 'none'); w.setAttribute('stroke-dashoffset', (-st.clock * 34).toFixed(1)); w.setAttribute('opacity', st.mode === 'years' ? 0 : st.mode === 'cool' ? Math.min(1, (1 - st.cool) * 4) : .75); e.querySelector('.jt').setAttribute('opacity', (1 - .78 * st.cool).toFixed(2)); });
    $('vB').textContent = !n ? '붓기 전' : st.mode === 'years' ? '다 식음, 금 없음' : st.mode === 'cool' ? '식는 중' : '붓는 중';
    [A, B].forEach(function (s) { s.querySelector('.lake').setAttribute('opacity', st.mode === 'years' ? 1 : st.cool); s.querySelector('.river').setAttribute('opacity', st.mode === 'years' ? 1 : st.cool); s.querySelector('.ol').setAttribute('stroke-dasharray', st.mode === 'years' || (s === A && st.fillA === 1) ? 'none' : '7 6'); });
    var a = ''; if (st.mode === 'pour' && !st.auto) COLS.forEach(function (m, c) { if (st.h[c] < m && topT(c) <= READY) { var x = 190 + c * CW + CW / 2, y = 330 - st.h[c] * LIFT - 12 + Math.sin(st.clock * 5) * 4; a += '<path d="M' + x + ' ' + y.toFixed(1) + 'l-15 -17h9v-15h12v15h9Z" fill="#F2B705" stroke="#1B1B1B" stroke-width="2" stroke-linejoin="round"/>'; } });
    B.querySelector('.next').innerHTML = a;
    var bk = B.querySelector('.bkt'); if (st.bucket) { st.bucket.t += dt; bk.setAttribute('opacity', st.bucket.t < .55 ? 1 : 0); bk.setAttribute('transform', 'translate(' + (190 + st.bucket.c * CW + CW / 2) + ' ' + (st.bucket.y - 14) + ')'); } else bk.setAttribute('opacity', 0);
    requestAnimationFrame(loop);
  }
  reset(); requestAnimationFrame(loop);
})();
