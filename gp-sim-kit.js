/* 안전 시뮬레이터 공통 도구 (데크플레이트 이후에 만든 화면들이 함께 쓴다)
 * 3D 무대·사람·카메라·알림·비교 막대·장면 주소(#이름)를 모아 둔 것. 화면마다 다른 계산과 움직임은 각 페이지에 있다. */
var SK = (function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function no3d(t) { var v = $('view'), d; if (!v || $('no3d')) return; d = document.createElement('div'); d.id = 'no3d'; d.textContent = t; v.appendChild(d); }
  if (!window.THREE) {
    no3d('3D 그림을 그리는 파일을 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침해 주세요.');
    throw new Error('three.js 를 불러오지 못함');
  }
  var UP = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
  function V3(x, y, z) { return new THREE.Vector3(x, y, z); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function mat(c, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7, metalness: 0.1 }, o || {})); }
  function mesh(g, m) { var o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
  function box(w, h, d, m, x, y, z) { var o = mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x || 0, y || 0, z || 0); return o; }
  function rod(r, m) { return mesh(new THREE.CylinderGeometry(r, r, 1, 10), m); }
  function setRod(o, a, b) {
    _d.subVectors(b, a); var L = _d.length() || 1e-4;
    o.position.copy(a).addScaledVector(_d, 0.5); o.scale.set(1, L, 1); o.quaternion.setFromUnitVectors(UP, _d.clone().multiplyScalar(1 / L)); return o;
  }
  var M = {
    steel: mat(0xB9BFC8, { metalness: 0.55, roughness: 0.4 }), dark: mat(0x2B2F35, { metalness: 0.4 }), conc: mat(0xA9AEB4, { roughness: 0.95, metalness: 0 }),
    wet: mat(0x8C9299, { roughness: 0.45, metalness: 0.05 }), rust: mat(0x8A5A3C, { metalness: 0.35, roughness: 0.6 }), wood: mat(0x9A7448, { roughness: 0.85, metalness: 0 }),
    yel: mat(0xF2B705, { metalness: 0.2 }), red: mat(0xE5484D, { metalness: 0 }), vest: mat(0xFF7A1A, { metalness: 0 }), vest2: mat(0x3E9BFF, { metalness: 0 }),
    pants: mat(0x33415A, { metalness: 0 }), boot: mat(0x1A1A1A, { metalness: 0 }), skin: mat(0xE0B990, { metalness: 0 }), helm: mat(0xF2B705, { metalness: 0.1 }), belt: mat(0x1F2A44, { metalness: 0 })
  };
  // 사람 (키 약 1.72m). 발이 원점, 앞은 +z
  function person(vest) { return GPW.person({ vest: vest || M.vest, helm: M.helm }); }                 // 작업자 모양은 gp-sim-worker.js
  // 굴착기 (모양은 gp-sim-machines.js, 앞은 +z). dig(t): 파고 들어 올려 옆에 붓기를 되풀이, carry(t): 버킷을 들고 다니기, rest(k): 버킷을 바닥에 내려놓기
  function digger() {
    var g = new THREE.Group(), in2 = new THREE.Group(), rig, mud, K = [[0, 5, 1.4, -0.6, -1], [0.12, 4.8, 1, -0.8, -1], [0.34, 3.5, 0.82, -1.5, -1], [0.44, 3.3, 1.1, -2.3, -1], [0.6, 3.7, 2.3, -2.3, 1], [0.7, 4.3, 2.5, -0.2, 1], [0.78, 4.3, 2.5, -0.1, 1], [0.92, 4.9, 1.9, -0.5, -1], [1, 5, 1.4, -0.6, -1]];
    in2.rotation.y = -Math.PI / 2; in2.scale.setScalar(0.78); g.add(in2); rig = GPM.excavator(in2); rig.hook.visible = false;
    mud = mesh(new THREE.IcosahedronGeometry(0.34, 1), mat(0x6B5239, { roughness: 1, metalness: 0 })); mud.scale.set(1.05, 0.8, 1.2); mud.position.set(0.5, -0.2, 0); rig.bucket.add(mud);
    function at(u) { var i = 1, a, b, t; while (u > K[i][0]) i++; a = K[i - 1]; b = K[i]; t = ease((u - a[0]) / (b[0] - a[0])); return a.map(function (v, n) { return v + (b[n] - v) * t; }); }
    return {
      g: g, rig: rig,
      dig: function (t, yaw, amp) { var u = t / 5.2 % 1, q = at(u); rig.up.rotation.y = yaw + q[4] * amp; mud.visible = u > 0.3 && u < 0.69; GPM.reach(rig, q[1], q[2], q[3]); },
      carry: function (t, yaw, k) { k = k || 0; rig.up.rotation.y = yaw; mud.visible = true; GPM.reach(rig, 4 + 0.15 * Math.sin(t * 1.1) + 0.3 * k, 1.75 + 0.12 * Math.sin(t * 2.2) - 0.75 * k, -2.2 + 0.1 * Math.sin(t * 2.2 + 1) + 0.6 * k); }
    };
  }
  function stand(p) { GPW.reset(p); [p.lL, p.lR, p.aL, p.aR, p.b].forEach(function (o) { o.rotation.set(0, 0, 0); }); p.b.position.set(0, 0, 0); }
  function walk(p, t, amp) { var s = Math.sin(t * 8) * (amp == null ? 0.5 : amp); stand(p); p.lL.rotation.x = s; p.lR.rotation.x = -s; p.aL.rotation.x = -s * 0.8; p.aR.rotation.x = s * 0.8; }
  function lying(p) { stand(p); p.b.rotation.x = -Math.PI / 2; p.b.position.set(0, 0.14, 0); p.aL.rotation.x = p.aR.rotation.x = -2.4; p.lL.rotation.z = -0.15; p.lR.rotation.z = 0.15; }
  function falling(p, t) { stand(p); p.aL.rotation.set(-2.5 + Math.sin(t * 9) * 0.4, 0, -0.5); p.aR.rotation.set(-2.5 - Math.sin(t * 9) * 0.4, 0, 0.5); p.lL.rotation.x = -0.6; p.lR.rotation.x = 0.3; }

  var ST = { t: 0 };
  function stage(o) {
    o = o || {}; var view = $('view'); ST.frame = o.frame;
    ST.scene = new THREE.Scene(); ST.scene.fog = new THREE.Fog(0x1B2027, 45, 130);
    ST.camera = new THREE.PerspectiveCamera(40, 1.6, 0.1, 400);
    try { ST.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); }
    catch (e) { ST.renderer = null; no3d('이 기기에서는 3D 그림이 나오지 않습니다. 옆이나 아래의 버튼과 결과는 그대로 쓰실 수 있고, 그림은 다른 브라우저나 휴대폰에서 보실 수 있습니다.'); }
    var hemi = new THREE.HemisphereLight(0xffffff, 0x3a3f46, 0.56); ST.scene.add(hemi);
    var dl = new THREE.DirectionalLight(0xfff1dc, 0.72), r = o.shadow || 14; dl.position.set(-10, 24, 16); dl.castShadow = true;
    dl.shadow.camera.left = -r; dl.shadow.camera.right = r; dl.shadow.camera.top = r; dl.shadow.camera.bottom = -r; dl.shadow.camera.far = 80; dl.shadow.bias = -0.0006; dl.shadow.normalBias = 0.03; ST.scene.add(dl); ST.sun = dl; ST.hemi = hemi;
    if (o.ground !== false) {
      var gr = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), mat(0x30343A, { roughness: 1, metalness: 0 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; ST.scene.add(gr); ST.ground = gr;
    }
    if (ST.renderer) {
      ST.renderer.setClearColor(0x1B2027); ST.renderer.shadowMap.enabled = true; ST.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      view.insertBefore(ST.renderer.domElement, view.firstChild);
      ST.controls = new THREE.OrbitControls(ST.camera, ST.renderer.domElement);
      ST.controls.enableDamping = true; ST.controls.maxPolarAngle = Math.PI * 0.495; ST.controls.minDistance = 3; ST.controls.maxDistance = 90; ST.controls.enablePan = false;
      ST.controls.addEventListener('start', function () { ST.touched = true; });
    }
    ST.clock = new THREE.Clock();
    var pw = 0, ph = 0;
    function resize() {
      var w = view.clientWidth, h = view.clientHeight; if (!w || !h || (w === pw && h === ph)) return;
      if (ST.renderer) ST.renderer.setSize(w, h, false); ST.camera.aspect = w / h; ST.camera.updateProjectionMatrix();
      if (!ST.touched || Math.abs(w - pw) > 60) { ST.touched = false; if (ST.frame) ST.frame(); }
      pw = w; ph = h;
    }
    ST.resize = resize; window.addEventListener('resize', resize); if (window.ResizeObserver) new ResizeObserver(resize).observe(view);
    return ST;
  }
  // 위 정보창과 아래 알림창 사이에 높이 needV, 폭 needW 가 들어오게 카메라 거리를 잡는다
  function fitCam(tx, ty, tz, needV, needW, dx, dy, dz) {
    var a = ST.camera.aspect, k = 2 * Math.tan(ST.camera.fov * Math.PI / 360), d = Math.max(needV / 0.62 / k, needW / (k * a) / (a < 1.15 ? 0.84 : 0.94)), L = Math.sqrt(dx * dx + dy * dy + dz * dz);
    ty += d * k * 0.035;
    ST.camera.position.set(tx + dx / L * d, ty + dy / L * d, tz + dz / L * d); ST.camera.lookAt(tx, ty, tz);
    if (ST.controls) { ST.controls.target.set(tx, ty, tz); ST.controls.update(); }
  }
  function loop(step, place) {
    ST.resize();
    (function anim() {
      requestAnimationFrame(anim);
      var dt = Math.min(ST.clock.getDelta(), 0.1), n = Math.ceil(dt / 0.02), i;
      for (i = 0; i < n; i++) { ST.t += dt / n; step(dt / n); }
      place(); if (ST.controls) ST.controls.update(); if (ST.renderer) ST.renderer.render(ST.scene, ST.camera);
    })();
  }
  // 떨어지는 덩어리(콘크리트·흙). list 에 {p,v,s,r} 를 넣고 y0 바닥에 쌓이게 한다
  function lumps(n, m, geo) {
    var im = new THREE.InstancedMesh(geo || new THREE.IcosahedronGeometry(1, 0), m, n), o = new THREE.Object3D(), list = []; im.castShadow = im.receiveShadow = true; im.count = 0; im.frustumCulled = false; ST.scene.add(im);
    return {
      mesh: im, list: list,
      add: function (p, v, s) { if (list.length < n) list.push({ p: p, v: v, s: s, a: Math.random() * 6, w: (Math.random() - 0.5) * 6, rest: false }); },
      clear: function () { list.length = 0; im.count = 0; },
      step: function (dt, floor) { list.forEach(function (q) { if (q.rest) { if (q.p.y - floor(q.p, q) < q.s * 0.55 + 0.08) return; q.rest = false; q.v.set(0, 0, 0); } q.v.y -= 9.81 * dt; q.p.addScaledVector(q.v, dt); q.a += q.w * dt; var f = floor(q.p, q) + q.s * 0.55; if (q.p.y < f) { q.p.y = f; q.v.y *= -0.12; q.v.x *= 0.45; q.v.z *= 0.45; q.w *= 0.3; if (Math.abs(q.v.y) < 0.5) q.rest = true; } }); },
      place: function () { list.forEach(function (q, i) { o.position.copy(q.p); o.scale.set(q.s, q.s * 0.75, q.s); o.rotation.set(q.a, q.a * 0.7, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.count = list.length; im.instanceMatrix.needsUpdate = true; }
    };
  }
  // 잘라 본 흙(옆모습을 z 방향으로 늘린 것). set(윗선 [[x,y]...], 바닥 y) 로 모양을 바꾼다
  function slab(n, z0, z1, mTop, mSide) {
    var top = new THREE.BufferGeometry(), side = new THREE.BufferGeometry(), it = [], is = [], i;
    top.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3)); top.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 2 * 3).fill(1), 3)); side.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n * 2 + 4) * 3), 3));
    for (i = 0; i < n - 1; i++) { it.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); is.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
    var e = n * 2; is.push(e, e + 1, e + 2, e + 2, e + 1, e + 3); top.setIndex(it); side.setIndex(is);
    var g = new THREE.Group(), a = mesh(top, mTop), b = mesh(side, mSide); a.castShadow = b.castShadow = false; a.frustumCulled = b.frustumCulled = false; a.material.side = b.material.side = THREE.DoubleSide; g.add(a); g.add(b); ST.scene.add(g);
    // c0→c1: 윗면 색. mix(i) 가 1 이면 c1 (무너진 자리는 흙색)
    g.tint = function (c0, c1, mix) { var c = top.attributes.color, a = new THREE.Color(c0), b = new THREE.Color(c1), t = new THREE.Color(), k; mTop.vertexColors = true; mTop.color.set(0xffffff); for (k = 0; k < n; k++) { t.copy(a).lerp(b, clamp(mix(k), 0, 1)); c.setXYZ(k * 2, t.r, t.g, t.b); c.setXYZ(k * 2 + 1, t.r, t.g, t.b); } c.needsUpdate = true; };
    g.set = function (pts, yb) {
      var p = top.attributes.position, q = side.attributes.position, k;
      for (k = 0; k < n; k++) { p.setXYZ(k * 2, pts[k][0], pts[k][1], z0); p.setXYZ(k * 2 + 1, pts[k][0], pts[k][1], z1); q.setXYZ(k * 2, pts[k][0], pts[k][1], z1); q.setXYZ(k * 2 + 1, pts[k][0], Math.min(yb, pts[k][1]), z1); }
      q.setXYZ(e, pts[0][0], pts[0][1], z0); q.setXYZ(e + 1, pts[0][0], yb, z0); q.setXYZ(e + 2, pts[0][0], pts[0][1], z1); q.setXYZ(e + 3, pts[0][0], yb, z1);
      p.needsUpdate = q.needsUpdate = true; top.computeVertexNormals(); side.computeVertexNormals();
    };
    return g;
  }
  function fmt(n, d) { return n.toLocaleString('ko-KR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function banner(kind, t) { var b = $('banner'); if (!kind) { b.style.display = 'none'; return; } b.className = kind === 'ok' ? 'okb' : kind === 'warn' ? 'wnb' : ''; b.style.display = 'block'; b.textContent = (kind === 'ok' ? '✔ ' : '⚠ ') + t; }
  function now(t, cls, sub) { $('rNow').textContent = t; $('rNow').className = 'v ' + cls; $('rNowS').textContent = sub || ''; }
  function lvl(f) { return f > 1 ? 'ng' : f > 0.85 ? 'warn' : 'ok'; }
  var COL = { ok: '#4CC38A', warn: '#F2B705', ng: '#FF6369' };
  function gauge(f, cls) { var g = $('hG'); g.style.width = clamp(f * 100, 0, 100) + '%'; g.style.background = COL[cls || lvl(f)]; }
  // 비교 막대: 흰 선이 '버틸 수 있는 한계'
  function cmp(id, title, f, small) {
    var e = $(id), c = lvl(f);
    if (!e.firstChild) { e.className = 'cmp'; e.innerHTML = '<div class="t"><span></span><b></b></div><div class="g"><i></i><u></u></div><small></small>'; }
    e.querySelector('span').textContent = title; var b = e.querySelector('b'); b.textContent = isFinite(f) ? '한계의 ' + fmt(f * 100) + '%' : '버틸 곳 없음'; b.className = c;
    var i = e.querySelector('i'); i.style.width = clamp(f / 1.5 * 100, 0, 100) + '%'; i.style.background = COL[c]; e.querySelector('small').textContent = small || '';
  }
  function chk(id, rows) { $(id).innerHTML = rows.map(function (r) { return '<div class="chk"><span>' + r[0] + '</span><span class="badge ' + (r[1] === 'na' ? 'na">해당 없음' : r[1] === null ? 'warn">확인 필요' : r[1] ? 'ok">지킴' : 'ng">어김') + '</span></div>'; }).join(''); }
  // 화면 조건 묶음: {id: 값} 을 넣고 change/input 을 한 번씩 보낸다
  function setAll(o) { Object.keys(o).forEach(function (id) { var e = $(id); if (!e) return; e.value = String(o[id]); e.dispatchEvent(new Event(e.type === 'range' ? 'input' : 'change')); }); }
  function toast(t) {
    var old = $('gpToast'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'gpToast'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:12px;right:12px;top:52px;margin:0 auto;width:max-content;max-width:min(560px,calc(100vw - 24px));z-index:9999;background:#1B1B1B;color:#fff;border:2px solid #F2B705;border-radius:12px;padding:12px 16px;font:600 14px/1.5 Pretendard,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.5);cursor:pointer;word-break:keep-all';
    d.innerHTML = t + ' <span style="color:#A0A5AB;font-weight:500">(눌러서 닫기)</span>'; d.onclick = function () { d.remove(); };
    document.body.appendChild(d); setTimeout(function () { if (d.parentNode) d.remove(); }, 9000);
  }
  /* 장면 주소: 페이지#이름 으로 열면 그 조건으로 맞춘다. #이름&play 는 바로 시작 */
  function presets(P, goId) {
    function go() {
      var parts = decodeURIComponent((window.GP_HASH0 || location.hash || '').replace('#', '')).split('&'); window.GP_HASH0 = '';
      var p = P[parts[0]]; if (!p) return;
      setAll(p.set); if (parts.indexOf('play') > 0) setTimeout(function () { $(goId).click(); }, 700); else toast(p.msg);
    }
    if (document.readyState === 'complete') setTimeout(go, 200); else window.addEventListener('load', function () { setTimeout(go, 200); });
    window.addEventListener('hashchange', go); window.GPPresets = P;
  }
  return { $: $, V3: V3, clamp: clamp, ease: ease, rnd: rnd, mat: mat, mesh: mesh, box: box, rod: rod, setRod: setRod, M: M, person: person, digger: digger, stand: stand, walk: walk, lying: lying, falling: falling, ST: ST, stage: stage, fitCam: fitCam, loop: loop, lumps: lumps, slab: slab, fmt: fmt, banner: banner, now: now, lvl: lvl, gauge: gauge, cmp: cmp, chk: chk, setAll: setAll, presets: presets };
})();
