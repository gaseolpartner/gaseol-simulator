/* 피렌체 돔. 세운 벽돌이 눕힌 벽돌을 붙잡는다는 것은 출처가 있고, 줄 수·각도·미끄러지는 때는 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, CX = 600, B = 470, W = 206, R = 1.62 * W, OFF = R - W, N = 12, AM = Math.acos((OFF + 24) / R), HOLD = 5, st;
  function an(r) { return AM * r / N; }
  function hw(r) { return R * Math.cos(an(r)) - OFF; }
  function yy(r) { return B - R * Math.sin(an(r)); }
  function roofs() { var r = AX.rnd(8), s = ''; for (var x = -390; x < 1590; x += 58) { if (x > 300 && x < 880) continue; var h = 40 + r() * 46; s += '<g transform="translate(' + x + ' 560)"><rect y="' + -h + '" width="56" height="' + h + '" fill="' + ['#EAD7B0', '#E0C795', '#F0E1C0'][Math.floor(r() * 3)] + '" stroke="#A3824F" stroke-width="1.4"/><path d="M-4 ' + -h + 'L28 ' + (-h - 16) + 'L60 ' + -h + 'Z" fill="#C96F4B" stroke="#8E452B" stroke-width="1.4"/><path d="M12 ' + (-h + 14) + 'h7v12h-7zM36 ' + (-h + 14) + 'h7v12h-7z" fill="#8A744F"/></g>'; } return s; }
  $('sv').innerHTML = AX.sky('#A6CFE2', '#FAEBCF') + '<path d="M-400 470Q-150 330 120 420T620 370T1100 400T1600 340V570H-400Z" fill="#B9C6A2"/><g><rect x="150" y="190" width="72" height="372" fill="#F0E4CC" stroke="#8E7A55" stroke-width="2"/><path d="M150 262h72M150 334h72M150 406h72" stroke="#8E7A55" stroke-width="3"/><path d="M174 212h24v36h-24zM174 284h24v36h-24zM174 356h24v36h-24z" fill="#8A7A5E"/><rect x="142" y="180" width="88" height="14" fill="#E0CFA9" stroke="#8E7A55" stroke-width="2"/></g>' + roofs() + '<path d="M-400 558H1600V602H-400Z" fill="#CDB98F"/><path d="M' + (CX - W) + ' ' + B + 'H' + (CX + W) + 'V558H' + (CX - W) + 'Z" fill="#8F7D62"/>' + [-130, 0, 130].map(function (x) { return '<circle cx="' + (CX + x) + '" cy="514" r="19" fill="#CFE3EA" stroke="#5E4E36" stroke-width="4"/>'; }).join('') + '<g id="in"></g><g id="shell"></g><path d="M' + (CX - W - 42) + ' 558V462H' + (CX - W) + 'V558ZM' + (CX + W) + ' 558V462H' + (CX + W + 42) + 'V558Z" fill="#E4D6B6" stroke="#5E4E36" stroke-width="2.4"/><g id="fall"></g><g id="top"></g>';
  function brick(x0, x1, y0, y1, c) { return '<path d="M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'H' + x1.toFixed(1) + 'V' + y1.toFixed(1) + 'H' + x0.toFixed(1) + 'Z" fill="' + c + '"/>'; }
  function row(r, dy, op) { // 돔 안쪽에서 본 벽돌 한 줄
    var s = '', M = 30, i, w = (hw(r) + hw(r + 1)) / 2, y1 = yy(r) + dy, y0 = yy(r + 1) + dy, C = ['#C4784F', '#B96C45', '#CD8459'];
    for (i = 0; i < M; i++) { var a = -Math.PI / 2 + Math.PI * i / M, b = a + Math.PI / M, up = st.p === 'mix' && (i + r) % 5 === 0, x0 = CX + w * Math.sin(a), x1 = CX + w * Math.sin(b); if (up) s += brick(x0 + .5, x1 - .5, y0 - 3, y1 - 1, '#F2B705'); else { var m = (y0 + y1) / 2; s += brick(x0 + .5, x1 - .5, y0 + 1, m - .5, C[(i * 7 + r) % 3]) + brick(x0 + .5, x1 - .5, m + .5, y1 - 1, C[(i * 5 + r + 1) % 3]); } }
    return '<g opacity="' + (op === undefined ? 1 : op) + '">' + s + '</g>';
  }
  function draw(dt) {
    var want = st.h, max = st.p === 'flat' ? HOLD : N; st.t += dt;
    if (st.c < Math.min(want, max + 1) && st.t > .16) { st.c++; st.t = 0; } else if (st.c > want) { st.c = want; }
    if (st.p === 'flat' && st.c > HOLD) { st.f = []; var r0 = HOLD, w = hw(r0); for (var j = 0; j < 26; j++) st.f.push({ x: CX - w + 2 * w * (j + .5) / 26, y: yy(r0 + .5), vx: -(j - 12.5) * 5, vy: 0, r: 0, vr: (j % 2 ? 1 : -1) * 160, w: 16 }); st.c = HOLD; st.slid = 1.6; st.n++; AX.say('벽이 많이 기울자 눕힌 벽돌이 안쪽으로 미끄러집니다. 붙잡아 줄 것이 없어요.', 'bad'); st.h = HOLD; $('h').value = HOLD; $('ho').textContent = HOLD + '줄'; }
    var s = '', i; for (i = 0; i < st.c; i++) s += row(i, 0); $('in').innerHTML = s;
    s = ''; [-1, 1].forEach(function (k) { var a = [], b = []; for (i = 0; i <= st.c; i++) { a.push((CX + k * hw(i)).toFixed(1) + ' ' + yy(i).toFixed(1)); b.unshift((CX + k * (hw(i) + 25 * Math.cos(an(i)) + 5)).toFixed(1) + ' ' + (yy(i) - 25 * Math.sin(an(i))).toFixed(1)); } if (st.c) s += '<path d="M' + a.concat(b).join('L') + 'Z" fill="#D9925F" stroke="#5E4E36" stroke-width="2.4" stroke-linejoin="round"/>'; });
    if (st.c && st.c < N) { var y = yy(st.c), x = CX + hw(st.c) + 14; s += AX.person(x, y - 14, '#2F6F8F', .75) + AX.person(2 * CX - x, y - 14, '#8A5A9A', .75); }
    $('shell').innerHTML = s;
    s = ''; st.f.forEach(function (b) { b.vy += 620 * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.r += b.vr * dt; if (b.y > 552) { b.y = 552; b.vx *= .7; b.vr = 0; } s += '<rect x="-8" y="-5" width="16" height="10" fill="#C4784F" stroke="#7E3F22" stroke-width="1" transform="translate(' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + ') rotate(' + b.r.toFixed(0) + ')"/>'; }); $('fall').innerHTML = s;
    if (st.c === N) { st.k = Math.min(1, st.k + dt * 1.2); var o = AX.ease(st.k), ty = yy(N) - 20; $('top').innerHTML = '<g opacity="' + o.toFixed(2) + '" transform="translate(0 ' + (-50 * (1 - o)).toFixed(1) + ')" stroke="#5E4E36" stroke-width="2"><path d="M564 ' + ty + 'H636V' + (ty - 9) + 'H564ZM574 ' + (ty - 9) + 'V' + (ty - 52) + 'H626V' + (ty - 9) + 'ZM568 ' + (ty - 52) + 'L600 ' + (ty - 90) + 'L632 ' + (ty - 52) + 'Z" fill="#F0E4CC"/><path d="M584 ' + (ty - 12) + 'v-32h10v32zM606 ' + (ty - 12) + 'v-32h10v32z" fill="#8A7A5E"/><circle cx="600" cy="' + (ty - 96) + '" r="7" fill="#F2B705"/></g>'; if (st.k >= 1 && $('end').hidden) { AX.say('받침틀 없이 꼭대기까지 닿았습니다. 세운 벽돌이 눕힌 벽돌을 칸마다 붙잡아 줍니다.', 'good'); AX.end(true); } } else { st.k = 0; $('top').innerHTML = ''; }
    var g = Math.round(an(st.c) * 57.3 * 1.05); AX.bar('a', g / 67 * 100, g + '도', st.p === 'flat' && st.c >= HOLD);
  }
  function talk() { AX.say(st.p === 'mix' ? '노란 벽돌이 세워 끼운 벽돌입니다. 높이를 끝까지 올려 보세요.' : '눕힌 벽돌만으로 쌓습니다. 높이를 올려 보세요.'); }
  $('h').oninput = function () { st.h = +this.value; $('ho').textContent = st.h + '줄'; if (st.h < N) AX.end(false); };
  AX.all('[data-p]').forEach(function (b) { b.onclick = function () { st.p = b.dataset.p; st.f = []; st.c = Math.min(st.c, st.h); AX.press('[data-p]', function (q) { return q.dataset.p === st.p; }); if (st.p === 'flat') { AX.end(false); } talk(); }; });
  function reset() { st = { p: 'flat', h: 2, c: 0, t: 0, f: [], k: 0, n: 0 }; $('h').value = 2; $('ho').textContent = '2줄'; AX.press('[data-p]', function (q) { return q.dataset.p === 'flat'; }); AX.end(false); talk(); }
  AX.again(reset); reset(); AX.loop(draw);
})();
