import { assess, PRESETS } from './logic.mjs';

const $ = (id) => document.getElementById(id);
const FIELDS = ['tempC', 'rh', 'occupants', 'volumeM3', 'windows', 'fans', 'weightKg'];

const STR = {
  en: {
    tagline: 'Heat & air safety for students', print: 'Print report',
    heroTitle: 'Is your classroom too hot to learn in?',
    heroBody: 'Millions of students study in hot, crowded, poorly ventilated rooms. CoolClass turns four simple observations into a heat-stress score, a stale-air estimate, and a concrete plan for water, ventilation and breaks — free, offline, no account, no sensors.',
    tryPreset: 'Try a preset:', pJakarta: 'Hot classroom', pLibrary: 'Library', pSports: 'Sports hall', pExam: 'Crowded exam room',
    inputs: 'Your room right now', temp: 'Air temperature', humidity: 'Humidity', students: 'People in the room',
    volume: 'Room volume', windows: 'Windows open', fans: 'Fans on', weight: 'Your body weight', activity: 'Activity',
    sedentary: 'Sitting / studying', light: 'Light movement', active: 'Sport / active', door: 'Door open',
    hint: "No thermometer? Use your weather app's temperature and humidity for your area.",
    result: 'Classroom risk', feelsLike: 'Feels like (heat index)', co2: 'Estimated CO₂', water: 'Drink about',
    perHour: 'per hour, in small sips', rhythm: 'Study rhythm', rhythmSub: 'focus / break minutes',
    plan: 'Your action plan', planHint: 'Tick actions off as your class does them.',
    timer: 'Focus & break timer', start: 'Start', pause: 'Pause', reset: 'Reset', syncTimer: 'Use recommended rhythm',
    timerHint: 'When the break starts: stand up, drink water, open windows wide for 2 minutes.',
    focus: 'Focus', breakMode: 'Break — move & drink',
    log: 'Class log', logHint: 'Save a reading each lesson. The chart shows whether your room is getting safer — evidence you can show a teacher. Data stays in this browser only.',
    logAdd: 'Save current reading', logSample: 'Load sample week', logCsv: 'Download CSV', logClear: 'Clear log',
    science: 'How it works',
    sci1: 'Heat index uses the NOAA Rothfusz regression — how hot humid air actually feels to a body.',
    sci2: 'CO₂ is a steady-state estimate from people, room volume and ventilation (windows, fans, door). Above ~1,000 ppm, air feels stale and concentration drops.',
    sci3: 'The 0–100 score combines heat, stale air and crowding, with the breakdown shown — no black box.',
    sci4: 'Everything runs locally in your browser. No account, no tracking, works offline after first load.',
    disclaimer: '⚠️ CoolClass gives general awareness estimates, not medical advice. If someone feels dizzy, nauseous or faint, stop, move to shade, drink water and tell a teacher or medical professional immediately.',
    footer: 'Built for GenHacks 2026 · Healthcare & Environmental track · Free & open source (MIT)',
    levels: { low: 'Low risk', moderate: 'Moderate risk', high: 'High risk', severe: 'Severe risk' },
    heatBands: { comfortable: 'Comfortable', caution: 'Caution', 'extreme-caution': 'Extreme caution', danger: 'Danger', 'extreme-danger': 'Extreme danger' },
    co2Bands: { fresh: 'Fresh air', okay: 'Acceptable', stuffy: 'Stuffy — ventilate', poor: 'Poor — ventilate now', 'very-poor': 'Very poor — air break now' },
    factors: { heat: 'Heat', air: 'Stale air', crowding: 'Crowding' },
    actions: {
      'keep-monitoring': 'Conditions look okay — keep monitoring each lesson.',
      'shade-windows': 'Shade sun-facing windows (curtains/blinds) to cut radiant heat.',
      'move-air': 'Point fans at students, not the ceiling — moving air helps sweat evaporate.',
      'shorten-session': 'Shorten continuous sessions and move demanding work to cooler hours.',
      'watch-symptoms': 'Watch for dizziness, nausea, headache — stop and get help if they appear.',
      'open-windows': 'Open windows on two sides if possible for cross-ventilation.',
      'cross-ventilation': 'Open the door too — a through-draft clears stale air fastest.',
      'air-break': 'Take a 2-minute air break: everyone out or windows fully open.',
      'spread-out': 'Spread seats out to reduce crowding and shared heat.',
      'drink-water': 'Drink water regularly in small sips — do not wait until thirsty.',
      'scheduled-breaks': 'Follow the focus/break rhythm below instead of one long block.',
    },
    done: (a, b) => `${a}/${b} done`, readings: (n, avg) => `${n} reading(s) saved · average risk ${avg}`,
    emptyLog: 'No readings yet — save one above.', when: 'When', score: 'Risk', feels: 'Feels like',
  },
  id: {
    tagline: 'Keselamatan panas & udara untuk siswa', print: 'Cetak laporan',
    heroTitle: 'Apakah kelasmu terlalu panas untuk belajar?',
    heroBody: 'Jutaan siswa belajar di ruangan panas, padat, dan pengap. CoolClass mengubah empat pengamatan sederhana menjadi skor stres panas, estimasi udara pengap, dan rencana nyata untuk air minum, ventilasi, dan istirahat — gratis, offline, tanpa akun, tanpa sensor.',
    tryPreset: 'Coba contoh:', pJakarta: 'Kelas panas', pLibrary: 'Perpustakaan', pSports: 'Aula olahraga', pExam: 'Ruang ujian padat',
    inputs: 'Ruanganmu saat ini', temp: 'Suhu udara', humidity: 'Kelembapan', students: 'Jumlah orang di ruangan',
    volume: 'Volume ruangan', windows: 'Jendela terbuka', fans: 'Kipas menyala', weight: 'Berat badanmu', activity: 'Aktivitas',
    sedentary: 'Duduk / belajar', light: 'Gerak ringan', active: 'Olahraga / aktif', door: 'Pintu terbuka',
    hint: 'Tidak ada termometer? Pakai suhu dan kelembapan dari aplikasi cuaca daerahmu.',
    result: 'Risiko kelas', feelsLike: 'Terasa seperti (indeks panas)', co2: 'Estimasi CO₂', water: 'Minum sekitar',
    perHour: 'per jam, sedikit-sedikit', rhythm: 'Ritme belajar', rhythmSub: 'menit fokus / istirahat',
    plan: 'Rencana aksimu', planHint: 'Centang aksi yang sudah dilakukan kelasmu.',
    timer: 'Timer fokus & istirahat', start: 'Mulai', pause: 'Jeda', reset: 'Ulang', syncTimer: 'Pakai ritme yang disarankan',
    timerHint: 'Saat istirahat mulai: berdiri, minum air, buka jendela lebar-lebar selama 2 menit.',
    focus: 'Fokus', breakMode: 'Istirahat — bergerak & minum',
    log: 'Catatan kelas', logHint: 'Simpan bacaan tiap pelajaran. Grafik menunjukkan apakah ruanganmu makin aman — bukti untuk ditunjukkan ke guru. Data hanya di browser ini.',
    logAdd: 'Simpan bacaan saat ini', logSample: 'Muat contoh seminggu', logCsv: 'Unduh CSV', logClear: 'Hapus catatan',
    science: 'Cara kerjanya',
    sci1: 'Indeks panas memakai regresi Rothfusz NOAA — seberapa panas udara lembap terasa di tubuh.',
    sci2: 'CO₂ adalah estimasi dari jumlah orang, volume ruangan, dan ventilasi (jendela, kipas, pintu). Di atas ~1.000 ppm udara terasa pengap dan konsentrasi turun.',
    sci3: 'Skor 0–100 menggabungkan panas, udara pengap, dan kepadatan, dengan rincian terbuka — bukan kotak hitam.',
    sci4: 'Semua berjalan lokal di browser. Tanpa akun, tanpa pelacakan, bisa offline setelah dimuat sekali.',
    disclaimer: '⚠️ CoolClass memberi estimasi kesadaran umum, bukan saran medis. Jika seseorang pusing, mual, atau hampir pingsan, berhenti, pindah ke tempat teduh, minum air, dan segera beri tahu guru atau tenaga medis.',
    footer: 'Dibuat untuk GenHacks 2026 · Track Healthcare & Environmental · Gratis & open source (MIT)',
    levels: { low: 'Risiko rendah', moderate: 'Risiko sedang', high: 'Risiko tinggi', severe: 'Risiko parah' },
    heatBands: { comfortable: 'Nyaman', caution: 'Waspada', 'extreme-caution': 'Sangat waspada', danger: 'Bahaya', 'extreme-danger': 'Bahaya ekstrem' },
    co2Bands: { fresh: 'Udara segar', okay: 'Cukup baik', stuffy: 'Pengap — ventilasi', poor: 'Buruk — ventilasi sekarang', 'very-poor': 'Sangat buruk — istirahat udara sekarang' },
    factors: { heat: 'Panas', air: 'Udara pengap', crowding: 'Kepadatan' },
    actions: {
      'keep-monitoring': 'Kondisi terlihat baik — tetap pantau tiap pelajaran.',
      'shade-windows': 'Tutup tirai jendela yang kena matahari untuk mengurangi panas radiasi.',
      'move-air': 'Arahkan kipas ke siswa, bukan ke langit-langit — udara bergerak membantu keringat menguap.',
      'shorten-session': 'Persingkat sesi terus-menerus dan pindahkan tugas berat ke jam yang lebih sejuk.',
      'watch-symptoms': 'Waspadai pusing, mual, sakit kepala — berhenti dan cari bantuan bila muncul.',
      'open-windows': 'Buka jendela di dua sisi bila bisa agar udara mengalir silang.',
      'cross-ventilation': 'Buka pintu juga — aliran tembus membersihkan udara pengap paling cepat.',
      'air-break': 'Istirahat udara 2 menit: semua keluar atau jendela dibuka penuh.',
      'spread-out': 'Renggangkan tempat duduk untuk mengurangi kepadatan dan panas bersama.',
      'drink-water': 'Minum air teratur sedikit-sedikit — jangan tunggu haus.',
      'scheduled-breaks': 'Ikuti ritme fokus/istirahat di bawah, bukan satu blok panjang.',
    },
    done: (a, b) => `${a}/${b} selesai`, readings: (n, avg) => `${n} bacaan tersimpan · rata-rata risiko ${avg}`,
    emptyLog: 'Belum ada bacaan — simpan satu di atas.', when: 'Waktu', score: 'Risiko', feels: 'Terasa',
  },
};

let lang = localStorage.getItem('coolclass-lang') || 'en';
let current = null;
const checked = new Set();

function readInputs() {
  const v = {};
  for (const f of FIELDS) v[f] = Number($(f).value);
  v.activity = $('activity').value;
  v.doorOpen = $('doorOpen').checked;
  return v;
}

function render() {
  const s = STR[lang];
  document.documentElement.lang = lang === 'id' ? 'id' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = s[el.dataset.i18n] ?? el.textContent; });
  $('langToggle').textContent = lang === 'en' ? 'Bahasa Indonesia' : 'English';

  const inp = readInputs();
  $('tempOut').textContent = `${inp.tempC} °C`;
  $('rhOut').textContent = `${inp.rh} %`;
  $('occOut').textContent = inp.occupants;
  $('volOut').textContent = `${inp.volumeM3} m³`;
  $('winOut').textContent = inp.windows;
  $('fanOut').textContent = inp.fans;
  $('weightOut').textContent = `${inp.weightKg} kg`;

  const r = assess(inp);
  current = { ...inp, ...r };
  $('scoreNum').textContent = r.score;
  $('scoreLevel').textContent = s.levels[r.level];
  const arc = $('gaugeArc');
  arc.style.strokeDashoffset = String(267 * (1 - r.score / 100));
  arc.style.stroke = r.score < 25 ? '#0d9488' : r.score < 50 ? '#eab308' : r.score < 75 ? '#f97316' : '#dc2626';
  $('factors').innerHTML = Object.entries(r.factors).map(([k, v]) =>
    `<div class="factor"><span>${s.factors[k]}</span><span class="bar"><i style="width:${Math.min(100, v * 2.2)}%"></i></span><span>${v}</span></div>`).join('');
  $('statHi').textContent = `${r.hiC} °C`;
  $('statHiBand').textContent = s.heatBands[r.heatBand];
  $('statCo2').textContent = `${r.co2.toLocaleString()} ppm`;
  $('statCo2Band').textContent = s.co2Bands[r.co2Band];
  $('statWater').textContent = `${r.hydrationMlPerHour} ml`;
  $('statRhythm').textContent = `${r.focusMin} / ${r.breakMin} min`;

  $('actionList').innerHTML = r.actions.map((code) =>
    `<li class="${checked.has(code) ? 'done' : ''}"><label><input type="checkbox" data-action="${code}" ${checked.has(code) ? 'checked' : ''}><span>${s.actions[code]}</span></label></li>`).join('');
  document.querySelectorAll('[data-action]').forEach((cb) => cb.addEventListener('change', () => {
    cb.checked ? checked.add(cb.dataset.action) : checked.delete(cb.dataset.action);
    render();
  }));
  $('planProgress').textContent = s.done(r.actions.filter((a) => checked.has(a)).length, r.actions.length);
  renderLog();
}

// ---------- timer ----------
let timer = { mode: 'focus', left: 25 * 60, running: false, handle: null };
function drawTimer() {
  const s = STR[lang];
  $('timerMode').textContent = timer.mode === 'focus' ? s.focus : s.breakMode;
  $('timerClock').textContent = `${String(Math.floor(timer.left / 60)).padStart(2, '0')}:${String(timer.left % 60).padStart(2, '0')}`;
  $('timerStart').textContent = timer.running ? s.pause : s.start;
}
function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.25);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.25 + 0.22);
      o.start(ctx.currentTime + i * 0.25); o.stop(ctx.currentTime + i * 0.25 + 0.25);
    });
  } catch { /* sound is optional */ }
}
function syncTimer() {
  if (!current) return;
  timer = { mode: 'focus', left: current.focusMin * 60, running: false, handle: null };
  clearInterval(timer.handle); drawTimer();
}
$('timerStart').addEventListener('click', () => {
  timer.running = !timer.running;
  clearInterval(timer.handle);
  if (timer.running) {
    timer.handle = setInterval(() => {
      timer.left -= 1;
      if (timer.left <= 0) {
        beep();
        timer.mode = timer.mode === 'focus' ? 'break' : 'focus';
        timer.left = (timer.mode === 'focus' ? current.focusMin : current.breakMin) * 60;
      }
      drawTimer();
    }, 1000);
  }
  drawTimer();
});
$('timerReset').addEventListener('click', syncTimer);
$('timerSync').addEventListener('click', syncTimer);

// ---------- log ----------
const LOG_KEY = 'coolclass-log';
const loadLog = () => { try { return JSON.parse(localStorage.getItem(LOG_KEY)) || []; } catch { return []; } };
const saveLog = (rows) => localStorage.setItem(LOG_KEY, JSON.stringify(rows));

function renderLog() {
  const s = STR[lang], rows = loadLog();
  const avg = rows.length ? Math.round(rows.reduce((a, r) => a + r.score, 0) / rows.length) : 0;
  $('logSummary').textContent = rows.length ? s.readings(rows.length, avg) : s.emptyLog;
  $('logTable').innerHTML = rows.length
    ? `<tr><th>${s.when}</th><th>${s.score}</th><th>${s.feels}</th><th>CO₂</th><th>°C / %RH</th></tr>` +
      rows.slice(-8).reverse().map((r) => `<tr><td>${new Date(r.at).toLocaleString()}</td><td><strong>${r.score}</strong> (${s.levels[r.level]})</td><td>${r.hiC} °C</td><td>${r.co2} ppm</td><td>${r.tempC} / ${r.rh}</td></tr>`).join('')
    : '';
  const cv = $('logChart'), ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.strokeStyle = '#fed7aa'; ctx.fillStyle = '#57534e'; ctx.font = '13px system-ui';
  [25, 50, 75].forEach((y) => {
    const py = cv.height - 30 - (y / 100) * (cv.height - 60);
    ctx.beginPath(); ctx.moveTo(44, py); ctx.lineTo(cv.width - 16, py); ctx.stroke();
    ctx.fillText(String(y), 14, py + 4);
  });
  if (!rows.length) return;
  const pts = rows.map((r, i) => [
    44 + (rows.length === 1 ? (cv.width - 60) / 2 : (i / (rows.length - 1)) * (cv.width - 70)),
    cv.height - 30 - (r.score / 100) * (cv.height - 60),
  ]);
  ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 3; ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  ctx.fillStyle = '#0d9488';
  pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); });
}

$('logAdd').addEventListener('click', () => {
  const rows = loadLog();
  rows.push({ at: new Date().toISOString(), score: current.score, level: current.level, hiC: current.hiC, co2: current.co2, tempC: current.tempC, rh: current.rh });
  saveLog(rows); renderLog();
});
$('logSample').addEventListener('click', () => {
  // Illustrative sample week (labelled as sample in the UI button), generated
  // through the same assess() logic with gradually better ventilation.
  const base = [
    { tempC: 33, rh: 78, occupants: 36, volumeM3: 168, windows: 1, fans: 1, activity: 'sedentary' },
    { tempC: 33, rh: 76, occupants: 36, volumeM3: 168, windows: 3, fans: 2, activity: 'sedentary' },
    { tempC: 32, rh: 74, occupants: 35, volumeM3: 168, windows: 5, fans: 2, doorOpen: true, activity: 'sedentary' },
    { tempC: 31, rh: 72, occupants: 34, volumeM3: 168, windows: 6, fans: 3, doorOpen: true, activity: 'sedentary' },
    { tempC: 30, rh: 70, occupants: 34, volumeM3: 168, windows: 6, fans: 3, doorOpen: true, activity: 'sedentary' },
  ];
  saveLog(base.map((b, i) => {
    const r = assess(b);
    return { at: new Date(Date.now() - (4 - i) * 864e5).toISOString(), score: r.score, level: r.level, hiC: r.hiC, co2: r.co2, tempC: b.tempC, rh: b.rh };
  }));
  renderLog();
});
$('logCsv').addEventListener('click', () => {
  const rows = loadLog();
  const csv = 'timestamp,risk_score,level,heat_index_c,co2_ppm,temp_c,humidity_pct\n' +
    rows.map((r) => [r.at, r.score, r.level, r.hiC, r.co2, r.tempC, r.rh].join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = 'coolclass-log.csv'; a.click(); URL.revokeObjectURL(a.href);
});
$('logClear').addEventListener('click', () => { saveLog([]); renderLog(); });

// ---------- wiring ----------
FIELDS.forEach((f) => $(f).addEventListener('input', render));
$('activity').addEventListener('change', render);
$('doorOpen').addEventListener('change', render);
document.querySelectorAll('[data-preset]').forEach((btn) => btn.addEventListener('click', () => {
  const p = PRESETS[btn.dataset.preset];
  for (const f of FIELDS) if (p[f] !== undefined) $(f).value = p[f];
  $('activity').value = p.activity; $('doorOpen').checked = !!p.doorOpen;
  checked.clear(); render(); syncTimer();
}));
$('langToggle').addEventListener('click', () => {
  lang = lang === 'en' ? 'id' : 'en';
  localStorage.setItem('coolclass-lang', lang);
  render(); drawTimer();
});
$('printBtn').addEventListener('click', () => window.print());

render();
syncTimer();
// Demo deep-link for judges/screenshots: ?demo=sample loads the sample week.
if (new URLSearchParams(location.search).get('demo') === 'sample') $('logSample').click();
