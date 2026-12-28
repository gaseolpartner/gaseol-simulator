/* 로마 수도교. 그림의 기울기는 크게 그린 것이고, 알맞은 범위는 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, X0 = 326, X4 = 876, Y0 = 206, DK = 356, IN = 268, st; // IN: 도시 물탱크 입구 높이
  function chan(x) { return Y0 + st.d * AX.clamp((x - X0) / (X4 - X0), 0, 1); }
  function arcade(x0, x1, n, y0, y1, p, c) { var s = 'M' + x0 + ' ' + y0 + 'H' + x1 + 'V' + y1 + 'H' + x0 + 'Z', w = (x1 - x0 - p) / n; for (var i = 0; i < n; i++) { var a = x0 + p + i * w, b = a + w - p, r = (b - a) / 2, t = y0 + 13; s += 'M' + a.toFixed(1) + ' ' + y1 + 'V' + (t + r).toFixed(1) + 'A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 0 1 ' + b.toFixed(1) + ' ' + (t + r).toFixed(1) + 'V' + y1 + 'Z'; } return '<path d="' + s + '" fill="' + c + '" fill-rule="evenodd" stroke="#8A6C3C" stroke-width="2"/><path d="M' + (x0 - 5) + ' ' + y0 + 'H' + (x1 + 5) + '" stroke="#8A6C3C" stroke-width="8"/><path d="M' + (x0 - 4) + ' ' + y0 + 'H' + (x1 + 4) + '" stroke="#EBD6A6" stroke-width="4"/>'; }
  function town() { var s = '', r = AX.rnd(12); for (var x = 960; x < 1540; x += 62) { var h = 34 + r() * 40; s += '<g transform="translate(' + x + ' 330)"><rect y="' + -h + '" width="54" height="' + (h + 20) + '" fill="' + ['#EADBBB', '#E1CDA6', '#F0E4CA'][Math.floor(r() * 3)] + '" stroke="#9C7F52" stroke-width="1.6"/><path d="M-5 ' + -h + 'L27 ' + (-h - 17) + 'L59 ' + -h + 'Z" fill="#C4694A" stroke="#8A432B" stroke-width="1.6"/><path d="M12 ' + (-h + 14) + 'h8v12h-8zM34 ' + (-h + 14) + 'h8v12h-8z" fill="#7B6A4E"/></g>'; } return s; }
  $('sv').innerHTML = AX.sky('#A9D3E4', '#F9EED6') + '<path d="M-400 330Q-200 180 20 270T420 300T800 280T1200 250T1600 300V480H-400Z" fill="#C9D3B4"/>' + town() + '<path d="M-400 222Q-80 196 180 214L326 224 372 330 410 470 430 602H-400Z" fill="#A9B97F" stroke="#7F8F58" stroke-width="2"/><path d="M1600 330H930L868 336 820 420 790 520 780 602H1600Z" fill="#A9B97F" stroke="#7F8F58" stroke-width="2"/><path d="M420 556H790L786 602H428Z" fill="#6FA9BC"/><path d="M430 564q22 -6 44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0" stroke="#CFE7EC" stroke-width="3" fill="none"/><path d="M160 214Q220 176 300 196L326 206V226H160Z" fill="#8C8272"/><g id="br"></g><g id="wt"></g><g id="hd"></g>' +
    '<g stroke="#5E5545" stroke-width="2"><path d="M868 262H948V332H868Z" fill="#E3D3AE"/><path d="M858 262H958L948 248H868Z" fill="#C4694A"/></g><g id="fo"></g>';
  function kind() { return st.d < 14 ? 'flat' : st.d > 100 ? 'steep' : Y0 + st.d > IN + 4 ? 'low' : ''; }
  function draw(dt, t) {
    st.d += (st.to - st.d) * (1 - Math.exp(-dt * 9)); var s = '', i, x, z = kind(), v = Math.sqrt(st.d / 150);
    for (i = 0; i < 16; i++) { var a = 398 + i * 25.3, b = a + 25.3, m = Math.max(chan(a), chan(b)) + 24, r = 8.5; if (m + r > DK - 4) m = DK - 4 - r; s += '<path fill-rule="evenodd" d="M' + a.toFixed(1) + ' ' + chan(a).toFixed(1) + 'L' + b.toFixed(1) + ' ' + chan(b).toFixed(1) + 'V' + DK + 'H' + a.toFixed(1) + 'ZM' + (a + 4.2).toFixed(1) + ' ' + DK + 'V' + (m + r).toFixed(1) + 'A' + r + ' ' + r + ' 0 0 1 ' + (b - 4.2).toFixed(1) + ' ' + (m + r).toFixed(1) + 'V' + DK + 'Z" fill="#E5CD98" stroke="#8A6C3C" stroke-width="1.6"/>'; }
    var top = 'M' + X0 + ' ' + Y0 + 'L' + X4 + ' ' + chan(X4).toFixed(1);
    $('br').innerHTML = arcade(420, 784, 4, 446, 590, 20, '#D3B679') + arcade(404, 802, 7, DK, 446, 14, '#DDC189') + s + '<path d="' + top + '" stroke="#8A6C3C" stroke-width="21"/><path d="' + top + '" stroke="#E5CD98" stroke-width="17"/><path d="' + top + '" stroke="#8C7A58" stroke-width="9"/>';
    st.sil = AX.clamp(st.sil + (z === 'flat' ? dt * .4 : -dt), 0, 1); st.ero = AX.clamp(st.ero + (z === 'steep' ? dt * .5 : -dt), 0, 1);
    st.off += dt * (12 + 190 * v); var w = 7 - 3 * st.sil, full = 'M150 212Q240 196 ' + X0 + ' ' + Y0 + 'L' + X4 + ' ' + chan(X4).toFixed(1);
    s = '<path d="' + full + '" fill="none" stroke="#3F9AC2" stroke-width="' + w.toFixed(1) + '"/><path d="' + full + '" fill="none" stroke="#DDF1F8" stroke-width="2.4" stroke-dasharray="' + (8 + 26 * v).toFixed(0) + ' 22" stroke-dashoffset="' + (-st.off).toFixed(1) + '"/>';
    if (st.sil > .02) for (i = 0; i < 9; i++) { x = 380 + i * 54; s += '<ellipse cx="' + x + '" cy="' + (chan(x) + 5).toFixed(1) + '" rx="' + (30 * st.sil).toFixed(1) + '" ry="' + (6.5 * st.sil).toFixed(1) + '" fill="#8B6B3A"/>'; }
    if (st.ero > .02) for (i = 0; i < 14; i++) { var f = (t * 1.3 + i * .37) % 1; x = 400 + i * 34 + 50 * f; s += '<circle cx="' + x.toFixed(1) + '" cy="' + (chan(x) - 6 - 34 * f * (1 - f) * 2 + 40 * f * f).toFixed(1) + '" r="' + (i % 3 ? 3.4 : 5) + '" fill="' + (i % 3 ? '#8FCCE2' : '#C9A968') + '" opacity="' + st.ero.toFixed(2) + '"/>'; if (i < 9) s += '<path d="M' + (410 + i * 50) + ' ' + (chan(410 + i * 50) + 8).toFixed(1) + 'l9 7l7 -5l8 8" fill="none" stroke="#6E522A" stroke-width="3" opacity="' + st.ero.toFixed(2) + '"/>'; }
    var ye = chan(X4), low = ye > IN + 4;
    if (low) { s += '<path d="M868 ' + ye.toFixed(1) + 'q-10 20 -9 ' + Math.max(12, 330 - ye).toFixed(0) + '" stroke="#5FB0D2" stroke-width="8" fill="none"/>'; }
    $('wt').innerHTML = s; $('hd').innerHTML = '<path d="M330 ' + Y0 + 'H866" stroke="#1B1B1B" stroke-width="1.6" stroke-dasharray="6 6"/><text x="600" y="' + (Y0 - 14) + '" text-anchor="middle" font-size="19" font-weight="700" fill="#1B1B1B">샘 높이</text>';
    st.fill += ((low ? 0 : z === 'flat' ? .25 : 1) - st.fill) * (1 - Math.exp(-dt * 1.2)); var h = 50 * st.fill;
    $('fo').innerHTML = '<rect x="876" y="276" width="64" height="50" fill="#F6EFDD" stroke="#5E5545" stroke-width="2"/><rect x="877" y="' + (325 - h).toFixed(1) + '" width="62" height="' + h.toFixed(1) + '" fill="#3F9AC2"/><path d="M862 ' + IN + 'h16" stroke="' + (low ? '#C62F35' : '#1F7A4A') + '" stroke-width="7"/>';
    AX.bar('v', v * 100, { flat: '너무 느려요', steep: '너무 빨라요', low: '빨라요' }[z] || '알맞아요', !!z);
    st.ok = z || Math.abs(st.to - st.d) > 1 ? 0 : st.ok + dt; if (st.ok > 2.4 && !st.won) { st.won = true; AX.say('막히지도 깎이지도 않고 물탱크 입구로 들어갑니다. 아주 조금만 내려가야 하는 이유입니다.', 'good'); AX.end(true); }
    else if (!st.won || z) AX.say({ flat: '거의 평평하면 물이 느려집니다. 흙이 가라앉아 물길이 막혀요.', steep: '물살이 세서 물길 바닥이 깎입니다. 도시에도 너무 낮게 도착해요.', low: '물은 잘 흐르지만 물탱크 입구보다 낮게 도착합니다. 도시로 넣을 수 없어요.' }[z] || '물이 고르게 흐릅니다. 잠시 지켜보세요.', z ? 'bad' : '');
  }
  $('d').oninput = function () { st.to = +this.value; st.ok = 0; if (st.won) st.won = kind() === '' ? st.won : false; };
  function reset() { st = { d: 2, to: 2, sil: .6, ero: 0, off: 0, fill: 0, ok: 0, won: false }; $('d').value = 2; AX.end(false); }
  AX.again(reset); reset(); AX.loop(draw);
})();
