// CoolClass core logic — pure functions, shared by the web UI and the tests.
// Estimates only: this is a classroom awareness tool, not a medical device.

export const clamp = (v, min, max) => Math.min(max, Math.max(min, Number(v) || 0));

/** Rothfusz heat-index regression (NOAA), input °C + %RH, output °C. */
export function heatIndexC(tempC, rh) {
  const t = clamp(tempC, -10, 60) * 9 / 5 + 32; // °F
  const r = clamp(rh, 0, 100);
  // Steadman simple formula first; NOAA uses it when the result stays < 80 °F.
  let hi = 0.5 * (t + 61.0 + (t - 68.0) * 1.2 + r * 0.094);
  if ((hi + t) / 2 >= 80) {
    hi = -42.379 + 2.04901523 * t + 10.14333127 * r - 0.22475541 * t * r
      - 0.00683783 * t * t - 0.05481717 * r * r + 0.00122874 * t * t * r
      + 0.00085282 * t * r * r - 0.00000199 * t * t * r * r;
    if (r < 13 && t >= 80 && t <= 112) hi -= ((13 - r) / 4) * Math.sqrt((17 - Math.abs(t - 95)) / 17);
    if (r > 85 && t >= 80 && t <= 87) hi += ((r - 85) / 10) * ((87 - t) / 5);
  }
  return (hi - 32) * 5 / 9;
}

/** Dew point via the Magnus formula (°C). */
export function dewPointC(tempC, rh) {
  const a = 17.27, b = 237.7, r = clamp(rh, 1, 100);
  const alpha = (a * tempC) / (b + tempC) + Math.log(r / 100);
  return (b * alpha) / (a - alpha);
}

export function heatBand(hiC) {
  if (hiC < 27) return 'comfortable';
  if (hiC < 32) return 'caution';
  if (hiC < 41) return 'extreme-caution';
  if (hiC < 54) return 'danger';
  return 'extreme-danger';
}

const CO2_GEN_LPS = { sedentary: 0.0048, light: 0.0065, active: 0.0105 }; // L/s per person

/** Air changes per hour estimated from openings and fans. */
export function estimateACH({ windows = 0, fans = 0, doorOpen = false } = {}) {
  return 0.5 + clamp(windows, 0, 12) * 0.7 + clamp(fans, 0, 8) * 0.4 + (doorOpen ? 0.6 : 0);
}

/**
 * Steady-state indoor CO2 estimate (ppm).
 * delta = total generation / ventilation airflow; outdoor baseline 420 ppm.
 */
export function co2Estimate({ occupants = 30, volumeM3 = 180, ach = 2, activity = 'sedentary' } = {}) {
  const gen = (CO2_GEN_LPS[activity] ?? CO2_GEN_LPS.sedentary) * clamp(occupants, 1, 500);
  const airflowLps = Math.max(0.1, clamp(ach, 0.05, 30) * clamp(volumeM3, 10, 5000) * 1000 / 3600);
  return Math.min(5000, Math.round(420 + (gen / airflowLps) * 1e6));
}

export function co2Band(ppm) {
  if (ppm < 800) return 'fresh';
  if (ppm < 1000) return 'okay';
  if (ppm < 1500) return 'stuffy';
  if (ppm < 2500) return 'poor';
  return 'very-poor';
}

/** Suggested drinking water during the session (ml/hour), capped for safety. */
export function hydrationMlPerHour({ hiC = 30, weightKg = 55, activity = 'sedentary' } = {}) {
  const base = hiC < 27 ? 250 : hiC < 32 ? 400 : hiC < 41 ? 600 : 800;
  const act = activity === 'active' ? 250 : activity === 'light' ? 120 : 0;
  const weightAdj = clamp((clamp(weightKg, 30, 120) - 55) * 4, -80, 160);
  return Math.round(clamp(base + act + weightAdj, 200, 1000) / 10) * 10;
}

export function breakPlan(hiC) {
  if (hiC < 27) return { focusMin: 50, breakMin: 10 };
  if (hiC < 32) return { focusMin: 40, breakMin: 10 };
  if (hiC < 41) return { focusMin: 25, breakMin: 10 };
  return { focusMin: 15, breakMin: 15 };
}

/** Combined 0–100 classroom risk score with an explainable factor breakdown. */
export function assess(input = {}) {
  const tempC = clamp(input.tempC ?? 31, 10, 45);
  const rh = clamp(input.rh ?? 75, 5, 100);
  const occupants = clamp(input.occupants ?? 32, 1, 200);
  const volumeM3 = clamp(input.volumeM3 ?? 180, 20, 2000);
  const activity = ['sedentary', 'light', 'active'].includes(input.activity) ? input.activity : 'sedentary';
  const hiC = heatIndexC(tempC, rh);
  const ach = estimateACH(input);
  const co2 = co2Estimate({ occupants, volumeM3, ach, activity });
  const density = occupants / volumeM3; // people per m³

  const heatPts = clamp((hiC - 24) * 2.2, 0, 45);
  const co2Pts = clamp((co2 - 600) / 60, 0, 35);
  const crowdPts = clamp((density - 0.12) * 60, 0, 20);
  const score = Math.round(clamp(heatPts + co2Pts + crowdPts, 0, 100));
  const level = score < 25 ? 'low' : score < 50 ? 'moderate' : score < 75 ? 'high' : 'severe';

  const actions = [];
  if (hiC >= 32) actions.push('shade-windows', 'move-air');
  if (hiC >= 41) actions.push('shorten-session', 'watch-symptoms');
  if (co2 >= 1000) actions.push('open-windows', 'cross-ventilation');
  if (co2 >= 1500) actions.push('air-break');
  if (density > 0.22) actions.push('spread-out');
  actions.push('drink-water', 'scheduled-breaks');
  if (level === 'low') actions.unshift('keep-monitoring');

  return {
    tempC, rh, occupants, volumeM3, activity,
    hiC: Math.round(hiC * 10) / 10,
    dewPointC: Math.round(dewPointC(tempC, rh) * 10) / 10,
    heatBand: heatBand(hiC),
    ach: Math.round(ach * 10) / 10,
    co2, co2Band: co2Band(co2),
    density: Math.round(density * 1000) / 1000,
    score, level,
    factors: {
      heat: Math.round(heatPts), air: Math.round(co2Pts), crowding: Math.round(crowdPts),
    },
    hydrationMlPerHour: hydrationMlPerHour({ hiC, weightKg: input.weightKg, activity }),
    ...breakPlan(hiC),
    actions: [...new Set(actions)],
  };
}

export const PRESETS = {
  jakartaClassroom: { tempC: 33, rh: 78, occupants: 36, volumeM3: 170, windows: 2, fans: 2, doorOpen: false, activity: 'sedentary', weightKg: 52 },
  library: { tempC: 26, rh: 60, occupants: 18, volumeM3: 240, windows: 4, fans: 1, doorOpen: true, activity: 'sedentary', weightKg: 55 },
  sportsHall: { tempC: 32, rh: 70, occupants: 28, volumeM3: 900, windows: 6, fans: 4, doorOpen: true, activity: 'active', weightKg: 60 },
  examRoom: { tempC: 30, rh: 72, occupants: 40, volumeM3: 150, windows: 0, fans: 1, doorOpen: false, activity: 'sedentary', weightKg: 55 },
};
