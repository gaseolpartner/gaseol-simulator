/* 한옥 이음과 흔들림. 짜맞춤이 핀과 강접합의 중간으로 움직이며 힘을 흡수한다는 것은 출처가 있고, 세기와 각도는 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, G = 540, CX = [386, 529, 671, 814], WOOD = 'fill="#B9814A" stroke="#5B3C1C" stroke-width="2"', st;
  var J = { lay: { a: .95, c: .55, f: .2, n: '위에 얹기만 한 이음' }, wood: { a: .55, c: 1.5, f: .5, n: '짜맞춘 이음' }, rigid: { a: .2, c: .9, f: 1.02, n: '꽉 굳힌 이음' } };
  function trees() { return [[-290, 1.3], [-170, 1], [-60, 1.2], [70, .9], [190, 1.1], [1010, 1.1], [1130, .9], [1250, 1.3], [1390, 1], [1500, 1.2]].map(function (t) { return '<g transform="translate(' + t[0] + ' ' + G + ') scale(' + t[1] + ')"><path d="M0 0Q8 -50 -4 -92" stroke="#6B4A28" stroke-width="8" fill="none"/><path d="M-50 -74Q-40 -104 -6 -98Q20 -104 34 -78Q8 -66 -50 -74ZM-30 -106Q-20 -134 8 -128Q34 -128 40 -108Q10 -96 -30 -106Z" fill="#6E8F63"/></g>'; }).join(''); }
  function roof() { var s = '<path d="M322 340Q352 330 376 256Q600 246 824 256Q848 330 878 340Q600 318 322 340Z" fill="#4B555C" stroke="#2C3338" stroke-width="2.4"/>', i; for (i = 1; i < 22; i++) { var x = 376 + i * 20.4, k = (x - 600) / 224, q = 600 + k * 270; s += '<path d="M' + x.toFixed(1) + ' ' + (252 + 4 * k * k).toFixed(1) + 'Q' + (x + k * 8).toFixed(1) + ' 296 ' + q.toFixed(1) + ' ' + (330 + 8 * k * k).toFixed(1) + '" stroke="#6B767D" stroke-width="3" fill="none"/>'; } return s + '<path d="M366 258Q600 238 834 258L838 244Q600 226 362 244Z" fill="#363E44"/>'; }
  $('sv').innerHTML = AX.sky('#B7D9E6', '#F8EFDC') + '<path d="M-400 440Q-180 260 60 400T460 350T900 380T1250 300T1600 420V560H-400Z" fill="#C3D0B4"/>' + trees() + '<path d="M-400 ' + G + 'H1600V602H-400Z" fill="#D9C7A0"/><path d="M340 540H860L872 566H328Z" fill="#B9B0A0" stroke="#6E675A" stroke-width="2"/><path d="M430 566V540M560 566V540M690 566V540M790 566V540" stroke="#8D8575" stroke-width="2"/><g id="h"></g><g id="in"></g>';
  function frame(k) { // k: 기둥이 기운 각도(도)
    var dx = Math.tan(k / 57.3) * 160, s = '', f = st.fall, d = f ? AX.ease(f * 1.6) : 0, i, seo = '';
    s += CX.map(function (x, i) { var a = f ? k + (52 + i * 7) * AX.ease(f * 1.2) : k; return '<g transform="rotate(' + a.toFixed(2) + ' ' + x + ' 532)"><path d="M' + (x - 11) + ' 532L' + (x - 9) + ' 372H' + (x + 9) + 'L' + (x + 11) + ' 532Z" ' + WOOD + '/></g><path d="M' + (x - 17) + ' 541L' + (x - 13) + ' 531H' + (x + 13) + 'L' + (x + 17) + ' 541Z" fill="#CFC8B8" stroke="#6E675A" stroke-width="2"/>'; }).join('');
    for (i = 0; i < 26; i++) seo += '<circle cx="' + (346 + i * 20.3).toFixed(1) + '" cy="344" r="7.4" fill="#D9A96A" stroke="#5B3C1C" stroke-width="2"/>';
    s += '<g transform="translate(' + (dx + 70 * d).toFixed(2) + ' ' + (150 * d * d).toFixed(1) + ') rotate(' + (7 * d).toFixed(2) + ' 600 372)"><rect x="372" y="372" width="456" height="16" ' + WOOD + '/>' + CX.map(function (x) { return '<rect x="' + (x - 7) + '" y="361" width="14" height="25" rx="2" fill="#D9A96A" stroke="#5B3C1C" stroke-width="2"/>'; }).join('') + '<rect x="346" y="350" width="508" height="14" rx="6" ' + WOOD + '/>' + seo + roof() + '</g>';
    if (st.crack) s += CX.map(function (x) { return '<path d="M' + (x - 12) + ' 398l8 9l-5 8l10 10M' + (x + 10) + ' 392l-7 10l6 8" fill="none" stroke="#C62F35" stroke-width="3.4"/>'; }).join('');
    return s;
  }
  function inset(k) { // 기둥 머리를 옆에서 확대한 그림
    var a = AX.clamp(k * 2.4, -15, 15), s, c = '#C79057';
    var post = '<rect x="-23" y="0" width="46" height="150" fill="' + c + '" stroke="#5B3C1C" stroke-width="2.6"/><path d="M-10 14V140M8 20V150" stroke="#A8743C" stroke-width="2"/>', beam = '<rect x="-150" y="-17" width="300" height="34" fill="#F2C14A" stroke="#5B3C1C" stroke-width="2.6"/><path d="M-140 -5H140M-120 7H120" stroke="#C9940F" stroke-width="1.8"/>';
    if (st.j === 'lay') s = '<g transform="rotate(' + a.toFixed(1) + ')">' + post + '</g><g transform="translate(' + (a * 1.6 + (st.fall ? 60 * st.fall : 0)).toFixed(1) + ' ' + (st.fall ? 50 * st.fall : 0) + ')"><g transform="translate(0 -18)">' + beam + '</g></g>';
    else if (st.j === 'wood') s = '<g transform="rotate(' + a.toFixed(1) + ')">' + post + '</g><g transform="translate(' + (a * .5).toFixed(1) + ' 0)">' + beam + '</g><g transform="rotate(' + a.toFixed(1) + ')"><path d="M-23 -34H-12V24H-23ZM12 -34H23V24H12Z" fill="' + c + '" stroke="#5B3C1C" stroke-width="2.6"/></g>' + (Math.abs(a) > 1.4 ? '<path d="M-44 -34q-12 -10 -8 -22M44 -34q12 -10 8 -22" stroke="#1F7A4A" stroke-width="4" fill="none" stroke-linecap="round"/>' : '');
    else s = '<g transform="rotate(' + (a * .4).toFixed(1) + ')">' + post + '</g>' + beam + '<path d="M-46 -30H46V28H28V60H-28V28H-46Z" fill="#8E9AA3" stroke="#39434A" stroke-width="2.6"/>' + [[-34, -16], [34, -16], [-34, 14], [34, 14], [-14, 46], [14, 46]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.4" fill="#39434A"/>'; }).join('') + (st.crack ? '<path d="M-20 62l12 14l-8 14l16 18M16 62l-8 12l10 12" fill="none" stroke="#C62F35" stroke-width="5"/>' : '');
    return '<defs><clipPath id="cc"><circle cx="770" cy="122" r="96"/></clipPath></defs><path d="M702 190L' + (CX[2] + 6) + ' 362" stroke="#1B1B1B" stroke-width="2"/><circle cx="' + CX[2] + '" cy="378" r="18" fill="none" stroke="#1B1B1B" stroke-width="2.4"/><circle cx="770" cy="122" r="98" fill="#FFFDF6" stroke="#1B1B1B" stroke-width="2.6"/><g clip-path="url(#cc)"><g transform="translate(770 108)">' + s + '</g></g>';
  }
  function draw(dt) {
    var j = J[st.j], k = 0, load = 0;
    if (st.t >= 0) { st.t += dt; var q = st.t, push = Math.min(1, q * 2) * (q < 3 ? 1 : Math.exp(-(q - 3) * j.c * 1.6)); k = st.s * j.a * push * Math.sin(q * (st.j === 'rigid' ? 13 : 8.4)); load = st.s * 10 * j.f * push;
      if (q > 1.7 && st.j === 'lay' && st.s >= 4 && !st.fall) st.fall = .001; if (q > 1.7 && st.j === 'rigid' && st.s >= 7) st.crack = true;
      if (st.fall) { st.fall = Math.min(1, st.fall + dt * 1.3); k = 0; } if (q > (st.fall ? 3.2 : 5.4)) end(); }
    st.pk = Math.max(st.pk, load); $('h').innerHTML = frame(k); $('in').innerHTML = inset(k);
    AX.bar('p', st.pk, Math.round(st.pk) + '%', st.pk > 70);
  }
  function end() { st.t = -1; $('go').disabled = false; lock(false);
    if (st.fall) AX.say('얹기만 하면 이음이 미끄러져 빠집니다. 옆으로 잡아 주는 힘이 거의 없어요.', 'bad');
    else if (st.crack) AX.say('꽉 굳히면 덜 움직이지만, 힘이 이음 한곳에 몰려 갈라졌습니다.', 'bad');
    else if (st.j === 'wood' && st.s >= 7) { AX.say('이음이 조금씩 돌면서 흔들림을 받아 냈습니다. 힘이 한곳에 몰리지 않아요.', 'good'); AX.end(true); }
    else AX.say('이 정도 흔들림은 버팁니다. 흔들림을 7단계 위로 올려 비교해 보세요.'); }
  function lock(v) { AX.all('[data-j]').forEach(function (b) { b.disabled = v; }); $('s').disabled = v; }
  function clear() { st.t = -1; st.fall = 0; st.crack = false; st.pk = 0; $('so').textContent = st.s + '단계'; AX.press('[data-j]', function (b) { return b.dataset.j === st.j; }); }
  AX.all('[data-j]').forEach(function (b) { b.onclick = function () { st.j = b.dataset.j; clear(); AX.say({ lay: '기둥 위에 가로 나무를 얹기만 했습니다.', wood: '기둥 머리를 파서 가로 나무를 물렸습니다. 조금은 돌 수 있어요.', rigid: '쇠판과 볼트로 움직이지 못하게 굳혔습니다.' }[st.j]); }; });
  $('s').oninput = function () { st.s = +this.value; clear(); };
  $('go').onclick = function () { clear(); st.t = 0; $('go').disabled = true; lock(true); AX.say(J[st.j].n + '에 ' + st.s + '단계 흔들림을 줍니다.'); };
  function reset() { st = { j: 'lay', s: 5, t: -1, fall: 0, crack: false, pk: 0 }; $('s').value = 5; $('go').disabled = false; lock(false); clear(); AX.end(false); AX.say('기둥과 가로 나무를 어떻게 잇느냐에 따라 흔들림이 달라집니다. 먼저 흔들어 보세요.'); }
  AX.again(reset); reset(); AX.loop(draw);
})();
