/* 가설파트너 홈페이지(/pages/simulater) '위험 체험' 칸에 쇼츠를 더 붙이는 스크립트 (2026-11)
 * 홈페이지 관리자 footer 칸은 용량 한도(약 64KB)에 거의 찼으므로, 새 영상·링크는 여기서 추가한다.
 * 홈페이지 footer 에는 <script src=".../home-shorts.js" defer></script> 한 줄만 둔다.
 * 영상 추가: 아래 NEW 목록에 한 줄 추가 → GitHub 에 올리면 끝 (홈페이지 관리자 수정 필요 없음)
 * 유튜브에 올린 뒤에는 5번째 칸에 쇼츠 주소, 6번째 칸에 공개 다음 날(예약 공개면)을 넣으면 그날부터 링크가 유튜브로 바뀜
 */
(function () {
  var S = 'https://gaseolpartner.github.io/gaseol-simulator/';
  // [영상 파일, 제목, 길이(초), 같은 조건으로 열 시뮬레이터 주소, 유튜브 쇼츠 주소, 유튜브 링크로 바꿀 날짜(한국시간 0시부터)]
  // 예약 공개 영상은 공개 다음 날부터 유튜브로 연결 (그 전에는 시뮬레이터로)
  var NEW = [
    ['horsebox', '말비계 발판 위 말통', '17', 'horse-scaffold-simulator.html#horsebox', '', ''],
    ['gasbox', '가스 용기 줄 하나로 인양', '17', 'rigging-simulator.html#gasbox', '', ''],
    ['plankbelt', '비계 해체 중 안전대', '17.5', 'plank-simulator.html#plankbelt', '', ''],
    ['netdump', '30m에서 자재 던지기', '18', 'debris-net-simulator.html#netdump', '', ''],
    ['covercart', '사람용 덮개 위 운반 대차', '17.5', 'opening-cover-simulator.html#covercart', '', ''],
    ['rampsteep', '마른 발판 30도 경사로', '19', 'ramp-simulator.html#rampsteep', '', ''],
    ['formbrace', '버팀목 없이 세워 둔 거푸집', '20.5', 'formwork-pressure-simulator.html#formbrace', '', ''],
    ['ladderslip', '받침 없는 사다리 발', '22.5', 'ladder-simulator.html#ladderslip', '', ''],
    ['toss', '공구 던져 올리기', '17.5', 'plank-simulator.html#toss', '', ''],
    ['horsetilt', '기운 바닥의 말비계', '16.5', 'horse-scaffold-simulator.html#horsetilt', '', ''],
    ['plankstock', '자재를 둔 작업발판 폭', '16.5', 'plank-simulator.html#plankstock', '', ''],
    ['rebar1', '철근 한 군데 묶어 인양', '17.5', 'rigging-simulator.html#rebar1', '', ''],
    ['sidepull', '자재 비스듬히 끌어 올리기', '16', 'rigging-simulator.html#sidepull', '', ''],
    ['horseangle', '말비계 다리 60도', '18', 'horse-scaffold-simulator.html#horseangle', '', ''],
    ['rampslip', '가설통로 미끄럼막이', '18.5', 'ramp-simulator.html#rampslip', '', ''],
    ['coverplain', '표시 없는 개구부 덮개', '18.5', 'opening-cover-simulator.html#coverplain', '', ''],
    ['laddertip', '이동식 사다리 아웃트리거', '19', 'ladder-simulator.html#laddertip', '', ''],
    ['netshelf', '출입구 위 방호 선반', '18', 'debris-net-simulator.html#netshelf', '', ''],
    ['watch', '거푸집 타설 감시자', '18', 'formwork-pressure-simulator.html#watch', '', ''],
    ['rain', '비 온 다음 날 비계', '19', 'wind-simulator.html#rain', '', ''],
    ['netjoint', '낙하물방지망 이음', '17', 'debris-net-simulator.html#netjoint', '', ''],
    ['plankwidth', '작업발판 폭', '15', 'plank-simulator.html#plankwidth', '', ''],
    ['coverthin', '개구부 얇은 판 덮개', '15', 'opening-cover-simulator.html#coverthin', '', ''],
    ['netwall', '낙하물방지망과 비계 사이 틈', '17', 'debris-net-simulator.html#netwall', '', ''],
    ['formmiss', '거푸집 폼타이 누락', '15.5', 'formwork-pressure-simulator.html#formmiss', '', ''],
    ['horsebrace', '말비계 보조부재', '15.5', 'horse-scaffold-simulator.html#horsebrace', '', ''],
    ['unlatched', '크레인 훅 해지장치', '15.5', 'rigging-simulator.html#unlatched', '', ''],
    ['horseend', '말비계 끝에 올라서기', '15.5', 'horse-scaffold-simulator.html#horseend', '', ''],
    ['boltgap', '작업발판 틈과 작은 볼트', '15.5', 'plank-simulator.html#boltgap', '', ''],
    ['unhook', '갱폼 체결 전 훅 해제', '18', 'gangform-lift-simulator.html#unhook', '', ''],
    ['work', '비계 작업 하중과 기초', '17', 'wind-simulator.html#work', '', ''],
    ['rate', '거푸집 타설 속도', '15', 'formwork-pressure-simulator.html#rate', '', ''],
    ['netangle', '낙하물방지망 각도', '17', 'debris-net-simulator.html#netangle', '', ''],
    ['nocover', '개구부 덮개 치워 둠', '15', 'opening-cover-simulator.html#nocover', '', ''],
    ['netgap', '낙하물방지망 설치 간격', '17', 'debris-net-simulator.html#netgap', '', ''],
    ['plankgap', '작업발판 틈', '15.5', 'plank-simulator.html#plankgap', '', ''],
    ['cageride', '갱폼 케이지 탑승 인양', '17', 'gangform-lift-simulator.html#cageride', '', ''],
    ['netreach', '낙하물방지망 내민 길이', '17', 'debris-net-simulator.html#netreach', '', ''],
    ['coverfix', '개구부 덮개 미고정', '15', 'opening-cover-simulator.html#coverfix', '', ''],
    ['plankfix', '작업발판 미고정', '15', 'plank-simulator.html#plankfix', '', ''],
    ['slabthick', '동바리 슬래브 두께', '15', 'support-collapse-simulator.html#slabthick', 'https://youtube.com/shorts/xIZv0WIUbA8', '2026-11-14'],
    ['height', '비계 설치 높이', '18', 'wind-simulator.html#height', 'https://youtube.com/shorts/ntX9fPLLo-c', '2026-11-13'],
    ['prerelease', '갱폼 고정볼트 선해체', '16', 'gangform-lift-simulator.html#prerelease', 'https://youtube.com/shorts/on-UgdPScKE', '2026-11-12'],
    ['cold', '추운 날 거푸집 측압', '15', 'formwork-pressure-simulator.html#cold', 'https://youtube.com/shorts/cZDxqD4L0WY', '2026-11-11'],
    ['gapwide', '동바리 간격', '15', 'support-collapse-simulator.html#gapwide', 'https://youtube.com/shorts/JswhEZN8_iQ', '2026-11-10'],
    ['railgone', '안전난간 미복구', '15', 'guardrail-simulator.html#railgone', 'https://youtube.com/shorts/6XmhZpiU0ig', '2026-11-09'],
    ['toeboard', '안전난간 발끝막이판', '15', 'guardrail-simulator.html#toeboard', 'https://youtube.com/shorts/-nvy2i64W5k', '2026-11-08'],
    ['tiewide', '비계 벽이음 간격', '15', 'wind-simulator.html#tiewide', 'https://youtube.com/shorts/zmjLghHZzAI', '2026-11-08'],
    ['midrail', '안전난간 중간난간대', '15', 'guardrail-simulator.html#midrail', 'https://youtube.com/shorts/L9cIFpj2Sfg', '2026-11-07'],
    ['pipebrace', '파이프서포트 수평연결재', '15', 'support-collapse-simulator.html#pipebrace', 'https://youtube.com/shorts/QSigMg4IFu4', '2026-11-09'],
    ['net', '비계 방음패널', '15', 'wind-simulator.html#net', 'https://youtube.com/shorts/E77qaPkVzqo', '2026-11-02'],
    ['rebar', '동바리 자재 적치', '17.5', 'support-collapse-simulator.html#rebar', 'https://youtube.com/shorts/suvS1gqjRRo', '2026-11-02'],
    ['tiegap', '폼타이 간격', '15', 'formwork-pressure-simulator.html#tiegap', 'https://youtube.com/shorts/v7Un9qVjPII', '2026-11-04'],
    ['fourleg', '줄걸이 4줄 걸이', '14', 'rigging-simulator.html#fourleg', 'https://youtube.com/shorts/N3X2cPDauxE', '2026-11-04'],
    ['tiemiss', '벽이음 누락', '15', 'wind-simulator.html#tiemiss', 'https://youtube.com/shorts/DcS5NThGb_A', '2026-11-05'],
    ['pipethick', '두꺼운 슬래브 파이프서포트', '15', 'support-collapse-simulator.html#pipethick', 'https://youtube.com/shorts/cY0By5FCwzQ', '2026-11-05'],
    ['fluid', '고유동 콘크리트', '16.5', 'formwork-pressure-simulator.html#fluid', 'https://youtube.com/shorts/35KlOzyN6M8', '2026-11-06'],
    ['brace', '동바리 수평재 누락', '15', 'support-collapse-simulator.html#brace', 'https://youtube.com/shorts/ZmuO2AH0V7s', '2026-11-06']
  ];
  // 카드 링크를 영상과 같은 조건으로 (없으면 그대로)
  var CARD = { 'formwork-pressure-simulator.html': '#fast', 'rigging-simulator.html': '#angle' };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function run() {
    var box = document.querySelector('.gx-risk .gx-shv');
    if (!box) return false;
    if (box.getAttribute('data-gp-more')) return true;
    box.setAttribute('data-gp-more', '1');
    var html = NEW.map(function (v) {
      var yt = v[4] && (!v[5] || Date.now() >= Date.parse(v[5] + 'T00:00:00+09:00'));
      var link = yt ? v[4] : S + v[3], tail = yt ? '' : ' · 직접 해 보기';
      return '<figure><video src="' + S + 'videos/' + v[0] + '.mp4" poster="' + S + 'videos/' + v[0] + '.jpg" muted loop playsinline controls preload="none" title="' + esc(v[1]) + '"></video>' +
        '<figcaption><a href="' + esc(link) + '" target="_blank" rel="noopener">▶ ' + esc(v[1]) + ' (' + v[2] + '초)' + tail + '</a></figcaption></figure>';
    }).join('');
    box.insertAdjacentHTML('afterbegin', html);
    fold(box);
    document.querySelectorAll('.gx-risk a.gx-a').forEach(function (a) {
      Object.keys(CARD).forEach(function (k) { if (a.href === S + k) a.href = S + k + CARD[k]; });
    });
    // 새 영상도 화면에 보일 때만 재생
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target;
        if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }); }, { threshold: 0.35 });
      box.querySelectorAll('figure video').forEach(function (v, i) { if (i < NEW.length) io.observe(v); });
    }
    return true;
  }
  // ---------- 영상 접기 (11-07) ----------
  // 영상이 늘어도 페이지가 길어지지 않게: 분류 버튼 + 처음엔 PC 8개 / 휴대폰 4개만, 나머지는 [영상 더 보기]
  // 분류는 영상이 여는 시뮬레이터 파일로 자동으로 정함 → 새 영상은 NEW 목록에만 넣으면 됨
  var CAT = [['all', '전체'], ['sc', '비계'], ['sp', '동바리'], ['fw', '거푸집·갱폼'], ['etc', '인양·안전시설']];
  var BYSIM = { 'wind-simulator': 'sc', 'scaffold': 'sc', 'support-collapse-simulator': 'sp', 'formwork-pressure-simulator': 'fw', 'gangform-lift-simulator': 'fw', 'rigging-simulator': 'etc', 'guardrail-simulator': 'etc', 'plank-simulator': 'sc', 'opening-cover-simulator': 'etc', 'debris-net-simulator': 'etc' };
  var BYFILE = { settle: 'sc', dismantle: 'sc', mobile: 'sc', heap: 'sp', formwork: 'fw', rigging: 'etc' }; // 처음부터 있던 6개
  function catOf(f) {
    var v = f.querySelector('video'), m = v && (v.getAttribute('src') || '').match(/videos\/([\w-]+)\.mp4/);
    var sim = null; NEW.forEach(function (x) { if (m && x[0] === m[1]) sim = x[3]; });
    if (!sim) { var a = f.querySelector('a'); sim = a ? a.getAttribute('href') : ''; }
    for (var k in BYSIM) if (sim && sim.indexOf(k) > -1) return BYSIM[k];
    return (m && BYFILE[m[1]]) || 'etc';
  }
  function fold(box) {
    if (box.getAttribute('data-gp-fold')) return;
    var figs = [].slice.call(box.querySelectorAll(':scope > figure'));
    if (figs.length <= 8) return;
    box.setAttribute('data-gp-fold', '1');
    figs.forEach(function (f) { f.setAttribute('data-cat', catOf(f)); });
    var st = document.createElement('style');
    st.textContent = '.gpsf{display:flex;flex-wrap:wrap;gap:8px;margin:22px 0 0}.gpsf button{font:inherit;font-size:14.5px;font-weight:700;padding:9px 16px;border-radius:999px;border:1.5px solid #d6d6d2;background:#fff;color:#333;cursor:pointer}.gpsf button em{font-style:normal;color:#999;font-weight:600;margin-left:4px;font-size:13px}.gpsf button.on{background:#1B1B1B;border-color:#1B1B1B;color:#F2B705}.gpsf button.on em{color:#ccc}' +
      '.gx-risk .gx-shv figure.gpsf-x{display:none}.gpsm{display:flex;justify-content:center;margin-top:18px}.gpsm button{font:inherit;font-size:15.5px;font-weight:800;padding:13px 26px;border-radius:12px;border:2px solid #1B1B1B;background:#fff;color:#1B1B1B;cursor:pointer}.gpsm button:hover{background:#FFF6D6}.gpsm[hidden]{display:none}' +
      '@media(max-width:760px){.gpsf{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}.gpsf button{flex:none;padding:8px 13px;font-size:13.5px}}';
    document.head.appendChild(st);
    var bar = document.createElement('div'); bar.className = 'gpsf'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', '영상 분류');
    CAT.forEach(function (c) {
      var n = c[0] === 'all' ? figs.length : figs.filter(function (f) { return f.getAttribute('data-cat') === c[0]; }).length;
      if (!n) return;
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-c', c[0]); b.innerHTML = c[1] + '<em>' + n + '</em>';
      bar.appendChild(b);
    });
    var more = document.createElement('div'); more.className = 'gpsm'; more.innerHTML = '<button type="button"></button>';
    box.parentNode.insertBefore(bar, box); box.parentNode.insertBefore(more, box.nextSibling);
    var cur = 'all', open = false;
    function cap() { return window.matchMedia('(max-width:760px)').matches ? 4 : 8; }
    function draw() {
      var list = figs.filter(function (f) { return cur === 'all' || f.getAttribute('data-cat') === cur; }), c = cap();
      figs.forEach(function (f) { f.classList.add('gpsf-x'); var v = f.querySelector('video'); if (v) v.pause(); });
      list.forEach(function (f, i) { if (open || i < c) f.classList.remove('gpsf-x'); });
      [].forEach.call(bar.children, function (b) { var on = b.getAttribute('data-c') === cur; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      more.hidden = list.length <= c;
      more.firstChild.textContent = open ? '영상 접기 ↑' : '영상 더 보기 (' + (list.length - c) + '개 더) ↓';
    }
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; cur = b.getAttribute('data-c'); open = false; draw(); });
    more.firstChild.addEventListener('click', function () { var was = open; open = !open; draw(); if (was) bar.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
    window.addEventListener('resize', function () { if (!open) draw(); });
    draw();
  }
  if (/[?&]m=edit/.test(location.search)) return;   // 디자인 편집 화면에서는 동작 안 함
  var n = 0; (function retry() { if (run() || ++n > 40) return; setTimeout(retry, 250); })();
})();
