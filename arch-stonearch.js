/* 돌 아치 다리. 돌 개수·크기와 무너지는 모습은 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, CX = 600, CY = 452, RI = 178, RO = 232, N = 13, MID = 6, A0 = 8, A1 = 172, WATER = 548, st;
  function ang(i) { return (A1 - (A1 - A0) * i / N) * Math.PI / 180; } // 왼쪽(172도)에서 오른쪽(8도)으로
  function P(a, r) { return [CX + Math.cos(a) * r, CY - Math.sin(a) * r]; }
  var COL = ['#C9BDA6', '#BBAF97', '#D5CAB5', '#AFA28A'];
  function stone(i, o) {
    var a = ang(i) - .008, b = ang(i + 1) + .008, m = P((a + b) / 2, (RI + RO) / 2), q = [P(a, RI), P(a, RO), P(b, RO), P(b, RI)].map(function (p) { return (p[0] - m[0]).toFixed(1) + ' ' + (p[1] - m[1]).toFixed(1); });
    return '<g transform="translate(' + (m[0] + o.x).toFixed(1) + ' ' + (m[1] + o.y).toFixed(1) + ') rotate(' + o.r.toFixed(1) + ')"><path d="M' + q.join('L') + 'Z" fill="' + (i === MID ? '#E9C15A' : COL[i * 5 % 4]) + '" stroke="#5E5545" stroke-width="2" stroke-linejoin="round"/></g>';
  }
  function bank() {
    var s = '<path d="M-400 430H424V602H-400Z" fill="#B4C08E"/><path d="M776 430H1600V602H776Z" fill="#B4C08E"/>', r = AX.rnd(5);
    [[356, 424], [776, 844]].forEach(function (b) { s += '<rect x="' + b[0] + '" y="424" width="68" height="178" fill="#8C8272"/>'; for (var y = 424; y < 600; y += 26) for (var x = b[0], k = 0; k < 2; k++) { var w = k ? b[1] - x : 26 + r() * 18; s += '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (w - 2).toFixed(1) + '" height="24" rx="2" fill="' + COL[Math.floor(r() * 4)] + '"/>'; x += w; } });
    return s;
  }
  function trees() { return [[-300, 1.2], [-190, .9], [-40, 1.3], [90, 1], [240, 1.15], [935, 1.1], [1060, .9], [1190, 1.3], [1340, 1], [1480, 1.2]].map(function (t) { return '<g transform="translate(' + t[0] + ' 432) scale(' + t[1] + ')"><path d="M0 0V-40" stroke="#6B4A28" stroke-width="8"/><ellipse cy="-74" rx="36" ry="44" fill="#86A468"/><ellipse cx="-16" cy="-62" rx="20" ry="24" fill="#789659"/></g>'; }).join(''); }
  $('sv').innerHTML = '<defs>' + AX.grad('sk', '#B9DBE8', '#F5EFDD') + '</defs><rect x="-400" width="2000" height="602" fill="url(#sk)"/><path d="M-400 400Q-150 300 150 372T640 350T1080 356T1600 340V440H-400Z" fill="#C6D3B4"/>' + trees() + '<path d="M420 430H780V560H420Z" fill="#A3B583"/><path d="M420 ' + WATER + 'H780V602H420Z" fill="#6FA9BC"/>' + bank() + '<path d="M420 ' + WATER + 'q22 -6 45 0t45 0t45 0t45 0t45 0t45 0t45 0t45 0" stroke="#CFE7EC" stroke-width="3" fill="none"/><g id="cen"></g><g id="fillw"></g><g id="st"></g><g id="flow"></g><g id="cart"></g><g class="hit"><rect class="col" id="tl" x="330" y="180" width="250" height="300" fill="#000" fill-opacity="0"/><rect class="col" id="tr" x="620" y="180" width="250" height="300" fill="#000" fill-opacity="0"/></g>';
  function centering(d) { // 나무 받침, d 만큼 내려감
    var s = '<g transform="translate(0 ' + d.toFixed(1) + ')" stroke="#5B3C1C" stroke-linecap="round" fill="none"><g stroke-width="11">', i, a = [];
    [470, 535, 600, 665, 730].forEach(function (x) { var y = CY - Math.sqrt(Math.max(0, 168 * 168 - (x - CX) * (x - CX))); a.push([x, y]); s += '<path d="M' + x + ' ' + y.toFixed(1) + 'V' + (WATER + 34) + '"/>'; });
    s += '</g><g stroke="#B9854A" stroke-width="7">' + a.map(function (p) { return '<path d="M' + p[0] + ' ' + p[1].toFixed(1) + 'V' + (WATER + 34) + '"/>'; }).join('');
    for (i = 0; i < 4; i++) s += '<path d="M' + a[i][0] + ' ' + (i < 2 ? 500 : 400) + 'L' + a[i + 1][0] + ' ' + (i < 2 ? 400 : 500) + '" stroke-width="5"/>';
    s += '<path d="M440 440H760" stroke-width="8"/></g><path d="M' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map(function (k) { return P((A1 - (A1 - A0) * k / 16) * Math.PI / 180, RI - 6).map(function (v) { return v.toFixed(1); }).join(' '); }).join('L') + '" stroke="#5B3C1C" stroke-width="12"/><path d="M' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map(function (k) { return P((A1 - (A1 - A0) * k / 16) * Math.PI / 180, RI - 6).map(function (v) { return v.toFixed(1); }).join(' '); }).join('L') + '" stroke="#CF9A58" stroke-width="8"/></g>';
    return s;
  }
  function draw(dt, t) {
    var s = '', i; if (st.mode === 'fall' || st.mode === 'done') st.t += dt;
    var drop = st.mode === 'build' ? 0 : AX.ease(st.t / 1.1) * 150; $('cen').innerHTML = drop < 149 ? centering(drop) : ''; $('cen').setAttribute('opacity', (1 - AX.ease((st.t - .5) / .7)).toFixed(2));
    for (i = 0; i < N; i++) {
      var o = st.s[i]; if (!o) { if (st.mode === 'build' && next(i)) { var g = P((ang(i) + ang(i + 1)) / 2, (RI + RO) / 2); s += '<g opacity="' + (.45 + .25 * Math.sin(t * 4)).toFixed(2) + '">' + stone(i, { x: 0, y: 0, r: 0 }) + '</g>'; } continue; }
      if (o.d > 0) { o.d = Math.max(0, o.d - dt * 3.4); o.y = -120 * o.d * o.d; }
      if (st.mode === 'fall' && st.t > .15) { o.vy += 900 * dt; o.y += o.vy * dt; o.x += o.vx * dt; o.r += o.vr * dt; if (o.y > 420) o.y = 420; }
      if (st.mode === 'done') o.y = 3 * AX.ease(st.t * 2) * Math.sin(Math.PI * (i + .5) / N);
      if (o.y < 400) s += stone(i, o);
    }
    $('st').innerHTML = s; s = '';
    if (st.mode === 'done') {
      var k = AX.ease((st.t - 1.4) / 1.2);
      if (k > 0) { $('fillw').innerHTML = '<g opacity="' + k.toFixed(2) + '"><path d="M356 430V214H844V430H776V424L' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (j) { return P((A0 + (A1 - A0) * j / 12) * Math.PI / 180, RO - 3).map(function (v) { return v.toFixed(1); }).join(' '); }).join('L') + 'L424 424V430Z" fill="#C2B69E" stroke="#5E5545" stroke-width="2"/><path d="M60 430L356 208V430ZM844 208L1140 430H844Z" fill="#A3967E" stroke="#5E5545" stroke-width="2"/><path d="M356 194H844V210H356Z" fill="#D5CAB5" stroke="#5E5545" stroke-width="2"/></g>'; }
      for (i = 0; i < 12; i++) { var f = ((t * .35 + i / 12) % 1), side = i % 2, a = side ? Math.PI / 2 - f * (Math.PI / 2 - .14) : Math.PI / 2 + f * (Math.PI / 2 - .14), p = P(a, (RI + RO) / 2), dg = -a * 57.3 + (side ? 90 : -90); s += '<path transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + dg.toFixed(1) + ')" d="M-8 -6L4 0L-8 6" fill="none" stroke="#C62F35" stroke-width="4"/>'; }
      var c = AX.ease((st.t - 2.6) / .6), x = 390 + (Math.sin((st.t - 2.6) * .5 - Math.PI / 2) + 1) * 190;
      $('cart').innerHTML = c > 0 ? '<g opacity="' + c.toFixed(2) + '">' + AX.person(x + 46, 194, '#2F6F8F', 1) + '<g transform="translate(' + x + ' 194)"><path d="M-30 -34H24V-14H-30Z" fill="#B9854A" stroke="#5B3C1C" stroke-width="2"/><path d="M-24 -34Q-14 -52 -2 -44Q10 -54 18 -34Z" fill="#8C8272" stroke="#5E5545" stroke-width="2"/><path d="M24 -22H40" stroke="#5B3C1C" stroke-width="4"/><circle cx="-6" cy="-11" r="11" fill="#E8D7B5" stroke="#5B3C1C" stroke-width="3"/></g></g>' : '';
      if (st.t > 3 && $('end').hidden) { AX.say('돌끼리 서로 밀면서 버팁니다. 수레가 지나가도 끄떡없어요!', 'good'); AX.end(true); }
    } else { $('fillw').innerHTML = $('cart').innerHTML = ''; }
    $('flow').innerHTML = s;
    if (st.mode === 'fall' && st.t > 1.5 && $('fail').hidden) { $('fail').hidden = false; AX.say('와르르! 가운데 돌이 없으면 돌이 기댈 곳이 없어요. 다 쌓은 뒤에 받침을 빼 보세요.', 'bad'); }
  }
  function next(i) { return i === st.l && st.l < MID || i === N - 1 - st.r && st.r < MID || i === MID && st.l === MID && st.r === MID; }
  function put(i) { st.s[i] = { x: 0, y: -120, r: 0, d: 1, vy: 0, vx: (i - MID) * -9, vr: (i % 2 ? 1 : -1) * (30 + i * 9) }; }
  function side(k) {
    if (st.mode !== 'build') return; if (st.l === MID && st.r === MID) return key();
    if (st[k] >= MID) return AX.say('이쪽은 다 쌓았어요. 반대쪽을 쌓아 보세요.');
    if (st[k] - st[k === 'l' ? 'r' : 'l'] >= 2) return AX.say('한쪽만 무거우면 받침이 기울어요. 반대쪽도 쌓아 주세요.', 'bad');
    put(k === 'l' ? st.l : N - 1 - st.r); st[k]++;
    if (st.l === MID && st.r === MID) { $('K').hidden = false; $('L').hidden = $('R').hidden = true; $('S').className = 'ax-big k'; AX.say('이제 가운데 한 자리만 남았어요.'); }
    else AX.say('좋아요. 양쪽을 번갈아 쌓아 올리세요. ' + (N - st.l - st.r) + '개 남았어요.');
  }
  function key() { if (st.s[MID]) return; put(MID); $('K').hidden = true; $('S').className = 'ax-big y'; AX.say('가운데 돌이 꽉 끼었습니다. 이제 받침을 빼도 될까요?'); }
  function reset() { st = { mode: 'build', s: [], l: 0, r: 0, t: 0 }; $('play').hidden = false; $('fail').hidden = true; $('K').hidden = true; $('L').hidden = $('R').hidden = false; $('S').className = 'ax-big y'; $('S').disabled = true; AX.end(false); AX.say('나무 받침 위에 돌을 양쪽에서 하나씩 쌓아 보세요.'); }
  function go(k) { return function () { side(k); $('S').disabled = st.mode !== 'build' || !st.l && !st.r; }; }
  $('L').onclick = $('tl').onclick = go('l'); $('R').onclick = $('tr').onclick = go('r'); $('K').onclick = key;
  $('S').onclick = function () { if (st.mode !== 'build') return; st.mode = st.s[MID] ? 'done' : 'fall'; st.t = 0; $('play').hidden = true; AX.say('받침을 천천히 내립니다.'); };
  AX.again(reset); reset(); AX.loop(draw);
})();
