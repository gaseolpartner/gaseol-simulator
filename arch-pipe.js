/* 파이프 처짐. 고르게 실린 짐이면 처짐은 간격의 네제곱에 비례한다. 짐과 한계는 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, PM = 122, Y = 330, G = 540, C = .143, LIM = 14, st;
  $('sv').innerHTML = AX.sky('#CFE0E4', '#F5F0E4') + '<path d="M-400 540H1600V602H-400Z" fill="#C2B79F"/><path d="M-400 540H1600" stroke="#8D8168" stroke-width="2"/><g stroke="#B9C2C0" stroke-width="7" fill="none"><path d="M-300 540V120M-140 540V120M20 540V120M180 540V120M1020 540V120M1180 540V120M1340 540V120M1500 540V120M-340 200H220M-340 370H220M980 200H1540M980 370H1540"/></g><g id="q"></g><g id="dm"></g>';
  function post(x) { return '<path d="M' + (x - 24) + ' 540H' + (x + 24) + 'M' + x + ' 540V' + (Y + 16) + '" stroke="#39434A" stroke-width="13"/><path d="M' + x + ' 536V' + (Y + 16) + '" stroke="#F2B705" stroke-width="8"/><path d="M' + (x - 15) + ' ' + (Y - 2) + 'V' + (Y + 14) + 'H' + (x + 15) + 'V' + (Y - 2) + '" fill="none" stroke="#39434A" stroke-width="5"/>'; }
  function draw(dt) {
    st.L += (st.to - st.L) * (1 - Math.exp(-dt * 7)); st.m += ((st.mid ? 1 : 0) - st.m) * (1 - Math.exp(-dt * 7)); var L = st.L, w = L * PM, x0 = 600 - w / 2, full = C * st.q * Math.pow(L, 4), half = full / 16, over = full * (1 - st.m) + half * st.m, s = '', i;
    function sag(x) { var u = AX.clamp((x - x0) / w, 0, 1), a = Math.sin(Math.PI * u) * full, b = Math.abs(Math.sin(2 * Math.PI * u)) * half; return Math.min(150, a * (1 - st.m) + b * st.m); }
    var p = 'M', a = x0 - 34, z = x0 + w + 34; for (i = 0; i <= 60; i++) { var x = a + (z - a) * i / 60, y = Y + sag(x), sl = full / w * Math.PI * (1 - st.m); if (x < x0) y -= Math.min(26, (x0 - x) * sl); if (x > x0 + w) y -= Math.min(26, (x - x0 - w) * sl); p += (i ? 'L' : '') + x.toFixed(1) + ' ' + y.toFixed(1); }
    var n = Math.round(L * 3), bw = w / n; for (i = 0; i < n; i++) { x = x0 + (i + .5) * bw; y = Y + sag(x) - 9; var an = Math.atan2(sag(x + 4) - sag(x - 4), 8) * 57.3; for (var k = 0; k < st.q; k++) s += '<rect x="' + (-bw / 2 + 1.5).toFixed(1) + '" y="' + (-(k + 1) * 23) + '" width="' + (bw - 3).toFixed(1) + '" height="21" rx="2" fill="' + ['#C4784F', '#B96C45', '#CD8459'][(i + k) % 3] + '" stroke="#6E3C22" stroke-width="1.6" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + an.toFixed(1) + ')"/>'; }
    var hot = over > LIM; $('q').innerHTML = post(x0) + post(x0 + w) + (st.m > .02 ? '<g opacity="' + st.m.toFixed(2) + '" transform="translate(0 ' + (60 * (1 - st.m)).toFixed(1) + ')">' + post(600) + '</g>' : '') + '<path d="M' + x0 + ' ' + Y + 'H' + (x0 + w) + '" stroke="#1B1B1B" stroke-width="2" stroke-dasharray="7 7"/><path d="' + p + '" fill="none" stroke="#39434A" stroke-width="17" stroke-linecap="round"/><path d="' + p + '" fill="none" stroke="' + (hot ? '#E5877F' : '#A9B8C2') + '" stroke-width="12" stroke-linecap="round"/>' + s;
    $('dm').innerHTML = '<g font-size="20" font-weight="700" fill="#1B1B1B" text-anchor="middle"><path d="M' + x0.toFixed(1) + ' 572H' + (x0 + w).toFixed(1) + 'M' + x0.toFixed(1) + ' 563v18M' + (x0 + w).toFixed(1) + ' 563v18" stroke="#1B1B1B" stroke-width="2"/><rect x="562" y="558" width="76" height="28" fill="#C2B79F"/><text x="600" y="579">' + L.toFixed(1) + 'm</text></g>';
    var r = Math.pow(L, 4) * (1 - st.m) + Math.pow(L, 4) / 16 * st.m; AX.bar('p', over / LIM * 40, '1m일 때의 ' + (r < 10 ? r.toFixed(1) : Math.round(r)) + '배', hot);
    if (Math.abs(st.to - L) > .02 || Math.abs((st.mid ? 1 : 0) - st.m) > .02) return;
    if (st.mid && L >= 2.9 && !hot) { AX.say('가운데 받침 하나로 처짐이 16분의 1이 됐습니다. 간격이 절반으로 줄었기 때문입니다.', 'good'); AX.end(true); }
    else if (hot) AX.say(st.mid ? '받침을 넣어도 짐이 많아 처집니다. 짐이나 간격을 줄여 보세요.' : '너무 많이 처집니다. 간격은 그대로 두고 가운데 받침을 넣어 보세요.', 'bad');
    else AX.say(L < 1.6 ? '받침 간격을 두 배로 벌리면 처짐도 두 배가 될까요?' : L < 2.3 && !st.mid ? '간격이 2m면 처짐은 1m일 때의 16배입니다. 더 벌려 보세요.' : '한계선 안쪽입니다. 간격을 3m 넘게 벌려 비교해 보세요.');
  }
  $('l').oninput = function () { st.to = this.value / 10; $('lo').textContent = st.to.toFixed(1) + 'm'; AX.end(false); };
  $('w').oninput = function () { st.q = +this.value; $('wo').textContent = st.q + '단'; AX.end(false); };
  function mid(v) { st.mid = v; AX.end(false); $('go').textContent = v ? '가운데 받침 빼기' : '가운데 받침 넣기'; $('go').className = 'ax-big ' + (v ? 'k' : 'y'); }
  $('go').onclick = function () { mid(!st.mid); };
  function reset() { st = { L: 1, to: 1, q: 2, m: 0 }; $('l').value = 10; $('lo').textContent = '1.0m'; $('w').value = 2; $('wo').textContent = '2단'; mid(false); }
  AX.again(reset); reset(); AX.loop(draw);
})();
