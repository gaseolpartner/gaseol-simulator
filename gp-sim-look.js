/* 가설파트너 3D 화면 분위기 — gp-sim-quality.js 바로 다음에 불러온다
 * 시뮬레이터 코드(계산·움직임·글)는 건드리지 않고, 그리기 직전에 화면만 꾸민다.
 *  1) 낮 현장 하늘과 흙바닥
 *  2) 햇빛 그림자: 물건과 사람이 바닥에 붙어 보이게
 *  3) 쇠와 콘크리트에 하늘빛이 은은하게 비치게
 *  4) 사람이 쓰러지면 그 자리로 천천히 다가갔다가 전체가 보이는 자리로 돌아온다 (손으로 돌리면 바로 멈춤)
 *  5) 느린 휴대폰·컴퓨터에서는 그림자를 자동으로 끈다
 * 이 파일을 빼면 원래 화면으로 돌아간다.
 */
(function () {
  if (!window.THREE || window.__gpSimLook) return;
  window.__gpSimLook = true;
  var T = window.THREE, mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 600;
  var HOR = '#C9D3DA', GROUND = 0xA79A86;

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // 하늘: 시선 방향에 따라 색이 바뀌는 큰 공
  function sky(soft) {
    var c = canvas(8, 512), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, soft ? '#AEBFCB' : '#5F8DB5'); g.addColorStop(0.3, soft ? '#C0CCD4' : '#8FB2CC'); g.addColorStop(0.47, HOR); g.addColorStop(0.53, HOR); g.addColorStop(0.62, '#A79F92'); g.addColorStop(1, '#8C806E');
    x.fillStyle = g; x.fillRect(0, 0, 8, 512);
    var m = new T.Mesh(new T.SphereGeometry(1, 24, 24), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), side: T.BackSide, depthWrite: false, depthTest: false, fog: false }));
    m.renderOrder = -1000; m.frustumCulled = false; m.userData.gpLook = 1; m.raycast = function () {};
    return m;
  }
  // 바닥: 다져진 흙 (얼룩과 잔돌)
  function dirt() {
    var n = 512, c = canvas(n, n), x = c.getContext('2d'), i, s = 7;
    function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    x.fillStyle = '#F2EFEA'; x.fillRect(0, 0, n, n);
    for (i = 0; i < 90; i++) { var px = r() * n, py = r() * n, rad = 30 + r() * 90, d = r() < 0.5, a = 0.02 + r() * 0.035; [-n, 0, n].forEach(function (ox) { [-n, 0, n].forEach(function (oy) { var q = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rad); q.addColorStop(0, (d ? 'rgba(90,70,45,' : 'rgba(255,255,255,') + a + ')'); q.addColorStop(1, d ? 'rgba(90,70,45,0)' : 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, n, n); }); }); }
    for (i = 0; i < 5200; i++) { var v = r(); x.fillStyle = v < 0.55 ? 'rgba(70,55,38,' + (0.08 + r() * 0.16) + ')' : 'rgba(255,252,244,' + (0.1 + r() * 0.25) + ')'; var w = 0.6 + r() * r() * 2.6; x.fillRect(r() * n, r() * n, w, w); }
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
  }

  function isGround(o) {
    var p = o.geometry && o.geometry.parameters; if (!p) return false;
    return /^Plane/.test(o.geometry.type) && p.width >= 60 && p.height >= 60 || /^Circle/.test(o.geometry.type) && p.radius >= 40;
  }
  var box = new T.Box3(), b1 = new T.Box3(), dir = new T.Vector3(), ctr = new T.Vector3(), siz = new T.Vector3();

  function setup(scene, camera, R) {
    var L = scene.userData.gpL = { n: 0, slow: 0, t: 0 };
    L.sky = sky(); scene.add(L.sky);
    if (scene.fog) { scene.fog = new T.Fog(HOR, Math.max(scene.fog.near, 55), 250); }
    scene.background = new T.Color(HOR);
    // 빛: 하늘빛 + 햇빛 하나
    var suns = []; scene.traverse(function (o) { if (o.isHemisphereLight) { o.color.set(0xE6F0F8); o.groundColor.set(0x8F8472); o.intensity = 0.42; } else if (o.isAmbientLight) o.intensity *= 0.3; else if (o.isDirectionalLight) suns.push(o); });
    suns.sort(function (a, b) { return b.intensity - a.intensity; });
    L.sun = suns[0]; suns.slice(1).forEach(function (o) { o.intensity *= 0.4; o.castShadow = false; });
    if (L.sun) { L.sun.color.set(0xFFF1DC); L.sun.intensity = 0.86; L.dir = L.sun.position.clone().sub(L.sun.target.position).normalize(); if (L.dir.y < 0.5) { L.dir.y = 0.5; L.dir.normalize(); } if (!L.sun.target.parent) scene.add(L.sun.target); }
    // 바닥
    var tex = dirt();
    scene.traverse(function (o) {
      if (o.isMesh && isGround(o) && o.material && o.material.color) {
        var p = o.geometry.parameters, w = p.width || p.radius * 2, h = p.height || p.radius * 2; if (o.geometry.type !== 'CircleGeometry' && (p.widthSegments || 1) === 1) { o.geometry = new T.PlaneGeometry(600, 600); w = h = 600; } tex.repeat.set(w / 9, h / 9);
        o.material = new T.MeshStandardMaterial({ color: GROUND, map: tex, roughness: 1, metalness: 0, envMapIntensity: 0.3, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); o.userData.gpGround = 1; o.receiveShadow = true; o.castShadow = false;
      } else if (o.type === 'GridHelper') { [].concat(o.material).forEach(function (m) { m.vertexColors = false; m.color.set(0x6E6352); m.transparent = true; m.opacity = 0.16; m.needsUpdate = true; }); }
    });
    // 하늘빛 반사
    try { var g = new T.PMREMGenerator(R), s2 = new T.Scene(), k = sky(true); k.scale.setScalar(10); s2.add(k); scene.environment = g.fromScene(s2, 0, 0.1, 50).texture; g.dispose(); } catch (e) {}
    if (!mobile || (navigator.hardwareConcurrency || 4) >= 4) { R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; L.sh = true; }
  }
  // 새로 생긴 부재에도 그림자를 켜고, 햇빛 그림자 범위를 지금 장면 크기에 맞춘다
  function sweep(scene, L) {
    box.makeEmpty(); L.men = [];
    (function walk(o) {
      if (o.visible === false || o.userData.gpLook) return;
      if (o.isMesh && !o.userData.gpGround) {
        var m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!o.userData.gpSh) { o.userData.gpSh = 1; var q = o.geometry && o.geometry.parameters; if (m && m.color && m.color.getHex() === 0xFF7A1A && q && q.width > 0.28 && q.height > 0.3 && q.height < 0.9) o.userData.gpMan = 1; var thin = m && (m.transparent && m.opacity < 0.75 || m.isMeshBasicMaterial || m.isShaderMaterial); o.castShadow = !thin; o.receiveShadow = !thin; if (m && m.isMeshStandardMaterial) { m.envMapIntensity = 0.3; } }
        if (o.userData.gpMan) L.men.push(o);
        if (o.castShadow && o.geometry) { if (o.isInstancedMesh) { } else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b1.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (isFinite(b1.min.x) && b1.getSize(siz).length() < 90) box.union(b1); } }
      }
      if (o.isLine && !o.userData.gpSh && o.type !== 'GridHelper') { o.userData.gpSh = 1; var lm = Array.isArray(o.material) ? o.material[0] : o.material; if (lm && lm.color && !lm.vertexColors && Math.min(lm.color.r, lm.color.g, lm.color.b) > 0.55) { lm.color.set(0x3F5B70); } }   // 밝은 하늘에서 안 보이는 흰 선은 짙게
      for (var i = 0; i < o.children.length; i++) walk(o.children[i]);
    })(scene);
    var s = L.sun; if (!s || !L.sh || box.isEmpty()) return;
    box.getCenter(ctr); var r = Math.min(45, Math.max(4, box.getSize(siz).length() / 2 + 1.5));
    if (!L.r || Math.abs(r - L.r) > L.r * 0.12 || ctr.distanceTo(L.c) > L.r * 0.15) {
      L.r = r; L.c = ctr.clone(); s.castShadow = true; s.target.position.copy(ctr); s.position.copy(ctr).addScaledVector(L.dir, r * 2.2); s.target.updateMatrixWorld();
      var c = s.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 0.1; c.far = r * 4.6; c.updateProjectionMatrix(); s.shadow.bias = -0.0004; s.shadow.normalBias = r * 0.0035; s.shadow.radius = 2;
    }
  }
  // 사고 장면으로 다가가기
  var ctl = null; (function () { var raw; try { Object.defineProperty(T, 'OrbitControls', { configurable: true, get: function () { return raw; }, set: function (C) { raw = new Proxy(C, { construct: function (t, a, n) { var o = Reflect.construct(t, a, n); ctl = o; if (o.addEventListener) o.addEventListener('start', function () { if (o.gpL) { o.gpL.hand = true; o.gpL.go = null; } }); return o; } }); } }); } catch (e) {} })();
  var v1 = new T.Vector3(), v2 = new T.Vector3(), ray = new T.Raycaster();
  function clear(scene, from, to) { v2.copy(to).sub(from); var d = v2.length(); ray.set(from, v2.normalize()); ray.near = 0.9; ray.far = d; var h = ray.intersectObjects(scene.children, true), i; for (i = 0; i < h.length; i++) { var o = h[i].object, m = o.material; if (o.isMesh && visible(o) && !(m && m.transparent && m.opacity < 0.75) && !o.userData.gpLook) return false; } return true; }
  function visible(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
  function watch(scene, camera, L, now) {
    if (!ctl || !ctl.target || !camera.isPerspectiveCamera || !L.men) return; ctl.gpL = L;
    var dt = Math.min(0.1, (now - (L.w || now)) / 1000); L.w = now;
    var man = null; L.men.forEach(function (o) { if (!man && visible(o)) { var e = o.matrixWorld.elements; if (Math.abs(e[5]) / Math.sqrt(e[4] * e[4] + e[5] * e[5] + e[6] * e[6]) < 0.45) man = o; } });
    if (!man) { L.still = 0; L.hand = false; L.done = false; if (L.home && !L.go) { L.go = { p: L.home.p, t: L.home.t, k: 0, d: 0.7, p0: camera.position.clone(), t0: ctl.target.clone(), back: true }; } if (L.go && !L.go.back) L.go = null; }
    else {
      man.getWorldPosition(v1); if (!L.pos || v1.distanceTo(L.pos) > 0.04) { L.still = 0; L.pos = v1.clone(); } else L.still += dt;
      if (L.still > 0.7 && !L.home && !L.hand && !L.go && !L.done) {
        var p = v1.clone(), off = camera.position.clone().sub(ctl.target), far = camera.position.distanceTo(p), d = Math.max(6, far * 0.6), yaw = Math.atan2(camera.position.x - p.x, camera.position.z - p.z), el = Math.max(0.3, Math.min(0.75, Math.asin(Math.max(-1, Math.min(1, off.y / off.length()))))), best = null;
        [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2].some(function (a) { var c = new T.Vector3(Math.sin(yaw + a) * Math.cos(el), Math.sin(el), Math.cos(yaw + a) * Math.cos(el)).multiplyScalar(d).add(p); if (clear(scene, p.clone().setY(p.y + 0.35), c)) { best = c; return true; } });
        L.home = { p: camera.position.clone(), t: ctl.target.clone() }; L.done = true; L.hold = 0;
        if (best && d < far * 0.92) L.go = { p: best, t: p.setY(p.y + 0.35), k: 0, d: 1.8, p0: camera.position.clone(), t0: ctl.target.clone() };
      }
    }
    if (man && L.home && !L.go && !L.hand) { L.hold += dt; if (L.hold > 2.6) L.go = { p: L.home.p, t: L.home.t, k: 0, d: 1.8, p0: camera.position.clone(), t0: ctl.target.clone(), back: true }; }   // 잠깐 보여 준 뒤 왜 그랬는지 보이게 전체로 돌아간다
    if (L.hand) L.home = null;
    if (L.go) { var g = L.go; g.k = Math.min(1, g.k + dt / g.d); var e2 = g.k * g.k * (3 - 2 * g.k); camera.position.lerpVectors(g.p0, g.p, e2); ctl.target.lerpVectors(g.t0, g.t, e2); camera.lookAt(ctl.target); if (g.k >= 1) { if (g.back) L.home = null; L.go = null; } }
  }
  // 화면이 그대로면 다시 그리지 않는다 (휴대폰 열과 배터리 줄이기)
  var acc = 0;
  function add(v) { acc = (acc * 31 + v * 1e4) % 4294967291; }
  function mark(scene, camera, R) {
    acc = 7; var e = camera.matrixWorld.elements, i; for (i = 0; i < 16; i++) { add(e[i]); add(camera.projectionMatrix.elements[i]); } add(R.domElement.width); add(R.domElement.height);
    (function walk(o) {
      if (o.visible === false) { add(3); return; }
      var m = o.matrixWorld.elements; add(m[0]); add(m[1]); add(m[2]); add(m[5]); add(m[6]); add(m[10]); add(m[12]); add(m[13]); add(m[14]);
      var g = o.geometry, a = g && g.attributes && g.attributes.position; if (a) { add(a.version || 0); add(g.drawRange.start + (g.drawRange.count === Infinity ? 0 : g.drawRange.count)); add(g.id); } if (o.instanceMatrix) { add(o.instanceMatrix.version); add(o.count); }
      var k = o.material; if (k) { k = Array.isArray(k) ? k[0] : k; add(k.opacity); add(k.version || 0); if (k.color) { add(k.color.r); add(k.color.g); add(k.color.b); } if (k.emissive) { add(k.emissive.r); add(k.emissiveIntensity); } if (k.map) add(k.map.version); if (k.uniforms) add(Math.random()); }
      for (var c = 0; c < o.children.length; c++) walk(o.children[c]);
    })(scene);
    return acc;
  }
  var P = T.WebGLRenderer; if (typeof P !== 'function') return;
  try {
    T.WebGLRenderer = new Proxy(P, { construct: function (t, a, nt) {
      var R = Reflect.construct(t, a, nt), render = R.render, inner = false;
      R.render = function (scene, camera) {
        if (!inner && scene && scene.isScene && !R.getRenderTarget()) {
          inner = true;
          try {
            if (!scene.userData.gpL) setup(scene, camera, R);
            var L = scene.userData.gpL; if (L.n % 20 === 0) { scene.updateMatrixWorld(); sweep(scene, L); } L.n++;
            watch(scene, camera, L, performance.now()); L.sky.position.copy(camera.getWorldPosition(dir)); L.sky.scale.setScalar(Math.min(camera.far * 0.5, 400));
            var now = performance.now(); if (L.sh && L.t && L.n > 60) { L.slow = L.slow * 0.97 + (now - L.t) * 0.03; if (L.n > 260 && L.slow > 55 && !document.hidden && L.sun) { L.sh = false; L.sun.castShadow = false; } } L.t = now;
          } catch (e) { if (window.console) console.warn('gp-sim-look', e); }
          inner = false;
          var L3 = scene.userData.gpL; if (L3 && L3.n > 30) { if (mobile && performance.now() - (L3.at || 0) < 27) return; if (L3.sh) { R.shadowMap.autoUpdate = false; if (L3.n % 2 === 0) R.shadowMap.needsUpdate = true; } }   // 휴대폰은 1초에 30장까지, 그림자는 두 장에 한 번
          try { scene.updateMatrixWorld(); camera.updateMatrixWorld(); var k = mark(scene, camera, R), L2 = scene.userData.gpL; if (L2 && k === L2.k && L2.n > 30 && performance.now() - L2.at < 1000) { L2.skip = (L2.skip || 0) + 1; return; } if (L2) { L2.k = k; L2.at = performance.now(); } } catch (e) {}
        }
        return render.apply(R, arguments);
      };
      return R;
    } });
  } catch (e) {}
})();
