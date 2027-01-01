/* 가설파트너 3D 장비 모양 — 굴착기, 지게차, 이동식 크레인, 콘크리트 펌프카, 타워크레인, 고소작업대
 * 시뮬레이터의 계산과 움직임은 그대로 두고, 상자로 그리던 장비만 실제 모양에 가깝게 그린다.
 * 앞쪽은 +x(크레인 윗몸은 -x), 위쪽은 +y. 특정 회사 제품을 본뜬 것이 아니다.
 * 같은 재료의 부품은 한 덩어리로 합쳐서 그리기 부담을 줄인다.
 */
(function () {
  if (!window.THREE || window.GPM) return;
  var T = window.THREE, UP = new T.Vector3(0, 1, 0);
  function std(c, r, m, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o || {})); }
  function stripes() {
    var c = document.createElement('canvas'), x, i; c.width = c.height = 64; x = c.getContext('2d'); x.fillStyle = '#F0B400'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#1B1B1B';
    for (i = -64; i < 128; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 16, 0); x.lineTo(i - 48, 64); x.lineTo(i - 64, 64); x.closePath(); x.fill(); }
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  var M = {
    yel: std(0xF0B400, 0.45, 0.15), yel2: std(0xE0A600, 0.5, 0.15), dark: std(0x2A2E33, 0.6, 0.3), grey: std(0x565C64, 0.6, 0.3), lite: std(0x8C939B, 0.5, 0.4),
    steel: std(0xC4CAD1, 0.28, 0.65), track: std(0x34363A, 0.75, 0.4), rub: std(0x1A1B1D, 0.92, 0), seat: std(0x24282E, 0.85, 0),
    glass: std(0x7FA3B5, 0.12, 0.2, { transparent: true, opacity: 0.42, side: T.DoubleSide }), lamp: std(0xF6F2E4, 0.3, 0.1, { emissive: 0x55513F }), red: std(0xC2352B, 0.4, 0, { emissive: 0x3A0805 }),
    amb: std(0xFF9A1F, 0.4, 0, { emissive: 0x5A2C00 }), str: std(0xFFFFFF, 0.6, 0.1, { map: stripes() }), wood: std(0xA98255, 0.9, 0), wood2: std(0x8A6840, 0.9, 0), load: std(0x8B5A34, 0.85, 0)
  };

  // ---------- 부품 만들기 ----------
  function shape(p) { var s = new T.Shape(), i; s.moveTo(p[0][0], p[0][1]); for (i = 1; i < p.length; i++) s.lineTo(p[i][0], p[i][1]); s.closePath(); return s; }
  function extr(p, d, bv) { // 옆모양 p를 z 방향으로 d만큼 두껍게 (가운데가 z=0)
    bv = bv || 0; var g = new T.ExtrudeGeometry(shape(p), { depth: Math.max(0.001, d - 2 * bv), bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 2, steps: 1 });
    g.translate(0, 0, -Math.max(0.001, d - 2 * bv) / 2); return g;
  }
  function rrect(w, h, r) { var p = [], i, a, c = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]]; c.forEach(function (q) { for (i = 0; i <= 3; i++) { a = (q[2] + i / 3) * Math.PI / 2; p.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]); } }); return p; }
  function Kit(group) { this.g = group; this.by = []; }
  Kit.prototype = {
    put: function (geo, m, x, y, z, rx, ry, rz) { var o = new T.Object3D(); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.updateMatrix(); geo.applyMatrix4(o.matrix); this.by.push([geo, m]); return this; },
    box: function (w, h, d, m, x, y, z, rx, ry, rz) { return this.put(new T.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz); },
    rb: function (w, h, d, r, m, x, y, z, rx, ry, rz) { return this.put(extr(rrect(w, h, r), d, Math.min(r * 0.6, 0.05)), m, x, y, z, rx, ry, rz); },
    prof: function (p, d, m, z, bv) { return this.put(extr(p, d, bv), m, 0, 0, z); },
    plan: function (p, h, m, y, bv) { var g = extr(p.map(function (q) { return [q[0], -q[1]]; }), h, bv); g.rotateX(-Math.PI / 2); return this.put(g, m, 0, y + h / 2, 0); }, // 위에서 본 모양 (x, z)
    cyl: function (r, l, m, x, y, z, ax, seg, r2) { return this.put(new T.CylinderGeometry(r2 == null ? r : r2, r, l, seg || 18), m, x, y, z, ax === 'z' ? Math.PI / 2 : 0, 0, ax === 'x' ? Math.PI / 2 : 0); },
    rod: function (a, b, r, m, sq) {
      var A = new T.Vector3(a[0], a[1], a[2]), d = new T.Vector3(b[0], b[1], b[2]).sub(A), L = d.length(), g = sq ? new T.BoxGeometry(r * 2, L, r * 2) : new T.CylinderGeometry(r, r, L, 8);
      g.applyMatrix4(new T.Matrix4().compose(A.addScaledVector(d, 0.5), new T.Quaternion().setFromUnitVectors(UP, d.multiplyScalar(1 / L)), new T.Vector3(1, 1, 1))); this.by.push([g, m]); return this;
    },
    line: function (ps, r, m) { for (var i = 1; i < ps.length; i++) this.rod(ps[i - 1], ps[i], r, m); return this; },
    tor: function (R, r, m, x, y, z, rx, ry, rz, arc) { return this.put(new T.TorusGeometry(R, r, 8, 22, arc || Math.PI * 2), m, x, y, z, rx, ry, rz); },
    done: function () { // 같은 재료끼리 한 덩어리로
      var mats = [], g = this.g; this.by.forEach(function (e) { if (mats.indexOf(e[1]) < 0) mats.push(e[1]); });
      var by = this.by; mats.forEach(function (m) {
        var gs = by.filter(function (e) { return e[1] === m; }).map(function (e) { return e[0].index ? e[0].toNonIndexed() : e[0]; }), n = 0, k = 0;
        gs.forEach(function (q) { n += q.attributes.position.count; });
        var P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2);
        gs.forEach(function (q) { P.set(q.attributes.position.array, k * 3); N.set(q.attributes.normal.array, k * 3); U.set(q.attributes.uv.array, k * 2); k += q.attributes.position.count; q.dispose(); });
        var G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); G.setAttribute('uv', new T.BufferAttribute(U, 2)); g.add(new T.Mesh(G, m));
      });
      this.by = []; return g;
    }
  };
  function kit(g) { return new Kit(g); }
  function grp(p, x, y, z) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); if (p) p.add(g); return g; }
  function lay(o, a, b) { var d = b.clone().sub(a), L = d.length() || 1e-4; o.position.copy(a).addScaledVector(d, 0.5); o.scale.set(1, L, 1); o.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / L)); }
  // 유압 실린더: root 안에서 A(물체, 자리)와 B(물체, 자리)를 잇는다
  function ram(root, oa, a, ob, b, r, len) {
    var c1 = new T.Mesh(new T.CylinderGeometry(r, r, 1, 14), M.dark), c2 = new T.Mesh(new T.CylinderGeometry(r * 0.55, r * 0.55, 1, 12), M.steel), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(); root.add(c1); root.add(c2);
    return function () { root.worldToLocal(oa.localToWorld(A.set(a[0], a[1], a[2]))); root.worldToLocal(ob.localToWorld(B.set(b[0], b[1], b[2]))); var L = A.distanceTo(B); C.copy(A).lerp(B, Math.min(0.94, len / L)); lay(c1, A, C); lay(c2, C, B); };
  }
  function wheel(k, r, w, x, y, z, rim) { // 타이어 + 휠
    var s = z < 0 ? -1 : 1; k.cyl(r, w * 0.72, M.rub, x, y, z, 'z', 28); k.cyl(r * 0.965, w, M.rub, x, y, z, 'z', 28);
    k.cyl(r * 0.6, w + 0.012, rim || M.yel, x, y, z, 'z', 22); k.cyl(r * 0.48, w + 0.02, M.dark, x, y, z, 'z', 20); k.cyl(r * 0.2, w + 0.05, rim || M.yel, x, y, z, 'z', 14);
    for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; k.cyl(r * 0.045, 0.02, M.steel, x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36, z + s * (w / 2 + 0.015), 'z', 6); }
    for (i = 0; i < 26; i++) { a = i / 26 * Math.PI * 2; k.box(r * 0.07, 0.018, w * 0.9, M.rub, x + Math.cos(a) * r, y + Math.sin(a) * r, z, 0, 0, a + Math.PI / 2); }
  }

  // ---------- 굴착기 ----------
  // 도는 중심이 (0,0), 균형추 끝까지 2.25m. 운전석은 실제처럼 왼쪽(-z)
  function excavator(parent) {
    var ex = grp(parent), k = kit(ex), i, hy = [];
    [-1, 1].forEach(function (z) { // 궤도
      var c = 1.42, r = 0.335, per = 4 * c + 2 * Math.PI * r, n = 46;
      for (i = 0; i < n; i++) {
        var s = (i + 0.5) / n * per, x, y, a;
        if (s < 2 * c) { x = -c + s; y = r; a = 0; } else if ((s -= 2 * c) < Math.PI * r) { a = -s / r; x = c + Math.sin(-a) * r; y = Math.cos(a) * r; } else if ((s -= Math.PI * r) < 2 * c) { x = c - s; y = -r; a = Math.PI; } else { s -= 2 * c; a = Math.PI - s / r; x = -c - Math.sin(s / r) * r; y = -Math.cos(s / r) * r; }
        k.box(per / n * 0.93, 0.035, 0.6, M.track, x, y + 0.375, z, 0, 0, a); k.box(0.022, 0.055, 0.6, M.track, x + Math.sin(-a) * 0.012, y + 0.375 + Math.cos(a) * 0.012, z, 0, 0, a); k.box(per / n * 0.8, 0.07, 0.16, M.dark, x - Math.sin(-a) * 0.045, y + 0.375 - Math.cos(a) * 0.045, z, 0, 0, a);
      }
      k.cyl(0.25, 0.2, M.grey, c, 0.375, z, 'z', 24); k.cyl(0.25, 0.2, M.grey, -c, 0.375, z, 'z', 14); k.cyl(0.11, 0.34, M.yel, -c, 0.375, z, 'z', 16); k.cyl(0.08, 0.3, M.lite, c, 0.375, z, 'z', 14);
      for (i = 0; i < 6; i++) k.cyl(0.085, 0.3, M.grey, -1.0 + i * 0.4, 0.15, z, 'z', 14);
      [-0.5, 0.5].forEach(function (x) { k.cyl(0.06, 0.3, M.grey, x, 0.6, z, 'z', 12); });
      k.prof([[-1.15, 0.24], [1.15, 0.24], [1.2, 0.4], [1.0, 0.53], [-1.0, 0.53], [-1.2, 0.4]], 0.36, M.yel2, z, 0.02);
    });
    k.plan([[-0.95, -0.85], [-0.55, -0.5], [0.55, -0.5], [0.95, -0.85], [0.95, 0.85], [0.55, 0.5], [-0.55, 0.5], [-0.95, 0.85]], 0.34, M.yel2, 0.55, 0.03);
    k.cyl(0.66, 0.16, M.dark, 0, 0.97, 0, 'y', 32); k.cyl(0.56, 0.1, M.lite, 0, 1.06, 0, 'y', 32); k.done();

    var up = grp(ex, 0, 1.1, 0); k = kit(up);
    k.box(3.0, 0.16, 2.26, M.dark, -0.32, 0.1, 0);
    var cw = [[-1.34, 1.12]], R = 2.25; for (i = 0; i <= 12; i++) { var zz = 1.12 - i / 12 * 2.24; cw.push([-Math.sqrt(R * R - zz * zz), zz]); } cw.push([-1.34, -1.12]);
    k.plan(cw, 0.96, M.grey, 0.08, 0.05);                                                                     // 균형추 (뒤가 둥글다)
    for (i = 0; i < 9; i++) { zz = -0.66 + i * 0.165; k.put(new T.PlaneGeometry(0.168, 0.16), M.str, -Math.sqrt(R * R - zz * zz) - 0.012, 0.3, zz, 0, -Math.PI / 2 + Math.asin(zz / R), 0); }
    [-0.62, 0.62].forEach(function (z) { k.box(0.14, 0.05, 0.14, M.dark, -1.72, 1.06, z); k.tor(0.055, 0.016, M.steel, -1.72, 1.1, z, 0, 0, 0, Math.PI); });
    k.box(0.12, 0.09, 0.14, M.dark, -2.1, 1.09, 0); k.cyl(0.03, 0.05, M.glass, -2.17, 1.09, 0, 'x', 10);   // 후방 카메라
    k.rb(1.05, 0.86, 2.2, 0.06, M.yel, -0.84, 0.6, 0); k.rb(0.9, 0.1, 1.5, 0.04, M.yel, -0.84, 1.07, 0.1);   // 엔진 덮개
    for (i = 0; i < 7; i++) { k.box(0.72, 0.022, 0.02, M.dark, -0.84, 0.46 + i * 0.07, 1.11); k.box(0.72, 0.022, 0.02, M.dark, -0.84, 0.46 + i * 0.07, -1.11); }
    k.cyl(0.055, 0.34, M.dark, -1.1, 1.25, 0.55, 'y', 12); k.cyl(0.05, 0.12, M.dark, -1.13, 1.44, 0.55, 'x', 10); k.cyl(0.12, 0.1, M.dark, -0.62, 1.15, 0.5, 'y', 16);
    k.rb(0.86, 0.74, 0.62, 0.05, M.yel, 0.12, 0.54, 0.81); k.rb(0.6, 0.42, 0.62, 0.05, M.yel, 0.87, 0.38, 0.81);     // 오른쪽 연료통·공구함
    k.box(0.3, 0.02, 0.5, M.dark, 0.87, 0.6, 0.81); k.box(0.34, 0.02, 0.5, M.dark, 0.1, 0.92, 0.81); k.cyl(0.06, 0.05, M.dark, 0.38, 0.94, 0.95, 'y', 12);
    [0.42, 0.66].forEach(function (y) { k.box(0.02, 0.02, 0.4, M.dark, 1.18, y - 0.2, 0.81); }); k.box(0.7, 0.015, 0.01, M.dark, 0.12, 0.7, 1.122); k.box(0.1, 0.03, 0.02, M.dark, 0.3, 0.6, 1.125);
    k.line([[1.1, 0.56, 1.08], [1.1, 1.05, 1.08], [0.5, 1.28, 1.08], [-0.25, 1.28, 1.08], [-0.25, 0.9, 1.08]], 0.018, M.dark); k.rod([0.5, 1.28, 1.08], [0.5, 0.88, 1.08], 0.018, M.dark);
    k.rod([1.1, 1.05, 1.08], [1.16, 1.32, 1.16], 0.014, M.dark); k.rb(0.05, 0.3, 0.2, 0.02, M.dark, 1.17, 1.4, 1.17);       // 오른쪽 후사경
    // 운전실
    var cz = -0.67, cd = 0.9;
    k.prof([[-0.32, 0.16], [1.02, 0.16], [1.18, 0.42], [1.17, 0.62], [-0.32, 0.72]], cd, M.yel, cz, 0.03);
    k.prof([[-0.3, 1.68], [0.84, 1.68], [0.8, 1.76], [-0.26, 1.78]], cd + 0.02, M.yel, cz, 0.02); k.box(0.5, 0.05, 0.5, M.dark, 0.2, 1.79, cz);
    k.prof([[-0.3, 0.7], [1.15, 0.6], [1.06, 1.1], [0.86, 1.7], [-0.3, 1.7]], cd - 0.07, M.glass, cz);
    [cz - cd / 2 + 0.035, cz + cd / 2 - 0.035].forEach(function (z) {
      k.rod([1.15, 0.58, z], [1.05, 1.12, z], 0.03, M.dark, 1); k.rod([1.05, 1.12, z], [0.84, 1.7, z], 0.03, M.dark, 1); k.rod([-0.29, 0.7, z], [-0.29, 1.7, z], 0.035, M.yel, 1); k.rod([0.3, 0.68, z], [0.3, 1.7, z], 0.028, M.yel, 1);
    });
    k.box(0.14, 0.03, 0.02, M.dark, 0.42, 0.62, cz - cd / 2 - 0.01); k.line([[0.38, 0.75, cz - cd / 2 - 0.04], [0.38, 1.35, cz - cd / 2 - 0.04]], 0.014, M.dark); k.rod([1.1, 0.95, cz - 0.2], [0.95, 1.45, cz + 0.05], 0.01, M.dark);
    k.rb(0.44, 0.13, 0.44, 0.04, M.seat, 0.1, 0.62, cz); k.rb(0.13, 0.62, 0.42, 0.04, M.seat, -0.14, 0.96, cz, 0, 0, 0.12); k.box(0.3, 0.05, 0.08, M.seat, 0.16, 0.84, cz - 0.27); k.box(0.3, 0.05, 0.08, M.seat, 0.16, 0.84, cz + 0.27); k.rod([0.3, 0.85, cz - 0.27], [0.32, 1.02, cz - 0.27], 0.016, M.dark); k.rod([0.3, 0.85, cz + 0.27], [0.32, 1.02, cz + 0.27], 0.016, M.dark);
    k.rod([1.08, 1.0, cz - 0.42], [1.2, 1.18, cz - 0.55], 0.014, M.dark); k.rb(0.05, 0.34, 0.2, 0.02, M.dark, 1.22, 1.3, cz - 0.57);   // 왼쪽 후사경
    [-0.25, 0.25].forEach(function (z) { k.box(0.06, 0.09, 0.14, M.lamp, 0.84, 1.83, cz + z); }); k.cyl(0.05, 0.1, M.amb, -0.2, 1.84, cz, 'y', 12);
    var bz = 0.14; [-0.25, 0.25].forEach(function (z) { k.prof([[0.5, 0.1], [1.34, 0.1], [1.36, 0.34], [1.06, 0.92], [0.9, 0.98], [0.74, 0.9]], 0.05, M.yel2, bz + z, 0.01); });
    k.done();

    var bm = grp(up, 0.9, 0.8, bz); k = kit(bm);
    k.prof([[-0.16, 0.1], [0.4, 0.44], [0.95, 0.72], [1.4, 0.83], [1.75, 0.8], [2.2, 0.66], [3.0, 0.38], [3.72, 0.14], [3.74, -0.12], [3.6, -0.17], [2.7, 0.1], [2.1, 0.3], [1.65, 0.4], [1.3, 0.38], [0.9, 0.24], [0.3, -0.06], [0, -0.16], [-0.14, -0.08]], 0.34, M.yel, 0, 0.02);
    k.cyl(0.1, 0.44, M.dark, 0, 0, 0, 'z'); k.cyl(0.09, 0.46, M.dark, 3.6, 0, 0, 'z'); k.cyl(0.08, 0.6, M.dark, 1.5, 0.58, 0, 'z');
    [-0.09, 0.09].forEach(function (z) { k.prof([[1.5, 0.78], [2.1, 0.66], [1.9, 1.0], [1.78, 1.02]], 0.04, M.yel2, z); });
    k.line([[0.3, 0.42, 0.12], [1.2, 0.84, 0.12], [1.75, 0.86, 0.12], [3.0, 0.44, 0.12]], 0.018, M.rub); k.line([[0.3, 0.42, -0.12], [1.2, 0.84, -0.12], [1.75, 0.86, -0.12], [3.0, 0.44, -0.12]], 0.018, M.rub); k.box(0.1, 0.1, 0.1, M.lamp, 1.45, 0.3, 0.24); k.done();
    var ar = grp(bm, 3.6, 0, 0); k = kit(ar);
    k.prof([[-0.5, 0.2], [-0.48, 0.34], [-0.36, 0.38], [0.1, 0.28], [1.2, 0.2], [2.3, 0.12], [2.5, 0.05], [2.5, -0.06], [2.36, -0.12], [1.2, -0.18], [0.35, -0.24], [0, -0.2], [-0.2, -0.05]], 0.28, M.yel, 0, 0.02);
    [-0.08, 0.08].forEach(function (z) { k.prof([[0.02, 0.28], [0.5, 0.24], [0.3, 0.46], [0.18, 0.46]], 0.04, M.yel2, z); }); k.cyl(0.07, 0.34, M.dark, 2.4, 0, 0, 'z'); k.cyl(0.05, 0.36, M.dark, 2.0, 0.02, 0, 'z'); k.done();
    var bk = grp(ar, 2.4, 0, 0); k = kit(bk);
    var oc = [[0.1, 0.03], [0.3, 0.15], [0.52, 0.18], [0.72, 0.1], [0.87, -0.07], [0.94, -0.3], [0.92, -0.6]], ic = [[0.88, -0.6], [0.895, -0.3], [0.835, -0.1], [0.7, 0.05], [0.52, 0.13], [0.31, 0.1], [0.12, -0.01]];
    k.prof(oc.concat(ic), 0.9, M.grey, 0); [-0.44, 0.44].forEach(function (z) { k.prof(oc.concat([[0.8, -0.62], [0.1, -0.24]]), 0.035, M.grey, z); k.prof([[0.94, -0.3], [0.97, -0.5], [0.92, -0.66], [0.8, -0.62], [0.84, -0.4]], 0.05, M.dark, z); });
    k.box(0.05, 0.14, 0.92, M.dark, 0.9, -0.62, 0, 0, 0, -0.12); for (i = 0; i < 5; i++) k.prof([[0.93, -0.6], [0.94, -0.7], [0.855, -0.84], [0.865, -0.66]], 0.08, M.steel, -0.38 + i * 0.19);
    [-0.17, 0.17].forEach(function (z) { k.prof([[-0.09, -0.06], [-0.07, 0.36], [0.03, 0.42], [0.2, 0.3], [0.42, 0.17], [0.15, -0.02], [0.05, -0.08]], 0.05, M.dark, z, 0.008); }); k.prof([[-0.04, 0.34], [0.0, 0.53], [0.06, 0.56], [0.12, 0.53], [0.16, 0.3]], 0.05, M.dark, 0, 0.008); k.cyl(0.045, 0.42, M.lite, 0, 0.34, 0, 'z'); k.cyl(0.06, 0.42, M.lite, 0, 0, 0, 'z'); k.done();
    var tip = grp(bk, 0.88, -0.72, 0), hook = grp(bk, 0.06, 0.5, 0); k = kit(hook); k.tor(0.055, 0.02, M.steel, 0, -0.02, 0, 0, Math.PI / 2, 0); k.box(0.1, 0.16, 0.1, M.dark, 0, -0.14, 0); k.cyl(0.04, 0.16, M.steel, 0, -0.22, 0, 'y'); k.tor(0.12, 0.032, M.steel, 0, -0.38, 0, 0, 0, -2.4, Math.PI * 1.5); k.rod([-0.1, -0.31, 0], [0.1, -0.34, 0], 0.014, M.amb); k.done(); var hookTip = grp(hook, 0, -0.42, 0);
    [-0.24, 0.24].forEach(function (z) { hy.push(ram(up, up, [1.24, 0.28, bz + z], bm, [1.5, 0.58, z], 0.07, 1.05)); });
    hy.push(ram(bm, bm, [1.82, 0.95, 0], ar, [-0.4, 0.28, 0], 0.075, 1.35));
    // 버킷 링크: 실린더 → 링크 → 버킷
    var lk = grp(ar), lv = [], j, a2 = new T.Vector3(), b2 = new T.Vector3(); for (j = 0; j < 4; j++) { var q = new T.Mesh(new T.BoxGeometry(0.06, 1, 0.045), M.dark); ar.add(q); lv.push(q); } hy.push(function () {
      var c = Math.cos(bk.rotation.z), s = Math.sin(bk.rotation.z), ex2 = 2.4 - s * 0.34, ey = c * 0.34, px = 2.0, py = 0.02, dx = ex2 - px, dy = ey - py, d = Math.min(0.98, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, 0.25 - d * d / 4)), nx = -dy / d, ny = dx / d;
      lk.position.set(px + dx / 2 + nx * h, py + dy / 2 + ny * h, 0); lk.updateMatrixWorld(true);
      [-0.2, 0.2].forEach(function (z, n) { lay(lv[n], a2.set(px, py, z), b2.set(lk.position.x, lk.position.y, z)); lay(lv[n + 2], a2.set(ex2, ey, z * 0.6), b2.set(lk.position.x, lk.position.y, z * 0.6)); });
    }); k = kit(lk); k.cyl(0.045, 0.46, M.lite, 0, 0, 0, 'z'); k.done();
    hy.push(ram(ar, ar, [0.24, 0.42, 0], lk, [0, 0, 0], 0.06, 1.05));
    return { ex: ex, up: up, boom: bm, arm: ar, bucket: bk, hook: hook, tip: tip, hookTip: hookTip, upd: function () { hook.rotation.z = -(bm.rotation.z + ar.rotation.z + bk.rotation.z); ex.updateMatrixWorld(true); hy.forEach(function (f) { f(); }); } };
  }

  // ---------- 지게차 ----------
  // body: 차체(앞 +x), fork: 포크 묶음(x=0.8). upd(포크 높이)를 부르면 안쪽 마스트가 따라 올라간다
  function forklift(body, fork) {
    var k = kit(body), i;
    [0.56, -0.56].forEach(function (z) { wheel(k, 0.32, 0.24, 0.45, 0.32, z); }); [0.47, -0.47].forEach(function (z) { wheel(k, 0.27, 0.2, -1.25, 0.27, z); });
    k.box(1.5, 0.28, 0.66, M.dark, -0.4, 0.38, 0); k.cyl(0.07, 1.0, M.dark, 0.45, 0.32, 0, 'z'); k.cyl(0.06, 0.9, M.dark, -1.25, 0.27, 0, 'z');
    k.prof([[-1.84, 0.32], [-1.9, 0.62], [-1.88, 0.95], [-1.74, 1.16], [-1.5, 1.24], [-1.08, 1.24], [-1.08, 0.62], [-1.58, 0.6], [-1.64, 0.32]], 1.14, M.grey, 0, 0.05);      // 균형추
    k.rb(0.3, 0.3, 0.16, 0.05, M.dark, -1.86, 0.5, 0); k.box(0.03, 0.1, 0.9, M.str, -1.9, 0.8, 0);
    k.rb(0.8, 0.5, 1.02, 0.05, M.yel, -0.74, 0.7, 0); k.box(0.6, 0.02, 0.01, M.dark, -0.72, 0.74, 0.515); k.box(0.6, 0.02, 0.01, M.dark, -0.72, 0.74, -0.515);                          // 엔진 덮개
    [-0.45, 0.45].forEach(function (z) { k.prof([[-1.02, 0.28], [0.06, 0.28], [0.06, 0.52], [-1.02, 0.56]], 0.16, M.yel, z, 0.02); k.box(0.34, 0.03, 0.14, M.dark, -0.16, 0.4, z * 1.24); });
    k.box(0.74, 0.04, 0.96, M.dark, -0.02, 0.52, 0);
    k.prof([[0.14, 0.5], [0.44, 0.5], [0.46, 0.92], [0.34, 1.08], [0.2, 1.08]], 0.84, M.yel, 0, 0.03); k.box(0.1, 0.06, 0.6, M.dark, 0.25, 1.1, 0);                                         // 앞 계기판
    [0.56, -0.56].forEach(function (z) { var p = [], a; for (i = 0; i <= 10; i++) { a = i / 10 * Math.PI; p.push([0.45 + Math.cos(a) * 0.41, 0.34 + Math.sin(a) * 0.41]); } for (i = 10; i >= 0; i--) { a = i / 10 * Math.PI; p.push([0.45 + Math.cos(a) * 0.37, 0.34 + Math.sin(a) * 0.37]); } k.prof(p, 0.26, M.yel, z); });
    k.rod([0.22, 0.95, 0], [0.0, 1.22, 0], 0.03, M.dark); k.tor(0.16, 0.018, M.seat, -0.01, 1.23, 0, Math.PI / 2, 0.68, 0); k.rod([-0.01 - 0.1, 1.15, 0], [0.1, 1.31, 0], 0.012, M.seat); k.rod([0, 1.23, -0.15], [0, 1.23, 0.15], 0.012, M.seat);
    [-0.2, -0.27, -0.34].forEach(function (z) { k.rod([0.24, 1.1, z], [0.18, 1.27, z], 0.01, M.steel); k.cyl(0.02, 0.04, M.rub, 0.175, 1.28, z, 'y', 8); });
    k.rb(0.48, 0.1, 0.5, 0.04, M.seat, -0.62, 0.97, 0); k.rb(0.11, 0.52, 0.46, 0.04, M.seat, -0.87, 1.26, 0, 0, 0, 0.14); k.line([[-0.84, 1.02, 0.26], [-0.55, 1.16, 0.28], [-0.5, 1.02, 0.28]], 0.012, M.dark); k.line([[-0.84, 1.02, -0.26], [-0.55, 1.16, -0.28], [-0.5, 1.02, -0.28]], 0.012, M.dark);
    [-0.46, 0.46].forEach(function (z) { k.rod([0.38, 0.98, z * 0.9], [0.14, 2.12, z], 0.032, M.dark, 1); k.rod([-1.3, 1.2, z], [-1.12, 2.12, z], 0.032, M.dark, 1); k.rod([0.16, 2.12, z], [-1.14, 2.12, z], 0.032, M.dark, 1); });   // 헤드가드
    k.rod([0.14, 2.12, -0.46], [0.14, 2.12, 0.46], 0.032, M.dark, 1); k.rod([-1.12, 2.12, -0.46], [-1.12, 2.12, 0.46], 0.032, M.dark, 1); for (i = 0; i < 7; i++) k.box(0.03, 0.05, 0.92, M.dark, -0.02 - i * 0.155, 2.13, 0);
    [-0.38, 0.38].forEach(function (z) { k.cyl(0.06, 0.06, M.lamp, 0.2, 1.98, z, 'x', 14); k.box(0.03, 0.08, 0.1, M.red, -1.14, 1.98, z); }); k.cyl(0.045, 0.1, M.amb, -1.0, 2.2, 0.3, 'y', 12); k.cyl(0.14, 0.62, M.lite, -1.38, 1.4, 0, 'z', 18); [-0.18, 0.18].forEach(function (z) { k.cyl(0.145, 0.04, M.dark, -1.38, 1.4, z, 'z', 18); });
    // 바깥 마스트
    function chan(k2, x, y0, y1, z, s) { var h = y1 - y0, y = (y0 + y1) / 2; k2.box(0.13, h, 0.022, M.dark, x, y, z); k2.box(0.022, h, 0.055, M.dark, x - 0.054, y, z - s * 0.027); k2.box(0.022, h, 0.055, M.dark, x + 0.054, y, z - s * 0.027); }
    [1, -1].forEach(function (s) { chan(k, 0.7, 0.1, 2.16, s * 0.37, s); k.cyl(0.035, 1.9, M.lite, 0.61, 1.1, s * 0.28, 'y', 12); k.rod([0.3, 0.62, s * 0.24], [0.64, 0.84, s * 0.3], 0.035, M.dark); });
    [0.16, 1.15, 2.1].forEach(function (y) { k.box(0.05, 0.09, 0.78, M.dark, 0.61, y, 0); }); k.done();
    var inn = grp(body), c1, c2; k = kit(inn); [1, -1].forEach(function (s) { chan(k, 0.72, 0.14, 2.12, s * 0.305, s); k.cyl(0.05, 0.03, M.lite, 0.72, 2.0, s * 0.12, 'z', 16); k.rod([0.61, 1.9, s * 0.28], [0.61, 0.9, s * 0.28], 0.02, M.steel); }); [0.25, 2.08].forEach(function (y) { k.box(0.05, 0.08, 0.64, M.dark, 0.7, y, 0); }); k.done();
    c1 = new T.Mesh(new T.BoxGeometry(0.02, 1, 0.045), M.track); c2 = c1.clone(); body.add(c1); body.add(c2);
    // 포크와 등받이
    k = kit(fork); [0.1, 0.5].forEach(function (y) { k.box(0.05, 0.1, 0.96, M.dark, -0.005, y, 0); }); [-0.24, 0.24].forEach(function (z) { k.box(0.06, 0.56, 0.06, M.dark, -0.04, 0.3, z); });
    [-0.46, 0.46].forEach(function (z) { k.rod([0.0, 0.5, z], [0.0, 1.16, z], 0.02, M.dark, 1); }); k.rod([0, 1.16, -0.46], [0, 1.16, 0.46], 0.02, M.dark, 1); for (i = 0; i < 5; i++) k.rod([0, 0.5, -0.3 + i * 0.15], [0, 1.16, -0.3 + i * 0.15], 0.011, M.dark);
    [-0.25, 0.25].forEach(function (z) { k.prof([[0.02, 0.58], [0.06, 0.58], [0.065, 0.045], [0.12, 0.022], [1.12, 0.006], [1.14, -0.006], [0.04, -0.028], [0.02, 0]], 0.12, M.steel, z); }); k.done();
    return { upd: function (y) { var o = Math.max(0, (y - 0.15) / 2); inn.position.y = o; [c1, c2].forEach(function (c, n) { var a = y + 0.5, b = 2.0 + o; c.position.set(0.77, (a + b) / 2, n ? 0.12 : -0.12); c.scale.y = Math.max(0.01, b - a); }); } };
  }
  function pallet(g, x, y, z, w, d) { // 나무 깔판: 포크가 들어가는 칸이 보인다. y는 윗면
    var k = kit(g), i, n = 7; for (i = 0; i < n; i++) k.box(w / n * 0.8, 0.022, d, M.wood, x - w / 2 + (i + 0.5) * w / n, y - 0.011, z); [-1, 0, 1].forEach(function (s) { k.box(w, 0.1, 0.09, M.wood2, x, y - 0.072, z + s * (d / 2 - 0.045)); }); [-1, 0, 1].forEach(function (s) { k.box(0.1, 0.018, d, M.wood, x + s * (w / 2 - 0.06), y - 0.131, z); }); return k.done();
  }
  function crate(w, h, d) { // 나무 상자 짐
    var g = grp(), k = kit(g), n = Math.max(3, Math.round(h / 0.16)), i; k.box(w - 0.05, h - 0.02, d - 0.05, M.wood2, 0, 0, 0);
    for (i = 0; i < n; i++) { var y = -h / 2 + (i + 0.5) * h / n, t = h / n * 0.9; [-1, 1].forEach(function (s) { k.box(w - 0.03, t, 0.02, M.load, 0, y, s * (d / 2 - 0.02)); k.box(0.02, t, d - 0.03, M.load, s * (w / 2 - 0.02), y, 0); }); }
    [-1, 1].forEach(function (s) { [-1, 1].forEach(function (q) { k.box(0.09, h, 0.025, M.wood, s * (w / 2 - 0.05), 0, q * (d / 2)); k.box(0.025, h, 0.09, M.wood, s * (w / 2), 0, q * (d / 2 - 0.05)); k.box(w, 0.08, 0.025, M.wood, 0, s * (h / 2 - 0.04), q * (d / 2)); k.box(0.025, 0.08, d, M.wood, q * (w / 2), s * (h / 2 - 0.04), 0); }); });
    for (i = 0; i < 6; i++) k.box(w / 6 * 0.92, 0.02, d, M.load, -w / 2 + (i + 0.5) * w / 6, h / 2, 0); return k.done();
  }

  // ---------- 이동식 크레인 ----------
  // crane: 차 전체(앞 -x), turret: 도는 윗몸(y=2.0), A: 아웃트리거를 뻗은 거리, AX: 아웃트리거 앞뒤 자리
  function craneBase(crane, A, AX, mat) {
    var k = kit(crane), i, outs = [];
    [-5.4, -4.3, 1.1, 2.25].forEach(function (x) { [-1, 1].forEach(function (s) { wheel(k, 0.52, 0.42, x, 0.74, s * 1.02, M.lite); }); k.cyl(0.09, 1.9, M.dark, x, 0.74, 0, 'z'); });
    k.box(10.4, 0.36, 1.0, M.dark, -0.9, 1.1, 0);
    k.rb(8.2, 0.26, 2.5, 0.06, M.yel, 0.35, 1.7, 0); k.rb(3.3, 0.16, 2.5, 0.04, M.dark, 1.72, 1.5, 0); k.box(7.6, 0.02, 2.1, M.dark, 0.35, 1.84, 0);
    [-1, 1].forEach(function (s) { // 옆 공구함, 발판, 반사띠
      k.rb(1.5, 0.66, 0.4, 0.05, M.yel, -2.1, 1.2, s * 1.03); k.rb(1.3, 0.66, 0.4, 0.05, M.grey, -0.55, 1.2, s * 1.03); k.box(0.02, 0.56, 0.01, M.dark, -2.1, 1.2, s * 1.235); [-2.4, -1.8, -0.55].forEach(function (x) { k.box(0.16, 0.04, 0.02, M.dark, x, 1.26, s * 1.24); });
      k.box(8.0, 0.05, 0.01, M.red, 0.35, 1.7, s * 1.253); k.rod([-3.15, 0.55, s * 1.1], [-3.15, 1.6, s * 1.1], 0.02, M.lite); k.rod([-2.92, 0.55, s * 1.1], [-2.92, 1.6, s * 1.1], 0.02, M.lite); for (i = 0; i < 4; i++) k.rod([-3.15, 0.62 + i * 0.26, s * 1.1], [-2.92, 0.62 + i * 0.26, s * 1.1], 0.016, M.lite);
      k.box(0.04, 0.16, 0.3, M.red, 4.46, 1.45, s * 1.0); k.box(0.02, 0.26, 0.6, M.str, 4.465, 1.7, s * 0.9);
    });
    k.box(0.1, 0.24, 2.4, M.dark, 4.42, 1.4, 0);
    // 운전실
    k.prof([[-6.72, 0.62], [-6.8, 1.1], [-6.78, 1.78], [-4.98, 1.78], [-4.98, 1.34], [-5.05, 1.34], [-5.98, 1.34], [-6.04, 0.62]], 2.44, M.yel, 0, 0.04);
    k.prof([[-6.5, 2.62], [-5.0, 2.62], [-5.05, 2.78], [-6.3, 2.78]], 2.36, M.yel, 0, 0.04); k.prof([[-6.75, 1.78], [-5.02, 1.78], [-5.02, 2.62], [-6.46, 2.62]], 2.28, M.glass, 0); k.box(0.06, 0.86, 2.3, M.yel, -5.04, 2.2, 0);
    [-1, 1].forEach(function (s) {
      k.rod([-6.73, 1.76, s * 1.14], [-6.45, 2.64, s * 1.14], 0.045, M.yel, 1); k.rod([-5.75, 1.76, s * 1.15], [-5.75, 2.64, s * 1.15], 0.04, M.yel, 1); k.box(0.02, 0.44, 0.012, M.dark, -5.75, 1.55, s * 1.222); k.box(0.16, 0.04, 0.02, M.dark, -5.6, 1.62, s * 1.225);
      k.rb(0.06, 0.2, 0.42, 0.03, M.lamp, -6.8, 0.98, s * 0.92); k.box(0.05, 0.08, 0.14, M.amb, -6.78, 1.18, s * 1.1); k.rod([-6.55, 2.5, s * 1.16], [-6.86, 2.5, s * 1.36], 0.018, M.dark); k.rb(0.08, 0.46, 0.22, 0.03, M.dark, -6.87, 2.26, s * 1.38);
      k.rb(0.5, 0.14, 0.5, 0.04, M.seat, -5.55, 1.86, s * 0.6); k.rb(0.14, 0.7, 0.48, 0.04, M.seat, -5.3, 2.2, s * 0.6); k.rod([-6.7, 1.84, s * 0.55], [-6.56, 2.3, s * 0.15], 0.012, M.dark);
    });
    k.tor(0.2, 0.02, M.seat, -6.1, 2.05, 0.6, 0, Math.PI / 2, 0); k.rb(0.16, 0.26, 2.46, 0.05, M.dark, -6.78, 0.66, 0); k.box(0.03, 0.26, 1.3, M.dark, -6.8, 1.32, 0); for (i = 0; i < 3; i++) k.box(0.02, 0.02, 1.2, M.lite, -6.82, 1.24 + i * 0.08, 0); k.cyl(0.07, 0.12, M.amb, -5.3, 2.84, 0.8, 'y', 12); k.cyl(0.07, 0.12, M.amb, -5.3, 2.84, -0.8, 'y', 12);
    k.box(0.16, 0.9, 0.8, M.dark, -4.5, 2.2, 0); k.box(0.3, 0.1, 0.9, M.rub, -4.5, 2.66, 0); k.cyl(0.1, 0.9, M.lite, -4.75, 2.2, -0.9, 'y', 14);                                            // 붐 받침, 배기통
    // 아웃트리거: 바깥 상자에서 빔이 나와 기둥과 받침으로 선다
    [-AX, AX].forEach(function (x) {
      k.rb(0.5, 0.42, 2.46, 0.03, M.yel, x, 1.28, 0); [-1, 1].forEach(function (s) {
        k.box(0.3, 0.27, A - 0.9, M.grey, x, 1.28, s * (0.9 + (A - 0.9) / 2)); k.box(0.31, 0.06, 0.3, M.str, x, 1.16, s * (A - 0.3)); k.cyl(0.15, 1.0, M.yel, x, 1.14, s * A, 'y', 18); k.cyl(0.09, 0.6, M.steel, x, 0.4, s * A, 'y', 14); k.cyl(0.1, 0.1, M.dark, x, 0.13, s * A, 'y', 14, 0.07); k.cyl(0.16, 0.04, M.dark, x, 1.66, s * A, 'y', 18);
        if (mat) for (i = 0; i < 6; i++) k.box(0.235, 0.12, 1.5, i % 2 ? M.wood : M.wood2, x - 0.625 + i * 0.25, -0.035, s * A);
        var pad = new T.Mesh(new T.BoxGeometry(0.4, 0.08, 0.4), M.dark); pad.position.set(x, 0.06, s * A); crane.add(pad); outs.push({ pad: pad, x: x, s: s });
      });
    });
    k.done(); return outs;
  }
  function craneTop(turret) {
    var k = kit(turret), i, pv = new T.Vector3(0.9, 1.35, 0);
    k.cyl(0.85, 0.2, M.dark, 0, -0.06, 0, 'y', 36); k.cyl(0.74, 0.06, M.lite, 0, 0.05, 0, 'y', 36); k.rb(3.5, 0.24, 2.0, 0.05, M.yel, 0.1, 0.2, 0);
    [-0.42, 0.42].forEach(function (z) { k.prof([[-1.45, 0.3], [-1.35, 0.62], [-0.3, 0.72], [0.45, 1.42], [0.75, 1.64], [1.05, 1.64], [1.3, 1.35], [1.6, 0.3]], 0.07, M.yel, z, 0.015); }); k.cyl(0.13, 1.0, M.dark, 0.9, 1.35, 0, 'z');
    k.rb(1.7, 0.7, 0.62, 0.05, M.yel, 0.35, 0.68, -0.82); for (i = 0; i < 6; i++) k.box(1.1, 0.025, 0.02, M.dark, 0.35, 0.5 + i * 0.07, -1.14); k.rb(1.1, 0.5, 0.56, 0.05, M.grey, 0.75, 0.58, 0.82);
    var cw = [[1.75, -1.2], [2.35, -1.2], [2.6, -0.85], [2.68, 0], [2.6, 0.85], [2.35, 1.2], [1.75, 1.2]]; k.plan(cw, 0.62, M.grey, 0.12, 0.04); k.plan(cw, 0.56, M.grey, 0.78, 0.04); [-0.6, 0.6].forEach(function (z) { k.box(0.02, 0.2, 0.7, M.str, 2.68, 0.42, z * 0.9, 0, z > 0 ? 0.09 : -0.09); k.tor(0.08, 0.02, M.steel, 2.15, 1.36, z, 0, 0, 0, Math.PI); });
    [[1.5, 0.66], [1.55, 1.18]].forEach(function (p) { k.cyl(0.2, 0.62, M.track, p[0], p[1], 0, 'z', 20); [-0.33, 0.33].forEach(function (z) { k.cyl(0.27, 0.03, M.yel, p[0], p[1], z, 'z', 22); }); for (i = 0; i < 9; i++) k.tor(0.2, 0.02, M.lite, p[0], p[1], -0.26 + i * 0.065); });   // 와이어 드럼
    // 조종실 (붐 왼쪽)
    var cz = 0.9, cd = 0.74; k.prof([[-1.75, 0.02], [-1.95, 0.42], [-1.92, 0.72], [-0.42, 0.72], [-0.42, 0.02]], cd, M.yel, cz, 0.03); k.prof([[-1.92, 0.72], [-0.44, 0.72], [-0.44, 1.64], [-1.5, 1.64]], cd - 0.07, M.glass, cz); k.prof([[-1.52, 1.62], [-0.42, 1.62], [-0.46, 1.72], [-1.46, 1.72]], cd, M.yel, cz, 0.02);
    [cz - 0.335, cz + 0.335].forEach(function (z) { k.rod([-1.9, 0.7, z], [-1.5, 1.64, z], 0.028, M.dark, 1); k.rod([-0.45, 0.7, z], [-0.45, 1.64, z], 0.03, M.yel, 1); k.rod([-1.05, 0.7, z], [-1.05, 1.64, z], 0.026, M.yel, 1); });
    k.rb(0.42, 0.12, 0.42, 0.04, M.seat, -0.92, 0.8, cz); k.rb(0.12, 0.6, 0.4, 0.04, M.seat, -0.66, 1.1, cz, 0, 0, -0.12); [-0.25, 0.25].forEach(function (z) { k.rod([-1.15, 0.75, cz + z], [-1.2, 1.02, cz + z], 0.015, M.dark); }); k.box(0.07, 0.1, 0.16, M.lamp, -1.5, 1.77, cz); k.done();

    // 붐: 네 마디가 안에서 밖으로 뻗는다 (y 방향, 밑면은 -x)
    var boom = grp(turret), sec = [], H = [0.66, 0.55, 0.45, 0.36], W = [0.56, 0.46, 0.37, 0.29], LEN = 9;
    for (i = 0; i < 4; i++) {
      var g = grp(boom); k = kit(g); var h = H[i] / 2, w = W[i] / 2, y0 = i ? 0.3 : -0.7, l = LEN - y0, e = extr([[h, -w], [h, w], [-h * 0.35, w], [-h * 0.85, w * 0.55], [-h, 0], [-h * 0.85, -w * 0.55], [-h * 0.35, -w]], l, 0.01); e.rotateX(-Math.PI / 2);
      k.put(e, i % 2 ? M.yel2 : M.yel, 0, y0 + l / 2, 0); if (i < 3) k.box(H[i] + 0.07, 0.16, W[i] + 0.07, M.dark, 0, LEN - 0.08, 0);
      if (!i) { k.cyl(0.2, W[0] + 0.1, M.dark, 0, 0, 0, 'z'); k.prof([[-0.3, 3.0], [-0.5, 3.45], [-0.5, 3.75], [-0.3, 4.2]], 0.3, M.yel2, 0, 0.02); }
      if (i === 3) { [-0.11, 0.11].forEach(function (z) { k.prof([[0.2, LEN - 0.55], [0.34, LEN - 0.2], [0.24, LEN + 0.1], [-0.12, LEN + 0.16], [-0.34, LEN], [-0.2, LEN - 0.55]], 0.04, M.dark, z * 1.9, 0.005); k.cyl(0.19, 0.05, M.lite, 0.1, LEN - 0.06, z, 'z', 20); k.cyl(0.15, 0.05, M.lite, -0.2, LEN - 0.04, z, 'z', 18); }); k.cyl(0.05, 0.5, M.steel, 0.1, LEN - 0.06, 0, 'z', 10); }
      k.done(); sec.push(g);
    }
    var cable = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1, 6), M.track); turret.add(cable);
    var L1 = ram(turret, turret, [-1.1, 0.42, 0], boom, [-0.42, 3.6, 0], 0.17, 3.0), va = new T.Vector3(), vb = new T.Vector3(), d = new T.Vector3();
    // 훅 블록과 줄걸이
    var hk = grp(turret); k = kit(hk); [-0.13, 0.13].forEach(function (z) { k.prof([[-0.2, 0.12], [-0.24, 0.42], [-0.12, 0.62], [0.12, 0.62], [0.24, 0.42], [0.2, 0.12]], 0.04, M.yel, z, 0.008); k.box(0.3, 0.1, 0.005, M.str, 0, 0.26, z * 1.18); }); k.cyl(0.2, 0.14, M.dark, 0, 0.38, 0, 'z', 20); k.cyl(0.06, 0.16, M.steel, 0, 0.06, 0, 'y', 12); k.tor(0.12, 0.035, M.steel, 0, -0.12, 0, 0, 0, -2.4, Math.PI * 1.5); k.done();
    var sl = [], j; for (j = 0; j < 4; j++) { var q = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1, 6), M.track); turret.add(q); sl.push(q); }
    return {
      // tip: 붐 끝(윗몸 기준), hookY: 짐 윗면 높이, show: 줄이 짐을 달고 있는가
      pose: function (tip, hookY, show, hw) {
        d.subVectors(tip, pv); var L = d.length(), n; boom.position.copy(pv); boom.quaternion.setFromUnitVectors(UP, d.normalize()); for (n = 1; n < 4; n++) sec[n].position.y = (L - LEN) * n / 3;
        turret.updateMatrixWorld(true); L1(); turret.worldToLocal(boom.localToWorld(va.set(0.3, L - 0.1, 0))); lay(cable, vb.set(1.5, 1.4, 0), va);
        hk.visible = show; sl.forEach(function (s, n2) { s.visible = show; if (show) lay(s, va.set(tip.x, hookY + 0.95, 0), vb.set(tip.x + (n2 & 1 ? hw : -hw), hookY, n2 & 2 ? hw : -hw)); }); hk.position.set(tip.x, hookY + 1.13, 0);
        return hookY + 1.7;                                                                                     // 와이어가 내려올 높이
      }
    };
  }
  // 버킷 핀을 (앞으로 r, 높이 y) 자리에 두고 버킷을 tot 각도로 기울인다 (굴착기 안쪽 치수)
  function reach(rig, r, y, tot) {
    var x = r - 0.9, h = y - 1.9, d = Math.min(5.9, Math.max(1.5, Math.hypot(x, h))), a = Math.atan2(h, x) + Math.acos((12.96 + d * d - 5.76) / (7.2 * d)), b = -(Math.PI - Math.acos((12.96 + 5.76 - d * d) / 17.28));
    rig.boom.rotation.z = a; rig.arm.rotation.z = b; rig.bucket.rotation.z = tot - a - b; rig.upd();
  }

  // ---------- 콘크리트 펌프카 ----------
  // truck: 차(앞 -x, 붐이 도는 자리가 x=0), pose(붐 마디 네 점, 각도 셋(도), 호스 점들)
  function hoseTube(parent, r, m) {
    var N = 28, K = 10, P = new Float32Array((N + 1) * (K + 1) * 3), Q = new Float32Array(P.length), ix = [], i, j, g = new T.BufferGeometry();
    for (i = 0; i < N; i++) for (j = 0; j < K; j++) { var a = i * (K + 1) + j, b = a + K + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setIndex(ix); var o = new T.Mesh(g, m); o.frustumCulled = false; parent.add(o);
    var Z = new T.Vector3(0, 0, 1), t = new T.Vector3(), n = new T.Vector3(), b2 = new T.Vector3(), p = new T.Vector3();
    return function (pts) {
      var c = new T.CatmullRomCurve3(pts, false, 'centripetal'), k = 0;
      for (i = 0; i <= N; i++) { c.getPoint(i / N, p); c.getTangent(i / N, t); n.crossVectors(Z, t).normalize(); b2.crossVectors(t, n); for (j = 0; j <= K; j++) { var w = j / K * Math.PI * 2, u = Math.cos(w), v = Math.sin(w), q = i % 7 === 0 ? 1.18 : 1; Q[k] = n.x * u + b2.x * v; Q[k + 1] = n.y * u + b2.y * v; Q[k + 2] = n.z * u + b2.z * v; P[k] = p.x + Q[k] * r * q; P[k + 1] = p.y + Q[k + 1] * r * q; P[k + 2] = p.z + Q[k + 2] * r * q; k += 3; } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingBox();
    };
  }
  function pumpCar(parent, LS) {
    var D = Math.PI / 180, truck = grp(parent), k = kit(truck), i, W = std(0xE9ECEF, 0.42, 0.12), pad = -5.5;
    [-7.55, -6.45].forEach(function (x) { [-1, 1].forEach(function (s) { wheel(k, 0.5, 0.34, x, 0.5, s * 1.05, M.lite); }); k.cyl(0.08, 2, M.dark, x, 0.5, 0, 'z'); });
    [-2.75, -1.6].forEach(function (x) { [-1, 1].forEach(function (s) { wheel(k, 0.5, 0.56, x, 0.5, s * 0.96, M.lite); }); k.cyl(0.11, 1.9, M.dark, x, 0.5, 0, 'z'); });
    [-0.42, 0.42].forEach(function (z) { k.box(9.1, 0.26, 0.1, M.dark, -4.0, 0.92, z); });
    k.rb(6.3, 0.16, 2.4, 0.04, M.yel, -3.1, 1.2, 0); k.box(6.1, 0.02, 2.2, M.dark, -3.1, 1.29, 0);
    // 운전실
    k.prof([[-8.72, 0.5], [-8.8, 0.95], [-8.78, 1.72], [-6.86, 1.72], [-6.86, 1.1], [-7.02, 1.1], [-8.08, 1.1], [-8.12, 0.5]], 2.36, W, 0, 0.05);
    k.prof([[-8.52, 2.62], [-6.9, 2.62], [-6.94, 2.86], [-7.3, 2.94], [-8.2, 2.84]], 2.3, W, 0, 0.05); k.prof([[-8.75, 1.72], [-6.92, 1.72], [-6.92, 2.62], [-8.48, 2.62]], 2.2, M.glass, 0); k.box(0.07, 0.94, 2.24, W, -6.93, 2.18, 0);
    [-1, 1].forEach(function (s) {
      k.rod([-8.73, 1.7, s * 1.1], [-8.47, 2.65, s * 1.1], 0.045, W, 1); k.rod([-7.62, 1.7, s * 1.11], [-7.62, 2.65, s * 1.11], 0.05, W, 1); k.box(0.62, 0.9, 0.04, W, -7.27, 2.18, s * 1.1); k.box(0.02, 0.5, 0.012, M.dark, -7.62, 1.45, s * 1.19); k.box(0.16, 0.04, 0.02, M.dark, -7.76, 1.56, s * 1.19);
      k.rb(0.06, 0.22, 0.46, 0.03, M.lamp, -8.8, 0.86, s * 0.88); k.box(0.05, 0.1, 0.12, M.amb, -8.78, 1.06, s * 1.08); k.rod([-8.55, 2.52, s * 1.12], [-8.86, 2.5, s * 1.36], 0.018, M.dark); k.rb(0.08, 0.5, 0.22, 0.03, M.dark, -8.88, 2.24, s * 1.38);
      k.rb(0.5, 0.14, 0.5, 0.04, M.seat, -7.45, 1.82, s * 0.6); k.rb(0.14, 0.72, 0.48, 0.04, M.seat, -7.18, 2.16, s * 0.6); k.rod([-8.72, 1.78, s * 0.6], [-8.56, 2.3, s * 0.18], 0.012, M.dark); k.box(0.5, 0.05, 0.3, M.dark, -8.35, 0.5, s * 1.02);
    });
    k.tor(0.2, 0.02, M.seat, -8.02, 2.0, 0.6, 0, Math.PI / 2, 0); k.rb(0.16, 0.28, 2.4, 0.05, M.dark, -8.78, 0.52, 0); k.box(0.03, 0.34, 1.5, M.dark, -8.8, 1.36, 0); for (i = 0; i < 4; i++) k.box(0.02, 0.025, 1.4, M.lite, -8.825, 1.24 + i * 0.08, 0); [-0.8, 0.8].forEach(function (z) { k.cyl(0.07, 0.12, M.amb, -7.3, 3.0, z, 'y', 12); });
    // 물탱크, 압송 실린더, 공구함, 발판
    k.rb(1.1, 0.9, 1.9, 0.14, W, -5.55, 1.78, 0); k.cyl(0.13, 0.05, M.dark, -5.55, 2.26, 0.4, 'y', 16); k.box(0.02, 0.5, 0.08, M.glass, -4.985, 1.78, 0.6);
    [-0.26, 0.26].forEach(function (z) { k.cyl(0.17, 3.3, M.grey, -2.9, 1.52, z, 'x', 20); k.cyl(0.11, 0.9, M.steel, -4.55, 1.52, z, 'x', 16); for (i = 0; i < 5; i++) k.cyl(0.2, 0.06, M.dark, -4.4 + i * 0.75, 1.52, z, 'x', 20); });
    k.rb(0.46, 0.5, 0.9, 0.05, M.yel, -1.0, 1.56, 0);
    [-1, 1].forEach(function (s) {
      k.rb(1.35, 0.56, 0.36, 0.05, W, -4.25, 0.84, s * 1.0); k.box(0.02, 0.48, 0.01, M.dark, -4.25, 0.84, s * 1.185); [-4.55, -3.95].forEach(function (x) { k.box(0.14, 0.04, 0.02, M.dark, x, 0.9, s * 1.19); });
      k.box(6.1, 0.06, 0.012, M.red, -3.1, 1.2, s * 1.206); var p = [], a; for (i = 0; i <= 12; i++) { a = i / 12 * Math.PI; p.push([-2.175 + Math.cos(a) * 1.22, 0.62 + Math.sin(a) * 0.5]); } for (i = 12; i >= 0; i--) { a = i / 12 * Math.PI; p.push([-2.175 + Math.cos(a) * 1.18, 0.62 + Math.sin(a) * 0.46]); } k.prof(p, 0.62, M.dark, s * 0.96);
      k.line([[-4.9, 1.3, s * 1.12], [-4.9, 2.15, s * 1.12], [-1.3, 2.15, s * 1.12], [-1.3, 1.3, s * 1.12]], 0.02, M.yel); [-3.7, -2.5].forEach(function (x) { k.rod([x, 1.3, s * 1.12], [x, 2.15, s * 1.12], 0.018, M.yel); }); k.rod([-4.9, 1.74, s * 1.12], [-1.3, 1.74, s * 1.12], 0.015, M.yel);
    });
    // 뒤쪽 호퍼 (콘크리트를 받는 통)
    k.prof([[0.72, 0.66], [1.36, 0.66], [1.72, 1.5], [1.72, 1.62], [0.66, 1.62], [0.66, 0.9]], 1.6, M.yel, 0, 0.03); k.box(0.98, 0.03, 1.5, M.dark, 1.18, 1.635, 0); for (i = 0; i < 9; i++) k.box(0.98, 0.05, 0.025, M.lite, 1.18, 1.65, -0.68 + i * 0.17); [0.72, 1.18, 1.64].forEach(function (x) { k.box(0.03, 0.05, 1.5, M.lite, x, 1.65, 0); });
    k.box(0.03, 0.3, 1.66, M.rub, 1.74, 1.74, 0, 0, 0, -0.3); [-0.5, 0.5].forEach(function (z) { k.box(0.04, 0.12, 0.26, M.red, 1.52, 0.92, z * 1.3, 0, 0, -0.4); }); k.cyl(0.16, 0.12, M.dark, 1.08, 1.05, 0.86, 'z', 16); k.box(0.02, 0.18, 1.5, M.str, 1.58, 1.14, 0, 0, 0, -0.4);
    // 붐 기둥
    k.rb(1.5, 0.86, 1.5, 0.08, M.yel, 0, 1.2, 0); k.cyl(0.62, 0.66, M.yel, 0, 1.95, 0, 'y', 30, 0.55); k.cyl(0.72, 0.14, M.dark, 0, 2.32, 0, 'y', 36); k.cyl(0.66, 0.1, M.lite, 0, 2.44, 0, 'y', 36); for (i = 0; i < 18; i++) k.cyl(0.03, 0.05, M.steel, Math.cos(i * 0.349) * 0.6, 2.5, Math.sin(i * 0.349) * 0.6, 'y', 6);
    k.cyl(0.56, 0.2, M.yel, 0, 2.58, 0, 'y', 30); [-0.34, 0.34].forEach(function (z) { k.prof([[-0.5, 2.62], [0.95, 2.62], [0.95, 2.82], [0.4, 3.1], [0.26, 3.52], [0.1, 3.66], [-0.14, 3.66], [-0.3, 3.5]], 0.09, M.yel, z, 0.015); }); k.cyl(0.13, 0.94, M.dark, 0, 3.4, 0, 'z', 20); k.cyl(0.1, 0.8, M.dark, 0.72, 2.78, 0, 'z', 16);
    k.line([[1.0, 1.3, -0.5], [0.62, 1.75, -0.66], [0.3, 2.2, -0.72], [0.1, 3.0, -0.66], [0, 3.4, -0.5]], 0.075, M.lite); k.cyl(0.1, 0.06, M.dark, 0.2, 2.6, -0.69, 'y', 14);
    // 아웃트리거: 옆으로 나온 보 끝에서 기둥이 내려와 나무 받침 위에 선다
    [pad, 0].forEach(function (x) {
      k.rb(0.56, 0.42, 2.3, 0.04, M.yel, x, 1.0, 0); [-1, 1].forEach(function (s) {
        k.box(0.34, 0.28, 2.0, M.grey, x, 1.0, s * 2.0); k.box(0.35, 0.07, 0.34, M.str, x, 0.89, s * 2.66); k.cyl(0.14, 0.8, M.yel, x, 1.02, s * 3.0, 'y', 18); k.cyl(0.085, 0.5, M.steel, x, 0.4, s * 3.0, 'y', 14); k.cyl(0.21, 0.06, M.dark, x, 0.17, s * 3.0, 'y', 20); k.cyl(0.16, 0.04, M.dark, x, 1.44, s * 3.0, 'y', 18);
        for (i = 0; i < 3; i++) k.box(0.215, 0.13, 0.7, i % 2 ? M.wood : M.wood2, x - 0.235 + i * 0.235, 0.07, s * 3.0);
      });
    });
    k.done();
    // 붐 세 마디. 접으면 겹치지 않게 가운데 마디가 옆으로 비켜 있다
    var sg = [], Zs = [0, 0.43, 0.02], pz = [-0.3, 0.68, -0.22], HB = [[0.3, 0.23], [0.22, 0.17], [0.17, 0.1]], WB = [0.42, 0.34, 0.27], rams = [];
    LS.forEach(function (L, n) {
      var g = grp(parent), z = Zs[n], h0 = HB[n][0], h1 = HB[n][1], w = WB[n], q = pz[n], s = q < 0 ? -1 : 1; k = kit(g);
      k.prof([[-0.1, -0.16], [0.14, -h0 * 0.9], [1.1, -h0], [L - 0.5, -h1], [L - 0.06, -h1 * 0.8], [L + 0.1, 0], [L - 0.06, h1 * 0.8], [L - 0.5, h1], [1.1, h0], [0.14, h0 * 0.9], [-0.1, 0.16]], w, M.yel, z, 0.025);
      [[0.5, h0], [L - 0.62, h1]].forEach(function (e) { k.box(0.5, e[1] * 2 + 0.05, w + 0.03, M.yel2, e[0], 0, z); });
      for (i = 1; i < 4; i++) k.box(0.05, 0.04, w + 0.02, M.yel2, L * i / 4, h0 + (h1 - h0) * i / 4 + 0.005, z);
      if (n < 2) { var za = Math.min(z - w / 2, Zs[n + 1] - WB[n + 1] / 2) - 0.05, zb = Math.max(z + w / 2, Zs[n + 1] + WB[n + 1] / 2) + 0.05; k.cyl(0.21 - n * 0.03, zb - za - 0.06, M.yel2, L, 0, (za + zb) / 2, 'z', 24); k.cyl(0.1, zb - za + 0.04, M.dark, L, 0, (za + zb) / 2, 'z', 18); }
      // 압송관과 이음쇠
      k.cyl(0.062, L, M.lite, L / 2, 0, q, 'x', 14); for (i = 0; i <= 4; i++) k.cyl(0.085, 0.07, M.dark, 0.35 + (L - 0.7) * i / 4, 0, q, 'x', 14); for (i = 0; i < 4; i++) k.box(0.07, 0.07, Math.abs(q - z) - w / 2 + 0.05, M.dark, 0.9 + (L - 1.8) * i / 3, -0.02, (q + z + s * w / 2) / 2);
      if (n) { var q0 = pz[n - 1]; k.cyl(0.062, Math.abs(q - q0), M.lite, 0, 0, (q + q0) / 2, 'z', 14); [q, q0].forEach(function (v) { k.put(new T.SphereGeometry(0.075, 12, 10), M.lite, 0, 0, v); }); } else k.put(new T.SphereGeometry(0.075, 12, 10), M.lite, 0, 0, q);
      if (n === 2) { k.cyl(0.062, 0.26, M.lite, L, 0, (q + 0.02) / 2, 'z', 14); k.put(new T.SphereGeometry(0.085, 12, 10), M.lite, L, 0, 0.02); k.put(new T.SphereGeometry(0.075, 12, 10), M.lite, L, 0, q); k.box(0.1, 0.1, 0.1, M.red, L - 0.5, h1 + 0.06, z); }
      if (n === 0) k.cyl(0.08, w + 0.14, M.dark, 2.3, -h0 + 0.02, 0, 'z', 14);
      k.done(); sg.push(g);
    });
    rams.push(ram(parent, truck, [0.72, 2.78, 0], sg[0], [2.3, -0.3, 0], 0.13, 1.75));
    // 마디 사이 굽힘 장치: 실린더 → 꺾쇠 → 다음 마디
    [0, 1].forEach(function (n) {
      var A = sg[n], L = LS[n], z = Zs[n], lk = grp(A), bars = [], j, a = new T.Vector3(), b = new T.Vector3(), up = n ? -1 : 1, h = HB[n][1], e = [z + WB[n] / 2 + 0.03, z - WB[n] / 2 - 0.03];
      for (j = 0; j < 4; j++) { var q = new T.Mesh(new T.BoxGeometry(0.11, 1, 0.035), M.dark); A.add(q); bars.push(q); } k = kit(lk); k.cyl(0.055, WB[n] + 0.14, M.lite, 0, 0, z, 'z', 12); k.done(); kit(A).box(0.34, 0.16, 0.12, M.yel2, L - 3.5, up * (h + 0.1), z).done();
      var R = ram(A, A, [L - 3.45, up * (h + 0.16), z], lk, [0, 0, z], 0.085 - n * 0.015, 1.95);
      rams.push(function (ang) {
        var r = ang[n + 1] - ang[n], c = Math.cos(r * D / 2), s = Math.sin(r * D / 2), m = 0.6 * c, t = Math.sqrt(Math.max(0.01, 0.42 - 0.36 * c * c)), px = L - 0.6 + m * c, py = m * s, nx = -s * t, ny = c * t; if (n) { nx = -nx; ny = -ny; if (r < -180) { /* 접힌 쪽도 같은 방향 */ } }
        lk.position.set(px + nx, py + ny, 0); lk.updateMatrixWorld(true);
        e.forEach(function (w, i2) { lay(bars[i2], a.set(L - 0.6, 0, w), b.set(px + nx, py + ny, w)); lay(bars[i2 + 2], a.set(L + 0.6 * Math.cos(r * D), 0.6 * Math.sin(r * D), w), b.set(px + nx, py + ny, w)); }); R();
      });
    });
    var tube = hoseTube(parent, 0.085, M.rub);
    return { truck: truck, pose: function (x0, pts, ang, hose) { truck.position.x = x0; truck.updateMatrixWorld(true); sg.forEach(function (g, n) { g.position.copy(pts[n]); g.rotation.z = ang[n] * D; g.updateMatrixWorld(true); }); rams.forEach(function (f) { f(ang); }); tube(hose); } };
  }
  // ---------- 타워크레인 ----------
  // 마스트 한 칸 (높이 3m, 폭 1.8m). y0가 아래쪽
  function mast(k, y0, c, land) {
    var q = 0.82, i, f, F = [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]];
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (p) {
      k.box(0.17, 2.98, 0.17, c, p[0] * q, y0 + 1.5, p[1] * q); [0.05, 2.95].forEach(function (y) { k.box(0.27, 0.09, 0.27, c, p[0] * q, y0 + y, p[1] * q); });
      [[0.1, 0.1], [-0.1, 0.1], [0.1, -0.1], [-0.1, -0.1]].forEach(function (b) { k.cyl(0.022, 0.24, M.steel, p[0] * q + b[0], y0, p[1] * q + b[1], 'y', 6); });
    });
    for (f = 0; f < 4; f++) {
      var e = F[f], a = [e[0] * q, e[1] * q], b = [e[2] * q, e[3] * q]; if (f % 2) { var t = a; a = b; b = t; }
      [0.12, 1.5, 2.88].forEach(function (y) { k.rod([a[0], y0 + y, a[1]], [b[0], y0 + y, b[1]], 0.04, c, 1); });
      k.rod([a[0], y0 + 0.16, a[1]], [b[0], y0 + 1.46, b[1]], 0.036, c, 1); k.rod([b[0], y0 + 1.54, b[1]], [a[0], y0 + 2.84, a[1]], 0.036, c, 1);
      [[a, 0.2], [b, 1.5], [a, 2.8]].forEach(function (g) { var x = g[0][0] * 0.9, z = g[0][1] * 0.9; if (f % 2) k.box(0.02, 0.26, 0.24, c, g[0][0], y0 + g[1], z); else k.box(0.24, 0.26, 0.02, c, x, y0 + g[1], g[0][1]); });
    }
    // 안쪽 사다리와 등받이 울
    [-0.2, 0.2].forEach(function (z) { k.rod([-0.55, y0, z], [-0.55, y0 + 3, z], 0.022, M.lite); }); for (i = 0; i < 10; i++) k.rod([-0.55, y0 + 0.15 + i * 0.3, -0.2], [-0.55, y0 + 0.15 + i * 0.3, 0.2], 0.014, M.lite);
    for (i = 0; i < 3; i++) k.tor(0.34, 0.014, M.lite, -0.47, y0 + 0.5 + i, 0, Math.PI / 2, 0, -Math.PI * 0.62, Math.PI * 1.24);
    if (land) { k.box(0.95, 0.04, 1.5, M.dark, 0.28, y0 + 0.14, 0); k.box(0.4, 0.04, 0.45, M.dark, -0.4, y0 + 0.14, 0.52); k.box(0.4, 0.04, 0.45, M.dark, -0.4, y0 + 0.14, -0.52); }
  }
  function rail(k, ps, y, h, m, mid) { // 난간: ps를 잇는 기둥과 가로대
    ps.forEach(function (p) { k.rod([p[0], y, p[1]], [p[0], y + h, p[1]], 0.022, m); });
    for (var i = 1; i < ps.length; i++) [h, h * 0.55].concat(mid || []).forEach(function (v) { k.rod([ps[i - 1][0], y + v, ps[i - 1][1]], [ps[i][0], y + v, ps[i][1]], 0.018, m); });
  }
  function signTex() {
    var c = document.createElement('canvas'), x; c.width = 512; c.height = 128; x = c.getContext('2d'); x.fillStyle = '#F4F5F2'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#0E7A43'; x.fillRect(38, 46, 76, 28); x.fillRect(62, 22, 28, 76);
    x.font = '800 82px Pretendard,"Malgun Gothic",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('안전제일', 312, 66); var t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
  }
  function sockTex() { var c = document.createElement('canvas'), x, i; c.width = 8; c.height = 80; x = c.getContext('2d'); for (i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#F4F1EA' : '#F2641A'; x.fillRect(0, i * 16, 8, 16); } return new T.CanvasTexture(c); }
  function tower(scene, o) {
    var Y = M.yel, MH = o.MH, JL = o.JL, CJ = o.CJ, RED = std(0xC8402F, 0.5, 0.15), W = std(0xE6E8E6, 0.45, 0.1), C = std(0x9A9E9F, 0.95, 0), k, i, s;
    // 기초와 마스트
    k = kit(grp(scene)); k.rb(5, 1, 5, 0.05, C, 0, 0.5, 0); k.box(2.5, 0.08, 2.5, M.grey, 0, 1.03, 0);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (p) { k.box(0.22, 2, 0.22, Y, p[0] * 0.82, 2, p[1] * 0.82); k.box(0.56, 0.06, 0.56, M.dark, p[0] * 0.82, 1.1, p[1] * 0.82); [[0.2, 0.2], [-0.2, 0.2], [0.2, -0.2], [-0.2, -0.2]].forEach(function (b) { k.cyl(0.025, 0.16, M.steel, p[0] * 0.82 + b[0], 1.18, p[1] * 0.82 + b[1], 'y', 6); }); });
    for (i = 0; i < 4; i++) { var ca = Math.cos(i * Math.PI / 2), sa = Math.sin(i * Math.PI / 2), pt = function (x, y) { return [x * ca - 0.82 * sa, y, x * sa + 0.82 * ca]; }; k.rod(pt(-0.82, 1.3), pt(0.82, 2.85), 0.045, Y, 1); k.rod(pt(0.82, 1.3), pt(-0.82, 2.85), 0.045, Y, 1); k.rod(pt(-0.82, 2.9), pt(0.82, 2.9), 0.045, Y, 1); }
    k.rb(0.7, 1.3, 0.45, 0.03, M.lite, -1.9, 1.68, 1.3); k.box(0.02, 1.1, 0.01, M.dark, -1.9, 1.68, 1.53); k.box(0.16, 0.16, 0.02, M.str, -2.05, 2.0, 1.53); k.line([[-1.6, 1.2, 1.3], [-1.05, 1.15, 0.6], [-0.7, 1.5, 0.45], [-0.7, MH - 3, 0.45]], 0.025, M.rub);
    rail(k, [[-2.4, -2.4], [0, -2.4], [2.4, -2.4], [2.4, 0], [2.4, 2.4], [0.5, 2.4]], 1, 1.1, Y); rail(k, [[-0.6, 2.4], [-2.4, 2.4], [-2.4, 0], [-2.4, -2.4]], 1, 1.1, Y);
    for (i = 0; 3 + i * 3 < MH - 3.1; i++) mast(k, 3 + i * 3, Y, i % 2 === 1); k.done();
    // 윗부분: 마지막 칸, 선회 장치, 운전실
    var top = grp(scene, 0, MH - 3, 0); k = kit(top); mast(k, 0, Y, 1);
    k.rb(2.3, 0.26, 2.3, 0.04, Y, 0, 3.12, 0); k.cyl(1.02, 0.1, M.dark, 0, 3.3, 0, 'y', 40); k.cyl(0.96, 0.08, M.steel, 0, 3.38, 0, 'y', 40); for (i = 0; i < 28; i++) k.cyl(0.022, 0.05, M.steel, Math.cos(i * 0.2244) * 0.99, 3.37, Math.sin(i * 0.2244) * 0.99, 'y', 6);
    k.rb(2.4, 0.22, 2.0, 0.04, Y, 0, 3.53, 0); [[-0.75, 1.0], [-0.75, -1.0]].forEach(function (p) { k.cyl(0.15, 0.55, M.grey, p[0], 3.92, p[1] * 0.72, 'y', 16); k.cyl(0.11, 0.16, M.dark, p[0], 4.26, p[1] * 0.72, 'y', 16); });
    // 선회부 둘레 발판 (운전실 쪽은 비움)
    k.box(0.75, 0.05, 3.2, M.dark, -1.55, 2.98, 0); k.box(3.1, 0.05, 0.6, M.dark, 0.35, 2.98, -1.3); k.box(1.9, 0.05, 0.45, M.dark, -0.25, 2.98, 1.38); rail(k, [[0.7, 1.6], [-0.6, 1.6], [-1.92, 1.6], [-1.92, 0], [-1.92, -1.6], [-0.2, -1.6], [1.9, -1.6], [1.9, -1.0]], 3.0, 1.05, Y);
    (function () { // 운전실: 앞(+x)과 옆이 유리
      var x = 2.42, y = 2.42, z = 1.5, w = 1.4, g = [[-0.02, -0.96], [0.5, -0.96], [0.86, -0.42], [0.86, 0.86], [-0.02, 0.96]], e = function (p, zz) { return [x + p[0], y + p[1], z + zz]; };
      k.prof([[x - 0.85, y - 1], [x - 0.02, y - 1], [x - 0.02, y + 0.98], [x - 0.85, y + 0.98]], w, W, z, 0.03); k.prof(g.map(function (p) { return [x + p[0], y + p[1]]; }), w - 0.06, M.glass, z);
      [-w / 2 + 0.03, w / 2 - 0.03].forEach(function (zz) { for (var n = 1; n < 5; n++) k.rod(e(g[n - 1], zz), e(g[n], zz), 0.03, W, 1); k.rod(e([0.86, 0.1], zz), e([0, 0.1], zz), 0.018, W, 1); });
      [1, 2, 3].forEach(function (n) { k.rod(e(g[n], -w / 2 + 0.03), e(g[n], w / 2 - 0.03), 0.03, W, 1); }); k.rb(1.9, 0.09, w + 0.16, 0.03, M.dark, x + 0.03, y + 1.02, z); k.rb(0.6, 0.3, 0.7, 0.04, M.lite, x - 0.45, y + 1.22, z); k.box(0.5, 0.06, w - 0.1, M.dark, x + 0.25, y - 0.97, z);
      k.rb(0.5, 0.14, 0.5, 0.04, M.seat, x + 0.1, y - 0.42, z); k.rb(0.14, 0.72, 0.48, 0.04, M.seat, x - 0.12, y - 0.04, z); [-0.34, 0.34].forEach(function (d) { k.rb(0.5, 0.2, 0.16, 0.03, M.dark, x + 0.24, y - 0.34, z + d); k.rod([x + 0.4, y - 0.24, z + d], [x + 0.44, y - 0.06, z + d], 0.014, M.dark); });
      k.box(0.62, 1.6, 0.012, M.grey, x - 0.44, y - 0.08, z + w / 2 + 0.002); k.box(0.56, 0.6, 0.016, M.glass, x - 0.44, y + 0.35, z + w / 2 + 0.006); k.rod([x - 0.2, y - 0.2, z + w / 2 + 0.03], [x - 0.2, y, z + w / 2 + 0.03], 0.012, M.dark);
      [0.9, -0.1].forEach(function (d) { k.rod([1.0, 3.5, z - 0.6 + d * 0.3], [x - 0.5, y + 1.02, z + d * 0.4], 0.05, Y, 1); }); k.box(1.0, 0.05, 0.5, M.dark, x - 0.4, y - 1.02, z + w / 2 + 0.25); rail(k, [[x - 0.9, z + w / 2 + 0.48], [x + 0.1, z + w / 2 + 0.48]], y - 1, 1.0, Y); k.rod([1.0, 3.45, 1.0], [x - 0.7, 3.45, z], 0.06, Y, 1);
    })(); k.done();
    // 꼭대기 기둥 (지브를 당겨 주는 바가 걸리는 곳)
    var jib = grp(top, 0, 3.6, 0), AH = 5.5; k = kit(jib);
    function leg(sx, sz, y) { var t = y / AH; return [sx * (0.78 - 0.62 * t), y, sz * (0.78 - 0.62 * t)]; }
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (p) { k.rod(leg(p[0], p[1], 0.02), leg(p[0], p[1], AH), 0.065, Y, 1); });
    for (i = 0; i < 4; i++) { var ya = 0.1 + i * 1.32, yb = ya + 1.32; [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(function (f, n) { k.rod(leg(f[0], f[1], ya), leg(f[2], f[3], ya), 0.032, Y, 1); var q = (i + n) % 2; k.rod(leg(f[q ? 0 : 2], f[q ? 1 : 3], ya), leg(f[q ? 2 : 0], f[q ? 3 : 1], yb), 0.03, Y, 1); }); }
    k.rb(0.56, 0.3, 0.5, 0.04, Y, 0, AH + 0.05, 0); k.cyl(0.2, 0.07, M.dark, 0.2, AH + 0.02, 0.3, 'z', 20); k.rod([0, AH + 0.2, 0], [0, AH + 1.1, 0], 0.016, M.steel); k.cyl(0.07, 0.14, M.red, -0.16, AH + 0.28, 0, 'y', 12);
    [-0.16, 0.16].forEach(function (z) { k.rod([-0.84, 0.3, z], [-0.24, AH - 0.1, z], 0.018, M.lite); }); for (i = 0; i < 17; i++) { var yy = 0.45 + i * 0.3; k.rod([-0.82 + yy * 0.113, yy, -0.16], [-0.82 + yy * 0.113, yy, 0.16], 0.012, M.lite); }
    // 지브: 삼각 트러스. 아래 두 줄이 트롤리 길
    var n = 24, x0 = 0.9, dx = (JL - x0) / n, B = 0.6, yB = 0.08, H = 1.36, tp = function (i) { return [x0 + (i + 0.5) * dx, i > n - 4 ? H - (i - n + 4) * 0.2 : H, 0]; };
    [-B, B].forEach(function (z) { k.box(JL - x0, 0.13, 0.11, Y, (JL + x0) / 2, yB, z); k.box(JL - x0, 0.02, 0.16, Y, (JL + x0) / 2, yB - 0.07, z); });
    for (i = 0; i < n; i++) {
      var t = tp(i), xa = x0 + i * dx, xb = xa + dx; [-B, B].forEach(function (z) { k.rod([xa, yB, z], t, 0.03, Y); k.rod(t, [xb, yB, z], 0.03, Y); });
      if (i) k.rod(tp(i - 1), t, 0.06, Y, 1); k.rod([xa, yB, -B], [xa, yB, B], 0.03, Y, 1); k.rod([xa, yB, i % 2 ? B : -B], [xb, yB, i % 2 ? -B : B], 0.022, Y);
      if (i % 5 === 0 && i) { [-B, B].forEach(function (z) { k.box(0.3, 0.2, 0.16, M.yel2, xa, yB, z); k.cyl(0.035, 0.22, M.steel, xa - 0.08, yB, z, 'z', 8); k.cyl(0.035, 0.22, M.steel, xa + 0.08, yB, z, 'z', 8); }); k.box(0.3, 0.2, 0.18, M.yel2, xa, H, 0); }
    }
    k.rod([0.62, 0.7, 0], tp(0), 0.06, Y, 1); [-1, 1].forEach(function (z) { k.rod([0.72, yB, z * B], [x0, yB, z * B], 0.07, Y, 1); k.rod([0.7, 0.5, z * 0.55], tp(0), 0.035, Y); });
    k.rb(0.3, 0.5, 1.3, 0.04, M.yel2, JL, yB + 0.1, 0); k.cyl(0.18, 0.08, M.dark, JL - 0.3, yB + 0.16, 0, 'z', 18); k.cyl(0.07, 0.14, M.red, JL, yB + 0.44, 0, 'y', 12); k.rod([x0, 1.05, 0.28], [JL - 0.4, 0.75, 0.28], 0.008, M.steel);
    // 지브와 카운터지브를 당기는 바
    [[10.1, 1], [21.0, 1]].forEach(function (e, q) { [-0.07, 0.07].forEach(function (z) { k.rod([0.22, AH + 0.02 + q * 0.1, z], [e[0], H + 0.1, z], 0.028, M.lite); }); for (i = 1; i < 4 + q * 2; i++) { var u = i / (4 + q * 2); k.box(0.34, 0.1, 0.2, M.dark, 0.22 + (e[0] - 0.22) * u, AH + 0.02 + q * 0.1 + (H + 0.08 - AH - q * 0.1) * u, 0, 0, 0, Math.atan2(H - AH, e[0])); } k.box(0.36, 0.22, 0.24, M.yel2, e[0], H + 0.06, 0); });
    [-1, 1].forEach(function (z) { k.rod([-0.22, AH, z * 0.16], [-CJ + 1.3, 0.42, z * 0.74], 0.028, M.lite); k.box(0.3, 0.3, 0.1, M.yel2, -CJ + 1.3, 0.38, z * 0.74); });
    // 카운터지브: 보 두 줄, 철망 발판, 권상 윈치, 전기함, 균형추
    [-1, 1].forEach(function (z) { k.box(CJ - 0.7, 0.07, 0.2, Y, -(CJ + 0.7) / 2, 0.3, z * 0.74); k.box(CJ - 0.7, 0.07, 0.2, Y, -(CJ + 0.7) / 2, 0.0, z * 0.74); k.box(CJ - 0.7, 0.28, 0.05, Y, -(CJ + 0.7) / 2, 0.15, z * 0.74); });
    for (i = 0; i < 8; i++) k.box(0.1, 0.14, 1.4, Y, -0.9 - i * 1.2, 0.12, 0); k.box(CJ - 2.9, 0.04, 1.36, M.dark, -(CJ - 1.2) / 2, 0.36, 0);
    [-0.86, 0.86].forEach(function (z) { var ps = []; for (i = 0; i <= 6; i++) ps.push([-0.95 - i * (CJ - 1.05) / 6, z]); rail(k, ps, 0.34, 1.05, Y); }); rail(k, [[-CJ, -0.86], [-CJ, 0], [-CJ, 0.86]], 0.34, 1.05, Y);
    k.cyl(0.34, 0.9, M.grey, -4.7, 0.86, 0, 'z', 26); for (i = 0; i < 20; i++) k.tor(0.345, 0.022, M.steel, -4.7, 0.86, -0.41 + i * 0.043); [-0.47, 0.47].forEach(function (z) { k.cyl(0.5, 0.05, M.yel2, -4.7, 0.86, z, 'z', 28); k.prof([[-5.05, 0.38], [-4.35, 0.38], [-4.55, 0.95], [-4.85, 0.95]], 0.06, M.dark, z * 1.12); });
    k.cyl(0.24, 0.8, M.grey, -5.55, 0.72, 0.1, 'z', 20); for (i = 0; i < 7; i++) k.cyl(0.27, 0.025, M.grey, -5.55, 0.72, -0.18 + i * 0.1, 'z', 20); k.rb(0.5, 0.62, 0.22, 0.04, M.dark, -5.15, 0.76, -0.5); k.rb(1.0, 1.25, 0.62, 0.03, W, -2.35, 1.0, -0.3); [-2.6, -2.1].forEach(function (x) { k.box(0.44, 1.1, 0.012, M.lite, x, 1.0, 0.018); k.box(0.03, 0.14, 0.03, M.dark, x + 0.16, 1.0, 0.03); });
    for (i = 0; i < 5; i++) { var xw = -CJ + 0.55 + i * 0.4; k.rb(0.36, 2.35, 1.24, 0.03, C, xw, -0.72, 0); k.box(0.1, 0.1, 1.72, M.dark, xw, 0.5, 0); [-0.4, 0.4].forEach(function (z) { k.box(0.05, 0.2, 0.05, M.steel, xw, 0.48, z); }); } k.box(2.2, 0.08, 0.04, M.dark, -CJ + 1.35, -1.5, 0.64); k.box(2.2, 0.08, 0.04, M.dark, -CJ + 1.35, -1.5, -0.64);
    k.line([[-4.45, 1.18, 0], [0.1, AH - 0.1, 0.3], [0.4, AH - 0.12, 0.3], [x0 + 1.2, 0.72, 0.1], [o.TR, 0.3, 0.05]], 0.014, M.dark); k.done();
    var sg = new T.Mesh(new T.BoxGeometry(3.6, 0.9, 0.04), [W, W, W, W, std(0xFFFFFF, 0.5, 0.05, { map: signTex() }), std(0xFFFFFF, 0.5, 0.05, { map: signTex() })]); sg.position.set(-3.1, 0.95, 0.91); jib.add(sg); var s2 = sg.clone(); s2.position.z = -0.91; jib.add(s2);
    // 바람 자루
    var sock = grp(jib, -CJ + 0.3, 2.0, 0.6), pole = grp(sock), cone = grp(sock, 0.02, 0.5, 0); k = kit(pole); k.rod([0, -1.6, 0], [0, 0.72, 0], 0.03, M.lite); k.done();
    var sk = new T.Mesh(new T.CylinderGeometry(0.13, 0.3, 1.7, 18, 5, true), std(0xFFFFFF, 0.85, 0, { map: sockTex(), side: T.DoubleSide })); sk.rotation.z = -Math.PI / 2; sk.position.x = 0.9; cone.add(sk);
    // 트롤리와 점검 바구니
    var tr = grp(jib, o.TR, -0.2, 0); k = kit(tr); [-0.55, 0.55].forEach(function (x) { k.box(0.12, 0.12, 1.5, M.dark, x, 0.06, 0); [-1, 1].forEach(function (z) { k.cyl(0.11, 0.07, M.steel, x, 0.34, z * 0.72, 'z', 16); k.box(0.14, 0.42, 0.04, M.dark, x, 0.2, z * 0.77); }); }); [-0.6, 0, 0.6].forEach(function (z) { k.box(1.2, 0.1, 0.1, M.dark, 0, 0.04, z); });
    [-0.3, 0.3].forEach(function (x) { k.cyl(0.19, 0.07, M.yel, x, -0.04, 0, 'z', 20); k.cyl(0.05, 0.2, M.steel, x, -0.04, 0, 'z', 10); }); k.box(0.9, 0.04, 0.6, M.dark, 0, -0.9, 1.15); rail(k, [[-0.45, 0.85], [0.45, 0.85], [0.45, 1.45], [-0.45, 1.45], [-0.45, 0.85]], -0.9, 1.0, Y); [-0.45, 0.45].forEach(function (x) { k.rod([x, 0.1, 0.72], [x, 0.1, 0.9], 0.03, Y, 1); }); k.done();
    // 훅 블록
    var hook = grp(scene); k = kit(hook); [-0.07, 0.07].forEach(function (z) { k.rb(0.66, 0.5, 0.03, 0.08, Y, 0, 1.95, z); }); [-0.17, 0.17].forEach(function (x) { k.cyl(0.16, 0.08, M.dark, x, 2.02, 0, 'z', 18); }); k.box(0.3, 0.2, 0.2, M.str, 0, 1.72, 0); k.cyl(0.05, 0.2, M.steel, 0, 1.56, 0, 'y', 12); k.tor(0.13, 0.038, M.dark, 0, 1.34, 0, 0, 0, -Math.PI * 0.85, Math.PI * 1.4); k.done();
    var ropes = [new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 1, 7), M.dark), new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 1, 7), M.dark)]; ropes.forEach(function (r) { scene.add(r); });
    // 매단 짐: 거푸집 패널 (합판 + 강재 틀)
    var load = grp(scene), ply = std(0xC8A46B, 0.85, 0), ST = std(0x3E6C8E, 0.5, 0.15); k = kit(load); k.box(3.0, 1.98, 0.021, ply, 0, -1.0, 0.07); k.rod([-1.5, -0.01, 0], [1.5, -0.01, 0], 0.05, ST, 1); [-1.02, -1.95].forEach(function (y) { k.box(3.0, 0.09, 0.06, ST, 0, y, 0.0); });
    for (i = 0; i < 9; i++) k.box(0.05, 1.96, 0.07, ST, -1.475 + i * 0.36875, -1.0, 0.022); [-0.5, -1.5].forEach(function (y) { [-0.05, 0.05].forEach(function (d) { k.box(3.1, 0.06, 0.05, M.lite, 0, y + d, -0.055); }); }); [-1.2, 1.2].forEach(function (x) { k.box(0.16, 0.22, 0.03, M.dark, x, 0.08, 0); k.tor(0.055, 0.016, M.steel, x, 0.16, 0, 0, Math.PI / 2, 0); [0].forEach(function () { k.rod([x, 0.18, 0], [0, 1.26, 0], 0.016, M.dark); }); }); k.done();
    // 키 올리기 틀(승강 케이지), 유압잭, 새 마스트
    var cage = grp(top), q = 1.34; k = kit(cage);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (p) { k.box(0.16, 7.5, 0.16, RED, p[0] * q, -0.75, p[1] * q); [-4.3, -3.2, 0.2].forEach(function (y) { k.box(0.24, 0.24, 0.24, M.dark, p[0] * 1.1, y, p[1] * 1.1); }); });
    [-4.4, -3.15, 0.05, 1.5, 2.92].forEach(function (y) { [[-q, -q, q, -q], [q, q, -q, q], [-q, q, -q, -q], [q, -q, q, q]].forEach(function (e) { k.rod([e[0], y, e[1]], [e[2], y, e[3]], 0.06, RED, 1); }); });
    [-q, q].forEach(function (z) { k.rod([-q, -3.15, z], [q, -1.55, z], 0.04, RED, 1); k.rod([q, -1.55, z], [-q, 0.05, z], 0.04, RED, 1); k.rod([-q, 0.05, z], [q, 1.5, z], 0.04, RED, 1); k.rod([q, 1.5, z], [-q, 2.92, z], 0.04, RED, 1); }); [-1, 1].forEach(function (x) { k.rod([x * q, 0.05, -q], [x * q, 1.5, q], 0.04, RED, 1); k.rod([x * q, 1.5, q], [x * q, 2.92, -q], 0.04, RED, 1); });
    [-1, 1].forEach(function (z) { k.box(4.4, 0.05, 0.6, M.dark, -0.3 + 0.9, -3.28, z * 1.72); rail(k, [[-1.55, z * 2.0], [-0.1, z * 2.0], [1.35, z * 2.0], [2.75, z * 2.0]], -3.25, 1.05, Y); k.box(2.9, 0.14, 0.1, RED, 2.55, -3.07, z * 0.62); k.rod([q, -4.4, z * 0.62], [3.5, -3.14, z * 0.62], 0.05, RED, 1); k.rod([q, -4.4, z * q], [1.34, -3.3, z * 2.0], 0.04, RED, 1); });
    k.box(0.6, 0.05, 4.0, M.dark, -1.7, -3.28, 0); rail(k, [[-2.0, -2.0], [-2.0, 0], [-2.0, 2.0]], -3.25, 1.05, Y); k.rb(0.45, 0.6, 0.8, 0.04, M.lite, -1.68, -2.93, 1.2); k.line([[-1.6, -2.7, 0.85], [-1.55, -2.0, 0.4], [-1.2, -1.2, 0.12]], 0.025, M.rub); k.box(0.3, 0.26, 2.6, RED, -1.13, -0.32, 0); k.done();
    var jb = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 2.5, 18), M.yel), jr = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 1, 14), M.steel); jb.position.set(-1.12, -1.7, 0); cage.add(jb); scene.add(jr);
    var lug = grp(scene); k = kit(lug); k.box(0.34, 0.26, 1.9, M.dark, -1.05, MH - 6.25, 0); k.done();
    var ns = grp(scene); k = kit(ns); mast(k, 0, Y, 0); k.done();
    var A = new T.Vector3(), D = new T.Vector3();
    return {
      top: top, jib: jib, trolley: tr, load: load, newSec: ns, sock: sock,
      climb: function (c) { cage.visible = lug.visible = jr.visible = ns.visible = c; },
      pose: function (c) { // 줄과 훅은 짐을 따라간다. 키 올리기 때는 훅을 트롤리 밑에 올려 둔다
        top.updateMatrixWorld(true); if (c) { tr.getWorldPosition(A); hook.position.set(A.x, A.y - 4.2, A.z); hook.rotation.y = 0; } else { hook.position.copy(load.position); hook.rotation.y = load.rotation.y; } hook.updateMatrixWorld(true);
        ropes.forEach(function (r, i) { var s = i ? 1 : -1; tr.localToWorld(A.set(s * 0.44, -0.04, 0)); hook.localToWorld(D.set(s * 0.3, 2.04, 0)); lay(r, A.clone(), D.clone()); });
        if (c) { cage.localToWorld(A.set(-1.12, -2.9, 0)); D.set(-1.12, MH - 6.15, 0); lay(jr, A.clone(), D.clone()); }
      },
      site: function (b) { // 짓는 건물 맨 위층: 난간, 기둥 철근, 거푸집 자재
        var k = kit(grp(b)), RB = std(0x8A4B33, 0.7, 0.2), y = 12.15, i, ps = []; for (i = 0; i <= 8; i++) ps.push([14.2 + i * 1.95, -4.8]); ps.push([29.8, -2.4], [29.8, 0], [29.8, 2.4]); for (i = 8; i >= 0; i--) ps.push([14.2 + i * 1.95, 4.8]); ps.push([14.2, 2.4], [14.2, 0], [14.2, -2.4], [14.2, -4.8]); rail(k, ps, y, 1.1, M.yel);
        [[14.9, -4.2], [14.9, 4.2], [29.1, -4.2], [29.1, 4.2], [22, -4.2], [22, 4.2]].forEach(function (p) { [[-1, -1], [-1, 1], [1, -1], [1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (q) { k.rod([p[0] + q[0] * 0.18, y, p[1] + q[1] * 0.18], [p[0] + q[0] * 0.18, y + 1.15, p[1] + q[1] * 0.18], 0.013, RB); }); [0.25, 0.55, 0.85].forEach(function (h) { [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(function (q) { k.rod([p[0] + q[0] * 0.2, y + h, p[1] + q[1] * 0.2], [p[0] + q[2] * 0.2, y + h, p[1] + q[3] * 0.2], 0.007, RB); }); }); });
        for (i = 0; i < 9; i++) k.box(2.4, 0.03, 1.2, i % 3 ? M.wood : ply, 24 + (i % 2) * 0.03, y + 0.12 + i * 0.036, 2.9); [-0.9, 0.9].forEach(function (x) { k.box(0.09, 0.09, 1.2, M.wood2, 24 + x, y + 0.05, 2.9); }); for (i = 0; i < 12; i++) k.cyl(0.024, 4, M.lite, 18.4, y + 0.03 + Math.floor(i / 4) * 0.05, 2.6 + (i % 4) * 0.055, 'x', 8);
        [4, 8].forEach(function (h) { [[14.2, -4.8, 29.8, -4.8], [14.2, 4.8, 29.8, 4.8]].forEach(function (e) { k.rod([e[0], h + 1.1, e[1]], [e[2], h + 1.1, e[3]], 0.018, M.yel); k.rod([e[0], h + 0.65, e[1]], [e[2], h + 0.65, e[3]], 0.018, M.yel); }); }); k.done();
      }
    };
  }

  // ---------- 시저형 고소작업대 ----------
  // 앞쪽 +x, 작업대 바닥 높이 hp. 팔 길이는 늘 같고, 올라갈수록 X자가 좁아진다
  function scissor(parent) {
    var Y = M.yel, k = kit(grp(parent)), i, W = std(0xE6E8E6, 0.45, 0.1);
    // 차체: 바퀴 자리를 비운 낮은 몸통, 양옆 배터리·유압 서랍, 홈 빠짐 방지판
    k.prof([[-1.2, 0.27], [-1.14, 0.2], [-1.08, 0.2], [-1.04, 0.44], [-0.66, 0.44], [-0.6, 0.14], [0.6, 0.14], [0.66, 0.44], [1.04, 0.44], [1.08, 0.2], [1.14, 0.2], [1.2, 0.27], [1.2, 0.56], [-1.2, 0.56]], 0.98, M.dark, 0, 0.01);
    [-1, 1].forEach(function (s) {
      k.prof([[-1.19, 0.46], [-0.64, 0.46], [-0.58, 0.16], [0.58, 0.16], [0.64, 0.46], [1.19, 0.46], [1.19, 0.6], [-1.19, 0.6]], 0.07, Y, s * 0.52, 0.01); k.box(1.02, 0.25, 0.012, M.yel2, 0, 0.33, s * 0.562); k.box(0.012, 0.25, 0.016, M.dark, 0, 0.33, s * 0.564); [-0.28, 0.28].forEach(function (x) { k.box(0.13, 0.035, 0.02, M.dark, x, 0.37, s * 0.568); });
      k.box(1.1, 0.045, 0.03, M.str, 0, 0.13, s * 0.53); [-0.85, 0.85].forEach(function (x) { wheel(k, 0.2, 0.13, x, 0.2, s * 0.5, W); }); k.box(2.3, 0.05, 0.06, M.dark, 0, 0.635, s * 0.43); [-1.14, 1.14].forEach(function (x) { k.tor(0.045, 0.012, M.steel, x, 0.34, s * 0.42, 0, x > 0 ? 0.4 : -0.4, 0); });
    });
    k.box(2.3, 0.02, 0.84, M.dark, 0, 0.57, 0); k.box(0.02, 0.1, 0.8, M.str, 1.205, 0.5, 0); k.box(0.02, 0.1, 0.8, M.str, -1.205, 0.5, 0); k.rb(0.1, 0.16, 0.24, 0.02, M.grey, 1.2, 0.36, -0.2); k.cyl(0.022, 0.03, M.red, 1.262, 0.39, -0.2, 'x', 12);
    [-0.2, 0.2].forEach(function (z) { k.rod([-1.235, 0.24, z], [-1.235, 1.2, z], 0.014, Y); }); for (i = 0; i < 4; i++) k.rod([-1.235, 0.3 + i * 0.26, -0.2], [-1.235, 0.3 + i * 0.26, 0.2], 0.014, M.lite); k.done();
    // X자 팔: 바깥 팔과 안쪽 팔이 어긋나 겹치지 않는다
    var N = 4, LA = 2.28, y0 = 0.7, xs = -1.1, arms = [], pins = [], ag = extr(rrect(LA + 0.1, 0.115, 0.05), 0.05, 0.008);
    [-1, 1].forEach(function (s) { for (i = 0; i < N; i++) [0, 1].forEach(function (b) { var m = new T.Mesh(ag, b ? M.yel2 : Y); m.userData.e = [i, b, s * (b ? 0.395 : 0.465)]; parent.add(m); arms.push(m); }); });
    var pg = new T.CylinderGeometry(0.032, 0.032, 0.99, 14); pg.rotateX(Math.PI / 2); for (i = 0; i < N * 3 + 2; i++) { var p = new T.Mesh(pg, M.dark); parent.add(p); pins.push(p); }
    var cg = new T.CylinderGeometry(0.062, 0.062, 1, 18), c2 = new T.CylinderGeometry(0.036, 0.036, 1, 14), cb = [], cr = []; [0].forEach(function () { var a = new T.Mesh(cg, M.grey), b = new T.Mesh(c2, M.steel); parent.add(a); parent.add(b); cb.push(a); cr.push(b); });
    // 작업대
    var d = grp(parent); k = kit(d); k.rb(2.5, 0.06, 1.15, 0.02, M.grey, 0, -0.03, 0); [-0.43, 0.43].forEach(function (z) { k.box(2.36, 0.09, 0.07, M.dark, 0, -0.1, z); }); for (i = 0; i < 24; i++) k.box(0.012, 0.006, 1.06, M.lite, -1.15 + i * 0.1, 0.003, 0); k.box(0.02, 0.012, 1.1, M.yel, 0.35, 0.006, 0);
    [-0.56, 0.56].forEach(function (z) { k.box(2.5, 0.15, 0.022, Y, 0, 0.075, z); }); [-1.24, 1.24].forEach(function (x) { k.box(0.022, 0.15, 1.1, Y, x, 0.075, 0); });
    [-1, 1].forEach(function (s) { [-1.2, -0.45, 0.3, 0.38, 1.2].forEach(function (x) { k.rod([x, 0, s * 0.55], [x, 1.1, s * 0.55], 0.021, Y); }); [1.1, 0.55].forEach(function (h) { k.rod([-1.2, h, s * 0.55], [1.2, h, s * 0.55], 0.021, Y); }); });
    [1.1, 0.55].forEach(function (h) { k.rod([1.2, h, -0.55], [1.2, h, 0.55], 0.021, Y); k.rod([-1.2, h, -0.55], [-1.2, h, 0.55], 0.021, Y); }); [-0.26, 0.26].forEach(function (z) { k.rod([-1.2, 0, z], [-1.2, 1.1, z], 0.018, Y); }); k.box(0.04, 0.09, 0.05, M.dark, -1.2, 0.86, 0.26);
    k.rb(0.2, 0.26, 0.3, 0.03, M.dark, 1.08, 1.1, -0.33, 0, 0, -0.25); k.cyl(0.014, 0.12, M.seat, 1.05, 1.27, -0.38, 'y', 10); k.put(new T.SphereGeometry(0.026, 12, 10), M.seat, 1.05, 1.34, -0.38); k.cyl(0.026, 0.03, M.red, 1.06, 1.25, -0.26, 'y', 14); k.line([[1.14, 0.98, -0.4], [1.17, 0.5, -0.5], [1.1, 0.02, -0.5]], 0.012, M.rub);
    k.box(0.1, 0.02, 0.1, M.dark, -0.9, 0.01, -0.4); k.tor(0.04, 0.011, M.red, -0.9, 0.055, -0.4, 0, 0.6, 0); [-1, 1].forEach(function (s) { k.box(0.62, 0.2, 0.006, W, -0.72, 0.84, s * 0.578); k.box(0.5, 0.05, 0.008, M.str, -0.72, 0.785, s * 0.58); k.box(0.5, 0.035, 0.008, M.dark, -0.72, 0.88, s * 0.58); [-1.0, -0.45].forEach(function (x) { k.box(0.02, 0.2, 0.02, M.dark, x, 0.84, s * 0.566); }); });
    k.cyl(0.05, 0.09, M.amb, 1.1, -0.19, 0.3, 'y', 14); k.done();
    var A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3();
    return { deck: d, pose: function (hp) {
      d.position.set(0, hp, 0); var hs = (hp - 0.15 - y0) / N, sp = Math.sqrt(LA * LA - hs * hs), an = Math.atan2(hs, sp), xm = xs + sp / 2, n = 0;
      arms.forEach(function (m) { var e = m.userData.e; m.position.set(xm, y0 + (e[0] + 0.5) * hs, e[2]); m.rotation.z = e[1] ? -an : an; });
      for (var i = 0; i <= N; i++) { pins[n++].position.set(xs, y0 + i * hs, 0); pins[n++].position.set(xs + sp, y0 + i * hs, 0); if (i < N) pins[n++].position.set(xm, y0 + (i + 0.5) * hs, 0); }
      A.set(xs + 0.14, y0 + 0.02, 0); B.set(xs + sp * 0.74, y0 + 1.74 * hs, 0); var L = A.distanceTo(B); C.copy(A).lerp(B, Math.min(0.94, 1.5 / L)); lay(cb[0], A, C); lay(cr[0], C, B);
    } };
  }

  window.GPM = { M: M, kit: kit, excavator: excavator, forklift: forklift, pallet: pallet, crate: crate, craneBase: craneBase, craneTop: craneTop, reach: reach, pumpCar: pumpCar, tower: tower, scissor: scissor };
})();
