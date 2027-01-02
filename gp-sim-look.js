/* 가설파트너 3D 화면 분위기 — gp-sim-quality.js 바로 다음에 불러온다
 * 시뮬레이터 코드(계산·움직임·글)는 건드리지 않고, 그리기 직전에 화면만 꾸민다.
 *  1) 현장 둘레 풍경(블렌더로 구도를 잡고 제미나이로 사진처럼 만든 그림)과 가설울타리
 *  2) 흙·콘크리트·도장·강관·나무에 실제 같은 질감 (재료 색과 종류를 보고 골라 입힌다)
 *  3) 햇빛 그림자와 하늘빛 반사, 사진 같은 밝기 처리
 *  4) 사람이 쓰러지면 그 자리로 천천히 다가갔다가 전체가 보이는 자리로 돌아온다 (손으로 돌리면 바로 멈춤)
 *  5) 느린 휴대폰·컴퓨터에서는 그림자를 자동으로 끈다
 *  6) 공기감(멀수록 옅어지고 해 쪽은 따뜻하게 밝아짐), 사진 같은 색보정, 부재가 맞닿는 곳의 그늘(컴퓨터에서만)
 *  7) 움직임: 사진 나무가 바람에 흔들리고 구름이 흐른다. 세게 부딪히면 흙먼지가 일고 흙덩이가 튄다. 빠르게 떨어지거나 도는 것은 번져 보인다
 * 이 파일을 빼면 원래 화면으로 돌아간다.
 */
(function () {
  if (!window.THREE || window.__gpSimLook) return;
  window.__gpSimLook = true;
  var T = window.THREE, mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 600;
  var HOR = '#B9C6CF', OFF = window.GPL_OFF || '', BIG = mobile ? '' : '_l';   // GPL_OFF: 효과를 하나씩 꺼 보는 용도
  var NOW = { value: 0 }, GUST = { value: 1 };   // 바람 시각과 세기 (나무와 구름이 같이 쓴다)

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
      float gpAirF(vec3 w) { float d = max(length(w) - 5.0, 0.0), t = w.y / 40.0, g = abs(t) < 0.001 ? 1.0 : (1.0 - exp(-t)) / t; return 0.34 * (1.0 - exp(-0.019 * d * exp(-max(cameraPosition.y, 0.0) / 40.0) * g)); }
      vec3 gpGrade(vec3 c) { c = clamp(c, 0.0, 1.0); float l0 = dot(c, vec3(0.299, 0.587, 0.114)), l = mix(l0, l0 * l0 * (3.0 - 2.0 * l0), 0.36); c = clamp(c * (l + 0.02) / (l0 + 0.02), 0.0, 1.0); c = mix(vec3(l), c, 1.0); return clamp(c + mix(vec3(-0.004, 0.001, 0.008), vec3(0.018, 0.008, -0.016), smoothstep(0.15, 0.8, l)), 0.0, 1.0); }`;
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
      if (far && !/wind/.test(OFF) && m.map && m.map.wrapS === T.RepeatWrapping) {   // 구름은 건물보다 높은 곳만 천천히 흐른다 (두 장을 번갈아 겹쳐 끊김이 없게)
        s.uniforms.gpNow = NOW; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float gpNow;').replace('#include <map_fragment>', `
          { float k = smoothstep(0.38, 0.62, vGpF.y / max(length(vGpF), 0.001)) * 0.034, a = fract(gpNow / 110.0), b = fract(gpNow / 110.0 + 0.5), e = dFdx(vUv.x), h = dFdy(vUv.x); vec2 gx = vec2(abs(e) > 0.5 ? 0.0 : e, dFdx(vUv.y)), gy = vec2(abs(h) > 0.5 ? 0.0 : h, dFdy(vUv.y));
            vec4 A = textureGrad(map, vUv - vec2(k * (a - 0.5), 0.0), gx, gy), B = textureGrad(map, vUv - vec2(k * (b - 0.5), 0.0), gx, gy); diffuseColor *= mapTexelToLinear(mix(A, B, abs(a - 0.5) * 2.0)); }`);
      }
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGpF;' + air(d)).replace('#include <fog_fragment>', `
        { vec3 v = normalize(vGpF); float s = max(dot(v, normalize(vec3(${d.x.toFixed(4)}, ${(d.y * 0.45).toFixed(4)}, ${d.z.toFixed(4)}))), 0.0);
          gl_FragColor.rgb = gpGrade(mix(gl_FragColor.rgb, gpAirC(v), ${far ? '0.46 * exp(-max(v.y, 0.0) * 9.0)' : '0.10 + 0.20 * exp(-max(v.y, 0.0) * 6.0)'}) + vec3(0.16, 0.12, 0.06) * pow(s, 5.0)); }`);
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
          vec3 v = V(u + s) - p; float vv = dot(v, v), vn = dot(v, n) - 0.012 * -p.z * 0.25; float e = max(R * R - vv, 0.0) / (R * R); o += e * e * max(vn, 0.0) / (sqrt(vv) + 0.03) * (i < 9 ? 1.0 : 0.75); q += 1.0;
        }
        gl_FragColor = vec4(vec3(1.0 - clamp(o / max(q, 1.0) * 7.5, 0.0, 0.62)), 1.0);
      }` });
    var q = new T.Mesh(new T.PlaneGeometry(2, 2), calc); q.frustumCulled = false; sc.add(q);
    var lay = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, vertexShader: VS, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, fragmentShader: COM + `
      void main() { float z = Z(u), s = 0.0, w = 0.0; if (z > 60.0) discard; for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) { vec2 q = u + vec2(float(x), float(y)) * px; float k = max(0.0, 1.0 - abs(Z(q) - z) / (0.06 + 0.012 * z)) + 0.0001; s += texture2D(a, q).r * k; w += k; }
        float o = mix(1.0, s / w, 0.9 * (1.0 - smoothstep(25.0, 60.0, z))); gl_FragColor = vec4(mix(vec3(0.10, 0.11, 0.14), vec3(1.0), o), 1.0); }` }));
    lay.frustumCulled = false; lay.renderOrder = -1; lay.raycast = function () {}; lay.userData.gpLook = 1; lay.visible = false;
    function off(o) {
      if (!o.visible) return; var m = Array.isArray(o.material) ? o.material[0] : o.material; if (o.isSkinnedMesh) men.push(o);
      if (m && (o.isSkinnedMesh || o.isSprite || o.isLine || o.isPoints || m.depthWrite === false || m.transparent && m.opacity < 1 || m.transparent && m.map || m.alphaTest > 0 || o === lay)) { keep.push(o, o.layers.mask); o.layers.mask = 0; }
      for (var i = 0; i < o.children.length; i++) off(o.children[i]);
    }
    return { lay: lay, depth: function () { return D && lay.visible ? D.depthTexture : null; }, run: function (scene, camera) {
      if (lay.parent !== scene) scene.add(lay); R.getDrawingBufferSize(sz); var k = Math.min(1, 1400 / Math.max(sz.x, sz.y)), w = Math.max(2, Math.round(sz.x * k)), h = Math.max(2, Math.round(sz.y * k));
      if (w !== w0 || h !== h0) { if (D) { D.dispose(); A.dispose(); } D = new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); D.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); A = new T.WebGLRenderTarget(w, h, { depthBuffer: false }); w0 = w; h0 = h; U.px.value.set(1 / w, 1 / h); }
      var e = camera.projectionMatrix.elements; U.P.value.set(e[0], e[5], e[8], e[9]); U.nf.value.set(camera.near, camera.far);
      var au = R.shadowMap.autoUpdate, nu = R.shadowMap.needsUpdate, bg = scene.background, ov = scene.overrideMaterial; R.shadowMap.autoUpdate = R.shadowMap.needsUpdate = false; scene.background = null; scene.overrideMaterial = over; keep.length = men.length = 0; off(scene); var ac = R.autoClear;
      try { R.setRenderTarget(D); R.autoClear = true; render.call(R, scene, camera); R.autoClear = false; men.forEach(function (o) { var m = o.material, k = o.layers.mask; o.material = overSk; o.layers.mask = 1; try { render.call(R, o, camera); } finally { o.material = m; o.layers.mask = k; } }); R.autoClear = true; U.d.value = D.depthTexture; U.a.value = null; R.setRenderTarget(A); render.call(R, sc, cam); U.a.value = A.texture; }
      finally { R.autoClear = ac; R.setRenderTarget(null); for (var i = 0; i < keep.length; i += 2) keep[i].layers.mask = keep[i + 1]; scene.background = bg; scene.overrideMaterial = ov; R.shadowMap.autoUpdate = au; R.shadowMap.needsUpdate = nu; }
      lay.visible = true;
    } };
  }
  // ---------- 움직임 ----------
  var DUSTN = mobile ? 50 : 150, CLODN = mobile ? 50 : 170, SHUT = 0.055;
  // 길가의 나무: AI 사진을 입힌 판을 늘 보는 쪽으로 세우고, 위로 갈수록 바람에 휜다
  function trees(d) {
    var n = 0, P = [], A = [], i, j, s = 11; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (i = 0; i < 4; i++) for (j = -4; j <= 4; j++) { if (r() < 0.38) continue; var a = j * 10.6 + r() * 5 - 2.5, b = YARD + 2.2 + r() * 1.6, k = i * Math.PI / 2, x = a * Math.cos(k) + b * Math.sin(k), z = -a * Math.sin(k) + b * Math.cos(k); if (x * x + z * z > 4900) continue; P.push(x, 0, z, 8.2 + r() * 4); A.push(Math.floor(r() * 3.999), r() < 0.5 ? -1 : 1, r() * 6.28, 0.88 + r() * 0.2); n++; }
    var g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0, -0.5, 0.5, 0, 0.5, 0.5, 0], 3)); g.setIndex([0, 1, 5, 0, 5, 4, 4, 5, 2, 4, 2, 3]); g.setAttribute('tp', new T.InstancedBufferAttribute(new Float32Array(P), 4)); g.setAttribute('ta', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.instanceCount = n;
    var t = tex('tree', false); t.anisotropy = mobile ? 2 : 8;
    var m = new T.ShaderMaterial({ uniforms: { map: { value: t }, now: NOW, gust: GUST }, side: T.DoubleSide, toneMapped: false, alphaTest: 0.01, extensions: { derivatives: true },
      vertexShader: 'attribute vec4 tp; attribute vec4 ta; uniform float now; uniform float gust; varying vec2 u; varying vec3 w; varying vec3 l;\n void main() { vec4 c = modelMatrix * vec4(tp.xyz, 1.0); vec2 e = normalize(cameraPosition.xz - c.xz); vec3 R = vec3(e.y, 0.0, -e.x); float h = tp.w * step(dot(normalize(c.xz), cameraPosition.xz), length(c.xz) - 7.0), y = position.y, s = sin(now * 1.15 + ta.z + c.x * 0.05) * 0.6 + sin(now * 2.7 + ta.z * 2.3) * 0.25 + 0.35; vec3 p = c.xyz + R * position.x * h + vec3(0.0, y * h, 0.0); p.xz += vec2(0.86, 0.5) * s * y * y * 0.26 * gust * h / 9.0; u = vec2((ta.x + (position.x * ta.y + 0.5)) / 4.0, y); w = p - cameraPosition; l = vec3(ta.w, ta.z, dot(e, normalize(vec2(' + d.x.toFixed(3) + ',' + d.z.toFixed(3) + ')))); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
      fragmentShader: 'uniform sampler2D map; uniform float now; uniform float gust; varying vec2 u; varying vec3 w; varying vec3 l;' + air(d) + '\n void main() { float k = smoothstep(0.25, 0.5, u.y) * gust; vec2 q = u + vec2(0.25, 1.0) * k * 0.0042 * vec2(sin(u.y * 70.0 + now * 4.1 + l.y), cos(u.x * 210.0 + now * 3.3 + l.y)); vec4 c = texture2D(map, q); float a = (c.a - 0.42) / max(fwidth(c.a), 0.02) + 0.5; if (a < 0.35) discard; c.rgb *= l.x * (0.90 + 0.16 * l.z) * mix(0.72, 1.06, smoothstep(0.1, 0.9, u.y)); gl_FragColor = vec4(gpGrade(mix(c.rgb, gpAirC(normalize(w)), gpAirF(w))), 1.0); }' });
    m.customProgramCacheKey = function () { return 'gpTree'; }; var o = new T.Mesh(g, m); o.frustumCulled = false; o.userData.gpLook = 1; o.raycast = function () {}; return o;
  }
  // 부딪힘을 스스로 알아채 흙먼지와 흙덩이를 낸다. 시뮬레이터의 계산과 결과는 읽기만 하고 바꾸지 않는다.
  function motion(scene, L, R) {
    var fast = [], t0 = 0, zero = null, p = new T.Vector3(), q = new T.Vector3(), c = new T.Vector3(), hit = [], sh = 0, shT = 0, e8 = 0, e9 = 0, scrape = 0, calm = 0;
    // 먼지 덩이: 한 번에 그리는 판들
    var g = new T.InstancedBufferGeometry(), dp = new Float32Array(DUSTN * 4), dq = new Float32Array(DUSTN * 4), D = [], i, no = /dust/.test(OFF);
    g.setAttribute('position', new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); var ap = new T.InstancedBufferAttribute(dp, 4), aq = new T.InstancedBufferAttribute(dq, 4); ap.setUsage(T.DynamicDrawUsage); aq.setUsage(T.DynamicDrawUsage); g.setAttribute('tp', ap); g.setAttribute('ta', aq); g.instanceCount = 0;
    var dm = new T.ShaderMaterial({ uniforms: { map: { value: tex('dust', false) }, gy: { value: 0 } }, transparent: true, depthWrite: false, toneMapped: false,
      vertexShader: 'attribute vec4 tp; attribute vec4 ta; varying vec2 u; varying vec3 w; varying float a; varying float y;\n void main() { float s = sin(ta.y), c = cos(ta.y); vec2 q = mat2(c, s, -s, c) * position.xy * tp.w; vec4 v = viewMatrix * vec4(tp.xyz, 1.0); v.xy += q; vec3 r = (vec4(v.xyz, 0.0) * viewMatrix).xyz; w = r; y = r.y + cameraPosition.y; a = ta.x; float k = floor(ta.z); u = (position.xy + 0.5 + vec2(mod(k, 4.0), floor(k / 4.0))) * vec2(0.25, 0.5); gl_Position = projectionMatrix * v; }',
      fragmentShader: 'uniform sampler2D map; uniform float gy; varying vec2 u; varying vec3 w; varying float a; varying float y;' + air(L.dir) + '\n void main() { vec4 c = texture2D(map, u); float k = c.a * a * smoothstep(0.0, 0.5, y - gy) * smoothstep(0.6, 5.0, length(w)); if (k < 0.004) discard; vec3 o = mix(vec3(0.36, 0.30, 0.23), vec3(0.93, 0.84, 0.70), smoothstep(0.18, 0.86, c.r)); gl_FragColor = vec4(gpGrade(mix(o, gpAirC(normalize(w)), gpAirF(w))), k); }' });
    var puffs = new T.Mesh(g, dm); puffs.frustumCulled = false; puffs.renderOrder = -0.5; puffs.userData.gpLook = 1; puffs.raycast = function () {}; puffs.visible = false; scene.add(puffs);
    // 흙덩이
    var cg = new T.IcosahedronGeometry(1, 1), cp = cg.attributes.position; for (i = 0; i < cp.count; i++) { p.fromBufferAttribute(cp, i); var k = 0.72 + 0.5 * Math.abs(Math.sin(p.x * 5.1 + p.y * 7.7 + p.z * 3.3)); cp.setXYZ(i, p.x * k, p.y * k * 0.8, p.z * k); } cg.computeVertexNormals();
    var cm = new T.MeshStandardMaterial({ color: 0x8A6E4E, roughness: 1, metalness: 0 }); enrich(cm, 'soil'); var clods = new T.InstancedMesh(cg, cm, CLODN), K = [], mt = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(), sc = new T.Vector3(); clods.count = 0; clods.frustumCulled = false; clods.castShadow = clods.receiveShadow = true; clods.userData.gpLook = 1; clods.raycast = function () {}; scene.add(clods);
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function ground() { return L.yard ? L.yard.position.y : 0; }
    function burst(x, y, z, E, n, m, dry) {   // E: 세기 0~1, dry: 흙이 아닌 바닥(콘크리트 가루)
      if (no) return; var i, f, v, z1 = 0.22 + 0.95 * E; for (i = 0; i < n; i++) { f = rnd(0, 6.283); v = rnd(1.2, 6.5) * (0.22 + E); if (D.length >= DUSTN) D.shift(); D.push({ x: x + Math.cos(f) * rnd(0, 0.5) * z1, y: y + rnd(0.1, 0.45) * z1, z: z + Math.sin(f) * rnd(0, 0.5) * z1, vx: Math.cos(f) * v, vy: rnd(0.4, 4.4) * (0.2 + E), vz: Math.sin(f) * v, t: -rnd(0, 0.10), T: rnd(1.2, 2.8) * (0.55 + 0.65 * E), s: rnd(0.5, 1.1) * z1, g: rnd(1.6, 3.4) * z1, a: rnd(0.26, 0.60) * (dry ? 0.5 : 1), r: f * 7, w: rnd(-0.35, 0.35), k: Math.floor(rnd(0, 7.99)) }); }
      for (i = 0; i < m; i++) { f = rnd(0, 6.283); v = rnd(0.8, 5.2) * (0.25 + E); var big = Math.pow(Math.random(), 3.2); if (K.length >= CLODN) K.shift(); K.push({ x: x + Math.cos(f) * rnd(0, 0.5) * z1, y: y + 0.06, z: z + Math.sin(f) * rnd(0, 0.5) * z1, vx: Math.cos(f) * v, vy: rnd(1.5, 6.4) * (0.25 + 0.8 * E), vz: Math.sin(f) * v, s: 0.012 + 0.03 * E + 0.10 * big * E, a: f, b: f * 3, wa: rnd(-12, 12), wb: rnd(-12, 12), t: 0, T: rnd(9, 14) }); }
    }
    // 부재마다 움직인 거리를 잰다
    function look(o, dt, W) {
      if (o.visible === false || o.userData.gpLook || o.userData.gpGround) return; if (!W && o.userData.gpWorker) { W = o; man(o, dt); } if (o.isSkinnedMesh && W && W.userData.gpV > 0.9) { o.userData.gpOld = W.userData.gpOld; o.userData.gpDt = dt; fast.push(o); }
      if (o.isMesh && o.geometry && !o.isSkinnedMesh) {
        var e = o.matrixWorld.elements, u = o.userData, m = u.gpPrev, i;
        if (!m) { u.gpPrev = o.matrixWorld.clone(); u.gpV = 0; u.gpVy = 0; }
        else {
          var a = m.elements, same = true; for (i = 0; i < 15; i++) if (Math.abs(a[i] - e[i]) > 1e-6) { same = false; break; }
          if (same) { if (u.gpV > 2.2) land(o, u, W); u.gpV = u.gpVy = 0; if (u.gpMove) u.gpMove = false; }
          else {
            var s = o.geometry.boundingSphere; if (!s) { o.geometry.computeBoundingSphere(); s = o.geometry.boundingSphere; }
            // 긴 부재는 양 끝 중 더 빠른 쪽으로 본다
            var b = o.geometry.boundingBox; if (!b) { o.geometry.computeBoundingBox(); b = o.geometry.boundingBox; } var v = 0, vy = 0; for (i = 0; i < 2; i++) { p.copy(i ? b.max : b.min); q.copy(p).applyMatrix4(m); p.applyMatrix4(o.matrixWorld); var l = p.distanceTo(q) / dt; if (l > v) { v = l; vy = (p.y - q.y) / dt; } }
            if (v > 70) v = vy = 0;   // 처음으로 되돌린 것
            else { if (u.gpV > 2.2 && v < u.gpV * 0.32) land(o, u, W); if (v > 0.6) { if (!u.gpOld) u.gpOld = new T.Matrix4(); u.gpOld.copy(m); u.gpDt = dt; fast.push(o); if (o.isInstancedMesh) fast.pop(); } if (!W && v > 0.08 && v < 2.5 && scrape <= 0 && b.max.length() < 6) { c.copy(s.center).applyMatrix4(o.matrixWorld); var G = ground(), low = c.y - s.radius * o.matrixWorld.getMaxScaleOnAxis(); if (low < G - 0.05 && c.y > G - 0.9 && vy < -0.05) { scrape = 0.09; burst(c.x + rnd(-0.4, 0.4), G, c.z + rnd(-0.4, 0.4), 0.06, 1, 2); } } }
            u.gpV = v; u.gpVy = vy; m.copy(o.matrixWorld);
          }
        }
      }
      if (o.isInstancedMesh && o.userData.gpIv !== o.instanceMatrix.version) { o.userData.gpIv = o.instanceMatrix.version; pile(o, dt); }
      for (var k = 0; k < o.children.length; k++) look(o.children[k], dt, W);
    }
    function man(o, dt) {   // 사람은 몸 전체가 움직인 만큼으로 본다
      var u = o.userData, m = u.gpPrev, v = 0, vy = 0, i, l; if (!m) { u.gpPrev = o.matrixWorld.clone(); u.gpV = 0; return; }
      for (i = 0; i < 2; i++) { q.set(0, 0.2 + 1.4 * i, 0).applyMatrix4(m); p.set(0, 0.2 + 1.4 * i, 0).applyMatrix4(o.matrixWorld); l = p.distanceTo(q) / dt; if (l > v) { v = l; vy = (p.y - q.y) / dt; } } if (v > 40) v = vy = 0;
      if (u.gpV > 3 && v < u.gpV * 0.32 && u.gpVy < -2) { p.set(0, 0.3, 0).applyMatrix4(o.matrixWorld); hit.push({ x: p.x, y: p.y, z: p.z, r: 0.2, v: u.gpV, s: 0.3, man: true }); }
      if (v > 0.9) { if (!u.gpOld) u.gpOld = new T.Matrix4(); u.gpOld.copy(o.matrixWorld).invert().premultiply(m); } u.gpV = v; u.gpVy = vy; m.copy(o.matrixWorld);
    }
    function land(o, u, W) { if (u.gpVy > -1.0) return; var b = o.geometry.boundingBox; if (!b) return; var d = q.copy(b.max).sub(b.min), e = o.matrixWorld.elements, D3 = [d.x * Math.hypot(e[0], e[1], e[2]), d.y * Math.hypot(e[4], e[5], e[6]), d.z * Math.hypot(e[8], e[9], e[10])].sort(function (a, b) { return a - b; }), bulk = Math.cbrt(Math.max(D3[0], 0.02) * Math.max(D3[1], 0.02) * D3[2]) + 0.09 * Math.min(12, D3[2]) * Math.min(1, D3[1] / 0.25), ax = d.x > d.y && d.x > d.z ? 'x' : d.y > d.z ? 'y' : 'z', i, sc = o.matrixWorld.getMaxScaleOnAxis(); for (i = 0; i < 5; i++) { p.copy(b.min).add(b.max).multiplyScalar(0.5); p[ax] = b.min[ax] + (b.max[ax] - b.min[ax]) * (i + 0.5) / 5; p.applyMatrix4(o.matrixWorld); hit.push({ x: p.x, y: p.y, z: p.z, r: Math.min(d.x, d.y, d.z) * sc * 0.5, v: u.gpV, s: bulk, man: !!W, o: o }); } }
    // 여러 개를 한꺼번에 그리는 부재(흙덩이, 파편)는 몇 개만 골라 떨어져 멈추는 순간을 본다
    function pile(o, dt) {
      var u = o.userData, A = o.instanceMatrix.array, n = o.count, k = Math.max(1, Math.ceil(n / 24)), i, c = 0; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (!u.gpI || u.gpN !== n) { u.gpI = new Float32Array(200); u.gpN = n; u.gpI[0] = NaN; }
      var B = u.gpI, first = B[0] !== B[0]; for (i = 0; i < n && c < 24; i += k, c++) { var y = A[i * 16 + 13], b = c * 2, v = first ? 0 : (y - B[b]) / dt; if (Math.abs(v) > 60) v = 0; if (B[b + 1] < -2.2 && v > B[b + 1] * 0.32 && hit.length < 60) { p.set(A[i * 16 + 12], y, A[i * 16 + 14]).applyMatrix4(o.matrixWorld); hit.push({ x: p.x, y: p.y, z: p.z, r: 0.1, v: -B[b + 1], s: 0.35 + 0.02 * Math.min(25, n / 8) }); } B[b] = y; B[b + 1] = v; }
    }
    // 실제로 바닥이나 다른 부재 위에 닿았는지 아래로 재어 본다
    var turn = 0, eye = null, rc = new T.Raycaster(), dn = new T.Vector3(0, -1, 0); function under(h, G, all) {
      if (h.y - h.r < G + 0.45 && h.y > G - 0.8) return G; rc.camera = eye; rc.set(p.set(h.x, h.y + 0.25, h.z), dn); rc.near = 0; rc.far = h.r + 0.75; var a = rc.intersectObjects(scene.children, true), i, o, w; for (i = 0; i < a.length; i++) { o = a[i].object; if (!o.isMesh || o.isSkinnedMesh || o === h.o || o.userData.gpHit === turn || o.userData.gpLook || o.userData.gpV > 0.3) continue; for (w = o; w; w = w.parent) if (w.visible === false || w.userData.gpWorker) break; if (!w) return a[i].point.y; } return !h.man && all > 0.6 && h.y - h.r < G + 2.4 ? G : null;   // 판이 받침을 깔고 주저앉은 것도 바닥 먼지를 일으킨다
    }
    function settle() {
      if (!hit.length) return; var G = ground(), pick = [], v = 0, s = 0, man = true, i; turn++; hit.forEach(function (h) { if (h.o) h.o.userData.gpHit = turn; if (!h.man) s += h.s * h.s * h.s / (h.o ? 5 : 1); }); s = Math.cbrt(s); if (s > 0.15) { var far = 0, h0 = null; hit.forEach(function (h) { if (h.man || !h.o || h.s < 0.1) return; if (!h0) h0 = h; far = Math.max(far, Math.hypot(h.x - h0.x, h.y - h0.y, h.z - h0.z)); }); s = Math.max(s, Math.min(1.3, far * 0.09)); }   // 붐처럼 길게 이어진 것은 한 덩어리로 본다 if (calm > 0) { hit.length = 0; return; }
      hit.sort(function (a, b) { return a.y - a.r - b.y + b.r; }); for (i = 0; i < hit.length && pick.length < 12; i++) { var h = hit[i]; if (pick.some(function (w) { return Math.abs(w.x - h.x) + Math.abs(w.z - h.z) + Math.abs(w.y - h.y) < 0.9; })) continue; if (i > 40) break; var f = under(h, G, s); if (f === null) continue; h.f = f; pick.push(h); v = Math.max(v, h.v); s = Math.max(s, h.s); if (!h.man) man = false; } hit.length = 0; if (!pick.length) return;
      var E = Math.min(1, v * s / 15) * (man ? 0.8 : 1); E = Math.min(0.55, Math.max(0.04, E)); var n = Math.max(2, Math.round((mobile ? 22 : 64) * Math.sqrt(E) / pick.length)), m = Math.round((mobile ? 30 : 110) * E / pick.length);
      var few = !man && E > 0.3, soils = pick.filter(function (h) { return h.f === G; }).length;   // 한두 곳만 닿아도 그 자리에는 넉넉히
      pick.forEach(function (h) { var soil = h.f === G, a = soil && few ? Math.max(n, Math.round((mobile ? 10 : 26) / soils)) : soil ? n : Math.ceil(n / 2), b = man || !soil ? 0 : few ? Math.max(m, Math.round((mobile ? 14 : 46) / soils)) : m; burst(h.x, h.f, h.z, E, a, b, !soil); }); if (!man && E > 0.45) { sh = Math.max(sh, E); shT = 0; } calm = 0.12;
    }
    var ord = [];
    return { fast: fast, burst: burst, calm: function (cam) { cam.projectionMatrix.elements[8] = e8; cam.projectionMatrix.elements[9] = e9; }, step: function (cam, now) { eye = cam;
      var dt = Math.min(0.1, (now - (t0 || now)) / 1000), i, f; t0 = now; fast.length = 0; if (dt <= 0) return 0;
      var w = window.GPSim && window.GPSim.S && +window.GPSim.S.wind; GUST.value += ((w ? Math.min(3.2, Math.max(0.6, w / 6)) : 1) - GUST.value) * Math.min(1, dt * 2); if (!mobile && L.slow < 34 && !/wind/.test(OFF)) NOW.value += dt * (0.7 + 0.3 * GUST.value);
      if (L.n < 24) { look(scene, dt); fast.length = 0; hit.length = 0; return 0; }
      scrape -= dt; calm -= dt; look(scene, dt); settle(); if (mobile && (fast.length || D.length)) NOW.value += dt; dm.uniforms.gy.value = ground();
      // 먼지: 처음에 빠르게 퍼지고 곧 느려지며, 바람을 타고 옅어진다
      cam.getWorldPosition(c); for (i = D.length - 1; i >= 0; i--) { f = D[i]; f.t += dt; if (f.t > f.T) { D.splice(i, 1); continue; } if (f.t < 0) continue; var r = Math.exp(-2.6 * dt); f.vx = f.vx * r + 0.9 * GUST.value * (1 - r) * 0.86; f.vz = f.vz * r + 0.5 * GUST.value * (1 - r); f.vy = f.vy * r + 0.28 * (1 - r); f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.r += f.w * dt; f.d = (f.x - c.x) * (f.x - c.x) + (f.y - c.y) * (f.y - c.y) + (f.z - c.z) * (f.z - c.z); }
      ord.length = 0; D.forEach(function (f) { if (f.t >= 0) ord.push(f); }); ord.sort(function (a, b) { return b.d - a.d; }); ord.forEach(function (f, i) { var k = f.t / f.T; dp[i * 4] = f.x; dp[i * 4 + 1] = f.y; dp[i * 4 + 2] = f.z; dp[i * 4 + 3] = f.s + f.g * (1 - Math.exp(-3.2 * k)); dq[i * 4] = f.a * Math.min(1, f.t / 0.07) * Math.pow(1 - k, 1.5); dq[i * 4 + 1] = f.r; dq[i * 4 + 2] = f.k; }); if (ord.length || g.instanceCount) { ap.needsUpdate = aq.needsUpdate = true; g.attributes.position.version++; } g.instanceCount = ord.length; puffs.visible = ord.length > 0;
      // 흙덩이: 포물선으로 떨어져 두어 번 튀고 멈춘다
      var G = ground(), live = false; for (i = K.length - 1; i >= 0; i--) { f = K[i]; f.t += dt; if (f.t > f.T) { K.splice(i, 1); live = true; continue; } if (!f.z0) { live = true; f.vy -= 9.81 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.a += f.wa * dt; f.b += f.wb * dt; if (f.y < G + f.s * 0.5 && f.vy < 0) { f.y = G + f.s * 0.5; if (f.vy > -1.1) f.z0 = true; f.vy *= -0.28; f.vx *= 0.55; f.vz *= 0.55; f.wa *= 0.5; f.wb *= 0.5; } } else if (f.t > f.T - 1) live = true; }
      if (live || clods.count !== K.length) { K.forEach(function (f, i) { var z = f.s * Math.min(1, f.T - f.t); mt.compose(p.set(f.x, f.y, f.z), qt.setFromEuler(eu.set(f.a, f.b, 0)), sc.set(z, z, z)); clods.setMatrixAt(i, mt); }); clods.count = K.length; clods.instanceMatrix.needsUpdate = true; }
      // 크게 부딪힌 순간 화면이 짧게 떨린다
      if (sh > 0 && !/shake/.test(OFF)) { shT += dt; var A = sh * 0.010 * Math.exp(-shT * 6.5); if (A < 0.0004) { sh = 0; return 0; } var el = cam.projectionMatrix.elements; e8 = el[8]; e9 = el[9]; el[8] += A * Math.sin(shT * 71); el[9] += A * Math.sin(shT * 93 + 1); return 1; } return 0;
    } };
  }
  // 속도감: 빠르게 움직인 부재만, 움직인 방향과 거리만큼 번지게 한다. 가만히 있는 것과 글씨는 또렷하다.
  function smear(R, render) {
    var cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), sz = new T.Vector2(), V, M, C, w0 = 0, h0 = 0, z2 = new T.Vector2(), TS = 12, sk;
    var vm = new T.ShaderMaterial({ uniforms: { D: { value: new T.Matrix4() }, sc: { value: new T.Vector2() }, d: { value: null }, on: { value: 0 }, px: { value: new T.Vector2() } }, side: T.DoubleSide, toneMapped: false,
      vertexShader: 'uniform mat4 D; varying vec4 a; varying vec4 b; void main() { a = projectionMatrix * modelViewMatrix * vec4(position, 1.0); b = projectionMatrix * viewMatrix * D * vec4(position, 1.0); gl_Position = a; }',
      fragmentShader: 'uniform vec2 sc; uniform sampler2D d; uniform float on; uniform vec2 px; varying vec4 a; varying vec4 b; void main() { if (on > 0.5 && gl_FragCoord.z > texture2D(d, gl_FragCoord.xy * px).x + 0.0004) discard; vec2 v = (a.xy / a.w - b.xy / max(b.w, 0.01)) * sc; float l = length(v); if (l > 1.0) v /= l; gl_FragColor = vec4(v * 0.5 + 0.5, 1.0, 1.0); }' });
    sk = new T.ShaderMaterial({ uniforms: vm.uniforms, side: T.DoubleSide, toneMapped: false, skinning: true, fragmentShader: vm.fragmentShader,
      vertexShader: '#include <common>\n#include <skinning_pars_vertex>\nuniform mat4 D; varying vec4 a; varying vec4 b; void main() {\n#include <begin_vertex>\n#include <skinbase_vertex>\n#include <skinning_vertex>\n a = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0); b = projectionMatrix * viewMatrix * D * modelMatrix * vec4(transformed, 1.0); gl_Position = a; }' });
    var VS = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    var mm = new T.ShaderMaterial({ uniforms: { v: { value: null }, px: { value: new T.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: 'uniform sampler2D v; uniform vec2 px; varying vec2 u; void main() { vec3 m = vec3(0.5, 0.5, 0.0); float l = 0.0; for (int i = 0; i < 12; i++) for (int j = 0; j < 12; j++) { vec3 s = texture2D(v, u + (vec2(float(i), float(j)) - 5.5) * px).rgb; if (s.b > 0.5) { float q = length(s.rg - 0.5); if (q >= l) { l = q; m = s; } } } gl_FragColor = vec4(m, 1.0); }' });
    var N = mobile ? 9 : 17;
    var bm = new T.ShaderMaterial({ uniforms: { v: { value: null }, m: { value: null }, c: { value: null }, tp: { value: new T.Vector2() }, L: { value: new T.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: 'uniform sampler2D v; uniform sampler2D m; uniform sampler2D c; uniform vec2 tp; uniform vec2 L; varying vec2 u; void main() { vec2 k = vec2(0.0); float l = 0.0; for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) { vec3 s = texture2D(m, u + vec2(float(i), float(j)) * tp).rgb; if (s.b > 0.5) { vec2 q = s.rg * 2.0 - 1.0; float z = length(q); if (z > l) { l = z; k = q; } } } if (l < 0.03) discard; vec3 me = texture2D(c, u).rgb, o = vec3(0.0); vec3 mv = texture2D(v, u).rgb; float jt = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.005837)))) - 0.5, w = 0.0; for (int i = 0; i < ' + N + '; i++) { float t = (float(i) + 0.5 + jt) / float(' + N + ') - 0.5; vec2 q = u + k * L * t; vec3 s = texture2D(v, q).rgb; float far = abs(t) * l, can = s.b > 0.5 ? smoothstep(far * 0.9, far * 0.9 + 0.03, length(s.rg * 2.0 - 1.0) * 0.5) : 0.0; o += mix(mv.b > 0.5 ? texture2D(c, q).rgb : me, texture2D(c, q).rgb, can); w += 1.0; } gl_FragColor = vec4(o / w, 1.0); }' });
    var qd = new T.Mesh(new T.PlaneGeometry(2, 2), bm); qd.frustumCulled = false; sc.add(qd);
    return { run: function (scene, camera, fast, depth) {
      R.getDrawingBufferSize(sz); var w = Math.round(sz.x), h = Math.round(sz.y), hw = Math.max(2, w >> 1), hh = Math.max(2, h >> 1), TS = Math.max(12, Math.ceil(h * 0.0125)), tw = Math.ceil(hw / TS), th = Math.ceil(hh / TS);
      if (w !== w0 || h !== h0) { if (V) { V.dispose(); M.dispose(); C.dispose(); } var o = { minFilter: T.NearestFilter, magFilter: T.NearestFilter }; V = new T.WebGLRenderTarget(hw, hh, o); M = new T.WebGLRenderTarget(tw, th, Object.assign({ depthBuffer: false }, o)); C = new T.DataTexture(null, w, h, R.getContextAttributes().alpha ? T.RGBAFormat : T.RGBFormat); C.minFilter = C.magFilter = T.LinearFilter; C.generateMipmaps = false; w0 = w; h0 = h; }
      // 화면 높이의 4%까지만 번진다
      var LM = 0.045, asp = h / w, keep = [], any = false, mask = camera.layers.mask, bg = scene.background, au = R.shadowMap.autoUpdate, nu = R.shadowMap.needsUpdate, ac = R.autoClear, cc = new T.Color(), ca = R.getClearAlpha(); R.getClearColor(cc);
      fast.forEach(function (o) { var m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.transparent && m.opacity < 0.5 || !o.visible) return; var D = o.userData.gpOld, k = SHUT / o.userData.gpDt; keep.push(o, o.material, o.layers.mask, o.onBeforeRender); var mt = o.isSkinnedMesh ? sk : vm; o.material = mt; o.layers.mask = 1 << 30; o.onBeforeRender = function () { vm.uniforms.D.value.copy(D); vm.uniforms.sc.value.set(0.5 * k / (LM * asp), 0.5 * k / LM); mt.uniformsNeedUpdate = true; }; any = true; });
      if (!any) return; vm.uniforms.d.value = depth; vm.uniforms.on.value = depth ? 1 : 0; vm.uniforms.px.value.set(1 / hw, 1 / hh);
      try {
        R.shadowMap.autoUpdate = R.shadowMap.needsUpdate = false; scene.background = null; camera.layers.mask = 1 << 30; R.setClearColor(0x808000, 1); R.autoClear = true; R.setRenderTarget(V); render.call(R, scene, camera);
        mm.uniforms.v.value = V.texture; mm.uniforms.px.value.set(TS / 12 / hw, TS / 12 / hh); qd.material = mm; R.setRenderTarget(M); render.call(R, sc, cam);
        R.setRenderTarget(null); R.copyFramebufferToTexture(z2, C); bm.uniforms.v.value = V.texture; bm.uniforms.m.value = M.texture; bm.uniforms.c.value = C; bm.uniforms.tp.value.set(1 / tw, 1 / th); bm.uniforms.L.value.set(LM * asp, LM); qd.material = bm; R.autoClear = false; render.call(R, sc, cam);
      } finally {
        R.setRenderTarget(null); R.autoClear = ac; R.setClearColor(cc, ca); camera.layers.mask = mask; scene.background = bg; R.shadowMap.autoUpdate = au; R.shadowMap.needsUpdate = nu; for (var i = 0; i < keep.length; i += 4) { keep[i].material = keep[i + 1]; keep[i].layers.mask = keep[i + 2]; keep[i].onBeforeRender = keep[i + 3]; }
      }
    } };
  }
  // 둘레 풍경
  var PV = 0.58;
  function dome(t, yaw) { var g = new T.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI * PV), m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, side: T.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); g.scale(-1, 1, 1); m.material.side = T.FrontSide; m.rotation.y = yaw; m.renderOrder = -1000; m.frustumCulled = false; m.userData.gpLook = 1; m.raycast = function () {}; return m; }
  function ring(t, yaw) {
    var n = 96, k = 8, P = [], U = [], I = [], i, j, r = 74; for (j = 0; j <= k; j++) for (i = 0; i <= n; i++) { var u = i / n, e = (-9 + 27 * j / k) * Math.PI / 180; P.push(Math.cos(u * Math.PI * 2) * r, 8 + r * Math.tan(e), Math.sin(u * Math.PI * 2) * r); U.push(u, j / k); }
    for (j = 0; j < k; j++) for (i = 0; i < n; i++) { var a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); t.anisotropy = 4;
    var m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, side: T.FrontSide, transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.rotation.y = yaw; m.renderOrder = -900; m.userData.gpLook = 1; m.raycast = function () {}; return m;
  }
  // 가설울타리와 현장 가장자리 물건
  function yard(scene) {
    var g = new T.Group(); g.userData.gpLook = 1; g.userData.gpYard = 1; scene.add(g); var rg = ring(bank.ring || (bank.ring = tex('ring' + BIG, false)), scene.userData.gpL.yaw || 0); airFar(rg.material, scene.userData.gpL.dir, false); g.add(rg); if (!/tree/.test(OFF)) g.add(trees(scene.userData.gpL.dir)); var c = canvas(512, 256), x = c.getContext('2d'), i, s = 3; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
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
    var yaw = L.dir ? Math.atan2(L.dir.z, -L.dir.x) : 0; L.yaw = yaw; if (!L.dir) L.dir = new T.Vector3(0.5, 0.7, 0.5).normalize(); airOn(L.dir); var st = tex('sky' + BIG, false); if (R.capabilities.isWebGL2) st.wrapS = T.RepeatWrapping; st.anisotropy = mobile ? 2 : 8; L.sky = dome(st, yaw); airFar(L.sky.material, L.dir, true); scene.add(L.sky); if (scene.fog) scene.fog.color.set(HOR);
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
    acc = 7 + loaded * 131; add(Math.floor(NOW.value * 30)); var e = camera.matrixWorld.elements, i; for (i = 0; i < 16; i++) { add(e[i]); add(camera.projectionMatrix.elements[i]); } add(R.domElement.width); add(R.domElement.height);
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
      var R = Reflect.construct(t, a, nt), render = R.render, inner = false, last = null, sh = null, mo = null, bl = null, shook = 0;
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
          try { scene.updateMatrixWorld(); camera.updateMatrixWorld(); if (mo !== false && L3) { if (!mo) mo = motion(scene, L3, R); shook = mo.step(camera, performance.now()); } } catch (e) { mo = false; if (window.console) console.warn('gp-sim-look', e); }
          try { var k = mark(scene, camera, R), L2 = scene.userData.gpL; if (L2 && k === L2.k && L2.n > 30 && performance.now() - L2.at < 1000 && !shook) { L2.skip = (L2.skip || 0) + 1; return; } if (L2) { L2.k = k; L2.at = performance.now(); } } catch (e) {}
          if (sh !== false && !mobile && camera.isPerspectiveCamera && R.capabilities.isWebGL2) { if (L3 && L3.slow > 34) sh = false; else try { if (!sh) sh = shade(R, render); sh.run(scene, camera); } catch (e) { if (sh) sh.lay.visible = false; sh = false; if (window.console) console.warn('gp-sim-look', e); } }
        }
        if (inner || !mo || !scene || !scene.isScene || R.getRenderTarget()) return render.apply(R, arguments);
        render.apply(R, arguments); if (shook) { mo.calm(camera); shook = 0; }
        if (bl !== false && mo.fast.length && R.capabilities.isWebGL2 && !/blur/.test(OFF)) { if (L3.slow > 40) bl = false; else try { if (!bl) bl = smear(R, render); bl.run(scene, camera, mo.fast, sh ? sh.depth() : null); } catch (e) { bl = false; if (window.console) console.warn('gp-sim-look', e); } }
      };
      return R;
    } });
  } catch (e) {}
})();
