/* 가설파트너 설치 교육 화면 꾸미기 — 설치 교육 6개에서 gp-sim-look.js 바로 다음에 불러온다
 * 설치 순서·설명·치수·부재 개수는 각 화면의 코드가 정한 그대로 두고, 그리기 직전에 모양만 실제 부재에 가깝게 바꾼다.
 *  1) 작업발판·받침판·바퀴·망처럼 상자로 그리던 부재를 같은 크기의 실제 모양으로 바꾼다 (부재 하나는 그대로 하나)
 *  2) 클램프, 쐐기, 걸침고리, 창틀처럼 작은 부속을 따로 붙인다 (부재 정보와 부재 개수에는 들어가지 않는다)
 *  3) 크기를 가늠할 수 있게 작업자를 세운다
 * 이 파일을 빼면 부속 없이 원래 부재만 나온다.
 */
(function () {
  if (!window.THREE || !window.GPM || window.__gpSimEdu) return;
  window.__gpSimEdu = true;
  var T = window.THREE, me = document.currentScript, page = me && me.getAttribute('data-p'), UP = new T.Vector3(0, 1, 0), X = new T.Vector3(1, 0, 0), Z = new T.Vector3(0, 0, 1);
  // 휴대폰: 누르는 자리는 높이 44 그대로 두고, 보이는 막대는 얇게 그려 위의 글자를 가리지 않게 한다
  (function () { var c = document.createElement('style'); c.textContent = '@media(max-width:820px){#controls input[type=range]{background:linear-gradient(#333,#333) center/100% 6px no-repeat}}'; document.head.appendChild(c); })();
  function G(n) { try { return (0, eval)(n); } catch (e) { return undefined; } }
  function std(c, r, m, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o || {})); }
  function canvas(w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; }
  function tex(c, wrap) { var t = new T.CanvasTexture(c); if (wrap !== false) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }

  // ---------- 재료 ----------
  var holes = tex(canvas(128, 128, function (x) { // 강재 발판 윗면: 20cm x 20cm
    x.fillStyle = '#D3D7DA'; x.fillRect(0, 0, 128, 128); for (var i = 0; i < 260; i++) { x.fillStyle = 'rgba(' + (i % 2 ? '255,255,255' : '90,84,74') + ',.07)'; x.fillRect(i * 37 % 128, i * 53 % 128, 9, 3); }
    for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) { var u = 16 + a * 32, v = 16 + b * 32, r = (a + b) % 2 ? 7 : 4; x.fillStyle = '#F1F3F4'; x.beginPath(); x.arc(u - 1, v - 1, r + 3, 0, 7); x.fill(); x.fillStyle = '#8C9197'; x.beginPath(); x.arc(u + 1, v + 1, r + 2, 0, 7); x.fill(); x.fillStyle = '#2C3034'; x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); }
  }));
  var ply = tex(canvas(512, 512, function (x) { // 거푸집 합판: 1.2m x 1.2m, 옅은 나뭇결
    x.fillStyle = '#C79F66'; x.fillRect(0, 0, 512, 512); var s = 7, i; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (i = 0; i < 420; i++) { x.fillStyle = (r() > 0.5 ? 'rgba(96,62,28,' : 'rgba(240,210,160,') + (0.03 + r() * 0.07) + ')'; x.fillRect(r() * 512, r() * 512 - 90, 0.8 + r() * 3, 90 + r() * 300); }
    for (i = 0; i < 9; i++) { x.strokeStyle = 'rgba(92,58,26,.16)'; x.lineWidth = 1.6; var u = r() * 512, v = r() * 512; for (var k = 1; k < 5; k++) { x.beginPath(); x.ellipse(u, v, k * 5, k * 26, 0, 0, 7); x.stroke(); } }
    x.fillStyle = 'rgba(60,38,18,.5)'; x.fillRect(0, 0, 2, 512);
  }));
  function netTex(bg, ln) { return tex(canvas(128, 128, function (x) { x.clearRect(0, 0, 128, 128); x.fillStyle = 'rgba(255,255,255,' + bg + ')'; x.fillRect(0, 0, 128, 128); x.strokeStyle = 'rgba(255,255,255,' + (ln || 0.95) + ')'; x.lineWidth = 5; for (var i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 128); x.moveTo(0, i * 32); x.lineTo(128, i * 32); x.stroke(); } })); }
  var M = {
    zinc: std(0xC2C8CE, 0.42, 0.75), zinc2: std(0xA7AEB6, 0.5, 0.7), deck: std(0xFFFFFF, 0.5, 0.45, { map: holes }), dark: std(0x2A2E33, 0.6, 0.3), rub: std(0x1A1B1D, 0.92, 0), red: std(0xB8352B, 0.5, 0.2), alu: std(0xE3E6E8, 0.45, 0.2),
    glass: std(0x5F7F94, 0.08, 0.45, { userData: { gpK: 'glass' } }), line: std(0x6A6E72, 0.95, 0), blue: std(0x3D6CB0, 0.5, 0.2), yel: std(0xE8B020, 0.5, 0.15), rope: std(0xE9E4D4, 0.95, 0), wood: std(0xB58B57, 0.9, 0), ply: std(0xFFFFFF, 0.72, 0, { map: ply })
  };

  // ---------- 도형 ----------
  function one(f) { var g = new T.Group(), k = window.GPM.kit(g); f(k); k.done(); return g.children.map(function (m) { return [m.geometry, m.material]; }); }   // 부속 한 벌 (재료마다 도형 하나)
  function solo(f) { return one(function (k) { f(k, M.zinc); })[0][0]; }
  function uvm(g, s) { // 무늬를 실제 크기로: 1장이 s미터
    g = g.index ? g.toNonIndexed() : g; var p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2), i; for (i = 0; i < p.count; i++) { var ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); u[i * 2] = (ax > 0.7 ? p.getZ(i) : p.getX(i)) / s; u[i * 2 + 1] = (ay > 0.7 ? p.getZ(i) : p.getY(i)) / s; }
    g.setAttribute('uv', new T.BufferAttribute(u, 2)); return g;
  }
  // 작업발판 한 장을 폭 40cm쯤의 강재 발판 여러 장으로 (바깥 크기는 그대로). lz: 길이가 z 방향
  function planks(w, h, d, along) {
    var L = along === 'z' ? d : w, B = along === 'z' ? w : d, n = Math.max(1, Math.round(B / 0.41)), b = B / n, g = solo(function (k, m) {
      for (var i = 0; i < n; i++) { var c = -B / 2 + b * (i + 0.5), e = b - 0.012, t = Math.min(0.012, h * 0.35); function bx(l, y, q, ly, oy, oc) { if (along === 'z') k.box(q, ly, l, m, oc, oy, 0); else k.box(l, ly, q, m, 0, oy, oc); }
        bx(L, 0, e, t, h / 2 - t / 2, c); bx(L, 0, 0.008, h, 0, c - e / 2 + 0.004); bx(L, 0, 0.008, h, 0, c + e / 2 - 0.004); }
      if (along === 'z') { k.box(0.002, 0.002, 0.002, m, -w / 2 + 0.001, 0, 0); k.box(0.002, 0.002, 0.002, m, w / 2 - 0.001, 0, 0); } else { k.box(0.002, 0.002, 0.002, m, 0, 0, -d / 2 + 0.001); k.box(0.002, 0.002, 0.002, m, 0, 0, d / 2 - 0.001); }
    }); g = uvm(g, 0.2); g.gpN = n; g.gpB = b; g.gpL = L; return g;
  }
  function jackBase(s, h) { return solo(function (k, m) { k.box(s, h * 0.2, s, m, 0, -h * 0.4, 0); k.cyl(s * 0.2, h * 0.8, m, 0, h * 0.1, 0, 'y', 16); for (var i = 0; i < 4; i++) { var a = i * Math.PI / 2; k.box(s * 0.28, h * 0.5, s * 0.05, m, Math.cos(a) * s * 0.3, -h * 0.1, Math.sin(a) * s * 0.3, 0, -a, 0); } }); }
  function chan(L, s) { return solo(function (k, m) { k.box(L, s, s * 0.14, m, 0, 0, -s * 0.43); k.box(L, s * 0.16, s, m, 0, s * 0.42, 0); k.box(L, s * 0.16, s, m, 0, -s * 0.42, 0); }); }   // ㄷ형강 (길이 x)
  function hbeam(w, h, L) { return solo(function (k, m) { k.box(w, h * 0.07, L, m, 0, h * 0.465, 0); k.box(w, h * 0.07, L, m, 0, -h * 0.465, 0); k.box(w * 0.12, h * 0.9, L, m, 0, 0, 0); }); }
  function tyre(r, w) { return solo(function (k, m) { k.cyl(r, w * 0.7, m, 0, 0, 0, 'y', 28); k.cyl(r * 0.93, w, m, 0, 0, 0, 'y', 28); }); }
  function rim(w, h, d, t) { return solo(function (k, m) { k.box(w, h, t, m, 0, 0, d / 2 - t / 2); k.box(w, h, t, m, 0, 0, -d / 2 + t / 2); k.box(t, h, d - 2 * t, m, w / 2 - t / 2, 0, 0); k.box(t, h, d - 2 * t, m, -w / 2 + t / 2, 0, 0); }); }   // 가운데가 뚫린 테두리
  function holed(L, h, D, hx, hz, hl, hw) { // 네모 구멍이 뚫린 슬래브
    var x0 = -L / 2, x1 = L / 2, z0 = -D / 2, z1 = D / 2, a = hx - hl / 2, b = hx + hl / 2, c = hz - hw / 2, e = hz + hw / 2; return solo(function (k, m) { function q(p, r, s, t) { k.box(r - p, h, t - s, m, (p + r) / 2, 0, (s + t) / 2); } q(x0, a, z0, z1); q(b, x1, z0, z1); q(a, b, z0, c); q(a, b, e, z1); });
  }
  function ladderGeo(w, h, d) { return solo(function (k, m) { var r = d / 2; k.box(0.05, h, d, m, -w / 2 + 0.025, 0, 0); k.box(0.05, h, d, m, w / 2 - 0.025, 0, 0); for (var y = -h / 2 + 0.2; y < h / 2; y += 0.3) k.cyl(Math.min(0.016, r), w - 0.06, m, 0, y, 0, 'x', 10); }); }

  // 부속 (원점 기준: 기둥은 y, 붙는 부재는 x)
  var S = {
    clamp: one(function (k) { k.cyl(0.034, 0.06, M.zinc2, 0, 0, 0, 'y', 14); k.cyl(0.034, 0.066, M.zinc2, 0, 0, 0, 'x', 14); k.box(0.03, 0.05, 0.02, M.zinc2, 0, 0, 0.04); k.cyl(0.008, 0.075, M.zinc, 0.022, 0, 0.045, 'y', 8); k.cyl(0.014, 0.014, M.zinc, 0.022, 0.03, 0.045, 'y', 6); }),
    swivel: one(function (k) { k.cyl(0.032, 0.05, M.zinc2, 0, 0, 0, 'y', 12); k.cyl(0.012, 0.09, M.zinc, 0, 0, 0, 'z', 8); k.cyl(0.02, 0.014, M.zinc, 0, 0, 0.04, 'z', 6); }),
    disc: one(function (k) { k.cyl(0.062, 0.01, M.zinc2, 0, 0, 0, 'y', 20); k.cyl(0.033, 0.05, M.zinc2, 0, 0, 0, 'y', 16); }),
    wedge: one(function (k) { k.box(0.055, 0.052, 0.034, M.zinc, 0.058, 0, 0); k.box(0.026, 0.1, 0.008, M.zinc2, 0.052, 0.012, 0, 0, 0, 0.08); }),
    foot: one(function (k) { k.box(0.15, 0.01, 0.15, M.zinc2, 0, 0.005, 0); k.cyl(0.018, 0.3, M.zinc, 0, 0.15, 0, 'y', 12); k.cyl(0.04, 0.03, M.zinc2, 0, 0.1, 0, 'y', 12); k.box(0.16, 0.016, 0.02, M.zinc2, 0, 0.1, 0); }),
    hook: one(function (k) { k.box(0.05, 0.012, 0.045, M.zinc2, 0.018, 0.012, 0); k.box(0.012, 0.045, 0.045, M.zinc2, 0.043, -0.006, 0); }),
    plate: one(function (k) { k.box(0.01, 0.12, 0.12, M.zinc2, 0, 0, 0); [[-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (q) { k.cyl(0.009, 0.022, M.zinc, 0.01, q[0] * 0.042, q[1] * 0.042, 'x', 6); }); }),
    small: one(function (k) { k.cyl(0.027, 0.045, M.zinc2, 0, 0, 0, 'y', 12); k.cyl(0.027, 0.045, M.zinc2, 0, 0, 0, 'x', 12); k.cyl(0.006, 0.06, M.zinc, 0, 0, 0.03, 'y', 6); })
  };

  // ---------- 붙이기 ----------
  function Deco(scene, src) { this.g = new T.Group(); this.g.userData.gpDeco = 1; this.src = src; this.q = new Map(); scene.add(this.g); }
  Deco.prototype = {
    at: function (set, p, q, s) { if (!this.q.has(set)) this.q.set(set, []); this.q.get(set).push(new T.Matrix4().compose(p, q || new T.Quaternion(), s || new T.Vector3(1, 1, 1))); return this; },
    kit: function (f) { var k = window.GPM.kit(this.g); f(k); k.done(); return this; },
    end: function () { var g = this.g; this.q.forEach(function (ms, set) { set.forEach(function (e) { var I = new T.InstancedMesh(e[0], e[1], ms.length); ms.forEach(function (m, i) { I.setMatrixAt(i, m); }); I.frustumCulled = false; g.add(I); }); }); g.traverse(function (o) { o.raycast = function () {}; }); this.q.clear(); return this; },
    sync: function () { var s = this.src; this.g.visible = !!(s && s.parent && s.visible && (!this.more || this.more())); },
    drop: function () { var g = this.g; if (g.parent) g.parent.remove(g); g.traverse(function (o) { if (o.isInstancedMesh) o.dispose(); }); }
  };
  function axes(y, x) { var z = new T.Vector3().crossVectors(x, y).normalize(), yy = new T.Vector3().crossVectors(z, x).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x.clone().normalize(), yy, z)); }
  function seg(m) { // 강관의 두 끝
    var p = m.geometry.parameters, L = (p && p.height || 0), a = UP.clone().applyQuaternion(m.quaternion); return { m: m, a: m.position.clone().addScaledVector(a, -L / 2), b: m.position.clone().addScaledVector(a, L / 2), d: a, L: L, r: p ? p.radiusTop : 0 };
  }
  function cyl(g, f) { return g ? g.children.filter(function (m) { return m.isMesh && m.geometry.type === 'CylinderGeometry' && (!f || f(m.geometry.parameters, m)); }) : []; }
  function boxes(g, f) { return g ? g.children.filter(function (m) { var p = m.geometry && m.geometry.parameters; return m.isMesh && m.geometry.type === 'BoxGeometry' && (!f || f(p, m)); }) : []; }
  function vert(s) { return Math.abs(s.d.y) > 0.99; } function level(s) { return Math.abs(s.d.y) < 0.01; }
  function shared(list, key, make) { var c = {}; list.forEach(function (m) { var k = key(m.geometry.parameters, m); m.geometry = c[k] || (c[k] = make(m.geometry.parameters, m)); }); }
  function mat(m, nm) { m.material = nm; return m; }
  function tint(m, o) { var a = m.material; return std(a.color.getHex(), o && o.r || a.roughness || 0.5, o && o.m != null ? o.m : a.metalness || 0, o && o.x); }
  // 강재 발판으로 바꾸고 양 끝에 걸침고리를 단다
  function decks(D, list, along, keep, hooks) {
    var tm = {}; list.forEach(function (m) { var p = m.geometry.parameters, k = [p.width, p.height, p.depth].join(), hx = m.material.color.getHex(), dm = keep ? tm[hx] || (tm[hx] = std(hx, 0.5, 0.35, { map: holes })) : M.deck; m.geometry = decks[k + along] || (decks[k + along] = planks(p.width, p.height, p.depth, along)); m.material = dm; if (hooks === false) return;
      var g = m.geometry, n = g.gpN, b = g.gpB; for (var i = 0; i < n; i++) [-1, 1].forEach(function (e) { [-0.28, 0.28].forEach(function (o) { var c = -b * n / 2 + b * (i + 0.5) + o * b, v = along === 'z' ? new T.Vector3(c, 0, e * g.gpL / 2) : new T.Vector3(e * g.gpL / 2, 0, c); D.at(S.hook, v.add(m.position), new T.Quaternion().setFromAxisAngle(UP, along === 'z' ? -e * Math.PI / 2 : e < 0 ? Math.PI : 0)); }); });
    });
  }
  // 기둥과 가로대가 만나는 자리
  function nodes(posts, bars, f) { var seen = {}; bars.forEach(function (h) { var L = h.b.clone().sub(h.a), len = L.length() || 1; posts.forEach(function (p) { var y = h.a.y; if (y < p.a.y - 0.06 || y > p.b.y + 0.06) return; var t = ((p.a.x - h.a.x) * L.x + (p.a.z - h.a.z) * L.z) / (len * len); if (t < -0.02 || t > 1.02) return; var dx = h.a.x + L.x * t - p.a.x, dz = h.a.z + L.z * t - p.a.z; if (dx * dx + dz * dz > 0.004) return; var v = new T.Vector3(p.a.x, y, p.a.z), k = [v.x.toFixed(2), v.y.toFixed(2), v.z.toFixed(2)].join(), d = L.clone().normalize(); f(v, d, t * len > 0.08, (1 - t) * len > 0.08, seen[k]); seen[k] = 1; }); }); }
  function wedges(D, posts, bars, s) { var sc = new T.Vector3(s || 1, s || 1, s || 1); nodes(posts, bars, function (v, d, back, fwd, old) { if (!old) D.at(S.disc, v, null, sc); if (fwd) D.at(S.wedge, v, axes(UP, d), sc); if (back) D.at(S.wedge, v, axes(UP, d.clone().negate()), sc); }); }
  function pins(D, bars, set, s) { bars.forEach(function (h) { [h.a, h.b].forEach(function (p) { D.at(set, p, axes(h.d, Math.abs(h.d.z) > 0.9 ? X : new T.Vector3().crossVectors(h.d, Z).normalize()), new T.Vector3(s || 1, s || 1, s || 1)); }); }); }
  function feet(D, posts, s) { var seen = {}; posts.forEach(function (p) { var k = p.a.x.toFixed(2) + p.a.z.toFixed(2); if (p.a.y < 0.05 && !seen[k]) { seen[k] = 1; D.at(S.foot, new T.Vector3(p.a.x, 0, p.a.z), null, new T.Vector3(s || 1, s || 1, s || 1)); } }); }
  // 망: 그물 무늬와 테두리 줄
  var NET = {};
  function net(m, bg, ln) { var p = m.geometry.parameters, hx = m.material.color.getHex(); m.material = NET[hx] || (NET[hx] = std(hx, 0.95, 0, { map: netTex(bg, ln), transparent: true, side: T.DoubleSide, depthWrite: false })); m.geometry = uvm(new T.PlaneGeometry(p.width, p.height), 0.2); m.castShadow = false; m.receiveShadow = true; m.userData.gpSh = 1; return p; }

  // ---------- 작업자 ----------
  var men = [];
  function man(scene, o) { if (!window.GPW) return null; var P = window.GPW.person(o || {}); scene.add(P.g); men.push(P); return P; }
  function stand(P, x, y, z, ry, pose) { P.g.position.set(x, y, z); P.g.rotation.y = ry; P.aL.rotation.x = 0.06; P.aR.rotation.x = pose === 'point' ? -1.9 : -0.08; }

  // ---------- 화면마다 ----------
  var PAGE = {
    double: { groups: ['buildingGroup', 'postGroup', 'ledgerGroup', 'transomGroup', 'platformGroup', 'railGroup', 'braceGroup', 'tieGroup'], build: function (D, g) {
      var ps = cyl(g.postGroup).map(seg), bays = parseInt(document.getElementById('bays').value), top = ps.length ? ps[0].b.y : 0;
      shared(boxes(g.postGroup), function () { return 'j'; }, function (p) { return jackBase(p.width, p.height); });
      nodes(ps, cyl(g.ledgerGroup).map(seg), function (v, d, a, b, old) { if (!old) D.ledgerGroup.at(S.clamp, v, axes(UP, X)); });
      nodes(ps, cyl(g.transomGroup).map(seg), function (v, d, a, b, old) { if (!old) D.transomGroup.at(S.clamp, v.clone().setY(v.y - 0.055), axes(UP, Z)); });
      decks(D.platformGroup, boxes(g.platformGroup), 'x');
      pins(D.braceGroup, cyl(g.braceGroup).map(seg), S.swivel); cyl(g.braceGroup).forEach(function (m, i) { if (i % 2) D.braceGroup.at(S.swivel, m.position.clone(), m.quaternion.clone()); });
      cyl(g.tieGroup).map(seg).forEach(function (s) { var w = s.a.z < s.b.z ? s.a : s.b; D.tieGroup.at(S.plate, new T.Vector3(w.x, w.y, -0.295), axes(UP, Z)); D.tieGroup.at(S.clamp, new T.Vector3(w.x, w.y + 0.055, 0), axes(UP, Z)); });
      var rs = cyl(g.railGroup).map(seg); nodes(rs.filter(vert), rs.filter(level), function (v, d, a, b, old) { if (!old) D.railGroup.at(S.small, v, axes(UP, d)); });
      var wall = boxes(g.buildingGroup, function (p) { return p.depth > 0.3; }), win = boxes(g.buildingGroup, function (p) { return p.depth < 0.1; });
      wall.forEach(function (m) { var p = m.geometry.parameters, w = p.width, h = p.height, z = m.position.z + p.depth / 2; m.material = std(0x9BA1A6, 0.95, 0); D.buildingGroup.kit(function (k) { k.box(w + 0.08, 0.14, p.depth + 0.08, M.alu, 0, h - 0.07, m.position.z); for (var y = 3.4; y < h - 0.6; y += 3.4) k.box(w, 0.016, 0.006, M.line, 0, y - 0.1, z); }); });
      if (win.length) { var q = win[0].geometry.parameters, W = q.width, H = q.height, fr = one(function (k) { [[W + 0.1, 0.05, 0, H / 2 + 0.025], [W + 0.1, 0.05, 0, -H / 2 - 0.025], [0.05, H, W / 2 + 0.025, 0], [0.05, H, -W / 2 - 0.025, 0], [0.04, H, 0, 0]].forEach(function (e) { k.box(e[0], e[1], 0.06, M.alu, e[2], e[3], 0.012); }); k.box(W + 0.2, 0.03, 0.12, M.alu, 0, -H / 2 - 0.065, 0.03); }); win.forEach(function (m) { m.material = M.glass; D.buildingGroup.at(fr, m.position); }); }
      var e = bays * 0.9145; stand(men[0], e * 0.35, 0, 3.1, Math.PI - 0.2, 'point'); stand(men[1], -e * 0.3, top + 0.04, 0.62, 0.5, 'hold');
    }, men: [{}, { harness: true }], on: { 1: ['platformGroup', 'railGroup'] } },

    mobile: { groups: ['frameGroup', 'casterGroup', 'outriggerGroup', 'ladderGroup', 'railGroup', 'braceGroup', 'platformGroup'], build: function (D, g) {
      var fs = cyl(g.frameGroup).map(seg), ps = fs.filter(vert), ring = one(function (k) { k.cyl(0.03, 0.045, M.blue, 0, 0, 0, 'y', 14); k.cyl(0.028, 0.02, M.blue, 0.03, 0, 0, 'x', 12); });
      nodes(ps, fs.filter(level), function (v, d, a, b) { D.frameGroup.at(ring, v, axes(UP, b ? d : d.clone().negate())); });
      cyl(g.casterGroup).forEach(function (m) { var p = m.geometry.parameters, r = p.radiusTop, w = p.height; m.geometry = tyre.c || (tyre.c = tyre(r, w)); if (!S.cast) S.cast = one(function (k) { k.cyl(r * 0.55, w + 0.006, M.zinc, 0, 0, 0, 'z', 20); k.cyl(r * 0.18, w + 0.07, M.zinc2, 0, 0, 0, 'z', 10); [-1, 1].forEach(function (s) { k.box(0.045, r * 1.35, 0.006, M.zinc2, 0, r * 0.55, s * (w / 2 + 0.014)); }); k.box(0.06, 0.008, w + 0.04, M.zinc2, 0, r * 1.2, 0); k.cyl(0.02, 0.09, M.zinc2, 0, r * 1.6, 0, 'y', 12); k.box(0.1, 0.01, 0.05, M.red, 0.085, r * 0.95, 0, 0, 0, -0.4); }); D.casterGroup.at(S.cast, m.position, new T.Quaternion().setFromAxisAngle(UP, m.position.x < 0 ? Math.PI : 0)); });
      decks(D.platformGroup, boxes(g.platformGroup, function (p) { return p.width > 1; }), 'x');
      boxes(g.platformGroup, function (p) { return p.width < 1; }).forEach(function (m) { var v = m.position; m.material = std(0x9AA1A8, 0.55, 0.5); D.platformGroup.kit(function (k) { k.box(0.1, 0.012, 0.03, M.red, v.x + 0.18, v.y + 0.012, v.z); [-0.15, 0.15].forEach(function (z) { k.cyl(0.01, 0.06, M.zinc2, v.x - 0.25, v.y + 0.008, v.z + z, 'z', 8); }); }); });
      pins(D.braceGroup, cyl(g.braceGroup).map(seg), S.swivel, 0.8); cyl(g.braceGroup).forEach(function (m, i) { if (i % 2) D.braceGroup.at(S.swivel, m.position.clone(), m.quaternion.clone(), new T.Vector3(0.7, 0.7, 0.7)); });
      cyl(g.outriggerGroup).forEach(function (m) { var s = seg(m); if (s.L > 0.3) { var hi = s.a.y > s.b.y ? s.a : s.b; var c = ps.length ? ps.reduce(function (q, p) { return Math.hypot(p.a.x - hi.x, p.a.z - hi.z) < Math.hypot(q.a.x - hi.x, q.a.z - hi.z) ? p : q; }) : null; if (c) D.outriggerGroup.at(S.clamp, new T.Vector3(c.a.x, hi.y - 0.06, c.a.z), axes(UP, new T.Vector3(Math.sign(c.a.x), 0, Math.sign(c.a.z)))); } else D.outriggerGroup.kit(function (k) { k.cyl(0.1, 0.014, M.rub, m.position.x, Math.max(0.007, m.position.y - 0.022), m.position.z, 'y', 20); }); });
      var ls = cyl(g.ladderGroup).map(seg).filter(vert); ls.forEach(function (s) { D.ladderGroup.kit(function (k) { [0.3, 0.5, 0.95].forEach(function (f) { var y = s.a.y + s.L * f; k.rod([s.a.x, y, s.a.z], [s.a.x + 0.12, y, s.a.z], 0.01, M.zinc2); }); k.box(0.05, 0.03, 0.05, M.rub, s.a.x, s.a.y + 0.015, s.a.z); }); });
      var rs = cyl(g.railGroup).map(seg); nodes(rs.filter(vert), rs.filter(level), function (v, d, a, b, old) { if (!old) D.railGroup.at(S.small, v, axes(UP, d), new T.Vector3(0.85, 0.85, 0.85)); });
      stand(men[0], 2.9, 0, 0.5, -Math.PI / 2, 'point');
    }, men: [{}] },

    gang: { groups: ['wallGroup', 'panelGroup', 'walerGroup', 'upperGroup', 'lowerGroup', 'railGroup', 'liftGroup'], build: function (D, g) {
      var bays = parseInt(document.getElementById('bays').value), lifts = parseInt(document.getElementById('lifts').value), W = bays * 1.2, H = lifts * 1.2, z1 = 0.158, i, k2;
      var ply = boxes(g.panelGroup, function (p) { return p.width > 1 && p.height > 1; }); ply.forEach(function (m) { m.material = M.ply; m.geometry = uvm(m.geometry, 1.2); });
      if (ply.length) D.panelGroup.kit(function (k) { for (var y = 0.3; y < H - 0.1; y += 0.3) k.box(W - 0.02, 0.045, 0.05, M.blue, 0, y, 0.064); });
      var hole = one(function (k) { k.cyl(0.022, 0.006, M.dark, 0, 0, 0, 'z', 14); });
      if (g.wallGroup.children.length) { D.wallGroup.kit(function (k) { [-0.0195, -0.4205].forEach(function (z) { for (var q = 0; q <= bays; q++) k.box(0.007, H + 0.5, 0.002, M.line, q * 1.2 - W / 2, H / 2, z); for (var r = 1; r <= lifts; r++) k.box(W + 1.2, 0.007, 0.002, M.line, 0, r * 1.2, z); }); for (var x = -W / 2 - 0.3; x <= W / 2 + 0.31; x += 0.2) [-0.32, -0.12].forEach(function (z) { k.cyl(0.008, 0.55, std.rb || (std.rb = std(0x7A4A30, 0.9, 0.2)), x, H + 0.25 + 0.27, z, 'y', 6); }); }); for (i = 0; i < bays; i++) for (k2 = 1; k2 <= lifts; k2++) [-0.019, -0.421].forEach(function (z) { D.wallGroup.at(hole, new T.Vector3(i * 1.2 + 0.6 - W / 2, (k2 - 0.5) * 1.2, z)); }); }
      shared(boxes(g.walerGroup), function (p, m) { return p.width; }, function (p) { return chan(p.width, p.height); });
      var tie = one(function (k) { k.cyl(0.0125, 0.12, M.zinc2, 0, 0, 0.12, 'z', 10); k.box(0.12, 0.12, 0.01, M.zinc2, 0, 0, 0.112); k.cyl(0.024, 0.03, M.zinc, 0, 0, 0.132, 'z', 6); k.box(0.09, 0.02, 0.018, M.zinc, 0, 0, 0.136); }); cyl(g.walerGroup).forEach(function (m) { D.walerGroup.at(tie, new T.Vector3(m.position.x, m.position.y, m.position.z + 0.1)); });
      [['upperGroup', H + 0.05], ['lowerGroup', 0.4]].forEach(function (u) { var b = boxes(g[u[0]]); if (!b.length) return; decks(D[u[0]], b, 'x', false, false); D[u[0]].kit(function (k) { k.box(W + 0.4, 0.06, 0.03, M.blue, 0, u[1] - 0.05, z1 + 0.885); for (var x = -W / 2; x <= W / 2 + 0.01; x += 1.2) { k.box(0.05, 0.06, 0.9, M.blue, x, u[1] - 0.05, z1 + 0.45); k.box(0.05, 0.76, 0.05, M.blue, x, u[1] - 0.38, z1 + 0.025); } }); });
      var rs = cyl(g.railGroup).map(seg); nodes(rs.filter(vert), rs.filter(level), function (v, d, a, b, old) { if (!old) D.railGroup.at(S.small, v, axes(UP, d)); });
      g.liftGroup.children.forEach(function (m) { if (m.geometry.type === 'TorusGeometry') D.liftGroup.kit(function (k) { k.box(0.02, 0.16, 0.13, M.red, m.position.x, m.position.y - 0.17, m.position.z); k.box(0.16, 0.014, 0.12, M.red, m.position.x, m.position.y - 0.25, m.position.z); }); });
      stand(men[0], W / 2 + 1.7, 0, 1.9, -2.1, 'point'); stand(men[1], -W * 0.22, H + 0.07, z1 + 0.5, 0.6, 'hold');
    }, men: [{}, { harness: true }], on: { 1: ['upperGroup', 'railGroup'] } },

    safety: { groups: ['slabGroup', 'openingGroup', 'railGroup', 'netGroup', 'vnetGroup', 'coverGroup'], build: function (D, g) {
      var slab = boxes(g.slabGroup, function (p) { return p.width > 1; })[0], f = boxes(g.openingGroup, function (p) { return p.height > 0.04; })[0], L = slab.geometry.parameters.width, dep = slab.geometry.parameters.depth, top = slab.position.y + slab.geometry.parameters.height / 2;
      if (f) { var q = f.geometry.parameters; slab.geometry = holed(L, slab.geometry.parameters.height, dep, f.position.x, f.position.z, q.width - 0.1, q.depth - 0.1); f.geometry = rim(q.width, q.height, q.depth, 0.05); }
      boxes(g.openingGroup, function (p) { return p.height < 0.04; }).forEach(function (m) { m.material = std(0x000000, 1, 0, { transparent: true, opacity: 0, depthWrite: false }); m.userData.gpSh = 1; m.castShadow = false; });   // 덮개를 치우면 실제로 뚫린 구멍이 보인다
      D.slabGroup.kit(function (k) { k.box(L + 0.004, 0.012, dep + 0.004, M.line, 0, top - 0.14, 0); boxes(g.slabGroup, function (p) { return p.width < 1; }).forEach(function (m) { var p = m.geometry.parameters; [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { for (var n = 0; n < 1; n++) k.cyl(0.011, 0.7, std.rb || (std.rb = std(0x7A4A30, 0.9, 0.2)), m.position.x + a * 0.14, top + 0.33, m.position.z + b * 0.14, 'y', 7); }); }); }); });
      var cv = boxes(g.coverGroup, function (p) { return p.depth > 0.5; })[0]; if (cv) { if (!S.cover) S.cover = tex(canvas(512, 512, function (x) { x.fillStyle = '#F2C21A'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#1B1B1B'; for (var i = -1; i < 9; i++) { [0, 448].forEach(function (y) { x.beginPath(); x.moveTo(i * 72, y); x.lineTo(i * 72 + 36, y); x.lineTo(i * 72 + 84, y + 64); x.lineTo(i * 72 + 48, y + 64); x.fill(); }); } x.textAlign = 'center'; x.font = '900 104px Pretendard,"Malgun Gothic",sans-serif'; x.fillText('추락주의', 256, 232); x.font = '800 54px Pretendard,"Malgun Gothic",sans-serif'; x.fillText('개구부 덮개', 256, 330); x.fillText('치우지 마세요', 256, 398); }), false); mat(cv, std(0xFFFFFF, 0.7, 0.05, { map: S.cover })); boxes(g.coverGroup, function (p) { return p.depth < 0.5; }).forEach(function (m) { m.material = std(0x222222, 1, 0, { transparent: true, opacity: 0, depthWrite: false }); m.userData.gpSh = 1; m.castShadow = false; }); D.coverGroup.kit(function (k) { var v = cv.position; [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { k.cyl(0.016, 0.02, M.zinc, v.x + a * 0.54, v.y + 0.024, v.z + b * 0.54, 'y', 6); }); }); }); cv.position.y += 0.012; }
      var rs = cyl(g.railGroup).map(seg); nodes(rs.filter(vert), rs.filter(level), function (v, d, a, b, old) { if (!old) D.railGroup.at(S.small, v, axes(UP, d)); }); rs.filter(vert).forEach(function (s) { D.railGroup.at(S.plate, s.a.clone().setY(top + 0.006), axes(X, UP), new T.Vector3(1, 0.9, 0.9)); });
      ['netGroup', 'vnetGroup'].forEach(function (n) { g[n].children.forEach(function (c) { if (!c.isGroup) return; c.children.forEach(function (m) { if (m.isLineSegments) { m.material.visible = false; return; } var p = net(m, n === 'netGroup' ? 0.24 : 0.14, n === 'netGroup' ? 0.95 : 0.7), q = c.quaternion, o = c.position, pt = function (x, y) { var v = new T.Vector3(x, y, 0).applyQuaternion(q).add(o); return [v.x, v.y, v.z]; }, w = p.width / 2, h = p.height / 2; D[n].kit(function (k) { k.line([pt(-w, -h), pt(w, -h), pt(w, h), pt(-w, h), pt(-w, -h)], n === 'netGroup' ? 0.014 : 0.008, M.rope); if (n === 'netGroup') k.rod(pt(-w, h), pt(w, h), 0.024, M.zinc); }); }); }); cyl(g[n]).map(seg).forEach(function (s) { var lo = s.a.y < s.b.y ? s.a : s.b, hi = lo === s.a ? s.b : s.a; D[n].at(S.plate, new T.Vector3(lo.x, lo.y, dep / 2 + 0.005), axes(UP, Z)); D[n].at(S.clamp, hi, axes(UP, X)); }); });
      stand(men[0], L * 0.2, top, 0.4, 0.3, 'hold'); stand(men[1], -L / 2 - 1.6, 0, 2.4, 1.9, 'point');
    }, men: [{ harness: true }, {}], on: { 0: ['railGroup'] } },

    tower: { groups: ['scaffoldGroup', 'stairsGroup', 'platformsGroup', 'railsGroup', 'braceGroup'], build: function (D, g) {
      var fs = cyl(g.scaffoldGroup).map(seg), ps = fs.filter(vert); wedges(D.scaffoldGroup, ps, fs.filter(level)); feet(D.scaffoldGroup, ps, 0.9);
      pins(D.braceGroup, cyl(g.braceGroup).map(seg), S.swivel, 0.9); decks(D.platformsGroup, boxes(g.platformsGroup), 'x');
      var tr = boxes(g.stairsGroup, function (p) { return p.height > 0.02; }); shared(tr, function () { return 't'; }, function (p) { var w = p.width, h = p.height, d = p.depth; return uvm(solo(function (k, m) { k.box(w, 0.006, d, m, 0, h / 2 - 0.003, 0); k.box(0.006, h, d, m, w / 2 - 0.003, 0, 0); k.box(0.006, h, d, m, -w / 2 + 0.003, 0, 0); k.box(w, h, 0.006, m, 0, 0, d / 2 - 0.003); k.box(w, h, 0.006, m, 0, 0, -d / 2 + 0.003); }), 0.2); });
      boxes(g.stairsGroup, function (p) { return p.height < 0.02; }).forEach(function (m) { m.material = std(0x222222, 1, 0, { transparent: true, opacity: 0, depthWrite: false }); m.userData.gpSh = 1; m.castShadow = false; });
      var fl = []; tr.forEach(function (m) { m.material = M.deck; var a = fl[fl.length - 1], p = a && a[a.length - 1].position; if (a && Math.abs(m.position.y - p.y - 0.19) < 0.01 && Math.abs(m.position.z - p.z) < 0.01 && (a.length < 2 || (m.position.x - p.x) * (p.x - a[0].position.x) > 0)) a.push(m); else fl.push([m]); });
      D.stairsGroup.kit(function (k) { fl.forEach(function (a) { var p = a[0].position, q = a[a.length - 1].position, dx = (q.x - p.x) / Math.max(1, a.length - 1); [-1, 1].forEach(function (s) { var z = p.z + s * 0.325, A = [p.x - dx * 0.6, p.y - 0.114 - 0.02, z], B = [q.x + dx * 0.6, q.y + 0.114 - 0.02, z], v = new T.Vector3(B[0] - A[0], B[1] - A[1], 0), len = v.length(); k.box(len, 0.15, 0.03, M.zinc2, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, z, 0, 0, Math.atan2(v.y, v.x)); }); }); });
      var sv = cyl(g.stairsGroup).map(seg); sv.filter(vert).forEach(function (s) { D.stairsGroup.at(S.small, s.b, null, new T.Vector3(0.9, 0.9, 0.9)); });
      var rs = cyl(g.railsGroup).map(seg); nodes(rs.filter(vert), rs.filter(level), function (v, d, a, b, old) { if (!old) D.railsGroup.at(S.small, v, axes(UP, d), new T.Vector3(1.05, 1.05, 1.05)); });
      stand(men[0], 4.3, 0, 1.5, -Math.PI / 2 - 0.3, 'point');
    }, men: [{}] }
  };

  // ---------- 시스템 비계·동바리: 단계마다 부재가 하나씩 생기는 화면 ----------
  function hex(m) { return m.material && m.material.color ? m.material.color.getHex() : -1; }
  var stepD = null, stepN = '', conv = new Map();
  function steps(scene) {
    var parts = G('parts') || [], i; parts.forEach(function (m) { var a = m.material; if (a && a.isMeshPhongMaterial) { var k = a.color.getHex() + '/' + a.opacity + '/' + a.side, n = conv.get(k); if (!n) { var h = a.color.getHex(); n = std(h, h === 0xDEB887 ? 0.9 : 0.5, 0.12, { transparent: a.transparent, opacity: a.opacity, side: a.side }); if (h === 0xDEB887) { n = std(h, 0.9, 0); } conv.set(k, n); } m.material = n; } });
    parts.forEach(function (m) {
      if (m.userData.gpE) return; m.userData.gpE = 1; var p = m.geometry.parameters || {}, h = hex(m), t = m.geometry.type; m.userData.gpS = t === 'CylinderGeometry' ? p : null;
      if (t === 'BoxGeometry') {
        if (h === 0xFFD700 && p.width > 5) { m.geometry = planks(p.width, p.height, p.depth, 'x'); m.material = conv.get('deck') || (conv.set('deck', std(0xFFD700, 0.5, 0.35, { map: holes })), conv.get('deck')); }
        else if (h === 0xFFD700 && p.depth > 5) { m.geometry = steps.h || (steps.h = hbeam(p.width, p.height, p.depth)); if (Math.abs(m.position.z) > 1) m.rotation.y = Math.PI / 2; else if (Math.abs(m.position.x) > 1) m.rotation.y = 0; }   // 멍에가 동바리 줄 위에 놓이게 방향을 맞춘다
        else if (h === 0x8B4513) { var kk = 'jb' + p.width; m.geometry = steps[kk] || (steps[kk] = jackBase2(p.width, p.height)); }
        else if (h === 0x808080 && p.height > 2) m.geometry = ladderGeo(p.width, p.height, p.depth);
        else if (h === 0x808080) { m.geometry = new T.CylinderGeometry(p.height / 2, p.height / 2, p.width, 10); m.geometry.rotateZ(Math.PI / 2); m.geometry.scale(1, 1, p.depth / p.height * 0.3); }
      } else if (t === 'PlaneGeometry' && h === 0x00AA00) net(m, 0.1, 0.42);
    });
    var far = G('currentSystem') === 'support' ? 9.7 : 6.6; if (men[0] && men[0].g.position.x !== far) stand(men[0], far, 0, 3, -Math.PI / 2 - 0.2, 'point');
    var busy = parts.some(function (m) { return m.userData.isNew; }), key = busy ? '' : parts.length + ':' + (parts.length ? parts[0].id + ',' + parts[parts.length - 1].id : '');
    if (key === stepN) return; stepN = key; if (stepD) { stepD.drop(); stepD = null; } if (!key || !parts.length) return;
    var D = stepD = new Deco(scene, { parent: scene, visible: true }), sg = function (c) { return parts.filter(function (m) { return m.userData.gpS && hex(m) === c && m.material.opacity > 0.9; }).map(seg); }, sup = G('currentSystem') === 'support', posts = sg(0x4169E1);
    wedges(D, posts, sg(0xFF6347), sup ? 2.2 : 1.8); pins(D, sg(0x32CD32), S.swivel, 1.7);
    parts.forEach(function (m) { var p = m.geometry; if (hex(m) === 0x8B4513 && m.scale.y > 0.9) D.kit(function (k) { var s = sup ? 1 : 1; k.cyl(sup ? 0.19 : 0.11, 0.05, M.zinc2, m.position.x, sup ? 0.3 : 0.42, m.position.z, 'y', 14); k.box(sup ? 0.6 : 0.42, 0.04, 0.05, M.zinc2, m.position.x, sup ? 0.3 : 0.42, m.position.z, 0, 0.5, 0); }); });
    var sl = parts.filter(function (m) { return hex(m) === 0xDEB887; })[0]; if (sl) D.kit(function (k) { var w = 16, y = sl.position.y + 0.251, i2; for (i2 = -6; i2 <= 6; i2++) { k.box(0.012, 0.003, w, M.line, i2 * 1.22, y, 0); if (Math.abs(i2) < 4) k.box(w, 0.003, 0.012, M.line, 0, y, i2 * 2.44); } [-1, 1].forEach(function (s) { for (i2 = 0; i2 < 27; i2++) { k.box(0.06, 0.5, 0.06, M.wood, -7.8 + i2 * 0.6, sl.position.y, s * 8.03); k.box(0.06, 0.5, 0.06, M.wood, s * 8.03, sl.position.y, -7.8 + i2 * 0.6); } }); });
    var sg2 = parts.filter(function (m) { return m.geometry.type === 'PlaneGeometry' && hex(m) === 0xFFFF00; })[0]; if (sg2) { if (!steps.sign) steps.sign = tex(canvas(512, 307, function (x) { x.fillStyle = '#F7D21A'; x.fillRect(0, 0, 512, 307); x.lineWidth = 16; x.strokeStyle = '#1B1B1B'; x.strokeRect(14, 14, 484, 279); x.fillStyle = '#1B1B1B'; x.textAlign = 'center'; x.font = '900 110px Pretendard,"Malgun Gothic",sans-serif'; x.fillText('안전제일', 256, 192); }), false); sg2.material = std(0xFFFF00, 0.7, 0, { side: T.DoubleSide }); D.kit(function (k) { var v = sg2.position, m2 = steps.sm || (steps.sm = std(0xFFFFFF, 0.7, 0, { map: steps.sign })); k.put(new T.PlaneGeometry(1, 0.6), m2, v.x + 0.006, v.y, v.z, 0, Math.PI / 2, 0); }); }
    D.end();
  }
  function jackBase2(s, h) { var t = s > 1 ? 0.35 : 0.6; return solo(function (k, m) { k.box(s, h * 0.55, s, m, 0, -h * 0.225, 0); k.box(s * t, h * 0.45, s * t, m, 0, h * 0.275, 0); }); }

  // 시스템 비계·동바리 화면은 마우스로만 돌릴 수 있어서, 안내 글대로 손가락으로도 돌리고 키우게 한다
  function touch(R) {
    var c = R.domElement, last = null; c.style.touchAction = 'none';
    function read(e) { var a = e.touches[0], b = e.touches[1]; return b ? { n: 2, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) } : { n: 1, x: a.clientX, y: a.clientY }; }
    c.addEventListener('touchstart', function (e) { last = read(e); }, { passive: true });
    c.addEventListener('touchmove', function (e) {
      var q = read(e), cam = G('camera'), y = G('currentSystem') === 'support' ? 5 : 3, p = cam.position; if (e.cancelable) e.preventDefault(); if (!last || last.n !== q.n) { last = q; return; }
      if (q.n === 2) { var k = Math.max(0.8, Math.min(1.25, last.d / (q.d || 1))), L = p.length() * k; if (L > 7 && L < 60) p.multiplyScalar(k); }
      else { var a = (q.x - last.x) * 0.01, x = p.x, z = p.z; p.x = x * Math.cos(a) - z * Math.sin(a); p.z = x * Math.sin(a) + z * Math.cos(a); p.y = Math.max(5, Math.min(30, p.y + (q.y - last.y) * 0.05)); }
      cam.lookAt(0, y, 0); last = q;
    }, { passive: false });
    c.addEventListener('touchend', function (e) { last = e.touches.length ? read(e) : null; }, { passive: true });
  }

  // ---------- 그리기 직전에 부르기 ----------
  var P = PAGE[page], D = {}, sig = '', on = false, NONE = new T.Group();
  function first(scene) {
    scene.traverse(function (o) { if (o.isPointLight) o.intensity = 0; if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 40) { o.geometry = new T.PlaneGeometry(600, 600); o.material = std(0x222222, 1, 0); } });
    (P ? P.men : [{}]).forEach(function (o) { man(scene, o); });
  }
  function tick(scene) {
    if (!on) { on = true; first(scene); }
    if (!P) { steps(scene); return; }
    var g = {}, s = ''; if (!G(P.groups[0])) return; P.groups.forEach(function (n) { g[n] = G(n) || NONE; s += g[n].id + ','; });
    if (s !== sig) { sig = s; Object.keys(D).forEach(function (n) { D[n].drop(); }); D = {}; P.groups.forEach(function (n) { D[n] = new Deco(scene, g[n]); }); P.build(D, g); P.groups.forEach(function (n) { D[n].end(); }); }
    P.groups.forEach(function (n) { D[n].sync(); });
    men.forEach(function (m, i) { var q = P.on && P.on[i]; m.g.visible = !q || q.every(function (n) { return g[n].visible && g[n].children.length > 0; }); });
  }
  var R0 = T.WebGLRenderer; if (typeof R0 !== 'function') return;
  T.WebGLRenderer = new Proxy(R0, { construct: function (t, a, n) {
    if (page === 'steps') a = [Object.assign({}, a[0], { preserveDrawingBuffer: true })];   // 모든 단계 캡처가 빈 그림이 되지 않게
    var R = Reflect.construct(t, a, n), draw = R.render, busy = false; if (page === 'steps') touch(R);
    R.render = function (scene) { if (!busy && scene && scene === G('scene')) { busy = true; try { tick(scene); } catch (e) { if (window.console) console.warn('gp-sim-edu', e); } busy = false; } return draw.apply(R, arguments); };
    return R;
  } });
})();
