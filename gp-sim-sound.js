/* 가설파트너 시뮬레이션 현장 소리
 * 처음에는 꺼져 있고, 맨 위 줄의 「소리 켜기」를 눌러야 들린다. 소리 파일도 그때 받는다.
 * 화면의 상태(GPSim.S)를 읽기만 하고 아무것도 바꾸지 않으므로 계산과 사고 결과에는 영향이 없다. 이 파일을 빼면 소리 없는 원래 화면이 된다.
 * 소리는 모두 직접 계산해서 만든 것(snd/*.mp3). 장면마다 어떤 소리가 나는지는 아래 P 에 있다. */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext, me = document.currentScript, page = me && me.getAttribute('data-p') || (location.pathname.split('/').pop() || '').replace(/-simulator(\.html)?$/, '');
  var LEN = {"diesel": 5.008685, "forklift": 4.0, "motor": 4.0, "wind": 11.0, "site": 14.0, "pour": 6.0, "roll": 2.4, "hyd": 3.0, "skid": 2.0};                                   // 되풀이 소리의 길이(초)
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
  function rate(k, x, dt) { var p = prev['d' + k]; prev['d' + k] = x; return p === undefined || dt <= 0 ? 0 : (x - p) / dt; }     // 초당 변화

  var P = {
    'tower-crane-wind': {
      use: ['site', 'wind', 'motor', 'hyd', 'panel', 'body', 'set', 'groan', 'creak', 'clunk'],
      run: function (S, dt) {
        var c = S.job === 'climb', run = S.state === 'run', v = S.wind, mv = Math.abs(rate('pg', S.prog, dt)) > 0.02;
        loop('wind', 0.12 + Math.pow(v / 17, 1.6) * 0.62, 0.82 + v / 17 * 0.3);
        loop('motor', !c && mv ? 0.75 : 0, 0.9); loop('hyd', c && mv ? 1.1 : 0, 0.85);
        if (!c && run && (up('sw', Math.abs(S.sw), 1.6))) hit('creak', 0.16, 0.8, 1.2);
        if (c && up('half', S.prog, 0.5)) hit('clunk', 0.5);
        if (became('hit', S.state, 'hit')) { hit('panel', 1); setTimeout(function () { if (on) hit('body', 0.7); }, 260); }
        if (c && up('tl', S.tilt, 0.025)) hit('groan', 0.55); if (became('tilt', S.state, 'tilt')) { hit('groan', 0.95, 0.9); hit('clunk', 0.8, 0.8); }
        if (became('okd', S.state, 'okdone')) hit(c ? 'clunk' : 'set', 0.8);
        if (became('st', S.state, 'stopped')) hit(c ? 'clunk' : 'set', 0.7);
      }
    },
    'aerial-lift': {
      use: ['site', 'wind', 'motor', 'beep', 'clunk', 'creak', 'groan', 'crash', 'body', 'jerk', 'rail', 'whoosh', 'tick'],
      run: function (S, dt) {
        var run = S.state === 'run', go = run && S.mode !== 'rail';
        loop('wind', 0.1 + S.hp / 8 * 0.28, 0.9); loop('motor', go ? (S.mode === 'slope' ? 0.95 : 0.7) : 0, S.mode === 'slope' ? 1.12 : 0.86);
        if (go) { acc.b = (acc.b || 0) + dt; if (acc.b > 0.95) { acc.b = 0; hit('beep', 0.28, 1, 0.4); } } else acc.b = 0.8;
        if (became('ht', !!S.hit, true)) { hit('clunk', 1); hit('creak', 0.35, 0.9); }
        if (became('tip', S.state, 'tip')) { hit('groan', 0.8, 1.15); hit('whoosh', 0.5, 0.8); }
        if (became('dn', S.state, 'down')) { hit('crash', 1); setTimeout(function () { if (on) hit('body', 0.45); }, 90); }
        if (S.mode === 'rail') {
          if (run && S.climb < 1) { if (up('c1', S.climb, 0.25)) hit('tick', 0.5); if (up('c2', S.climb, 0.8)) hit('tick', 0.6, 0.9); }
          if (became('fa', S.state, 'fall')) hit('whoosh', 0.9); if (became('he', S.state, 'held')) { hit('jerk', 1); hit('rail', 0.4); } if (became('gr', S.state, 'ground')) hit('body', 1);
        }
      }
    },
    'excavator': {
      use: ['site', 'diesel', 'hyd', 'dig', 'dump', 'body', 'panel', 'slip', 'heavy', 'creak'],
      run: function (S, dt) {
        var run = S.state === 'run', yw = Math.abs(rate('yw', S.yaw, dt)), bm = Math.abs(rate('bm', S.boom, dt)) + Math.abs(rate('bk', S.bk, dt)), w = clamp(yw * 0.7 + bm * 0.5, 0, 1);
        acc.w = (acc.w || 0) + (w - (acc.w || 0)) * Math.min(1, dt * 5);
        loop('diesel', 0.55 + 0.5 * acc.w, 0.86 + 0.42 * acc.w); loop('hyd', acc.w * 0.8, 0.85 + 0.3 * acc.w);
        if (S.mode === 'swing') {
          if (run && up('dg', S.t, 0.12)) hit('dig', 1); if (run && up('dp', S.t, 4.6)) hit('dump', 1);
          if (became('hit', S.state, 'hit')) { hit('panel', 0.75, 0.9); setTimeout(function () { if (on) hit('body', 0.85); }, 330); }
        } else {
          if (run && up('ln', S.t, 0.35)) hit('creak', 0.25, 0.9); if (became('dr', S.state, 'drop')) hit('slip', 1);
          if (became('ld', !!(S.drop && S.ly <= 0.46), true)) hit('heavy', 1);
        }
      }
    },
    'forklift': {
      use: ['site', 'forklift', 'hyd', 'skid', 'crash2', 'body', 'step1', 'step2', 'step3', 'step4', 'creak', 'pipefall', 'clunk', 'heavy'],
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
      use: ['site', 'wind', 'step1', 'step2', 'step3', 'step4', 'scuff', 'body', 'rail', 'tick', 'roll', 'whoosh', 'pipefall'],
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
      use: ['site', 'pour', 'creak', 'groan', 'collapse', 'body', 'slip'],
      run: function (S) {
        var p = S.st === 'pour', s0 = S.shift || 0, s = clamp(S.sagT || 0, 0, 1.2), i; loop('pour', p ? 0.95 : 0, 1);
        if (p && up('sh', s0, 0.5)) hit('creak', 0.3, 0.85);
        if (p) for (i = 4; i < 10; i++) if (up('g' + i, s, i / 10)) hit(i > 7 ? 'groan' : 'creak', 0.12 + (i - 3) * 0.08, 1.1 - i * 0.03, 0.5);
        if (became('fl', S.st, 'fall')) { hit('slip', 0.8, 0.7); hit('groan', 0.7, 1.2); setTimeout(function () { if (on) hit('collapse', 0.85); }, 320); setTimeout(function () { if (on) hit('body', 0.5); }, 1150); }
      }
    }
  };
  var C = P[page]; if (!C || !AC) return;

  function state() { var o = window.GPSim || window.GPRail; return o && o.S; }
  function tick() {
    raf = requestAnimationFrame(tick); var now = ctx.currentTime, dt = now - (tick.t || now), S = state(), k; tick.t = now; if (!S || ctx.state !== 'running') return;
    if (dt > 0.3) dt = 0; for (k in lp) lp[k].u = false; loop('site', 0.8); C.run(S, dt); for (k in lp) if (!lp[k].u) loop(k, 0);
  }
  function start() {
    if (!ctx) {
      ctx = new AC(); out = ctx.createGain(); var c = ctx.createDynamicsCompressor(); c.threshold.value = -9; c.ratio.value = 6; c.attack.value = 0.002; c.release.value = 0.2; out.connect(c); c.connect(ctx.destination); t0 = ctx.currentTime; window.GPSound.out = c; window.GPSound.ctx = ctx;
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
