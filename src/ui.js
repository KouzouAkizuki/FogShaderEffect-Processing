import {
  FOG_NEAR_MIN,
  FOG_NEAR_MAX,
  FOG_FAR_MIN,
  FOG_FAR_MAX,
  FOG_MIN_GAP,
  fogNear,
  fogFar,
  setFogNear,
  setFogFar,
} from './config.js';

let nearSlider, farSlider;
let nearLabel, farLabel;

export function initFogUI() {
  const panel = document.createElement('div');
  panel.id = 'fog-panel';
  panel.innerHTML =
    '<div class="fog-panel-title">NIEBLA</div>' +
    '<label>fogNear' +
    '<input type="range" id="fog-near" min="' +
    FOG_NEAR_MIN +
    '" max="' +
    FOG_NEAR_MAX +
    '" step="1" value="' +
    fogNear +
    '">' +
    '<span class="fog-val" id="fog-near-val">' +
    Math.round(fogNear) +
    '</span>' +
    '</label>' +
    '<label>fogFar' +
    '<input type="range" id="fog-far" min="' +
    FOG_FAR_MIN +
    '" max="' +
    FOG_FAR_MAX +
    '" step="1" value="' +
    fogFar +
    '">' +
    '<span class="fog-val" id="fog-far-val">' +
    Math.round(fogFar) +
    '</span>' +
    '</label>';
  document.body.appendChild(panel);

  nearSlider = document.getElementById('fog-near');
  farSlider = document.getElementById('fog-far');
  nearLabel = document.getElementById('fog-near-val');
  farLabel = document.getElementById('fog-far-val');

  nearSlider.addEventListener('input', function () {
    setFogNear(clampFogNear(nearSlider.value, fogFar));
    nearSlider.value = fogNear;
    nearLabel.textContent = Math.round(fogNear);
  });

  farSlider.addEventListener('input', function () {
    setFogFar(clampFogFar(farSlider.value, fogNear));
    farSlider.value = fogFar;
    farLabel.textContent = Math.round(fogFar);
  });
}

/**
 * Clamp puro del slider `fogNear`.
 */
export function clampFogNear(value, far) {
  const raw = Number(value);
  if (!Number.isFinite(raw)) return FOG_NEAR_MIN;

  const maxByGap = (Number.isFinite(far) ? far : FOG_FAR_MIN) - FOG_MIN_GAP;
  const upper = Math.min(FOG_NEAR_MAX, maxByGap);
  const lower = Math.min(FOG_NEAR_MIN, upper);
  return clampScalar(raw, lower, upper);
}

/**
 * Clamp puro del slider `fogFar`.
 */
export function clampFogFar(value, near) {
  const raw = Number(value);
  if (!Number.isFinite(raw)) return FOG_FAR_MIN;

  const minByGap = (Number.isFinite(near) ? near : FOG_NEAR_MIN) + FOG_MIN_GAP;
  const lower = Math.max(FOG_FAR_MIN, minByGap);
  const upper = Math.max(FOG_FAR_MAX, lower);
  return clampScalar(raw, lower, upper);
}

function clampScalar(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}
