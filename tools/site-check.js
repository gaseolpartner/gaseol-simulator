// 사이트 자동 점검 — 고친 뒤, 올리기 전에 한 번 돌린다.
// 사용: 저장소 맨 위 폴더에서  node tools/site-check.js  [하위폴더 ...]
// 필요: Playwright (npm i -D playwright && npx playwright install chromium)
// 보는 것: 휴대폰(390px)·PC(1280px)에서 ① 스크립트 오류 ② 콘솔 오류 ③ 못 불러온 내 파일
//          ④ 가로로 넘치는 화면 ⑤ 없는 파일로 가는 링크 ⑥ 없는 장면(#이름)으로 가는 링크
// 문제가 없으면 "문제 없음"을 찍고 0으로 끝나고, 있으면 목록을 찍고 1로 끝난다.
'use strict';
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright가 없습니다: npm i -D playwright && npx playwright install chromium'); process.exit(2); }

const ROOT = process.cwd();
const ROOT_URL = pathToFileURL(ROOT).href;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// 대소문자까지 똑같은 파일이 있는지 (PC에선 Index.html 도 열리지만 GitHub 에선 404)
function existsExact(p) {
  if (!fs.existsSync(p)) return false;
  const rel = path.relative(ROOT, p); if (rel.startsWith('..')) return true;
  let cur = ROOT;
  for (const part of rel.split(path.sep)) { if (!part) continue; if (!fs.readdirSync(cur).includes(part)) return false; cur = path.join(cur, part); }
  return true;
}
const withTimeout = (pr, ms, v) => Promise.race([pr, new Promise(r => setTimeout(() => r(v), ms))]);
const dirs = ['.'].concat(process.argv.slice(2));
const files = [];
dirs.forEach(d => fs.readdirSync(path.join(ROOT, d)).filter(f => /\.html$/i.test(f)).forEach(f => files.push(path.join(d, f))));
// 바깥 서비스(통계·로그인·지도 등)는 점검에서 뺀다
const IGNORE = /googletagmanager|google-analytics|googleapis|gstatic|supabase|kakao|youtube|ytimg|doubleclick|jsdelivr|cdnjs/;
const VIEWS = [{ width: 390, height: 844 }, { width: 1280, height: 800 }];

function presetNames(file) { // 페이지 안 var P = { 이름: { msg: ... } } 의 이름들
  const t = fs.readFileSync(file, 'utf8'), names = new Set();
  const re = /^\s{2,}([A-Za-z0-9_]+)\s*:\s*\{\s*msg\s*:/gm; let m;
  while ((m = re.exec(t))) names.add(m[1]);
  return names;
}
const presetCache = {};

(async () => {
  setTimeout(() => { console.error('시간 초과(20분): 어느 페이지에서 멈췄습니다'); process.exit(3); }, 20 * 60 * 1000).unref();
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  // 화면에 꼭 필요한 라이브러리(CDN)만 받고, 통계·영상 등 바깥 요청은 막아서 빠르게 돈다
  const NEED = /cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|fonts\.(googleapis|gstatic)\.com/;
  await ctx.route(/^https?:/, r => NEED.test(r.request().url()) ? r.continue() : r.abort());
  const problems = [];
  for (const f of files) {
    for (const vp of VIEWS) {
      const page = await ctx.newPage(); await page.setViewportSize(vp);
      const errs = [];
      page.on('pageerror', e => errs.push('스크립트 오류: ' + e.message.slice(0, 140)));
      page.on('console', m => { if (m.type() === 'error' && !IGNORE.test(m.text()) && !/ERR_FAILED|net::/.test(m.text())) errs.push('콘솔 오류: ' + m.text().slice(0, 140)); });
      page.on('requestfailed', r => { if (/^file:/.test(r.url()) && !IGNORE.test(r.url())) errs.push('못 불러옴: ' + decodeURI(r.url()).replace(decodeURI(ROOT_URL), '').slice(0, 120)); });
      try { await page.goto(pathToFileURL(path.join(ROOT, f)).href, { timeout: 20000 }); await page.waitForTimeout(700); }
      catch (e) { errs.push('열기 실패: ' + e.message.slice(0, 100)); }
      const over = await withTimeout(page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth).catch(() => 0), 10000, 0);
      if (over > 2) errs.push('가로 넘침 ' + over + 'px');
      if (vp.width === 1280) { // 링크는 한 번만 본다
        const links = await withTimeout(page.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href'))).catch(() => []), 10000, []);
        const base = path.dirname(path.join(ROOT, f));
        links.filter(h => h && !/^(https?:|\/\/|mailto:|tel:|javascript:|#)/i.test(h)).forEach(h => {
          const i = h.indexOf('#'), p0 = i < 0 ? h : h.slice(0, i), hash = i < 0 ? '' : h.slice(i + 1);
          let p; try { p = decodeURIComponent(p0.split('?')[0]); } catch (e) { errs.push('잘못된 링크 주소: ' + h); return; }
          if (!p) return;
          if (p.startsWith('/')) { errs.push('/로 시작하는 링크(GitHub 에선 저장소 밖으로 감): ' + h); return; }
          const target = path.join(base, p);
          if (!existsExact(target)) { errs.push('없는 파일 링크: ' + h); return; }
          const name = (hash || '').split('&')[0];
          if (name && /\.html$/i.test(target)) {
            const ps = presetCache[target] || (presetCache[target] = presetNames(target));
            const txt = fs.readFileSync(target, 'utf8'); // 장면 이름, 바꿔 부르는 이름(ALIAS), 탭(data-tab·data-mode), id 중 하나면 정상
            const ok = ps.has(name) || new RegExp('(data-tab|data-mode|id)=["\']' + esc(name) + '["\']').test(txt) || new RegExp('[\\s{,]' + esc(name) + "\\s*:\\s*['\"]").test(txt);
            if (ps.size && !ok) errs.push('없는 장면 링크: ' + h);
          }
        });
      }
      if (errs.length) problems.push({ 파일: f, 화면: vp.width + 'px', 문제: [...new Set(errs)].slice(0, 6) });
      await page.close().catch(() => {});
    }
  }
  await browser.close().catch(() => {});
  if (!problems.length) { console.log('문제 없음 (' + files.length + '개 페이지 × 휴대폰·PC)'); process.exit(0); }
  console.log(JSON.stringify(problems, null, 1));
  console.log('문제 ' + problems.length + '건');
  process.exit(1);
})();
