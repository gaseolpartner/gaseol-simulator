/* 가설파트너 3D 화면 분위기 — gp-sim-quality.js 바로 다음에 불러온다
 * 시뮬레이터 코드(계산·움직임·글)는 건드리지 않고, 그리기 직전에 화면만 꾸민다.
 *  1) 낮 현장 하늘과 흙바닥
 *  2) 햇빛 그림자: 물건과 사람이 바닥에 붙어 보이게
 *  3) 쇠와 콘크리트에 하늘빛이 은은하게 비치게
 *  4) 느린 휴대폰·컴퓨터에서는 그림자를 자동으로 끈다
 * 이 파일을 빼면 원래 화면으로 돌아간다.
 */
(function () {
  if (!window.THREE || window.__gpSimLook) return;
  window.__gpSimLook = true;
  var T = window.THREE, mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 600;
  var HOR = '#C9D3DA', GROUND = 0xA79A86;

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // 하늘: 시선 방향에 따라 색이 바뀌는 큰 공
  function sky() {
    var c = canvas(8, 512), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#5F8DB5'); g.addColorStop(0.3, '#8FB2CC'); g.addColorStop(0.47, HOR); g.addColorStop(0.53, HOR); g.addColorStop(0.62, '#A79F92'); g.addColorStop(1, '#8C806E');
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
    for (i = 0; i < 90; i++) { var px = r() * n, py = r() * n, rad = 30 + r() * 90, d = r() < 0.5, a = 0.05 + r() * 0.07; [-n, 0, n].forEach(function (ox) { [-n, 0, n].forEach(function (oy) { var q = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rad); q.addColorStop(0, (d ? 'rgba(90,70,45,' : 'rgba(255,255,255,') + a + ')'); q.addColorStop(1, d ? 'rgba(90,70,45,0)' : 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, n, n); }); }); }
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
    var suns = []; scene.traverse(function (o) { if (o.isHemisphereLight) { o.color.set(0xE6F0F8); o.groundColor.set(0x8F8472); o.intensity = 0.34; } else if (o.isAmbientLight) o.intensity *= 0.3; else if (o.isDirectionalLight) suns.push(o); });
    suns.sort(function (a, b) { return b.intensity - a.intensity; });
    L.sun = suns[0]; suns.slice(1).forEach(function (o) { o.intensity *= 0.4; o.castShadow = false; });
    if (L.sun) { L.sun.color.set(0xFFF1DC); L.sun.intensity = 0.68; L.dir = L.sun.position.clone().sub(L.sun.target.position).normalize(); if (L.dir.y < 0.5) { L.dir.y = 0.5; L.dir.normalize(); } if (!L.sun.target.parent) scene.add(L.sun.target); }
    // 바닥
    var tex = dirt();
    scene.traverse(function (o) {
      if (o.isMesh && isGround(o) && o.material && o.material.color) {
        var p = o.geometry.parameters, w = p.width || p.radius * 2, h = p.height || p.radius * 2; if (o.geometry.type !== 'CircleGeometry' && (p.widthSegments || 1) === 1) { o.geometry = new T.PlaneGeometry(600, 600); w = h = 600; } tex.repeat.set(w / 9, h / 9);
        o.material = new T.MeshStandardMaterial({ color: GROUND, map: tex, roughness: 1, metalness: 0, envMapIntensity: 0.26, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); o.userData.gpGround = 1; o.receiveShadow = true; o.castShadow = false;
      } else if (o.type === 'GridHelper') { [].concat(o.material).forEach(function (m) { m.vertexColors = false; m.color.set(0x6E6352); m.transparent = true; m.opacity = 0.16; m.needsUpdate = true; }); }
    });
    // 하늘빛 반사
    try { var g = new T.PMREMGenerator(R), s2 = new T.Scene(), k = sky(); k.scale.setScalar(10); s2.add(k); scene.environment = g.fromScene(s2, 0, 0.1, 50).texture; g.dispose(); } catch (e) {}
    if (!mobile || (navigator.hardwareConcurrency || 4) >= 4) { R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; L.sh = true; }
  }
  // 새로 생긴 부재에도 그림자를 켜고, 햇빛 그림자 범위를 지금 장면 크기에 맞춘다
  function sweep(scene, L) {
    box.makeEmpty();
    (function walk(o) {
      if (o.visible === false || o.userData.gpLook) return;
      if (o.isMesh && !o.userData.gpGround) {
        var m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!o.userData.gpSh) { o.userData.gpSh = 1; var thin = m && (m.transparent && m.opacity < 0.75 || m.isMeshBasicMaterial || m.isShaderMaterial); o.castShadow = !thin; o.receiveShadow = !thin; if (m && m.isMeshStandardMaterial) { m.envMapIntensity = 0.26; } }
        if (o.castShadow && o.geometry) { if (o.isInstancedMesh) { } else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b1.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (isFinite(b1.min.x) && b1.getSize(siz).length() < 90) box.union(b1); } }
      }
      for (var i = 0; i < o.children.length; i++) walk(o.children[i]);
    })(scene);
    var s = L.sun; if (!s || !L.sh || box.isEmpty()) return;
    box.getCenter(ctr); var r = Math.min(45, Math.max(4, box.getSize(siz).length() / 2 + 1.5));
    if (!L.r || Math.abs(r - L.r) > L.r * 0.12 || ctr.distanceTo(L.c) > L.r * 0.15) {
      L.r = r; L.c = ctr.clone(); s.castShadow = true; s.target.position.copy(ctr); s.position.copy(ctr).addScaledVector(L.dir, r * 2.2); s.target.updateMatrixWorld();
      var c = s.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 0.1; c.far = r * 4.6; c.updateProjectionMatrix(); s.shadow.bias = -0.0004; s.shadow.normalBias = r * 0.0035; s.shadow.radius = 2;
    }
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
            L.sky.position.copy(camera.getWorldPosition(dir)); L.sky.scale.setScalar(Math.min(camera.far * 0.5, 400));
            var now = performance.now(); if (L.sh && L.t && L.n > 60) { L.slow = L.slow * 0.97 + (now - L.t) * 0.03; if (L.n > 260 && L.slow > 55 && !document.hidden && L.sun) { L.sh = false; L.sun.castShadow = false; } } L.t = now;
          } catch (e) { if (window.console) console.warn('gp-sim-look', e); }
          inner = false;
          try { scene.updateMatrixWorld(); camera.updateMatrixWorld(); var k = mark(scene, camera, R), L2 = scene.userData.gpL; if (L2 && k === L2.k && L2.n > 30 && performance.now() - L2.at < 1000) { L2.skip = (L2.skip || 0) + 1; return; } if (L2) { L2.k = k; L2.at = performance.now(); } } catch (e) {}
        }
        return render.apply(R, arguments);
      };
      return R;
    } });
  } catch (e) {}
})();
