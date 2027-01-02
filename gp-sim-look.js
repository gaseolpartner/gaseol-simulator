/* 가설파트너 3D 화면 분위기 — gp-sim-quality.js 바로 다음에 불러온다
 * 시뮬레이터 코드(계산·움직임·글)는 건드리지 않고, 그리기 직전에 화면만 꾸민다.
 *  1) 블렌더로 그린 현장 둘레 풍경과 가설울타리
 *  2) 흙·콘크리트·도장·강관·나무에 실제 같은 질감 (재료 색과 종류를 보고 골라 입힌다)
 *  3) 햇빛 그림자와 하늘빛 반사, 사진 같은 밝기 처리
 *  4) 사람이 쓰러지면 그 자리로 천천히 다가갔다가 전체가 보이는 자리로 돌아온다 (손으로 돌리면 바로 멈춤)
 *  5) 느린 휴대폰·컴퓨터에서는 그림자를 자동으로 끈다
 *  6) 공기감(멀수록 옅어지고 해 쪽은 따뜻하게 밝아짐), 사진 같은 색보정, 부재가 맞닿는 곳의 그늘(컴퓨터에서만)
 * 이 파일을 빼면 원래 화면으로 돌아간다.
 */
(function () {
  if (!window.THREE || window.__gpSimLook) return;
  window.__gpSimLook = true;
  var T = window.THREE, mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 600;
  var HOR = '#B9C6CF';

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // 휴대폰에서 누르기 쉽게: 고르는 칸과 단추는 높이 44 이상, 미는 막대는 잡히는 자리만 넓힌다
  (function () { var c = document.createElement('style'); c.textContent = '@media(max-width:820px){.btn,.tab,.row select,select{min-height:44px;box-sizing:border-box}input[type=range],.slider input[type=range]{height:44px;margin-top:-10px;margin-bottom:-10px}.gps-down{min-height:44px}}'; (document.head || document.documentElement).appendChild(c); })();
  // ---------- 실사 질감 ----------
  // real/ 폴더의 그림: 블렌더로 그린 현장 둘레 풍경, 흙·콘크리트·도장·강관·나무 질감 (모두 직접 만든 것)
  var DIR = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '') + 'real/', loaded = 0, ld = new T.TextureLoader(), YARD = 46;
  function tex(n, rep) { var t = ld.load(DIR + n + '.webp', function () { loaded++; }); if (rep !== false) { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = mobile ? 4 : 12; } return t; }
  var bank = {}; function pair(n) { return bank[n] || (bank[n] = [tex(n + '_c'), tex(n + '_n')]); }
  // 색을 사람 눈에 맞는 방식(sRGB)으로 바로잡는다: 모든 재료에 한꺼번에
  var LIN = '\n diffuseColor.rgb = pow(max(diffuseColor.rgb, 0.0), vec3(2.2));\n';
  ['basic', 'lambert', 'phong', 'standard', 'physical', 'points', 'dashed'].forEach(function (n) { var q = T.ShaderLib[n]; if (q) q.fragmentShader = q.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + LIN).replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = pow(emissive, vec3(2.2));'); });
  T.ShaderLib.sprite.fragmentShader = T.ShaderLib.sprite.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>' + LIN);
  // 종류: [질감, 1m에 몇 장, 색에 섞는 정도, 울퉁불퉁한 정도, 거칠기(더하기, 질감 몫)]
  var KIND = { cloth: ['conc', 1.7, 0.45, 0.9, 0.85, 0], soil: ['soil', 0.4, 1, 1.1, 0.0, 1], conc: ['conc', 0.333, 1, 0.8, 0.0, 1], paint: ['paint', 0.5, 1, 0.55, 0.02, 1], zinc: ['zinc', 1.0, 1, 0.5, 0.0, 1], wood: ['wood', 0.83, 1, 0.8, 0.0, 1], rub: ['conc', 0.9, 0.5, 0.5, 0.9, 0], ground: ['ground', 0.25, 1, 1.25, 0.0, 1] };
  var hsl = {};
  function kind(m) {
    if (!m.isMeshStandardMaterial || m.transparent || m.map || m.emissive && m.emissive.getHex()) return null;
    m.color.getHSL(hsl); var h = hsl.h * 360, c = hsl.s, l = hsl.l, r = m.roughness, k = m.metalness;
    if (m.vertexColors) return 'soil'; if (l < 0.13) return 'rub';
    if (h > 12 && h < 46 && c > 0.12 && c < 0.55 && k < 0.3) return r >= 0.99 ? 'soil' : 'wood';
    if (c < 0.16) return k >= 0.44 && l > 0.45 ? 'zinc' : k < 0.12 && r >= 0.8 && l > 0.25 ? 'conc' : 'paint';
    return 'paint';
  }
  function enrich(m, kd) {
    if (m.userData.gpK) return; m.userData.gpK = kd; var K = KIND[kd], p = pair(K[0]), gnd = kd === 'ground';
    if (kd === 'zinc') { m.metalness = Math.max(m.metalness, 0.8); } else if (kd === 'paint') m.metalness = Math.min(m.metalness, 0.15); else m.metalness = Math.min(m.metalness, 0.05);
    m.envMapIntensity = 1; if (gnd) { m.defines = Object.assign({ GP_GROUND: '' }, m.defines); } if (kd === 'soil') m.defines = Object.assign({ GP_SOIL: '' }, m.defines); if (kd === 'conc') m.defines = Object.assign({ GP_BIG: '' }, m.defines);
    m.onBeforeCompile = function (s) {
      s.uniforms.gpC = { value: p[0] }; s.uniforms.gpN = { value: p[1] }; s.uniforms.gpK = { value: new T.Vector4(K[1], K[2], K[3], K[5]) }; s.uniforms.gpR = { value: K[4] }; if (gnd) s.uniforms.gpM = { value: bank.macro || (bank.macro = tex('macro')) };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGpP; varying vec3 vGpN; varying float vGpH; attribute float gpH;').replace('#include <begin_vertex>', `#include <begin_vertex>
        { mat4 gm = modelMatrix;
        #ifdef USE_INSTANCING
          gm = modelMatrix * instanceMatrix;
        #endif
        vec3 gs = vec3(length(gm[0].xyz), length(gm[1].xyz), length(gm[2].xyz));
        #ifdef GP_GROUND
          vGpP = (gm * vec4(position, 1.0)).xyz; vGpN = vec3(0.0, 1.0, 0.0);
        #else
          vGpH = gpH;
          #ifdef USE_INSTANCING
            #if __VERSION__ >= 300
              vGpH = fract(float(gl_InstanceID) * 0.618 + 0.1);
            #endif
          #endif
          vGpP = position * gs + vec3(7.3, 3.1, 5.7) * vGpH; vGpN = normal / gs;
        #endif
        }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vGpP; varying vec3 vGpN; varying float vGpH; uniform sampler2D gpC; uniform sampler2D gpN; uniform vec4 gpK; uniform float gpR; uniform mat3 normalMatrix;
        #ifdef GP_GROUND
          uniform sampler2D gpM;
        #endif
        vec3 gpW; vec3 gpT; vec3 gpO;`).replace('#include <color_fragment>' + LIN, '#include <color_fragment>' + LIN + `
        {
        #ifdef GP_GROUND
          vec2 u1 = vGpP.xz * gpK.x, u2 = vec2(u1.y, -u1.x) * 0.317 + 0.37; vec3 mc = texture2D(gpM, vGpP.xz / 48.0 + 0.13).rgb; float mx = smoothstep(0.35, 0.65, texture2D(gpM, vGpP.zx / 31.0).g);
          vec3 a = pow(texture2D(gpC, u1).rgb, vec3(2.2)), b = pow(texture2D(gpC, u2).rgb, vec3(2.2)); vec3 n1 = texture2D(gpN, u1).xyz, n2 = texture2D(gpN, u2).xyz;
          vec3 c = mix(a, b, 0.25 + 0.35 * mx); c *= pow(mc.r / 0.75, 1.6); vec2 q = abs(vGpP.xz); float d = max(q.x, q.y), wet = mc.b * 0.7 * (1.0 - smoothstep(${YARD}.0, ${YARD}.3, d)); c *= mix(1.0, 0.42, wet); float road = smoothstep(${YARD}.0, ${YARD}.3, d), far = smoothstep(${YARD + 14}.0, ${YARD + 16}.0, d);
          c = mix(c, vec3(0.085, 0.087, 0.09) * (0.8 + 0.4 * a.r), road); float gp1 = texture2D(gpM, vGpP.xz / 260.0).b, gp2 = texture2D(gpM, vGpP.zx / 170.0 + 0.4).b; c = mix(c, mix(vec3(0.085, 0.10, 0.05), vec3(0.17, 0.155, 0.12), smoothstep(0.0, 0.35, gp1 + gp2)) * (0.7 + 1.2 * b.g), far);
          diffuseColor.rgb = c; vec2 mg = vec2(texture2D(gpM, vGpP.xz / 48.0 + vec2(0.1315, 0.13)).g - mc.g, texture2D(gpM, vGpP.xz / 48.0 + vec2(0.13, 0.1315)).g - mc.g) * 5.0 * (1.0 - road);
          vec2 nn = (mix(n1.xy, n2.xy, 0.3) * 2.0 - 1.0) * (1.0 - 0.75 * wet) - mg; gpO = vec3(nn.x, 0.0, nn.y); gpT = vec3(0.0, 0.0, mix(0.95, 0.5, wet));
        #else
          gpW = pow(abs(normalize(vGpN)), vec3(5.0)); gpW /= gpW.x + gpW.y + gpW.z; vec2 ux = vGpP.zy * gpK.x, uy = vGpP.xz * gpK.x, uz = vGpP.xy * gpK.x;
          vec3 c = pow(texture2D(gpC, ux).rgb * gpW.x + texture2D(gpC, uy).rgb * gpW.y + texture2D(gpC, uz).rgb * gpW.z, vec3(2.2)); vec3 nx = texture2D(gpN, ux).xyz, ny = texture2D(gpN, uy).xyz, nz = texture2D(gpN, uz).xyz;
          #ifdef GP_SOIL
            vec2 ud = gpW.x > 0.5 ? ux : gpW.y > 0.5 ? uy : uz; c = mix(c, pow(texture2D(gpC, vec2(ud.y, -ud.x) * 0.37 + 0.2).rgb, vec3(2.2)), 0.55);
            float lum = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)), sat = diffuseColor.r - diffuseColor.b; diffuseColor.rgb = mix(vec3(0.2) * (0.6 + 2.0 * c.r), c * 1.25, smoothstep(0.02, 0.10, sat)) * (0.75 + 2.0 * lum);
          #else
            #ifdef GP_BIG
              vec2 ud = gpW.x > 0.5 ? ux : gpW.y > 0.5 ? uy : uz; vec3 c2 = pow(texture2D(gpC, ud.yx * 0.19 + 0.31).rgb, vec3(2.2)); c = mix(c, sqrt(c * 0.2176), 0.6) * mix(vec3(1.0), c2 / 0.2176, 0.55);
            #endif
            diffuseColor.rgb *= mix(vec3(1.0), c / 0.2176, gpK.y) * (0.92 + 0.15 * vGpH);
          #endif
          gpO = vec3(0.0, ny.y > 2.0 ? 1.0 : 0.0, 0.0); nx.xy = nx.xy * 2.0 - 1.0; ny.xy = ny.xy * 2.0 - 1.0; nz.xy = nz.xy * 2.0 - 1.0;
          gpO = vec3(0.0, nx.y, nx.x) * gpW.x + vec3(ny.x, 0.0, ny.y) * gpW.y + vec3(nz.x, nz.y, 0.0) * gpW.z; gpT = vec3(0.0, 0.0, nx.z * gpW.x + ny.z * gpW.y + nz.z * gpW.z);
        #endif
        }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(mix(gpR, gpT.z + gpR, gpK.w), 0.05, 1.0);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(normal + normalize(normalMatrix * vec3(1.0, 0.0, 0.0)) * gpO.x * gpK.z + normalize(normalMatrix * vec3(0.0, 1.0, 0.0)) * gpO.y * gpK.z + normalize(normalMatrix * vec3(0.0, 0.0, 1.0)) * gpO.z * gpK.z);');
    };
    m.customProgramCacheKey = function () { return 'gp' + kd; }; m.needsUpdate = true;
  }
  // 같은 모양을 여러 번 쓴 부재도 무늬와 밝기가 조금씩 다르게: 도형 하나에 여덟 가지까지만 만들어 나눠 쓴다
  function vary(o) {
    var g = o.geometry, e = o.matrixWorld.elements; if (o.isInstancedMesh || !g || !/^(Box|Cylinder|Plane)/.test(g.type) || !g.attributes.position || g.attributes.gpH || g.attributes.position.count > 400 || o.userData.gpWorker) return;
    var k = Math.floor(Math.abs(Math.sin(e[12] * 12.9 + e[13] * 78.2 + e[14] * 37.7) * 43758.5) % 1 * 8), V = g.gpV || (g.gpV = []); if (!V[k]) { var c = new T.BufferGeometry(), a; c.type = g.type; c.parameters = g.parameters; for (a in g.attributes) c.setAttribute(a, g.attributes[a]); c.setIndex(g.index); c.groups = g.groups; c.userData = g.userData; c._own = g._own; var h = new Float32Array(g.attributes.position.count); h.fill((k + 0.5) / 8); c.setAttribute('gpH', new T.BufferAttribute(h, 1)); c.boundingBox = g.boundingBox; c.boundingSphere = g.boundingSphere; V[k] = c; }
    o.geometry = V[k];
  }
  // ---------- 공기감과 색보정 ----------
  // 멀수록 공기 빛이 섞이고, 해가 있는 쪽은 따뜻하게, 높은 곳은 덜 섞인다. 색보정은 마지막에 한 번.
  function air(d) {
    var S = 'vec3(' + [d.x, d.y, d.z].map(function (v) { return v.toFixed(4); }).join(',') + ')';
    return `
      vec3 gpAirC(vec3 v) { float s = max(dot(v, ${S}), 0.0); return mix(vec3(0.745, 0.805, 0.86), vec3(1.0, 0.925, 0.80), 0.65 * pow(s, 3.0) + 0.06); }
      float gpAirF(vec3 w) { float d = max(length(w) - 5.0, 0.0), t = w.y / 40.0, g = abs(t) < 0.001 ? 1.0 : (1.0 - exp(-t)) / t; return 1.0 - exp(-0.0052 * d * exp(-max(cameraPosition.y, 0.0) / 40.0) * g); }
      vec3 gpGrade(vec3 c) { c = clamp(c, 0.0, 1.0); c = mix(c, c * c * (3.0 - 2.0 * c), 0.24); float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, 0.93); return clamp(c + mix(vec3(-0.008, 0.002, 0.018), vec3(0.018, 0.008, -0.016), smoothstep(0.15, 0.8, l)), 0.0, 1.0); }`;
  }
  function airOn(d) {
    var C = T.ShaderChunk; if (C.gpAir) return; C.gpAir = air(d);
    C.fog_pars_vertex = '#ifdef USE_FOG\n varying float fogDepth; varying vec3 vGpV;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\n fogDepth = - mvPosition.z; vGpV = (vec4(mvPosition.xyz, 0.0) * viewMatrix).xyz;\n#endif';
    C.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying float fogDepth; varying vec3 vGpV;\n#ifdef FOG_EXP2\n uniform float fogDensity;\n#else\n uniform float fogNear; uniform float fogFar;\n#endif\n' + C.gpAir + '\n#endif';
    C.fog_fragment = '#ifdef USE_FOG\n gl_FragColor.rgb = gpGrade(mix(gl_FragColor.rgb, gpAirC(normalize(vGpV)), gpAirF(vGpV)));\n#endif';
    T.ShaderLib.sprite.fragmentShader = T.ShaderLib.sprite.fragmentShader.replace('#include <fog_fragment>', '');   // 글자표는 그대로 또렷하게
  }
  // 하늘과 둘레 풍경은 아주 먼 곳이라 따로 섞는다
  function airFar(m, d, far) {
    m.onBeforeCompile = function (s) {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGpF;').replace('#include <project_vertex>', '#include <project_vertex>\n vGpF = (vec4(mvPosition.xyz, 0.0) * viewMatrix).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGpF;' + air(d)).replace('#include <fog_fragment>', `
        { vec3 v = normalize(vGpF); float s = max(dot(v, normalize(vec3(${d.x.toFixed(4)}, ${(d.y * 0.45).toFixed(4)}, ${d.z.toFixed(4)}))), 0.0);
          gl_FragColor.rgb = gpGrade(mix(gl_FragColor.rgb, gpAirC(v), ${far ? '0.62 * exp(-max(v.y, 0.0) * 9.0)' : '0.14 + 0.30 * exp(-max(v.y, 0.0) * 6.0)'}) + vec3(0.16, 0.12, 0.06) * pow(s, 5.0)); }`);
    };
    m.customProgramCacheKey = function () { return far ? 'gpSky' : 'gpRing'; };
  }
  // ---------- 맞닿는 곳의 그늘 ----------
  // 깊이만 한 번 더 그려서, 부재끼리 가까운 구석을 조금 어둡게 한다. 휴대폰과 느린 컴퓨터에서는 쓰지 않는다.
  function shade(R, render) {
    var cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), over = new T.MeshBasicMaterial({ side: T.DoubleSide }), sz = new T.Vector2(), D, A, w0 = 0, h0 = 0, keep = [];
    over.fog = false; over.toneMapped = false; var overSk = new T.MeshBasicMaterial({ side: T.DoubleSide, skinning: true, fog: false, toneMapped: false }), men = [];
    var U = { d: { value: null }, a: { value: null }, px: { value: new T.Vector2() }, P: { value: new T.Vector4() }, nf: { value: new T.Vector2() } };
    var COM = 'precision highp float; uniform sampler2D d; uniform sampler2D a; uniform vec2 px; uniform vec4 P; uniform vec2 nf; varying vec2 u;\n float Z(vec2 q) { float z = texture2D(d, q).x * 2.0 - 1.0; return 2.0 * nf.x * nf.y / (nf.y + nf.x - z * (nf.y - nf.x)); }\n vec3 V(vec2 q) { float z = Z(q); return vec3((q * 2.0 - 1.0 + P.zw) / P.xy * z, -z); }\n';
    var VS = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    var calc = new T.ShaderMaterial({ uniforms: U, vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: COM + `
      void main() {
        vec3 p = V(u); if (-p.z > 60.0) { gl_FragColor = vec4(1.0); return; }
        vec3 r = V(u + vec2(px.x, 0.0)) - p, l = p - V(u - vec2(px.x, 0.0)), t = V(u + vec2(0.0, px.y)) - p, b = p - V(u - vec2(0.0, px.y));
        vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b)); float an = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.005837)))) * 6.2832, o = 0.0, q = 0.0;
        for (int i = 0; i < 18; i++) {
          float k = (float(i) + 0.5) / 18.0, R = i < 9 ? 0.35 : 1.5, f = an + float(i) * 2.39996; vec2 s = vec2(cos(f), sin(f)) * sqrt(i < 9 ? k * 2.0 : k * 2.0 - 1.0) * R * P.xy / -p.z * 0.5; if (length(s / px) < 1.0) continue;
          vec3 v = V(u + s) - p; float vv = dot(v, v), vn = dot(v, n) - 0.012 * -p.z * 0.25; float e = max(R * R - vv, 0.0) / (R * R); o += e * e * max(vn, 0.0) / (sqrt(vv) + 0.03) * (i < 9 ? 1.0 : 1.25); q += 1.0;
        }
        gl_FragColor = vec4(vec3(1.0 - clamp(o / max(q, 1.0) * 2.6, 0.0, 1.0)), 1.0);
      }` });
    var q = new T.Mesh(new T.PlaneGeometry(2, 2), calc); q.frustumCulled = false; sc.add(q);
    var lay = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, vertexShader: VS, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, fragmentShader: COM + `
      void main() { float z = Z(u), s = 0.0, w = 0.0; if (z > 60.0) discard; for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) { vec2 q = u + vec2(float(x), float(y)) * px; float k = max(0.0, 1.0 - abs(Z(q) - z) / (0.06 + 0.012 * z)) + 0.0001; s += texture2D(a, q).r * k; w += k; }
        float o = mix(1.0, s / w, 0.8 * (1.0 - smoothstep(25.0, 60.0, z))); gl_FragColor = vec4(mix(vec3(0.10, 0.11, 0.14), vec3(1.0), o), 1.0); }` }));
    lay.frustumCulled = false; lay.renderOrder = -1; lay.raycast = function () {}; lay.userData.gpLook = 1; lay.visible = false; lay.userData.calc = calc;
    function off(o) {
      if (!o.visible) return; var m = Array.isArray(o.material) ? o.material[0] : o.material; if (o.isSkinnedMesh) men.push(o);
      if (m && (o.isSkinnedMesh || o.isSprite || o.isLine || o.isPoints || m.depthWrite === false || m.transparent && m.opacity < 1 || m.transparent && m.map || m.alphaTest > 0 || o === lay)) { keep.push(o, o.layers.mask); o.layers.mask = 0; }
      for (var i = 0; i < o.children.length; i++) off(o.children[i]);
    }
    return { lay: lay, run: function (scene, camera) {
      if (lay.parent !== scene) scene.add(lay); R.getDrawingBufferSize(sz); var k = Math.min(1, 1400 / Math.max(sz.x, sz.y)), w = Math.max(2, Math.round(sz.x * k)), h = Math.max(2, Math.round(sz.y * k));
      if (w !== w0 || h !== h0) { if (D) { D.dispose(); A.dispose(); } D = new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); D.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); A = new T.WebGLRenderTarget(w, h, { depthBuffer: false }); w0 = w; h0 = h; U.px.value.set(1 / w, 1 / h); }
      var e = camera.projectionMatrix.elements; U.P.value.set(e[0], e[5], e[8], e[9]); U.nf.value.set(camera.near, camera.far);
      var au = R.shadowMap.autoUpdate, nu = R.shadowMap.needsUpdate, bg = scene.background, ov = scene.overrideMaterial; R.shadowMap.autoUpdate = R.shadowMap.needsUpdate = false; scene.background = null; scene.overrideMaterial = over; keep.length = men.length = 0; off(scene); var ac = R.autoClear;
      try { R.setRenderTarget(D); R.autoClear = true; render.call(R, scene, camera); R.autoClear = false; men.forEach(function (o) { var m = o.material, k = o.layers.mask; o.material = overSk; o.layers.mask = 1; try { render.call(R, o, camera); } finally { o.material = m; o.layers.mask = k; } }); R.autoClear = true; U.d.value = D.depthTexture; U.a.value = null; R.setRenderTarget(A); render.call(R, sc, cam); U.a.value = A.texture; }
      finally { R.autoClear = ac; R.setRenderTarget(null); for (var i = 0; i < keep.length; i += 2) keep[i].layers.mask = keep[i + 1]; scene.background = bg; scene.overrideMaterial = ov; R.shadowMap.autoUpdate = au; R.shadowMap.needsUpdate = nu; }
      lay.visible = true;
    } };
  }
  // 둘레 풍경
  var PV = 0.58;
  function dome(t, yaw) { var g = new T.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI * PV), m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, side: T.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); g.scale(-1, 1, 1); m.material.side = T.FrontSide; m.rotation.y = yaw; m.renderOrder = -1000; m.frustumCulled = false; m.userData.gpLook = 1; m.raycast = function () {}; return m; }
  function ring(t, yaw) {
    var n = 96, k = 8, P = [], U = [], I = [], i, j, r = 74; for (j = 0; j <= k; j++) for (i = 0; i <= n; i++) { var u = i / n, e = (-9 + 27 * j / k) * Math.PI / 180; P.push(Math.cos(u * Math.PI * 2) * r, 8 + r * Math.tan(e), Math.sin(u * Math.PI * 2) * r); U.push(u, j / k); }
    for (j = 0; j < k; j++) for (i = 0; i < n; i++) { var a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); t.anisotropy = 4;
    var m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, side: T.DoubleSide, transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.rotation.y = yaw; m.renderOrder = -900; m.userData.gpLook = 1; m.raycast = function () {}; return m;
  }
  // 가설울타리와 현장 가장자리 물건
  function yard(scene) {
    var g = new T.Group(); g.userData.gpLook = 1; g.userData.gpYard = 1; scene.add(g); var rg = ring(bank.ring || (bank.ring = tex('ring', false)), scene.userData.gpL.yaw || 0); airFar(rg.material, scene.userData.gpL.dir, false); g.add(rg); var c = canvas(512, 256), x = c.getContext('2d'), i, s = 3; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    x.fillStyle = '#DDE2E4'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#2F6E8F'; x.fillRect(0, 150, 512, 34); x.fillStyle = '#E9B21A'; x.fillRect(0, 190, 512, 6);
    for (i = 0; i < 64; i++) { var p = i * 8; x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(p, 0, 3, 256); x.fillStyle = 'rgba(20,30,36,.20)'; x.fillRect(p + 4, 0, 3, 256); } for (i = 0; i < 4; i++) { x.fillStyle = 'rgba(20,26,30,.55)'; x.fillRect(i * 128, 0, 2, 256); }
    var q = x.createLinearGradient(0, 130, 0, 256); q.addColorStop(0, 'rgba(120,96,66,0)'); q.addColorStop(1, 'rgba(120,96,66,.55)'); x.fillStyle = q; x.fillRect(0, 130, 512, 126); for (i = 0; i < 46; i++) { x.fillStyle = 'rgba(92,74,52,' + r() * 0.16 + ')'; x.fillRect(r() * 512, r() * 60, 1 + r() * 2, 60 + r() * 190); }
    var t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.anisotropy = 8; t.repeat.x = YARD * 2 / 8; var fm = new T.MeshStandardMaterial({ map: t, roughness: 0.62, metalness: 0.1, side: T.FrontSide }); fm.userData.gpK = 'fence';
    for (i = 0; i < 4; i++) { var f = new T.Mesh(new T.PlaneGeometry(YARD * 2, 4.2), fm); f.rotation.y = i * Math.PI / 2; f.position.set(-Math.sin(i * Math.PI / 2) * YARD, 2.1, -Math.cos(i * Math.PI / 2) * YARD); f.raycast = function () {}; g.add(f); }
    // 컨테이너 사무실, 강관 다발, 각재, 포대
    function M(col, rg, mt, kd) { var m = new T.MeshStandardMaterial({ color: col, roughness: rg, metalness: mt }); enrich(m, kd); return m; }
    function put(geo, m, X, Y, Z, ry) { var o = new T.Mesh(geo, m); o.position.set(X, Y, Z); o.rotation.y = ry || 0; o.raycast = function () {}; o.castShadow = o.receiveShadow = true; g.add(o); return o; }
    var white = M(0xD9DDDD, 0.6, 0.1, 'paint'), blue = M(0x2F6E8F, 0.6, 0.1, 'paint'), dark = M(0x22282C, 0.25, 0.3, 'paint'), zn = M(0xC9CED6, 0.4, 0.8, 'zinc'), wd = M(0xB58B57, 0.9, 0, 'wood'), bag = M(0xDAD7CC, 0.95, 0, 'conc'), cb = new T.BoxGeometry(6, 2.6, 2.4), rf = new T.BoxGeometry(6.1, 0.16, 2.5), wn = new T.BoxGeometry(1.3, 0.9, 0.05), dr = new T.BoxGeometry(0.9, 2, 0.05);
    [[-30, -42, 0], [-23.6, -42, 0], [-30, -42, 1], [-23.6, -42, 1], [42, -18, 0, 1], [-42, 20, 0, 1], [20, 42, 0, 2]].forEach(function (v, k) { var ry = v[3] === 1 ? (v[0] > 0 ? -1 : 1) * Math.PI / 2 : v[3] === 2 ? Math.PI : 0, h = 1.4 + v[2] * 2.75, cs = Math.cos(ry), sn = Math.sin(ry); function at(a, y, b, geo, m) { put(geo, m, v[0] + a * cs + b * sn, y, v[1] - a * sn + b * cs, ry); } at(0, h, 0, cb, white); at(0, h + 1.34, 0, rf, blue); at(-1.6, h + 0.2, 1.2, wn, dark); at(1.2, h + 0.2, 1.2, wn, dark); at(2.45, h - 0.25, 1.2, dr, blue); });
    var pg = new T.CylinderGeometry(0.0243, 0.0243, 6, 7); pg.rotateZ(Math.PI / 2); var big = new T.CylinderGeometry(0.14, 0.14, 6, 12); big.rotateZ(Math.PI / 2);
    [[4, -41, 0], [13, -41.5, 0.05], [41, 8, 1.57], [-41, -8, 1.6], [-8, 41, 0]].forEach(function (v) { var I = new T.InstancedMesh(big, zn, 21), mt = new T.Matrix4(), n = 0, a, b; for (a = 0; a < 6; a++) for (b = 0; b < 6 - a; b++) { mt.setPosition(0, 0.35 + a * 0.25, (b - (5 - a) / 2) * 0.29); I.setMatrixAt(n++, mt); } I.position.set(v[0], 0, v[1]); I.rotation.y = v[2]; I.raycast = function () {}; I.castShadow = true; I.frustumCulled = false; g.add(I); });
    [[-12, -41, 0.1], [-9, -41.3, 0], [41, 18, 0.2], [-41, 2, 0.1], [2, 41, 0]].forEach(function (v) { for (var a = 0; a < 7; a++) put(new T.BoxGeometry(a % 2 ? 1.2 : 3.6, 0.09, a % 2 ? 3.6 : 1.2), wd, v[0], 0.1 + a * 0.1, v[1], v[2]); });
    var bg = new T.SphereGeometry(0.62, 12, 9); bg.scale(1, 0.85, 1); [[22, -41], [23.3, -41.2], [22.6, -39.9], [-41, -26], [-41.3, -24.7], [41, 30], [12, 41]].forEach(function (v) { put(bg, bag, v[0], 0.45, v[1]); });
    return g;
  }

  function isGround(o) {
    var p = o.geometry && o.geometry.parameters; if (!p) return false;
    return /^Plane/.test(o.geometry.type) && p.width >= 60 && p.height >= 60 || /^Circle/.test(o.geometry.type) && p.radius >= 40;
  }
  var box = new T.Box3(), b1 = new T.Box3(), dir = new T.Vector3(), ctr = new T.Vector3(), siz = new T.Vector3();

  function setup(scene, camera, R) {
    var L = scene.userData.gpL = { n: 0, slow: 0, t: 0 };
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 0.92;
    scene.fog = new T.Fog(HOR, 70, 420);
    scene.background = new T.Color(HOR);
    // 빛: 하늘빛 + 햇빛 하나
    var suns = []; scene.traverse(function (o) { if (o.isHemisphereLight) { o.color.set(0xE6F0F8); o.groundColor.set(0x8F8472); o.intensity = 0.10; } else if (o.isAmbientLight) o.intensity *= 0.1; else if (o.isDirectionalLight) suns.push(o); });
    suns.sort(function (a, b) { return b.intensity - a.intensity; });
    L.sun = suns[0]; suns.slice(1).forEach(function (o) { o.intensity *= 0.05; o.castShadow = false; });
    if (L.sun) { L.sun.color.set(0xFFE9CC); L.sun.intensity = 1.25; L.dir = L.sun.position.clone().sub(L.sun.target.position).normalize(); if (L.dir.y < 0.5) { L.dir.y = 0.5; L.dir.normalize(); } if (!L.sun.target.parent) scene.add(L.sun.target); }
    // 둘레 풍경을 햇빛 방향에 맞춰 돌린다
    var yaw = L.dir ? Math.atan2(L.dir.z, -L.dir.x) : 0; L.yaw = yaw; if (!L.dir) L.dir = new T.Vector3(0.5, 0.7, 0.5).normalize(); airOn(L.dir); L.sky = dome(tex('sky', false), yaw); airFar(L.sky.material, L.dir, true); scene.add(L.sky); if (scene.fog) scene.fog.color.set(HOR);
    // 바닥
    scene.traverse(function (o) {
      if (o.isMesh && isGround(o) && o.material && o.material.color) {
        var p = o.geometry.parameters, w = p.width || p.radius * 2, h = p.height || p.radius * 2; if (o.geometry.type !== 'CircleGeometry' && (p.widthSegments || 1) === 1) { o.geometry = new T.PlaneGeometry(600, 600); w = h = 600; }
        o.material = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); enrich(o.material, 'ground'); if (!L.yard) L.yard = yard(scene); o.userData.gpGround = 1; o.receiveShadow = true; o.castShadow = false;
      } else if (o.type === 'GridHelper') { [].concat(o.material).forEach(function (m) { m.vertexColors = false; m.color.set(0x6E6352); m.transparent = true; m.opacity = 0; m.needsUpdate = true; }); o.visible = false; }
    });
    // 하늘빛 반사
    L.env = function () {
      try {
        var g = new T.PMREMGenerator(R), s2 = new T.Scene(), k = dome(L.envTex, yaw); k.scale.setScalar(10); k.geometry = new T.SphereGeometry(1, 48, 32); k.geometry.scale(-1, 1, 1); s2.add(k); scene.environment = g.fromScene(s2, 0, 0.1, 50).texture; g.dispose();
      } catch (e) {}
    }; L.envTex = ld.load(DIR + 'env.webp', function () { loaded++; L.env(); });
    if (!mobile || (navigator.hardwareConcurrency || 4) >= 4) { R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; L.sh = true; }
  }
  // 새로 생긴 부재에도 그림자를 켜고, 햇빛 그림자 범위를 지금 장면 크기에 맞춘다
  function sweep(scene, L) {
    box.makeEmpty(); L.men = [];
    (function walk(o, man) {
      if (o.visible === false || o.userData.gpLook) return; man = man || o.userData.gpWorker;
      if (o.isMesh && !o.userData.gpGround) {
        var m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!o.userData.gpSh) { o.userData.gpSh = 1; var q = o.geometry && o.geometry.parameters; if (m && m.color && m.color.getHex() === 0xFF7A1A && q && q.width > 0.28 && q.height > 0.3 && q.height < 0.9) o.userData.gpMan = 1; var thin = m && (m.transparent && m.opacity < 0.75 || m.isMeshBasicMaterial || m.isShaderMaterial); o.castShadow = !thin; o.receiveShadow = !thin; if (m && m.isMeshStandardMaterial) { m.envMapIntensity = 1; var kd = man || o.isInstancedMesh && m.transparent ? null : kind(m); if (kd && !m.userData.gpK) enrich(m, kd); if (!man && /conc|wood|paint/.test(m.userData.gpK || '')) vary(o); else if (man && !m.userData.gpK) { if (!m.transparent && !m.map) enrich(m, m.roughness < 0.6 ? 'paint' : 'cloth'); } } else if (m) m.toneMapped = false; }
        if (o.userData.gpMan) L.men.push(o);
        if (o.castShadow && o.geometry) { if (o.isInstancedMesh) { } else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b1.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (isFinite(b1.min.x) && b1.getSize(siz).length() < 90) box.union(b1); } }
      }
      if ((o.isLine || o.isSprite || o.isPoints) && o.material && o.material.toneMapped) { o.material.toneMapped = false; o.material.needsUpdate = true; }
      if (o.isLine && !o.userData.gpSh && o.type !== 'GridHelper') { o.userData.gpSh = 1; var lm = Array.isArray(o.material) ? o.material[0] : o.material; if (lm && lm.color && !lm.vertexColors && Math.min(lm.color.r, lm.color.g, lm.color.b) > 0.55) { lm.color.set(0x3F5B70); } }   // 밝은 하늘에서 안 보이는 흰 선은 짙게
      for (var i = 0; i < o.children.length; i++) walk(o.children[i], man);
    })(scene, false);
    if (!L.yard && L.gen > 1 && !box.isEmpty()) {   // 바닥이 없는 장면(땅을 잘라 보여 주는 장면)은 현장 바닥 위에 올려놓는다
      var gr = new T.Mesh(new T.PlaneGeometry(600, 600), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 })); gr.rotation.x = -Math.PI / 2; gr.position.y = box.min.y - 0.03; gr.receiveShadow = true; gr.userData.gpLook = 1; gr.raycast = function () {}; enrich(gr.material, 'ground'); scene.add(gr); L.yard = yard(scene); L.yard.position.y = gr.position.y;
    }
    L.gen = (L.gen || 0) + 1; var s = L.sun; if (!s || !L.sh || box.isEmpty()) return;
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
    acc = 7 + loaded * 131; var e = camera.matrixWorld.elements, i; for (i = 0; i < 16; i++) { add(e[i]); add(camera.projectionMatrix.elements[i]); } add(R.domElement.width); add(R.domElement.height);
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
      var R = Reflect.construct(t, a, nt), render = R.render, inner = false, last = null, sh = null;
      document.addEventListener('click', function () { if (last) { last.k = null; last.at = 0; } }, true);   // 단추를 누른 순간에는 꼭 새로 그린다 (사진 저장이 빈 그림이 되지 않게)
      R.render = function (scene, camera) {
        if (!inner && scene && scene.isScene && !R.getRenderTarget()) {
          if (sh) sh.lay.visible = false;
          inner = true;
          try {
            if (!scene.userData.gpL) setup(scene, camera, R);
            var L = scene.userData.gpL; if (L.n % 20 === 0) { scene.updateMatrixWorld(); sweep(scene, L); } L.n++;
            watch(scene, camera, L, performance.now()); L.sky.position.copy(camera.getWorldPosition(dir)); L.sky.scale.setScalar(Math.min(camera.far * 0.5, 400));
            var now = performance.now(); if (L.sh && L.t && L.n > 60) { L.slow = L.slow * 0.97 + (now - L.t) * 0.03; if (L.n > 260 && L.slow > 55 && !document.hidden && L.sun) { L.sh = false; L.sun.castShadow = false; } } L.t = now;
          } catch (e) { if (window.console) console.warn('gp-sim-look', e); }
          inner = false;
          var L3 = last = scene.userData.gpL; if (L3 && L3.n > 30) { if (mobile && performance.now() - (L3.at || 0) < 27) return; if (L3.sh) { R.shadowMap.autoUpdate = false; if (L3.n % 2 === 0) R.shadowMap.needsUpdate = true; } }   // 휴대폰은 1초에 30장까지, 그림자는 두 장에 한 번
          try { scene.updateMatrixWorld(); camera.updateMatrixWorld(); var k = mark(scene, camera, R), L2 = scene.userData.gpL; if (L2 && k === L2.k && L2.n > 30 && performance.now() - L2.at < 1000) { L2.skip = (L2.skip || 0) + 1; return; } if (L2) { L2.k = k; L2.at = performance.now(); } } catch (e) {}
          if (sh !== false && !mobile && camera.isPerspectiveCamera && R.capabilities.isWebGL2) { if (L3 && L3.slow > 34) sh = false; else try { if (!sh) sh = shade(R, render); sh.run(scene, camera); } catch (e) { if (sh) sh.lay.visible = false; sh = false; if (window.console) console.warn('gp-sim-look', e); } }
        }
        return render.apply(R, arguments);
      };
      return R;
    } });
  } catch (e) {}
})();
