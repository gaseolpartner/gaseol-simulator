/* 건축 체험 공통 도구 (거중기 이후에 만든 화면들이 함께 쓴다) */
var AX = (function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  return {
    $: $, still: matchMedia('(prefers-reduced-motion: reduce)').matches,
    all: function (q) { return [].slice.call(document.querySelectorAll(q)); },
    say: function (m, c) { if ($('msg').textContent !== m) $('msg').textContent = m; $('msg').className = 'ax-msg ' + (c || ''); },
    clamp: function (v, a, b) { return Math.max(a, Math.min(b, v)); },
    ease: function (t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); },
    rnd: function (seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; },
    end: function (on) { $('end').hidden = !on; },
    again: function (f) { AX.all('[data-again]').forEach(function (b) { b.onclick = f; }); },
    pt: function (e) { var m = $('sv').getScreenCTM(); return { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d }; },
    loop: function (f) { var last = 0; (function go(t) { var dt = Math.min(.05, (t - last) / 1000 || 0); last = t; f(dt, t / 1000); requestAnimationFrame(go); })(0); },
    person: function (x, y, c, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')" stroke-linecap="round"><path d="M-3 -13L-5 0M3 -13L5 0" stroke="#3A4250" stroke-width="4.4"/><rect x="-6.5" y="-30" width="13" height="18" rx="4.5" fill="' + c + '"/><path d="M-6 -25L-8 -13M6 -25L8 -13" stroke="' + c + '" stroke-width="3.6"/><circle cy="-36.5" r="5.8" fill="#E5B48E"/><path d="M-6 -38a6 6 0 0 1 12 0Z" fill="#4A372A"/></g>'; },
    press: function (q, f) { AX.all(q).forEach(function (b) { b.setAttribute('aria-pressed', !!f(b)); }); },
    bar: function (id, pct, text, bad) { $(id + 'v').textContent = text; $(id + 'b').style.width = AX.clamp(pct, 0, 100) + '%'; $(id + 'b').style.background = bad === undefined ? '#1B1B1B' : bad ? '#E5484D' : '#1F7A4A'; },
    sky: function (a, b) { return '<defs>' + AX.grad('sk', a, b) + '</defs><rect x="-400" width="2000" height="602" fill="url(#sk)"/>'; },
    grad: function (id, a, b) { return '<linearGradient id="' + id + '" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
  };
})();
