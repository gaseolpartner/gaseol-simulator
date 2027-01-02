/* 가설파트너 시뮬레이션 현장 소리
 * 처음에는 꺼져 있고, 맨 위 줄의 「소리 켜기」를 눌러야 들린다. 소리 파일도 그때 받는다.
 * 화면의 상태(GPSim.S)를 읽기만 하고 아무것도 바꾸지 않으므로 계산과 사고 결과에는 영향이 없다. 이 파일을 빼면 소리 없는 원래 화면이 된다.
 * 소리는 모두 직접 계산해서 만든 것(snd/*.mp3). 장면마다 어떤 소리가 나는지는 아래 P 에 있다. */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext, me = document.currentScript, page = me && me.getAttribute('data-p') || (location.pathname.split('/').pop() || '').replace(/-simulator(\.html)?$/, '');
  var LEN = {"diesel": 5.008685, "forklift": 4.0, "motor": 4.0, "wind": 11.0, "site": 14.0, "pour": 6.0, "roll": 2.4, "hyd": 3.0, "skid": 2.0, "rain": 7.0, "torch": 5.0, "fire": 6.0, "spray": 4.0, "quake": 8.0};                                   // 되풀이 소리의 길이(초)
  var ctx, out, on = false, buf = {}, lp = {}, last = {}, raf = 0, prev = {}, acc = {}, t0 = 0, base = (me && me.src || '').replace(/[^\/]*$/, '');
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function get(n) {
    if (buf[n]) return; buf[n] = { b: null };
    fetch(base + 'snd/' + n + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (a) {
      return new Promise(function (ok, no) { var p = ctx.decodeAudioData(a, ok, no); if (p && p.catch) p.catch(function () { }); });
    }).then(function (b) { buf[n].b = b; }).catch(function () { });
  }
  // 되풀이 소리: 매 순간 크기 g 와 빠르기 r 을 알려 주면 부드럽게 따라간다
  function loop(n, g, r) {
    var o = lp[n], B = buf[n] && buf[n].b; g = g > 0 ? g : 0; r = r || 1;
    if (!o) {
      if (!B || g < 0.004) return; o = lp[n] = { s: ctx.createBufferSource(), g: ctx.createGain() };
      o.s.buffer = B; o.s.loop = true; o.s.loopStart = 0.06; o.s.loopEnd = 0.06 + LEN[n]; o.g.gain.value = 0; o.s.connect(o.g); o.g.connect(out); o.s.playbackRate.value = r; o.s.start(0, 0.06 + Math.random() * LEN[n] * 0.9);
    }
    o.u = true; o.g.gain.setTargetAtTime(g, ctx.currentTime, 0.07); o.s.playbackRate.setTargetAtTime(clamp(r, 0.4, 2.5), ctx.currentTime, 0.12);
  }
  // 한 번 나는 소리
  function hit(n, g, r, gap) {
    var B = buf[n] && buf[n].b, now = ctx.currentTime, s, v; if (!B || (last[n] && now - last[n] < (gap || 0.12))) return; last[n] = now; (window.GPSound.log = window.GPSound.log || []).push([+(now - t0).toFixed(2), n]); if (window.GPSound.log.length > 200) window.GPSound.log.shift();
    s = ctx.createBufferSource(); v = ctx.createGain(); s.buffer = B; s.playbackRate.value = (r || 1) * (0.97 + Math.random() * 0.06); v.gain.value = g == null ? 1 : g; s.connect(v); v.connect(out); s.start();
  }
  // 값이 문턱 v 를 위로 지나는 순간
  function up(k, x, v) { var p = prev[k]; prev[k] = x; return p !== undefined && p < v && x >= v; }
  function became(k, x, v) { var p = prev['=' + k]; prev['=' + k] = x; return p !== undefined && p !== v && x === v; }
  // 걸음: 화면의 다리 움직임과 같은 박자(반 바퀴마다 한 발)
  function steps(k, t, w, g) { var c = Math.floor(t * w / Math.PI + 0.5); if (acc[k] !== undefined && c > acc[k] && c - acc[k] < 4) hit('step' + (1 + Math.floor(Math.random() * 4)), g, 1, 0.05); acc[k] = c; }
  function down(k, x, v) { var p = prev['v' + k]; prev['v' + k] = x; return p !== undefined && p > v && x <= v; }                            // 아래로 지나는 순간
  function every(k, s, dt, yes) { if (!yes) { acc['e' + k] = s * 0.6; return false; } acc['e' + k] = (acc['e' + k] === undefined ? s * 0.6 : acc['e' + k]) + dt; if (acc['e' + k] >= s) { acc['e' + k] = 0; return true; } return false; }   // 조건이 이어지는 동안 s초마다
  function aft(ms, n, g, r) { setTimeout(function () { if (on) hit(n, g, r, 0.02); }, ms); }
  function count(a, k) { var n = 0; (a || []).forEach(function (o) { if (o[k]) n++; }); return n; }
  function steps2(k, t, w) { var c = Math.floor(t * w / Math.PI + 0.5); if (acc[k] !== undefined && c > acc[k] && c - acc[k] < 4) hit('tick', 0.12, 0.8, 0.05); acc[k] = c; }                 // 쇠 바닥을 밟을 때 덧붙는 소리
  function rate(k, x, dt) { var p = prev['d' + k]; prev['d' + k] = x; return p === undefined || dt <= 0 ? 0 : (x - p) / dt; }     // 초당 변화

  var P = {
    'debris-net': {
      use: ['site', 'dump', 'heavy', 'net', 'roll', 'tick', 'whoosh', 'wind', 'wood'],
      run: function (S, dt) {
        var st = S.state, H = S.p.y; loop('wind', 0.3, 0.9);
        if (S.mode === 'dump') { if (became('ru', st, 'run')) aft(380, 'dump', 0.8, 1); loop('roll', st === 'run' && S.dump === 'chute' && S.t > 0.45 ? 0.55 : 0, 0.75); if (became('bi', st, 'bin')) { hit('dump', 0.9, 0.85); hit('heavy', 0.45, 1.2); } if (became('hi', st, 'hit')) { hit('heavy', 0.8, 1.15); hit('dump', 0.9); } return; }
        if (up('go', S.t, 0.4)) { hit('tick', 0.7); aft(250, 'whoosh', 0.35, 1.3); }
        if (became('ca', st, 'caught')) { hit(S.sagA > 0 ? 'net' : 'wood', 0.8); hit('tick', 0.4); }
        if (became('gr', st, 'ground')) { hit(S.obj === 'brick' ? 'heavy' : 'tick', S.obj === 'brick' ? 0.8 : 1.3, S.obj === 'brick' ? 1.35 : 1); hit('wood', 0.4, 1.3); }
      }
    },
    'earth-shoring': {
      use: ['site', 'crash', 'creak', 'diesel', 'dig', 'groan', 'hyd', 'pipefall', 'slide'],
      run: function (S, dt) {
        var dig = S.st === 'dig', fl = S.st === 'fall'; loop('diesel', dig ? 0.75 : 0.35, dig ? 1.06 : 0.84); loop('hyd', dig ? 0.35 : 0, 0.95);
        if (every('dg', 2.6, dt, dig)) hit('dig', 0.7); if (every('cr', 1.1, dt, dig && S.w)) hit('groan', 0.45, 1.05);
        if (became('wa', !!S.w, true)) hit('creak', 0.6, 0.8); if (became('sp', S.st, 'stop')) hit('creak', 0.3, 0.8);
        if (became('fl', S.st, 'fall')) { hit('groan', 0.9, 0.85); aft(250, 'slide', 1, 0.95); aft(650, 'crash', 0.6, 0.9); aft(1300, 'pipefall', 0.4, 0.6); aft(1700, 'slide', 0.6, 0.85); }
      }
    },
    'excavation': {
      use: ['site', 'body', 'dig', 'dump', 'heavy', 'slide', 'step1', 'step2', 'step3', 'step4'],
      run: function (S, dt) {
        var run = S.state === 'run'; if (run && S.x > 0.71) steps('w', S.t, 7, 0.5); if (every('dg', 1.5, dt, run && S.x < 0.72 && S.t < 3)) hit('dig', 0.3, 1.25);
        if (became('sl', S.state, 'slide')) { hit('slide', 1); hit('dump', 0.5, 0.8); } if (became('bu', S.state, 'buried')) { hit('heavy', 0.6, 0.9); aft(80, 'body', 0.45, 1); }
      }
    },
    'fall-net': {
      use: ['site', 'body', 'net', 'scuff', 'slip', 'whoosh', 'wind'],
      run: function (S) {
        loop('wind', 0.3, 0.9); if (became('fa', S.state, 'fall')) hit('scuff', 0.7); if (up('y', S.y, 0.02)) hit('whoosh', 0.8);
        if (up('nt', S.dip, 0.01)) { hit('net', 1); hit('body', 0.3, 1.15); } if (became('tr', !!S.tear, true)) { hit('slip', 0.9, 0.9); hit('net', 0.7, 0.8); }
        if (became('gr', S.state, 'ground')) hit('body', 1);
      }
    },
    'flat-slab-punching': {
      use: ['site', 'collapse', 'crack', 'crash2', 'creak', 'diesel', 'dump', 'heavy'],
      run: function (S, dt) {
        var f = S.st === 'fill'; loop('diesel', f ? 0.6 : 0.3, f ? 1 : 0.84); if (every('dp', 1.7, dt, f)) hit('dump', 0.75, 0.9);
        if (became('wa', !!S.w, true)) { hit('crack', 0.7, 0.8); hit('creak', 0.3, 0.7); } if (every('cr', 1.0, dt, f && S.w)) hit('crack', 0.5, 0.75);
        if (became('fl', S.st, 'fall')) { hit('crack', 1, 0.7); hit('collapse', 0.9); aft(600, 'heavy', 0.9, 0.85); aft(950, 'collapse', 0.7, 0.85); aft(1500, 'heavy', 0.8, 0.75); aft(1900, 'crash2', 0.4, 0.8); }
      }
    },
    'form-strip': {
      use: ['site', 'body', 'crack', 'creak', 'panel', 'set', 'step1', 'step2', 'step3', 'step4', 'whoosh', 'wood'],
      run: function (S, dt) {
        var run = S.state === 'run', td = S.mode === 'zone' ? 3.0 : 2.4; if (run && !S.wait) steps('w', S.t, 7, 0.5); if (every('hm', 0.55, dt, run && S.t > 0.5 && S.t < td - 0.2)) hit('wood', 0.55, 1 + Math.random() * 0.15);
        if (run && up('dr', S.t, td)) { if (S.mode !== 'zone' && S.rope) hit('creak', 0.25, 1); else { hit('crack', 0.9); hit('whoosh', 0.35, 1.2); } }
        if (became('hi', S.state, 'hit')) { hit('panel', 1); aft(110, 'body', 0.6, 1); } if (became('dn', S.state, 'done')) hit(S.mode !== 'zone' && S.rope ? 'set' : 'panel', 0.9);
      }
    },
    'formwork-pressure': {
      use: ['site', 'body', 'collapse', 'crack', 'crash', 'creak', 'groan', 'heavy', 'panel', 'pour', 'slip', 'wind'],
      run: function (S, dt) {
        var b = S.bw, nf = count(S.ties, 'failed'), bu = S.state === 'burst' && S.burst < 1; if (b && b.on) {
          loop('wind', b.st === 'blow' || b.st === 'tip' ? 0.15 + b.V / 20 : 0.12, 0.85 + b.V * 0.015); if (every('cr', 1.3, dt, b.st === 'blow' && b.V > 6)) hit('creak', 0.25, 0.8);
          if (became('ti', b.st, 'tip')) hit('groan', 0.7, 1.05); if (became('hb', !!b.hit, true)) hit('body', 0.6); if (became('fe', b.st, 'fell')) { hit('panel', 1, 0.75); hit('heavy', 0.7); hit('crash', 0.35, 1.1); } return;
        }
        loop('pour', S.pouring && S.state === 'ok' ? 0.9 : bu ? 1.0 * (1 - S.burst) : 0, bu ? 0.8 : 1);
        if (prev.nf !== undefined && nf > prev.nf && S.state === 'ok') hit('slip', 0.95, 0.85 + Math.random() * 0.2); prev.nf = nf;
        if (became('bu', S.state, 'burst')) { hit('crack', 1, 0.85); hit('groan', 0.6, 1.2); aft(120, 'collapse', 0.9, 1); aft(500, 'panel', 0.6, 0.8); }
      }
    },
    'gangform-lift': {
      use: ['site', 'body', 'clunk', 'crash', 'creak', 'groan', 'heavy', 'motor', 'rail', 'scuff', 'slip', 'step1', 'step2', 'step3', 'step4', 'tick', 'whoosh', 'wind'],
      run: function (S) {
        var a = S.busy, st = S.state; loop('wind', 0.3, 0.9); loop('motor', a === 'lift' ? 0.8 : 0, 0.9); if (a === 'exit') steps('w', S.t, 7, 0.5);
        if (became('hk', a, 'hook') || became('uh', a, 'unhook')) { hit('tick', 0.6); aft(900, 'clunk', 0.35, 1.3); } if (prev.bo !== undefined && S.bolts !== prev.bo && Math.abs(S.bolts - prev.bo) < 3) hit('tick', 0.55, 1.15); prev.bo = S.bolts;
        if (became('lf', a, 'lift')) hit('creak', 0.3, 0.8); if (became('ti', st, 'tip')) { hit('groan', 0.9); hit('slip', 0.5, 0.7); } if (became('fa', st, 'fall')) hit('whoosh', 0.9, 0.7);
        if (became('fe', st, 'fell')) { hit('crash', 1, 0.95); hit('heavy', 0.7); } if (became('ri', st, 'ride')) hit('creak', 0.4, 0.9); if (became('mf', st, 'manfall')) { hit('scuff', 0.9); hit('rail', 0.5); aft(500, 'whoosh', 0.7, 1); } if (became('md', st, 'manfell')) hit('body', 1);
        if (became('se', st, 'set') || became('dn', st, 'done')) hit('clunk', 0.4, 1.1);
      }
    },
    'harness': {
      use: ['site', 'body', 'jerk', 'pipefall', 'rail', 'scuff', 'slip', 'whoosh', 'wind'],
      run: function (S, dt, o) {
        loop('wind', 0.25, 0.9); if (became('fa', S.state, 'fall')) hit('scuff', 0.7); if (up('y', S.y, 0.02)) hit('whoosh', 0.7);
        var ff = o.calc().ff; if (S.state === 'fall' && !S.snap && up('ff', S.y, ff)) hit('jerk', 1); if (became('sn', !!S.snap, true)) { hit('jerk', 0.7, 1.1); hit('slip', 1, 0.8); hit('pipefall', 0.3, 1.1); }
        if (became('he', S.state, 'held')) hit('rail', 0.35); if (became('gr', S.state, 'ground')) hit('body', 1);
      }
    },
    'horse-scaffold': {
      use: ['site', 'body', 'creak', 'panel', 'rail', 'scuff', 'step1', 'step2', 'step3', 'step4', 'tick', 'wood'],
      run: function (S, dt) {
        var st = S.state; if (st === 'walk') steps('w', S.t, 8, 0.6); if (every('wk', 0.52, dt, st === 'work')) hit('tick', 0.3, 1.3);
        if (became('ti', st, 'tip')) { hit('creak', 0.7); hit('wood', 0.7); } if (up('ta', S.tip.a / (S.tip.max || 1), 0.995)) { hit('rail', 0.9); hit('panel', 0.5, 1.2); } if (became('fe', st, 'fell')) hit('body', 1);
        if (became('sp', st, 'spread')) { hit('creak', 0.6, 1.1); hit('scuff', 0.8); } if (S.mode === 'spread' && down('th', S.sp.th, 0.27)) { hit('rail', 0.9); hit('panel', 0.5, 1.2); aft(150, 'body', 0.9, 1); }
        if (became('bt', st, 'btip')) hit('scuff', 0.6); if (up('bf', S.bx && S.bx.fall ? 1 : 0, 0.5)) hit('tick', 0.5); if (S.bx && S.bx.fall && down('by', S.bx.y, 0.01)) hit('wood', 0.9); if (became('be', st, 'bfell')) hit('body', 1);
      }
    },
    'ladder': {
      use: ['site', 'body', 'creak', 'pipefall', 'rail', 'scuff', 'tick', 'whoosh', 'wind'],
      run: function (S, dt) {
        var st = S.state, L = S.L || {}; if (every('rg', 0.42, dt, st === 'climb' || st === 'lclimb')) hit('tick', 0.38, 1.2);
        if (became('ti', st, 'tip')) { hit('creak', 0.6, 1.1); hit('scuff', 0.5); } if (up('ta', S.tip.a / (S.tip.max || 1), 0.995)) { hit('rail', 1, 1.15); hit('pipefall', 0.4, 1.2); } if (became('fe', st, 'fell') || became('lf', st, 'lfell')) hit('body', 1);
        if (became('ls', st, 'lslip')) { hit('scuff', 1, 0.8); hit('creak', 0.6, 1.2); aft(900, 'rail', 0.9, 1.1); } if (became('lt', st, 'ltop')) { hit('scuff', 0.6); hit('whoosh', 0.7); } if (became('lo', st, 'ltopfell')) hit('body', 1); loop('wind', 0.15, 0.9);
      }
    },
    'lift-pit': {
      use: ['site', 'body', 'clunk', 'groan', 'motor', 'scuff', 'tick', 'wood'],
      run: function (S, dt) {
        var run = S.state === 'run', v = Math.abs(rate('y', S.y, dt)); if (up('pr', S.press, 0.5)) { hit('tick', 0.8); if (S.wood) aft(450, 'wood', 0.9, 0.85); } if (every('br', 0.7, dt, run && S.t < 2)) hit('scuff', 0.25, 1.3);
        loop('motor', run && v > 0.05 && v < 20 ? (S.lock ? 0.25 : 0.95) : 0, S.lock ? 0.6 : 0.95); if (S.lock && run && up('dr', S.t, 3.2)) hit('groan', 0.8, 0.9); if (became('cr', S.state, 'crush')) { hit('clunk', 1, 0.8); hit('body', 0.7); }
      }
    },
    'mobile-crane': {
      use: ['site', 'beep', 'crash', 'crash2', 'creak', 'diesel', 'dig', 'groan', 'heavy', 'hyd', 'whoosh', 'wind'],
      run: function (S, dt) {
        var st = S.state, run = st === 'run', lf = Math.abs(rate('l', S.lift, dt)) > 0.05, mv = run && (lf || S.mode !== 'soil'); loop('diesel', st === 'down' ? 0.3 : run ? 0.85 : 0.5, run ? 1.1 : 0.85); loop('hyd', mv ? 0.7 : 0, 1); loop('wind', 0.15, 0.9);
        if (run && up('of', S.lift, 0.03)) hit('creak', 0.3, 0.8); if (run && (up('s1', S.sink, 0.15) || up('s2', S.sink, 0.5) || up('s3', S.sink, 0.85))) { hit('groan', 0.45, 1.1); hit('dig', 0.35, 0.8); } if (every('al', 0.5, dt, run && S.mode === 'reach' && /ng/.test((document.getElementById('rR') || {}).className || ''))) hit('beep', 0.3, 1, 0.3);
        if (became('ti', st, 'tip')) { hit('groan', 1, 0.9); aft(500, 'whoosh', 0.7, 0.7); } if (became('dn', st, 'down')) { hit('crash', 1, 0.9); hit('heavy', 0.9, 0.9); aft(300, 'crash2', 0.6, 0.9); }
      }
    },
    'opening-cover': {
      use: ['site', 'body', 'crack', 'crash2', 'heavy', 'panel', 'roll', 'scuff', 'step1', 'step2', 'step3', 'step4', 'whoosh', 'wood'],
      run: function (S, dt) {
        var st = S.state, c = S.cv, run = st === 'run'; if (run && S.cov === 'plain' && S.tk < 90 && prev.tk !== undefined && S.tk > prev.tk) steps('t', S.tk, 9, 0.35); else if (run) steps('w', S.t, 9, 0.6); prev.tk = S.tk;
        if (became('hd', c.mode, 'held')) hit('wood', 0.5); loop('roll', S.cov === 'cart' && run ? 0.3 : 0, 0.7); if (up('sl', S.slid, 0.005)) { hit('scuff', 0.7); hit('wood', 0.6); }
        if (up('bk', S.brk || 0, 0.0005)) hit('crack', 1); if (became('tl', c.mode, 'tilt')) hit('wood', 0.8, 0.9); if (became('fa', st, 'fall')) hit('whoosh', 0.8); if (became('dw', c.mode, 'down')) { hit('wood', 1, 0.8); hit('panel', 0.35, 1.2); }
        if (became('fe', st, 'fell')) hit('body', 1); if (became('cd', st, 'cdrop')) hit('crash2', 0.25, 1.3); if (became('cf', st, 'cfell')) { hit('crash2', 0.8, 1.1); hit('heavy', 0.7); }
      }
    },
    'plank': {
      use: ['site', 'body', 'clunk', 'creak', 'jerk', 'panel', 'rail', 'scuff', 'step1', 'step2', 'step3', 'step4', 'tick', 'whoosh', 'wind', 'wood'],
      run: function (S, dt) {
        var st = S.state, p = S.pk, tl = S.tl; loop('wind', 0.25, 0.9); if (st === 'walk' || st === 'carry') steps('w', S.t, 8, 0.55);
        if (became('fl', st, 'flip')) { hit('creak', 0.7); hit('rail', 0.6, 1.2); } if (became('pf', p.ph, 3)) { hit('rail', 1); hit('panel', 0.5, 1.2); } if (became('pd', p.ph, 4)) hit('clunk', 0.5, 1.2); if (became('fe', st, 'fell')) hit('body', 1);
        if (became('sl', st, 'slip')) { hit('scuff', 1); hit('whoosh', 0.5); } if (became('h2', st, 'held2')) hit('jerk', 1);
        if (S.mode === 'up') { if (became('go', !!tl.go, true)) hit('whoosh', 0.25, 1.5); if (became('hi', st, 'hit')) { hit('wood', 1, 1.5); hit('tick', 0.9, 1.1); aft(330, 'tick', 0.7, 1); } if (every('pu', 0.52, dt, st === 'pull' && !tl.ph)) hit('creak', 0.1, 1.4); if (became('ha', st, 'hang')) hit('jerk', 0.4, 1.2); }
        if (became('dr', st, 'drop')) hit('tick', 0.3, 1.3); if (became('ca', st, 'caught')) hit('tick', 1); if (became('dd', st, 'dropped')) { hit('tick', 1.4); hit('wood', 0.5, 1.3); }
      }
    },
    'pump-car': {
      use: ['site', 'body', 'clunk', 'diesel', 'hyd', 'pour', 'scuff', 'slip', 'whoosh', 'zap'],
      run: function (S, dt) {
        var st = S.state, run = st === 'run', w = S.mode === 'wire', g = Math.abs(rate('m', S.mx, dt)); loop('diesel', run ? 0.85 : 0.5, run ? 1.12 : 0.85); loop('hyd', w && run ? 0.75 : 0, 0.9); loop('pour', !w && (run || st === 'fall') ? 0.8 : 0, 1);
        if (!w && run && up('su', S.t, 1.5)) { hit('clunk', 1); hit('slip', 0.6, 0.8); } if (!w && run && g > 3 && g < 60) hit('scuff', 0.5, 0.9, 0.3); if (became('zp', st, 'shock')) { hit('zap', 1); aft(700, 'zap', 0.5, 0.9); aft(900, 'body', 0.6, 1); }
        if (became('fa', st, 'fall')) hit('whoosh', 0.9); if (up('fl', S.fall, 5.99)) hit('body', 1);
      }
    },
    'quake': {
      use: ['site', 'creak', 'groan', 'panel', 'quake', 'shatter'],
      run: function (S, dt, o) {
        var run = S.state === 'run', e = run && S.t < 8 ? Math.pow(Math.sin(Math.PI * S.t / 8), 2) * Math.min(1.5, S.pow / 0.25) : 0; loop('quake', e * 0.95, 0.9 + 0.1 * e); if (every('cr', 1.15, dt, run && e > 0.35)) hit(Math.random() < 0.5 ? 'groan' : 'creak', 0.25 + 0.25 * e, 0.8 + Math.random() * 0.3);
        o.B.forEach(function (b, i) { if (became('tp' + i, !!b.tipping, true)) hit('creak', 0.4, 1.1); if (up('tf' + i, b.tip, 1.55)) { hit('panel', 1, 1 + i * 0.05); hit('shatter', 0.5, 0.9); } });
      }
    },
    'ramp': {
      use: ['site', 'body', 'scuff', 'step1', 'step2', 'step3', 'step4'],
      run: function (S) {
        var m = S.m; if (S.state === 'walk') steps('w', S.t, 8, 0.6); if (became('sl', S.state, 'slip')) hit('scuff', 1); if (m && S.state !== 'walk' && up('ph', m.ph || 0, 0.4)) { hit('body', 0.8); aft(250, 'scuff', 0.7, 0.8); aft(650, 'scuff', 0.6, 0.75); }
        if (became('fe', S.state, 'fell')) hit('body', 0.6, 1.1);
      }
    },
    'retaining-wall-rain': {
      use: ['site', 'collapse', 'crack', 'creak', 'groan', 'heavy', 'rain', 'slide'],
      run: function (S, dt) {
        var r = S.st === 'rain' || S.st === 'fall'; loop('rain', (r ? 0.55 : 0.2) * (0.5 + S.rain / 60), 1); if (became('wa', !!S.warned, true)) { hit('crack', 0.8, 0.7); hit('creak', 0.25, 0.7); } if (every('ck', 1.2, dt, S.st === 'rain' && S.warned)) hit('crack', 0.45, 0.7);
        if (became('fl', S.st, 'fall')) { hit('groan', 0.5, 0.8); hit('crack', 1, 0.65); aft(350, 'slide', 1, 1); aft(1300, 'collapse', 0.75, 0.9); aft(1750, 'heavy', 0.9, 0.8); }
      }
    },
    'rigging': {
      use: ['site', 'body', 'clunk', 'crash', 'crash2', 'creak', 'heavy', 'motor', 'panel', 'pipefall', 'scuff', 'slip', 'whoosh', 'wind'],
      run: function (S, dt) {
        var r = S.rbs, lf = S.lifting || (S.sw && S.sw.ph === 'move') || (S.pk && S.state === 'ok' && Math.abs(rate('li', S.lift, dt)) > 0.02) || (r && r.ph === 'lift'); loop('motor', lf ? 0.8 : 0, 0.9); loop('wind', 0.12, 0.9); if (became('lf', !!lf, true)) { hit('creak', 0.3, 0.9); hit('clunk', 0.3, 1.2); }
        if (every('cr', 1.4, dt, lf && S.lift > 0.1)) hit('creak', 0.14, 1); if (became('dg', !!(S.pk && S.pk.ph === 'drag'), true)) hit('scuff', 0.9, 0.7); if (S.pk) { if (became('sg', S.pk.ph, 'swing')) hit('whoosh', 0.5, 0.8); }
        if (became('ht', !!S.hit, true)) { hit('panel', 0.9); aft(350, 'body', 0.7, 1); } if (became('fa', S.state, 'fall')) { hit('slip', 1, 0.9); hit('whoosh', 0.3, 1.2); } var v = S.state === 'fall' ? S.fall.v : 0; if (v > 0.3 && prev.fv === v && !acc.ld) { acc.ld = 1; hit('heavy', 1); hit('crash', 0.5, 1.05); } if (v === 0) acc.ld = 0; prev.fv = v;
        if (r) { if (became('sp', !!r.slip, true)) hit('scuff', 0.9, 1.2); if (became('rf', r.ph, 'fall')) { hit('slip', 0.8); hit('whoosh', 0.3, 1.2); } if (became('rd', r.ph, 'down')) { var gas = /gas/.test(S.rb); hit('pipefall', 1, gas ? 0.75 : 1.05); hit(gas ? 'crash2' : 'crash', 0.55, 1.15); aft(140, 'pipefall', 0.6, gas ? 0.65 : 0.9); } }
      }
    },
    'roof-slate': {
      use: ['site', 'body', 'crack', 'net', 'shatter', 'step1', 'step2', 'step3', 'step4', 'whoosh', 'wind'],
      run: function (S) {
        loop('wind', 0.35, 0.95); if (S.state === 'run') steps('w', S.t, 7, 0.6); if (became('fa', S.state, 'fall')) { hit('shatter', 1); hit('crack', 0.5, 1.1); aft(200, 'whoosh', 0.7, 1); } if (became('ne', S.state, 'net')) hit('net', 1); if (became('gr', S.state, 'ground')) { hit('body', 1); aft(120, 'shatter', 0.3, 1.2); }
      }
    },
    'shore-removal': {
      use: ['site', 'collapse', 'creak', 'groan', 'heavy', 'pipefall', 'pour', 'rail', 'tick'],
      run: function (S, dt, o) {
        var n = 0, k, st = S.state, r; for (k in S.removed) if (S.removed[k]) n++; if (prev.n !== undefined && n === prev.n + 1) { hit('rail', 0.8, 1.1); aft(260, 'tick', 0.6, 0.9); r = o.worst().r; if (r > 0.7) aft(450, 'groan', Math.min(0.7, 0.2 + r * 0.4), 1); } prev.n = n;
        loop('pour', st === 'pour' ? 0.9 : 0, 1); if (every('cr', 1.0, dt, st === 'pour' && S.wet > 0.4)) hit('creak', 0.2 + S.wet * 0.2, 0.9); if (became('fa', st, 'falling')) { hit('groan', 0.9); hit('pipefall', 0.5); aft(150, 'collapse', 0.95, 1); }
        (st === 'falling' || st === 'down' ? S.fall : []).forEach(function (f, i) { if (became('s' + i, f.y <= f.stop + 0.001, true)) { hit('heavy', 0.9, 0.9 - i * 0.04); hit('collapse', 0.55, 0.9, 0.5); } });
      }
    },
    'stair': {
      use: ['site', 'body', 'pipefall', 'rail', 'scuff', 'step1', 'step2', 'step3', 'step4', 'tick', 'whoosh'],
      run: function (S, dt) {
        var st = S.state; if (st === 'run') { steps('w', S.t, 7, 0.45); if (S.mode !== 'land' || S.t < 0.6) steps2('q', S.t, 7); } if (became('fa', st, 'fall')) hit('scuff', 0.8); if (!S.rail && st === 'fall' && up('z', S.z, 0.55)) hit('whoosh', 0.8); if (became('he', st, 'held')) hit('rail', 0.8);
        if (became('tu', st, 'tumble')) { hit('scuff', 0.9); if (S.mode === 'clut') hit('pipefall', 0.35, 1.2); } if (st === 'tumble') { k = Math.floor(S.spin / 3.14); if (acc.sp !== undefined && k > acc.sp) { hit('body', 0.45, 1.15); if (k % 2) hit('rail', 0.3, 1.2); } acc.sp = k; } else acc.sp = undefined;
        var k; if (became('gr', st, 'ground') || became('so', st, 'stop')) hit('body', st === 'stop' ? 0.75 : 1);
      }
    },
    'steel-beam': {
      use: ['site', 'body', 'jerk', 'rain', 'scuff', 'step1', 'step2', 'step3', 'step4', 'tick', 'whoosh', 'wind'],
      run: function (S) {
        var w = S.wx === 'wind'; loop('wind', w ? 0.85 : 0.3, w ? 1.08 : 0.9); loop('rain', S.wx === 'rain' ? 0.5 : 0, 1); if (S.state === 'run') { steps('w', S.t, 7, 0.45); steps2('q', S.t, 7); } if (became('fa', S.state, 'fall')) { hit('scuff', 1); aft(150, 'whoosh', 0.9, 1); } if (became('ha', S.state, 'hang')) hit('jerk', 1); if (became('gr', S.state, 'ground')) hit('body', 1);
      }
    },
    'support-collapse': {
      use: ['site', 'collapse', 'crash', 'creak', 'groan', 'heavy', 'pipefall', 'pour', 'slip'],
      run: function (S, dt) {
        var nf = count(S.posts, 'failed'); loop('pour', S.pouring && S.state === 'ok' ? 0.9 : 0, 1); if (every('cr', 1.2, dt, S.pouring && S.state === 'ok' && S.pour > 45)) hit('creak', 0.18 + S.pour / 500, 0.9);
        if (prev.nf !== undefined && nf > prev.nf && S.state === 'ok') { hit('groan', 0.7, 1.15); hit('slip', 0.6, 0.7); } prev.nf = nf; if (became('co', S.state, 'collapse')) { hit('groan', 0.8); hit('collapse', 0.95); aft(250, 'crash', 0.7, 1); aft(600, 'pipefall', 0.7, 0.9); aft(1000, 'heavy', 0.8, 0.85); aft(1250, 'pipefall', 0.5, 0.75); }
      }
    },
    'suspended-scaffold': {
      use: ['site', 'body', 'creak', 'jerk', 'rail', 'slip', 'whoosh', 'wind', 'wood'],
      run: function (S, dt) {
        loop('wind', 0.5, 0.95); var run = S.state === 'run'; if (every('dn', 0.8, dt, run && S.mode === 'edge' && !S.cut)) hit('creak', 0.14, 1.3); if (became('ct', !!S.cut, true)) { hit('slip', 1, 0.85); aft(120, 'whoosh', 0.9, 1); if (S.mode !== 'edge') hit('rail', 0.5, 1.1); }
        if (became('sg', S.cut && S.h - S.seatY <= 0.05, true)) hit('wood', 0.9, 0.9); if (run && S.cut && prev.sv > 0.5 && S.v === 0) hit('jerk', 1); prev.sv = S.v; if (became('gr', S.state, 'ground')) hit('body', 1);
      }
    },
    'welding-spark': {
      use: ['site', 'fire', 'spray', 'step1', 'step2', 'step3', 'step4', 'tick', 'torch', 'whoosh', 'wind'],
      run: function (S) {
        var c = S.st === 'cut' || (S.st === 'smolder' && !(S.spray > 0)); loop('torch', c ? 0.8 : 0, 1); loop('fire', S.fire > 0.01 ? Math.min(1.15, 0.25 + S.fire * 1.1) : 0, 0.9 + S.fire * 0.15); loop('spray', S.st === 'smolder' && S.spray > 0 ? 1 : 0, 1); loop('wind', S.h > 10 ? 0.4 : 0.15, 0.9);
        if (became('cu', S.st, 'cut')) hit('tick', 0.5, 1.3); if (S.man && S.st === 'smolder' && S.run < 1) steps('r', S.t, 9, 0.5); if (became('bu', S.st, 'burn')) hit('whoosh', 0.8, 0.5);
      }
    },
    'wind': {
      use: ['site', 'body', 'crash', 'crash2', 'creak', 'groan', 'pipefall', 'rail', 'roll', 'scuff', 'slip', 'tick', 'whoosh', 'wind'],
      run: function (S, dt) {
        var m = window.GPMode ? window.GPMode.cur : 'wind', o = window.GPScaf || {}, T = m === 'settle' ? o.ST : m === 'dismantle' ? o.DT : m === 'mobile' ? o.MT : S, nf, V = m === 'wind' ? S.V : m === 'dismantle' ? T.V : m === 'mobile' ? Math.min(12, T.F / 30) : 4, st; if (!T) return; if (prev.m !== m) { prev = { m: m }; } st = T.state;
        loop('wind', 0.12 + Math.min(1, V / 45) * 1.0, 0.82 + Math.min(1, V / 60) * 0.4); loop('roll', m === 'mobile' && Math.abs(rate('x', T.x, dt)) > 0.03 ? 0.55 : 0, 0.7);
        if (m === 'wind') { nf = count(S.ties, 'failed'); if (prev.nf !== undefined && nf > prev.nf && st === 'ok') hit('slip', 0.8, 0.8 + Math.random() * 0.25, 0.1); prev.nf = nf; if (every('cr', 1.5, dt, st === 'ok' && S.V > 22)) hit('creak', 0.15 + S.V / 200, 0.85); }
        if (m === 'dismantle' && st === 'running') { if (prev.lv !== undefined && T.lvCur < prev.lv) { hit('rail', 0.6, 1.1); aft(300, 'tick', 0.5, 1); } prev.lv = T.lvCur; } if (m === 'settle' && every('se', 1.3, dt, st === 'ok' && T.run && T.sOut < 0.35)) { hit('creak', 0.35, 0.8); }
        if (became('fa', st, 'falling')) { hit('groan', 1, 0.9); aft(700, 'whoosh', 0.7, 0.6); } if (st !== 'falling' && st !== 'down') acc.cr = 0; if (up('a', T.a || 0, 1.5)) { if (acc.cr) hit('rail', 0.5, 0.8); else { acc.cr = 1; hit('crash', 1, 0.95); hit('pipefall', 0.8, 0.9); aft(350, 'pipefall', 0.6, 0.75); aft(600, 'crash2', 0.5, 0.9); } }
        if (became('mh', !!T.hit, true)) hit('rail', 0.7); if (became('mf', st, 'manfall')) { hit('scuff', 0.7); aft(500, 'whoosh', 0.7, 1); } if (became('md', st, 'mandown')) hit('body', 1);
      }
    },
    'tower-crane-wind': {
      use: ['site', 'body', 'clunk', 'creak', 'groan', 'hyd', 'motor', 'panel', 'set', 'wind'],
      run: function (S, dt) {
        var c = S.job === 'climb', run = S.state === 'run', v = S.wind, mv = Math.abs(rate('pg', S.prog, dt)) > 0.02;
        loop('wind', 0.12 + Math.pow(v / 17, 1.6) * 0.62, 0.82 + v / 17 * 0.3);
        loop('motor', !c && mv ? 0.75 : 0, 0.9); loop('hyd', c && mv ? 1.1 : 0, 0.85);
        if (!c && run && (up('sw', Math.abs(S.sw), 1.6))) hit('creak', 0.16, 0.8, 1.2);
        if (c && up('half', S.prog, 0.5)) hit('clunk', 0.5);
        if (became('hit', S.state, 'hit')) { hit('panel', 1); aft(260, 'body', 0.7); }
        if (c && up('tl', S.tilt, 0.025)) hit('groan', 0.55); if (became('tilt', S.state, 'tilt')) { hit('groan', 0.95, 0.9); hit('clunk', 0.8, 0.8); }
        if (became('okd', S.state, 'okdone')) hit(c ? 'clunk' : 'set', 0.8);
        if (became('st', S.state, 'stopped')) hit(c ? 'clunk' : 'set', 0.7);
      }
    },
    'aerial-lift': {
      use: ['site', 'beep', 'body', 'clunk', 'crash', 'creak', 'groan', 'jerk', 'motor', 'rail', 'tick', 'whoosh', 'wind'],
      run: function (S, dt) {
        var run = S.state === 'run', go = run && S.mode !== 'rail';
        loop('wind', 0.1 + S.hp / 8 * 0.28, 0.9); loop('motor', go ? (S.mode === 'slope' ? 0.95 : 0.7) : 0, S.mode === 'slope' ? 1.12 : 0.86);
        if (go) { acc.b = (acc.b || 0) + dt; if (acc.b > 0.95) { acc.b = 0; hit('beep', 0.28, 1, 0.4); } } else acc.b = 0.8;
        if (became('ht', !!S.hit, true)) { hit('clunk', 1); hit('creak', 0.35, 0.9); }
        if (became('tip', S.state, 'tip')) { hit('groan', 0.8, 1.15); hit('whoosh', 0.5, 0.8); }
        if (became('dn', S.state, 'down')) { hit('crash', 1); aft(90, 'body', 0.45); }
        if (S.mode === 'rail') {
          if (run && S.climb < 1) { if (up('c1', S.climb, 0.25)) hit('tick', 0.5); if (up('c2', S.climb, 0.8)) hit('tick', 0.6, 0.9); }
          if (became('fa', S.state, 'fall')) hit('whoosh', 0.9); if (became('he', S.state, 'held')) { hit('jerk', 1); hit('rail', 0.4); } if (became('gr', S.state, 'ground')) hit('body', 1);
        }
      }
    },
    'excavator': {
      use: ['site', 'body', 'creak', 'diesel', 'dig', 'dump', 'heavy', 'hyd', 'panel', 'slip'],
      run: function (S, dt) {
        var run = S.state === 'run', yw = Math.abs(rate('yw', S.yaw, dt)), bm = Math.abs(rate('bm', S.boom, dt)) + Math.abs(rate('bk', S.bk, dt)), w = clamp(yw * 0.7 + bm * 0.5, 0, 1);
        acc.w = (acc.w || 0) + (w - (acc.w || 0)) * Math.min(1, dt * 5);
        loop('diesel', 0.55 + 0.5 * acc.w, 0.86 + 0.42 * acc.w); loop('hyd', acc.w * 0.8, 0.85 + 0.3 * acc.w);
        if (S.mode === 'swing') {
          if (run && up('dg', S.t, 0.12)) hit('dig', 1); if (run && up('dp', S.t, 4.6)) hit('dump', 1);
          if (became('hit', S.state, 'hit')) { hit('panel', 0.75, 0.9); aft(330, 'body', 0.85); }
        } else {
          if (run && up('ln', S.t, 0.35)) hit('creak', 0.25, 0.9); if (became('dr', S.state, 'drop')) hit('slip', 1);
          if (became('ld', !!(S.drop && S.ly <= 0.46), true)) hit('heavy', 1);
        }
      }
    },
    'forklift': {
      use: ['site', 'body', 'clunk', 'crash2', 'creak', 'forklift', 'heavy', 'hyd', 'pipefall', 'skid', 'step1', 'step2', 'step3', 'step4'],
      run: function (S, dt) {
        var v = Math.abs(rate('s', S.s, dt)), lf = Math.abs(rate('f', S.fork, dt)), k = clamp(v / 4, 0, 1) + clamp(lf * 1.2, 0, 0.6), dn = S.state === 'tip' && S.roll > 1.4;
        acc.k = (acc.k || 0) + ((dn ? 0 : k) - (acc.k || 0)) * Math.min(1, dt * 4);
        loop('forklift', dn ? 0.3 : 0.55 + 0.45 * acc.k, 0.8 + 0.55 * acc.k); loop('hyd', clamp(lf * 1.6, 0, 0.9), 1.1);
        loop('skid', S.mode === 'high' ? (S.state === 'tip' ? clamp(1 - S.roll, 0, 1) * 1.1 : S.state === 'run' && S.s > 5.4 ? 0.35 : 0) : 0, 0.95);
        if (up('rl', S.roll, 1.5)) { hit('crash2', 1); } if (became('tp', S.state, 'tip')) hit('creak', 0.5);
        if (S.mode === 'over') { if (up('pt', S.pitch, 0.31)) { hit('heavy', 0.9); hit('pipefall', 0.85); } }
        if (S.mode === 'view') { if (S.state === 'run') steps('w', S.t, 7, 0.5); if (became('ht', S.state, 'hit')) { hit('clunk', 0.5); hit('body', 1); } }
      }
    },
    'guardrail': {
      use: ['site', 'body', 'pipefall', 'rail', 'roll', 'scuff', 'step1', 'step2', 'step3', 'step4', 'tick', 'whoosh', 'wind'],
      run: function (S, dt) {
        var run = S.state === 'run', wk = S.mode === 'slip' ? 1.3 : S.mode === 'trip' ? 1.6 : 1.0, pv = Math.abs(rate('pz', S.pipe.z, dt));
        loop('wind', 0.12 + S.H / 20 * 0.35, 0.85); if (run && S.t < wk) steps('w', S.t, 7, 0.75);
        if (run && up('sl', S.t, wk + 0.02)) { if (S.mode === 'drop') hit('tick', 0.8); else hit('scuff', 1); }
        if (S.mode === 'slip' && run && up('ly', -S.man.rx, 1.5)) hit('body', 0.5, 1.15);
        loop('roll', S.mode === 'drop' && run && S.pipe.on ? clamp(pv / 1.8, 0, 1) * 0.9 : 0, 0.8 + pv * 0.18);
        if (became('fa', S.state, 'fall')) hit('whoosh', 0.85); if (became('dr', S.state, 'drop')) hit('whoosh', 0.3, 1.3);
        if (became('fe', S.state, 'fell')) hit('body', 1); if (became('dd', S.state, 'dropped')) hit('pipefall', 1);
        if (became('ca', S.state, 'caught')) hit(S.mode === 'drop' ? 'tick' : 'rail', 1);
      }
    },
    'deck-plate': {
      use: ['site', 'body', 'collapse', 'creak', 'groan', 'pour', 'slip'],
      run: function (S) {
        var p = S.st === 'pour', s0 = S.shift || 0, s = clamp(S.sagT || 0, 0, 1.2), i; loop('pour', p ? 0.95 : 0, 1);
        if (p && up('sh', s0, 0.5)) hit('creak', 0.3, 0.85);
        if (p) for (i = 4; i < 10; i++) if (up('g' + i, s, i / 10)) hit(i > 7 ? 'groan' : 'creak', 0.12 + (i - 3) * 0.08, 1.1 - i * 0.03, 0.5);
        if (became('fl', S.st, 'fall')) { hit('slip', 0.8, 0.7); hit('groan', 0.7, 1.2); aft(320, 'collapse', 0.85); aft(1150, 'body', 0.5); }
      }
    }
  };
  var C = P[page]; if (!C || !AC) return;

  function state() { var k, o = window.GPSim; if (o && o.S) return o; for (k in window) if (/^GP[A-Z]/.test(k) && k !== 'GPSound' && window[k] && window[k].S) return window[k]; return null; }
  function tick() {
    raf = requestAnimationFrame(tick); var now = ctx.currentTime, dt = now - (tick.t || now), o = state(), S = o && o.S, k; tick.t = now; if (!S || ctx.state !== 'running') return;
    if (dt > 0.3) dt = 0; for (k in lp) lp[k].u = false; loop('site', 0.8); C.run(S, dt, o); for (k in lp) if (!lp[k].u) loop(k, 0);
  }
  function start() {
    if (!ctx) {
      ctx = new AC(); out = ctx.createGain(); var c = ctx.createDynamicsCompressor(); c.threshold.value = -9; c.ratio.value = 6; c.attack.value = 0.002; c.release.value = 0.2; 
      // 마지막에 큰 소리의 꼭대기만 부드럽게 눌러, 여러 소리가 겹쳐도 찢어지지 않게 한다
      var h = ctx.createGain(), w = ctx.createWaveShaper(), v = new Float32Array(1025), i, x; for (i = 0; i < 1025; i++) { x = (i - 512) / 256; v[i] = Math.abs(x) < 0.6 ? x : (x < 0 ? -1 : 1) * (0.6 + 0.35 * Math.tanh((Math.abs(x) - 0.6) / 0.35)); } h.gain.value = 0.5; w.curve = v;
      out.connect(c); c.connect(h); h.connect(w); w.connect(ctx.destination); t0 = ctx.currentTime; window.GPSound.out = w; window.GPSound.ctx = ctx;
      C.use.forEach(get);
    }
    prev = {}; acc = {}; tick.t = 0; out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0.66, ctx.currentTime, 0.15); ctx.resume(); if (!raf) tick();
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; if (ctx) { out.gain.setTargetAtTime(0, ctx.currentTime, 0.04); setTimeout(function () { if (!on) ctx.suspend(); }, 250); } }
  var b = document.createElement('button');
  function face() {
    b.setAttribute('aria-pressed', on); b.className = 'gp-snd' + (on ? ' on' : '');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 9.5v5h4l5 4.2V5.3L7 9.5z" fill="currentColor"/>' + (on ? '<path d="M15 9a4.2 4.2 0 0 1 0 6M17.6 6.4a8 8 0 0 1 0 11.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M15.5 9.5l5 5M20.500 9.500l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>') + '</svg>' + (on ? '소리 끄기' : '소리 켜기');
  }
  function set(v) { on = v; try { sessionStorage.setItem('gpSound', v ? '1' : ''); } catch (e) { } face(); if (v) start(); else stop(); }
  window.GPSound = { set: set, log: [] };
  function init() {
    var s = document.createElement('style'); s.textContent = '.gp-snd{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 13px 0 10px;border-radius:16px;border:1.5px solid #F2B705;background:transparent;color:#F2B705;font:700 13.5px/1 Pretendard,"Malgun Gothic",sans-serif;cursor:pointer;white-space:nowrap;flex:none;position:relative}.gp-snd::after{content:"";position:absolute;inset:-7px -4px}.gp-snd.on{background:#F2B705;color:#1B1B1B}.gp-snd:focus-visible{outline:3px solid #fff;outline-offset:2px}';
    document.head.appendChild(s); b.type = 'button'; face(); b.onclick = function () { set(!on); };
    var g = document.querySelectorAll('.gp-topbar-3d .gp-tb-left'); if (!g.length) return; g = g[g.length - 1]; g.insertBefore(b, g.firstChild);
    // 같은 창에서 다른 시뮬레이션으로 옮겨 가면 켜 둔 상태를 잇는다(창을 닫으면 다시 꺼짐). 브라우저 규칙상 화면을 한 번 눌러야 소리가 시작된다
    var was = ''; try { was = sessionStorage.getItem('gpSound'); } catch (e) { }
    if (was) { on = true; face(); var go = function (e) { removeEventListener('pointerdown', go, true); removeEventListener('keydown', go, true); if (on && !b.contains(e.target)) start(); }; addEventListener('pointerdown', go, true); addEventListener('keydown', go, true); }
    document.addEventListener('visibilitychange', function () { if (!ctx || !on) return; if (document.hidden) ctx.suspend(); else { prev = {}; ctx.resume(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
