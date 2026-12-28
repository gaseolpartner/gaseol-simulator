/* 거중기. 힘 = 돌 무게 ÷ 돌을 나눠 드는 줄 가닥 수. 무게와 사람 힘은 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, W = 400, ME = 60, GROUND = 540, RISE = 190, st;
  function strands() { return st.n ? st.n * 2 : 1; }
  function wall(x0, x1, top) {
    var r = AX.rnd(9), s = '<rect x="' + x0 + '" y="' + top + '" width="' + (x1 - x0) + '" height="' + (GROUND - top) + '" fill="#8C8272"/>', c = ['#B9AE9A', '#C6BBA6', '#ADA18C', '#D0C6B2'];
    for (var y = top, k = 0; y < GROUND; y += 34, k++) for (var x = x0 - (k % 2) * 30; x < x1;) { var w = 46 + r() * 34, a = Math.max(x, x0), b = Math.min(x + w, x1); if (b - a > 4) s += '<rect x="' + (a + 1) + '" y="' + (y + 1) + '" width="' + (b - a - 2) + '" height="' + Math.min(32, GROUND - y - 1) + '" rx="3" fill="' + c[Math.floor(r() * 4)] + '"/>'; x += w; }
    return s;
  }
  function gate(x) { // 성문과 누각
    var s = wall(x, x + 330, 372) + '<path d="M' + (x + 125) + ' 540V450A40 40 0 0 1 ' + (x + 205) + ' 450V540Z" fill="#4A3C30"/>';
    for (var i = 0; i < 6; i++) s += '<rect x="' + (x + 44 + i * 46) + '" y="296" width="11" height="76" fill="#A33B2A"/>';
    s += '<rect x="' + (x + 40) + '" y="296" width="252" height="13" fill="#3F7F6B"/><path d="M' + (x - 6) + ' 300Q' + (x + 40) + ' 282 ' + (x + 62) + ' 236H' + (x + 270) + 'Q' + (x + 292) + ' 282 ' + (x + 338) + ' 300Q' + (x + 166) + ' 288 ' + (x - 6) + ' 300Z" fill="#4B555C"/><rect x="' + (x + 58) + '" y="229" width="216" height="9" rx="4" fill="#363E44"/>';
    return s;
  }
  $('sv').innerHTML = '<defs>' + AX.grad('sk', '#BFDDE6', '#F7EFDC') + '</defs><rect x="-400" width="2000" height="602" fill="url(#sk)"/><path d="M-400 430Q-160 300 80 400T520 380T960 390T1600 360V560H-400Z" fill="#BFCDAE"/>' + gate(960) +
    wall(-400, 400, 360) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return '<rect x="' + (-392 + i * 88) + '" y="322" width="66" height="40" fill="#C6BBA6" stroke="#8C8272" stroke-width="2"/>'; }).join('') +
    '<path d="M-400 540H1600V602H-400Z" fill="#C2A67B"/><path d="M-400 540H1600" stroke="#8B6D42" stroke-width="2"/>' +
    '<g stroke="#5B3C1C" stroke-width="2" fill="#A9763F"><path d="M462 540L494 108H512L484 540ZM738 540L706 108H688L716 540Z"/><path d="M446 92H770V114H446Z"/><path d="M474 470H726V482H474Z"/></g>' +
    '<g id="rope" fill="none" stroke="#E9D9A8" stroke-width="4"></g><g id="pul"></g><g id="stone"></g><g id="drum"></g><g id="man"></g>';
  function wheel(x, y, r, a) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')"><circle r="' + r + '" fill="#D9A95F" stroke="#5B3C1C" stroke-width="2.4"/><path d="M' + -r + ' 0H' + r + 'M0 ' + -r + 'V' + r + '" stroke="#5B3C1C" stroke-width="1.6"/><circle r="3" fill="#3A2A16"/></g>'; }
  function draw(dt, t) {
    var n = st.n, f = W / strands(), shake = st.slip > 0 ? Math.sin(t * 50) * 1.6 : 0, my = 412 - RISE * st.up, d = '', p = '', i;
    st.slip = Math.max(0, st.slip - dt); st.turn += (st.spin - st.turn) * (1 - Math.exp(-dt * 12));
    if (!n) { d = 'M600 ' + (my + 30) + 'V150A12 12 0 0 1 624 150L806 470'; p = wheel(612, 150, 12, st.turn); }
    else for (i = 0; i < n; i++) {
      var cx = 594 + (i - (n - 1) / 2) * 46;
      if (!i) d = 'M' + (cx - 13) + ' 114'; d += 'V' + my + 'A13 13 0 0 0 ' + (cx + 13) + ' ' + my + 'V150A10 10 0 0 1 ' + (cx + 33) + ' 150';
      if (i === n - 1) d += 'L806 470';
      p += '<path d="M' + (cx + 23) + ' 114V150" stroke="#5B3C1C" stroke-width="4"/>' + wheel(cx + 23, 150, 10, st.turn) + wheel(cx, my, 13, -st.turn);
    }
    $('rope').innerHTML = '<path d="' + d + '" stroke="#7A6231" stroke-width="6"/><path d="' + d + '"/>';
    if (n) p += '<rect x="' + (594 - n * 23) + '" y="' + (my + 14) + '" width="' + n * 46 + '" height="9" rx="3" fill="#7B552E" stroke="#3A2A16" stroke-width="1.6"/>';
    $('pul').innerHTML = p;
    var sy = my + 44 + shake, cx0 = n ? 594 : 600;
    $('stone').innerHTML = '<path d="M' + cx0 + ' ' + (my + 22) + 'V' + (sy - 4) + 'M' + (cx0 - 60) + ' ' + (sy + 6) + 'L' + cx0 + ' ' + (sy - 16) + 'L' + (cx0 + 60) + ' ' + (sy + 6) + '" stroke="#7A6231" stroke-width="5" fill="none"/><rect x="' + (cx0 - 78) + '" y="' + sy + '" width="156" height="84" rx="7" fill="#B4A993" stroke="#5E5545" stroke-width="2.4"/><path d="M' + (cx0 - 50) + ' ' + (sy + 22) + 'l26 8M' + (cx0 + 14) + ' ' + (sy + 60) + 'l34 -8" stroke="#8C8272" stroke-width="3"/><text x="' + cx0 + '" y="' + (sy + 50) + '" text-anchor="middle" font-size="22" font-weight="800" fill="#3A3226">400kg</text>';
    $('drum').innerHTML = '<path d="M786 540L806 470L826 540" fill="none" stroke="#5B3C1C" stroke-width="8"/>' + wheel(806, 476, 26, st.turn) + '<path d="M806 476L' + (806 + 36 * Math.cos(st.turn / 57.3)).toFixed(1) + ' ' + (476 + 36 * Math.sin(st.turn / 57.3)).toFixed(1) + '" stroke="#3A2A16" stroke-width="6" stroke-linecap="round"/>';
    var hx = 806 + 36 * Math.cos(st.turn / 57.3), hy = 476 + 36 * Math.sin(st.turn / 57.3), lean = st.slip > 0 ? 16 : 6;
    $('man').innerHTML = '<g stroke-linecap="round"><path d="M856 540L852 508L866 540" stroke="#EDE6D6" stroke-width="9" fill="none"/><path d="M852 510L' + (852 - lean * .5) + ' 470" stroke="#F7F2E6" stroke-width="17"/><path d="M' + (848 - lean * .5) + ' 476L' + hx.toFixed(1) + ' ' + hy.toFixed(1) + '" stroke="#F7F2E6" stroke-width="7"/><circle cx="' + (850 - lean * .7) + '" cy="450" r="10" fill="' + (st.slip > 0 ? '#E08A6E' : '#E5B48E') + '"/><path d="M' + (839 - lean * .7) + ' 446h22l-4 -9h-14Z" fill="#2B2B2B"/></g>' + (st.slip > 0 ? '<path d="M868 432l8 -8M872 444h11M858 426l2 -11" stroke="#3F87A6" stroke-width="3"/>' : '');
    $('fv').textContent = Math.round(f) + 'kg'; $('fb').style.width = f / W * 100 + '%'; $('fb').style.background = f > ME ? '#E5484D' : '#1F7A4A';
  }
  function talk() { var f = Math.round(W / strands()); if (f > ME) AX.say('혼자 낼 수 있는 힘은 60kg인데 ' + f + 'kg이 필요해요. 아래 도르래를 늘려 보세요.'); else AX.say('이제 ' + f + 'kg이면 됩니다. 줄을 꾹 눌러 당겨 보세요.'); }
  function pull() {
    if (st.done) return; var f = W / strands();
    if (f > ME) { st.slip = .5; AX.say('끙! ' + Math.round(f) + 'kg은 혼자 못 당겨요. 도르래를 더 달아 보세요.', 'bad'); return; }
    st.rope = Math.min(strands(), st.rope + .16); st.spin += 34; st.up = st.rope / strands();
    AX.say('줄을 ' + st.rope.toFixed(1) + 'm 당겨서 돌이 ' + Math.round(st.up * 100) + 'cm 올라갔어요.');
    if (st.up >= 1) { st.done = true; AX.say('혼자서 400kg 돌을 1m 들었습니다! 대신 줄은 8m나 당겼어요.', 'good'); AX.end(true); $('go').disabled = true; }
  }
  function setN(n) { st.n = n; st.rope = st.up = 0; st.done = false; AX.end(false); $('go').disabled = false; AX.all('[data-n]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.n === n); }); talk(); }
  function reset() { st = { n: 0, rope: 0, up: 0, slip: 0, spin: 0, turn: 0, done: false }; setN(0); AX.say('먼저 도르래 없이 줄을 당겨 보세요.'); }
  AX.all('[data-n]').forEach(function (b) { b.onclick = function () { setN(+b.dataset.n); }; });
  var hold = 0; function stop() { clearInterval(hold); hold = 0; }
  $('go').addEventListener('pointerdown', function () { stop(); pull(); hold = setInterval(pull, 110); });
  ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(function (e) { $('go').addEventListener(e, stop); });
  $('go').addEventListener('click', function (e) { if (!e.detail) pull(); }); // 키보드로 누를 때
  $('go').addEventListener('contextmenu', function (e) { e.preventDefault(); });
  AX.again(reset); reset(); AX.loop(draw);
})();
