/* 가설파트너 3D 작업자 모양
 * 시뮬레이터가 정한 자세(다리·팔·몸통 각도)와 자리는 그대로 두고, 상자로 그리던 작업자만 사람 모양으로 그린다.
 * 발이 원점, 앞은 +z, 안전모까지 약 1.75m. 팔꿈치·무릎·발목은 팔다리 각도에 맞춰 저절로 굽는다.
 * 돌려주는 값은 예전과 같다: g(전체) b(몸) lL lR(다리) aL aR(팔). 더해진 것: t(허리 위), k(무릎을 직접 정할 때)
 */
(function () {
  if (!window.THREE || window.GPW) return;
  var T = window.THREE, cache = null, dv, dh, A1 = 0.40, A2 = 0.38;   // 넓적다리, 정강이 길이
  var COL = { shirt: 0x506478, pants: 0x3A4553, skin: 0xDDAE88, hair: 0x1D1A18, boot: 0x2A2320, sole: 0x121212, gait: 0x23272C, refl: 0xE9EEF0, glove: 0xD8D2C4, palm: 0xB5473A, belt: 0x22262B, metal: 0xB9C0C7, pouch: 0x6B4A2E, eye: 0x1A1614, lip: 0xA8695A, strap: 0x1F3C78 };
  var VC = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.02 });

  // ---------- 부품: 층층이 쌓은 타원을 이어 매끈한 몸을 만든다 ----------
  function loft(rs, n, pw) { // rs: [높이, 좌우 반지름, 앞뒤 반지름, 좌우 밀기, 앞뒤 밀기]
    n = n || 16; pw = 2 / (pw || 2); var P = [], I = [], i, j, m = rs.length;
    rs.forEach(function (r) { for (j = 0; j < n; j++) { var a = j / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); P.push((r[3] || 0) + Math.sign(c) * Math.pow(Math.abs(c), pw) * r[1], r[0], (r[4] || 0) + Math.sign(s) * Math.pow(Math.abs(s), pw) * r[2]); } });
    var up = rs[m - 1][0] > rs[0][0];
    for (i = 0; i < m - 1; i++) for (j = 0; j < n; j++) { var a0 = i * n + j, a1 = i * n + (j + 1) % n, b0 = a0 + n, b1 = a1 + n; if (up) I.push(a0, b0, a1, a1, b0, b1); else I.push(a0, a1, b0, a1, b1, b0); }
    [0, m - 1].forEach(function (k) { var r = rs[k], c = P.length / 3; P.push(r[3] || 0, r[0], r[4] || 0); var top = (k > 0) === up; for (j = 0; j < n; j++) { var q = k * n + j, w = k * n + (j + 1) % n; if (top) I.push(c, w, q); else I.push(c, q, w); } });
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function at(rs, y) { for (var i = 0; i < rs.length - 1; i++) { var a = rs[i], b = rs[i + 1]; if (y >= a[0] && y <= b[0]) { var k = (y - a[0]) / (b[0] - a[0]); return [y, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } } return rs[0]; }
  function band(rs, y0, y1, d, pw) { return loft([y0, (y0 + y1) / 2, y1].map(function (y) { var r = at(rs, y); return [y, r[1] + d, r[2] + d]; }), 20, pw); }
  function mv(g, x, y, z, rx, ry, rz, s) { var o = new T.Object3D(); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); if (s) o.scale.set(s[0], s[1], s[2]); o.updateMatrix(); return g.applyMatrix4(o.matrix); }
  function box(w, h, d, x, y, z, rx, ry, rz) { return mv(new T.BoxGeometry(w, h, d), x, y, z, rx, ry, rz); }
  function ball(r, x, y, z, s) { return mv(new T.SphereGeometry(r, 10, 8), x, y, z, 0, 0, 0, s); }
  function strip(ps, w, t, side) { // 몸에 붙는 띠: 앞뒤 면의 점들을 잇는다
    return ps.slice(1).map(function (b, i) { var a = ps[i], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dy, dz, b[0] - a[0]), g = new T.BoxGeometry(w, L * 1.04, t), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(b[0] - a[0], dy, dz).normalize()); return g.applyMatrix4(new T.Matrix4().compose(new T.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new T.Vector3(1, 1, 1))); });
  }
  function merge(list) { // [모양, 색] 들을 한 덩어리로
    var n = 0, k = 0, c = new T.Color(); list = list.map(function (e) { var g = e[0].index ? e[0].toNonIndexed() : e[0]; n += g.attributes.position.count; return [g, e[1]]; });
    var P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
    list.forEach(function (e) { var g = e[0], m = g.attributes.position.count, i; P.set(g.attributes.position.array, k * 3); N.set(g.attributes.normal.array, k * 3); if (e[1] != null) { c.setHex(e[1]); for (i = 0; i < m; i++) { C[(k + i) * 3] = c.r; C[(k + i) * 3 + 1] = c.g; C[(k + i) * 3 + 2] = c.b; } } k += m; });
    var G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); if (list[0][1] != null) G.setAttribute('color', new T.BufferAttribute(C, 3)); return G;
  }

  function build() {
    var c = {}, L;
    // 조끼: 어깨가 넓고 허리가 들어간 몸통
    var V = [[0.925, 0.166, 0.118], [0.97, 0.164, 0.116], [1.06, 0.164, 0.117], [1.16, 0.174, 0.122], [1.27, 0.187, 0.125], [1.345, 0.186, 0.117], [1.395, 0.172, 0.104], [1.43, 0.135, 0.088], [1.455, 0.08, 0.07]], pw = 2.5;
    c.vest = merge([[loft(V, 24, pw)]]); c.vest.translate(0, -1.15, 0); c.vest.parameters = { width: 0.42, height: 0.58, depth: 0.24 };   // 사고 장면 카메라가 사람을 찾는 표시
    L = [];
    L.push([loft([[0.77, 0.10, 0.085], [0.80, 0.14, 0.105], [0.86, 0.164, 0.116], [0.93, 0.163, 0.114], [0.96, 0.158, 0.11]], 20, 2.4), COL.pants]);
    L.push([band(V, 0.935, 0.975, 0.008, pw), COL.belt], [box(0.05, 0.036, 0.012, 0, 0.955, 0.128), COL.metal], [box(0.05, 0.14, 0.10, -0.185, 0.885, -0.01), COL.pouch], [box(0.055, 0.05, 0.105, -0.186, 0.93, -0.01), COL.pouch]);
    [[1.03, 1.075], [1.19, 1.235]].forEach(function (y) { L.push([band(V, y[0], y[1], 0.004, pw), COL.refl]); });
    [-0.095, 0.095].forEach(function (x) { [1, -1].forEach(function (s) { strip([1.235, 1.30, 1.36, 1.405].map(function (y) { var r = at(V, y), u = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / r[1], pw)), 1 / pw); return [x, y, s * (r[2] * u + 0.002)]; }), 0.045, 0.008).forEach(function (g) { L.push([g, COL.refl]); }); }); });
    strip([0.985, 1.1, 1.22, 1.33, 1.40].map(function (y) { return [0, y, at(V, y)[2] + 0.001]; }), 0.012, 0.008).forEach(function (g) { L.push([g, COL.belt]); });
    L.push([box(0.075, 0.07, 0.014, 0.10, 1.125, 0.112), COL.shirt]);
    L.push([loft([[1.425, 0.088, 0.078], [1.46, 0.07, 0.066], [1.485, 0.063, 0.06]], 16), COL.shirt], [loft([[1.44, 0.052, 0.052], [1.53, 0.05, 0.052]], 14), COL.skin]);
    // 머리
    L.push([loft([[1.488, 0.022, 0.028, 0, 0.038], [1.498, 0.042, 0.046, 0, 0.03], [1.52, 0.058, 0.066, 0, 0.018], [1.552, 0.068, 0.082, 0, 0.008], [1.59, 0.074, 0.09, 0, 0.002], [1.635, 0.075, 0.093], [1.67, 0.066, 0.08], [1.695, 0.04, 0.05]], 20, 2.15), COL.skin]);
    L.push([loft([[1.525, 0.05, 0.05, 0, -0.03], [1.55, 0.07, 0.072, 0, -0.022], [1.60, 0.0785, 0.082, 0, -0.017], [1.66, 0.078, 0.084, 0, -0.012]], 18), COL.hair]);
    [-1, 1].forEach(function (s) { L.push([ball(0.02, s * 0.077, 1.588, 0.0, [0.45, 1, 0.75]), COL.skin], [ball(0.0085, s * 0.029, 1.597, 0.084, [1.15, 0.8, 1]), COL.eye], [box(0.032, 0.007, 0.01, s * 0.031, 1.616, 0.086, 0, s * 0.25, s * -0.08), COL.hair]); });
    L.push([ball(0.016, 0, 1.572, 0.094, [0.75, 1.25, 1]), COL.skin], [box(0.036, 0.006, 0.008, 0, 1.535, 0.0835), COL.lip]);
    L.push([mv(new T.TorusGeometry(0.081, 0.0045, 5, 18, Math.PI), 0, 1.575, 0.026, 0.1, 0, Math.PI, [1, 1.02, 1]), COL.belt]);
    c.body = merge(L);
    // 안전모
    var H = [], i; for (i = 0; i <= 7; i++) { var a = i / 7 * Math.PI / 2; H.push([1.632 + 0.118 * Math.sin(a), 0.113 * Math.cos(a) + 0.001, 0.134 * Math.cos(a) + 0.001]); }
    c.helm = merge([[loft(H, 24)], [loft([[1.622, 0.122, 0.144, 0, 0.006], [1.630, 0.126, 0.149, 0, 0.008], [1.638, 0.115, 0.137, 0, 0.002]], 24)], [loft([[1.618, 0.085, 0.07, 0, 0.105], [1.626, 0.088, 0.073, 0, 0.106], [1.634, 0.08, 0.062, 0, 0.098]], 20)]]
      .concat([-0.032, 0, 0.032].map(function (x) { return [mv(mv(new T.TorusGeometry(0.117, 0.0075, 6, 16, Math.PI * 0.8), 0, 0, 0, 0, 0, Math.PI * 0.1), x, 1.632, 0, 0, Math.PI / 2, 0, [1.14, x ? 0.975 : 1.005, 1])]; })));
    // 팔
    c.arm = merge([[loft([[0.056, 0.018, 0.02], [0.045, 0.042, 0.046], [0.02, 0.058, 0.062], [-0.03, 0.06, 0.063], [-0.12, 0.052, 0.056], [-0.22, 0.046, 0.05], [-0.30, 0.043, 0.046]], 14), COL.shirt]]);
    function fore(s) {
      return merge([[loft([[0.025, 0.041, 0.044], [-0.05, 0.046, 0.049], [-0.14, 0.041, 0.044], [-0.225, 0.036, 0.039]], 14), COL.shirt], [loft([[-0.20, 0.04, 0.043], [-0.235, 0.038, 0.041], [-0.25, 0.031, 0.036]], 14), COL.palm],
        [loft([[-0.245, 0.027, 0.034], [-0.28, 0.025, 0.043], [-0.32, 0.022, 0.043], [-0.352, 0.018, 0.036, -s * 0.006], [-0.372, 0.01, 0.022, -s * 0.01]], 14), COL.glove], [mv(new T.CylinderGeometry(0.011, 0.013, 0.065, 8), -s * 0.006, -0.292, 0.046, -0.55, 0, 0), COL.glove], [loft([[-0.27, 0.01, 0.036, -s * 0.018], [-0.32, 0.01, 0.038, -s * 0.016], [-0.355, 0.007, 0.028, -s * 0.014]], 12), COL.palm]]);
    }
    c.foreL = fore(-1); c.foreR = fore(1);
    // 다리
    c.thigh = merge([[loft([[0.06, 0.06, 0.07], [0.03, 0.082, 0.096], [-0.04, 0.086, 0.1], [-0.16, 0.078, 0.089], [-0.29, 0.066, 0.074], [-0.40, 0.059, 0.065], [-0.43, 0.045, 0.05]], 16), COL.pants]]);
    c.shin = merge([[loft([[0.03, 0.045, 0.05], [0.0, 0.059, 0.066], [-0.09, 0.062, 0.069, 0, -0.006], [-0.20, 0.057, 0.062, 0, -0.006]], 16), COL.pants], [loft([[-0.17, 0.060, 0.066, 0, -0.005], [-0.20, 0.061, 0.066, 0, -0.005], [-0.31, 0.050, 0.055, 0, -0.002], [-0.365, 0.053, 0.06]], 16), COL.gait], [loft([[-0.205, 0.0625, 0.0675, 0, -0.005], [-0.225, 0.061, 0.066, 0, -0.005]], 16), COL.refl]]);   // 각반
    c.foot = merge([[loft([[0.045, 0.048, 0.054, 0, -0.004], [0.0, 0.05, 0.062, 0, 0.002], [-0.03, 0.052, 0.095, 0, 0.038], [-0.056, 0.053, 0.132, 0, 0.056]], 18, 2.3), COL.boot], [mv(new T.SphereGeometry(0.05, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0, -0.056, 0.135, 0, 0, 0, [1.04, 0.95, 1.05]), COL.boot], [loft([[-0.054, 0.055, 0.137, 0, 0.056], [-0.08, 0.054, 0.136, 0, 0.056]], 20, 2.5), COL.sole], [box(0.05, 0.008, 0.01, 0, -0.012, 0.085, -0.5), COL.sole], [box(0.05, 0.008, 0.01, 0, 0.008, 0.066, -0.5), COL.sole]]);
    // 안전대 (그네식): 어깨띠, 가슴띠, 등 뒤 D링, 허벅지띠
    L = []; [-1, 1].forEach(function (s) {
      [1, -1].forEach(function (f) { strip([[0.10, 0.97], [0.095, 1.1], [0.09, 1.24], [0.085, 1.34], [0.08, 1.405], [0.078, 1.432]].map(function (q) { var x = f < 0 && q[1] > 1.1 ? 0.10 - (q[1] - 1.1) * 0.24 : q[0], r = at(V, q[1]), u = Math.pow(Math.max(0, 1 - Math.pow(x / r[1], pw)), 1 / pw); return [s * x, q[1], f * (r[2] * u + 0.01)]; }), 0.034, 0.01).forEach(function (g) { L.push([g, COL.strap]); }); });
    });
    L.push([band(V, 0.94, 0.985, 0.014, pw), COL.strap], [box(0.19, 0.03, 0.01, 0, 1.22, 0.135), COL.strap], [box(0.04, 0.045, 0.014, 0, 1.22, 0.138), COL.metal], [box(0.09, 0.08, 0.012, 0, 1.33, -0.128), COL.strap], [mv(new T.TorusGeometry(0.03, 0.007, 6, 16), 0, 1.35, -0.145, 0.5, 0, 0), COL.metal]);
    c.harn = merge(L); c.loop = merge([[loft([[-0.055, 0.093, 0.107], [-0.09, 0.091, 0.105]], 16), COL.strap]]);
    return c;
  }
  function add(p, geo, m) { var o = new T.Mesh(geo, m || VC); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
  function grp(p, x, y, z) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); p.add(g); return g; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- 실사 작업자: 블렌더로 만든 몸과 옷 주름(real/man.bin)을 위의 관절에 입힌다. 다 받기 전이나 못 받으면 위의 모양이 그대로 보인다 ----------
  var DIR = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '') + 'real/', SK = null, wait = [], mats = {}, ARM = 0.62;
  function load() {
    if (load.on || !window.fetch || !T.SkinnedMesh) return; load.on = 1;
    var img = ['man_c', 'man_n', 'man_m'].map(function (n) { return new Promise(function (ok, no) { new T.TextureLoader().load(DIR + n + '.webp', function (t) { t.anisotropy = 8; ok(t); }, null, no); }); });
    Promise.all([fetch(DIR + 'man.bin').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })].concat(img)).then(function (v) {
      var b = v[0], h = new Uint32Array(b, 0, 4), n = h[0], k = h[1], o = 16, p = new Int16Array(b, o, n * 3), P = new Float32Array(n * 3), i; for (i = 0; i < n * 3; i++) P[i] = p[i] / 16000; o += n * 6 + (n % 2) * 2;
      var U = new Uint16Array(b, o, n * 2); o += n * 4; var I = new Uint16Array(b, o, k); o += k * 2 + (k % 2) * 2; var si = new Uint8Array(b, o, n * 4); o += n * 4; var sw = new Uint8Array(b, o, n * 4); o += n * 4; var N = new Int8Array(b, o, n * 3), N4 = new Int8Array(n * 4); for (i = 0; i < n; i++) { N4[i * 4] = N[i * 3]; N4[i * 4 + 1] = N[i * 3 + 1]; N4[i * 4 + 2] = N[i * 3 + 2]; }
      var at = { position: new T.BufferAttribute(P, 3), uv: new T.BufferAttribute(U, 2, true), skinIndex: new T.BufferAttribute(si, 4), skinWeight: new T.BufferAttribute(sw, 4, true), normal: new T.InterleavedBufferAttribute(new T.InterleavedBuffer(N4, 4), 3, 0, true) };
      function geo(a, e) { var g = new T.BufferGeometry(); Object.keys(at).forEach(function (q) { g.setAttribute(q, at[q]); }); g.setIndex(new T.BufferAttribute(I.subarray(a, e), 1)); g.boundingBox = new T.Box3(new T.Vector3(-0.35, -1.15, -0.2), new T.Vector3(0.35, 0.62, 0.25)); g.boundingSphere = new T.Sphere(new T.Vector3(0, -0.27, 0), 1.2); return g; }
      SK = { body: geo(0, h[2]), harn: geo(h[2], k), map: v[1], nrm: v[2], mr: v[3], inv: [] }; SK.body.parameters = { width: 0.42, height: 0.58, depth: 0.24 };   // 사고 장면 카메라가 사람을 찾는 표시
      function bind(x, y, rz, d) { var m = new T.Matrix4().makeTranslation(x, y, 0); if (rz) m.multiply(new T.Matrix4().makeRotationZ(rz)); if (d) m.multiply(new T.Matrix4().makeTranslation(0, d, 0)); return m.invert(); }
      SK.inv = [bind(0, 0), bind(0, 0)]; [-1, 1].forEach(function (s) { SK.inv.push(bind(s * 0.096, 0.86), bind(s * 0.096, 0.86 - A1), bind(s * 0.096, 0.86 - A1 - A2), bind(s * 0.192, 1.378, s * ARM), bind(s * 0.192, 1.378, s * ARM, -0.29)); });
      wait.forEach(wear); wait = null;
    }).catch(function () { wait = []; });
  }
  function skin(vest, helm) {
    var key = vest.uuid + helm.uuid, m = mats[key]; if (m) return m;
    m = mats[key] = new T.MeshStandardMaterial({ color: vest.color, map: SK.map, normalMap: SK.nrm, roughnessMap: SK.mr, roughness: 1, metalness: 0, skinning: true, side: T.DoubleSide }); m.userData.gpK = 'man';
    m.onBeforeCompile = function (s) { s.uniforms.gpHelm = { value: helm.color }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 gpHelm;').replace('#include <map_fragment>', 'vec3 gpA = texture2D(map, vUv).rgb; vec3 gpB = texture2D(roughnessMap, vUv).rgb; diffuseColor.rgb = gpA * mix(vec3(1.0), diffuse, gpB.r) * mix(vec3(1.0), gpHelm, gpB.b);'); };
    m.customProgramCacheKey = function () { return 'gpman'; }; return m;
  }
  function wear(w) {
    var sk = new T.Skeleton(w.bones, SK.inv), m = skin(w.vest, w.helm), id = new T.Matrix4();
    [SK.body].concat(w.harness ? [SK.harn] : []).forEach(function (g) { var o = new T.SkinnedMesh(g, m); o.position.y = 1.15; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.raycast = function () {}; w.t.add(o); o.bind(sk, id); });
    w.old.forEach(function (o) { o.visible = false; }); w.P.real = true;
  }

  function person(o) {
    o = o || {}; var vest = o.vest || (dv = dv || new T.MeshStandardMaterial({ color: 0xFF7A1A, roughness: 0.6 })), helm = o.helm || (dh = dh || new T.MeshStandardMaterial({ color: 0xF2B705, roughness: 0.5, metalness: 0.1 }));
    var c = cache || (cache = build()), g = new T.Group(), b = grp(g), q = grp(b), w = grp(q, 0, 0.92, 0), t = grp(w, 0, -0.92, 0), P = { g: g, b: b, t: w, k: null }, legs = [], arms = [];
    add(t, c.vest, vest).position.y = 1.15; add(t, c.body); add(t, c.helm, helm); if (o.harness) add(t, c.harn);
    [-1, 1].forEach(function (s) {
      var l = grp(q, s * 0.096, 0.86, 0), h = grp(l), kn, an; add(h, c.thigh); if (o.harness) add(h, c.loop); kn = grp(h, 0, -A1, 0); add(kn, c.shin); an = grp(kn, 0, -A2, 0); add(an, c.foot); legs.push({ l: l, h: h, kn: kn, an: an, p: 0, k: 0 });
      var a = grp(t, s * 0.192, 1.378, 0), u = grp(a), e; u.rotation.set(0.33, 0, s * 0.135); add(u, c.arm); e = grp(u, 0, -0.29, 0); e.rotation.x = -0.63; add(e, s < 0 ? c.foreL : c.foreR); arms.push({ a: a, u: u, e: e });
      if (s < 0) { P.lL = l; P.aL = a; } else { P.lR = l; P.aR = a; }
    });
    var old = []; g.traverse(function (x) { if (x.isMesh) old.push(x); }); var bones = [t, q]; [0, 1].forEach(function (i) { bones.push(legs[i].h, legs[i].kn, legs[i].an, arms[i].u, arms[i].e); });
    var W = { P: P, t: t, old: old, bones: bones, vest: vest, helm: helm, harness: o.harness }; if (SK) wear(W); else if (wait) { wait.push(W); load(); }
    // 팔다리 각도에서 무릎·발목·누운 자세를 정한다
    var last = 0;
    function joints() {
      var now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); if (dt < 0.008) return; last = now;
      var e = b.matrixWorld.elements, up = e[5] / (Math.sqrt(e[4] * e[4] + e[5] * e[5] + e[6] * e[6]) || 1), lie = cl((0.35 - Math.abs(up)) / 0.25, 0, 1), face = e[9] > 0, drop = 9, seat = true;
      legs.forEach(function (L, i) {
        var h = L.l.rotation.x, v = (h - L.p) / dt; L.p = h;
        var kt = P.k != null ? P.k : (h < -0.6 ? Math.min(1.5, (-h - 0.6) * 1.75) : h > 0.2 ? (h - 0.2) * 1.2 : 0.02) + (Math.abs(v) < 12 ? cl(-v / 3, 0, 1) * 0.75 : 0), ht = 0;
        if (lie > 0 && P.k == null) { var m = face ? (i ? 0.62 : 0.14) : (i ? 0.45 : 0.1); kt = kt * (1 - lie) + m * lie; ht = face ? -m * 0.5 * lie : 0; }
        L.k += (kt - L.k) * (P.k != null ? 1 : Math.min(1, dt * 14)); L.h.rotation.set(ht, 0, (i ? 1 : -1) * (0.02 + 0.14 * lie)); L.kn.rotation.x = L.k; L.an.rotation.x = lie > 0.5 ? 0.45 : cl(-(h + L.k), -0.5, 0.5); L.an.rotation.y = (i ? 1 : -1) * (0.1 + 0.5 * lie);
        drop = Math.min(drop, A1 + A2 - A1 * Math.cos(h) - A2 * Math.cos(h + L.k)); if (h > -0.6) seat = false;
      });
      q.position.y = seat || lie > 0.5 || up < 0.8 ? 0 : -Math.max(0, drop);
      arms.forEach(function (A, i) { var s = i ? 1 : -1; A.u.rotation.z = s * ((P.real ? 0.18 : 0.135) + lie * (i ? 0.5 : 0.22)); A.e.rotation.x = -0.63 - lie * (i ? 0.5 : 0); });
    }
    g.updateMatrixWorld = function (f) { joints(); T.Object3D.prototype.updateMatrixWorld.call(this, f); };
    P.g.userData.gpWorker = 1; return P;
  }
  // 허리와 무릎을 굽혀 일하는 자세: 허리 각도, 무릎 정도
  function crouch(P, bend, knee) { P.b.rotation.x = 0; P.t.rotation.x = bend; P.lL.rotation.x = -knee - 0.12; P.lR.rotation.x = -knee + 0.06; P.k = knee * 1.9; }
  function reset(P) { if (P.t) { P.t.rotation.x = 0; P.k = null; } }
  window.GPW = { person: person, crouch: crouch, reset: reset };
})();
