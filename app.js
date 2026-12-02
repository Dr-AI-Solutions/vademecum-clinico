/* ==========================================================================
   Vademécum Clínico — Aplicación Modular Vanilla JS (PWA Offline-First)
   ========================================================================== */

const STORAGE_STATE_KEY = 'vademecum_local_state_v1';
const STORAGE_GH_KEY = 'vademecum_gh_config_v1';
const STORAGE_THEME_KEY = 'vademecum_theme_v1';

// Diccionario de sinónimos y clases farmacológicas para OpenFDA
const DRUG_SYNONYMS = {
  acetaminophen: ['acetaminophen', 'paracetamol', 'apap'],
  paracetamol: ['acetaminophen', 'paracetamol', 'apap'],
  ibuprofen: ['ibuprofen', 'ibuprofeno', 'nsaid', 'nsaids', 'nonsteroidal anti-inflammatory', 'anti-inflammatory'],
  diclofenac: ['diclofenac', 'diclofenaco', 'nsaid', 'nsaids', 'nonsteroidal anti-inflammatory'],
  amoxicillin: ['amoxicillin', 'amoxicilina', 'penicillin', 'penicillins', 'beta-lactam'],
  'amoxicillin clavulanate': ['amoxicillin', 'clavulanate', 'clavulanic', 'penicillin', 'penicillins'],
  cefadroxil: ['cefadroxil', 'cefadroxilo', 'cephalosporin', 'cephalosporins'],
  desloratadine: ['desloratadine', 'desloratadina', 'loratadine', 'antihistamine'],
  prednisone: ['prednisone', 'prednisona', 'corticosteroid', 'corticosteroids', 'glucocorticoid', 'steroid'],
  albuterol: ['albuterol', 'salbutamol', 'beta-agonist', 'beta-adrenergic', 'bronchodilator', 'sympathomimetic'],
  salbutamol: ['albuterol', 'salbutamol', 'beta-agonist', 'beta-adrenergic'],
  cyclobenzaprine: ['cyclobenzaprine', 'ciclobenzaprina', 'tricyclic', 'anticholinergic', 'mao inhibitor', 'maoi', 'serotonergic'],
  metoclopramide: ['metoclopramide', 'metoclopramida', 'dopamine antagonist', 'anticholinergic', 'maoi'],
  chloramphenicol: ['chloramphenicol', 'cloranfenicol'],
  warfarin: ['warfarin', 'anticoagulant', 'anticoagulants', 'coumadin', 'vitamin k antagonist'],
  aspirin: ['aspirin', 'salicylate', 'salicylates', 'nsaid', 'nsaids', 'antiplatelet'],
  omeprazole: ['omeprazole', 'proton pump inhibitor', 'ppi'],
  lithium: ['lithium', 'litio'],
  digoxin: ['digoxin', 'digoxina'],
  methotrexate: ['methotrexate', 'metotrexato'],
  losartan: ['losartan', 'angiotensin', 'arb'],
  enalapril: ['enalapril', 'ace inhibitor', 'ace inhibitors'],
  furosemide: ['furosemide', 'furosemida', 'diuretic', 'diuretics', 'loop diuretic'],
  sertraline: ['sertraline', 'ssri', 'serotonin', 'serotonergic']
};

// Estado global de la aplicación
const state = {
  data: {
    version: '1.0.0',
    ultima_actualizacion: todayISO(),
    farmacos: [],
    anamnesis: [],
    interacciones_cache: {}
  },
  baseIds: {
    farmacos: [],
    anamnesis: []
  },
  deletedIds: {
    farmacos: [],
    anamnesis: []
  },
  hasUnsyncedChanges: false,
  syncInFlight: false,
  pendingAutoSync: false,
  syncBannerTimer: null,
  lastSyncedAt: null,

  // UI Vademécum
  activeTab: 'vademecum',
  drugQuery: '',
  drugActiveChip: null,

  // Calculadora Pediátrica Única
  pedCalc: {
    drugId: '',
    weight: '',
    presIdx: 0,
    freq: 8
  },

  // UI Interacciones
  polyDrugs: [], // [{ id, nombre, generic_en }]
  fdaLabelMemCache: new Map(), // generic_en -> { ok, status, text, matchedName }
  interactionRunId: 0,

  // UI Anamnesis
  templateQuery: '',
  templateCategory: null,
  quickFillContext: null // { template, tokens: [...] }
};

/* ==========================================================================
   Utilidades Generales
   ========================================================================== */

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function slugify(str) {
  const base = normalizeText(str)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `item-${Date.now()}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatNum(val, decimals = 1) {
  const fixed = Number(val.toFixed(decimals));
  return Number.isInteger(fixed) ? String(fixed) : fixed.toString();
}

function formatRange(minVal, maxVal, decimals = 1) {
  const a = formatNum(minVal, decimals);
  const b = formatNum(maxVal, decimals);
  return a === b ? a : `${a} – ${b}`;
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3200);
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback abajo
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const clean = String(b64 || '').replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/* ==========================================================================
   Persistencia Híbrida (data.json + GitHub API + localStorage)
   ========================================================================== */

function readLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveLocalState(markUnsynced = null) {
  if (markUnsynced !== null) {
    state.hasUnsyncedChanges = Boolean(markUnsynced);
  }
  if (state.hasUnsyncedChanges) {
    state.data.ultima_actualizacion = todayISO();
  }
  const payload = {
    data: state.data,
    baseIds: state.baseIds,
    deletedIds: state.deletedIds,
    hasUnsyncedChanges: state.hasUnsyncedChanges,
    lastSyncedAt: state.lastSyncedAt
  };
  try {
    localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Error guardando en localStorage:', err);
    showToast('Espacio de almacenamiento local lleno.', 'warning');
  }
  updateSyncIndicators();
}

function mergeArrayById(localArr, remoteArr, baseIds, deletedIds) {
  const localMap = new Map(localArr.map((item) => [item.id, item]));
  const baseSet = new Set(baseIds || []);
  const deletedSet = new Set(deletedIds || []);
  const merged = [...localArr];

  for (const rItem of remoteArr) {
    if (!localMap.has(rItem.id) && !baseSet.has(rItem.id) && !deletedSet.has(rItem.id)) {
      merged.push(rItem);
    }
  }
  return merged;
}

function normalizeRepoJson(json) {
  if (!json || !Array.isArray(json.farmacos) || !Array.isArray(json.anamnesis)) {
    throw new Error('Formato de data.json inválido');
  }
  return {
    version: json.version || '1.0.0',
    ultima_actualizacion: json.ultima_actualizacion || todayISO(),
    farmacos: json.farmacos,
    anamnesis: json.anamnesis,
    interacciones_cache: json.interacciones_cache && typeof json.interacciones_cache === 'object'
      ? json.interacciones_cache
      : {}
  };
}

async function fetchRemoteDataJson() {
  const resp = await fetch(`./data.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const json = await resp.json();
  return normalizeRepoJson(json);
}

async function fetchGitHubDataJson(cfg) {
  const encodedPath = (cfg.path || 'data.json').split('/').map((seg) => encodeURIComponent(seg)).join('/');
  const branch = cfg.branch || 'main';
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`;

  const resp = await fetch(apiUrl, {
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: 'application/vnd.github+json'
    }
  });
  if (!resp.ok) {
    throw new Error(`GitHub GET HTTP ${resp.status}`);
  }
  const fileInfo = await resp.json();
  if (!fileInfo?.content) {
    throw new Error('Respuesta GitHub sin contenido');
  }
  const parsed = JSON.parse(base64ToUtf8(fileInfo.content));
  return normalizeRepoJson(parsed);
}

async function fetchLatestRepoData() {
  const cfg = loadGhConfig();
  if (navigator.onLine && cfg.owner && cfg.repo && cfg.token) {
    try {
      return await fetchGitHubDataJson(cfg);
    } catch (err) {
      console.warn('Lectura directa desde GitHub API falló, usando ./data.json:', err);
    }
  }
  return fetchRemoteDataJson();
}

async function initDataStore() {
  const local = readLocalState();
  let remote = null;

  try {
    remote = await fetchLatestRepoData();
  } catch (err) {
    console.warn('No se pudo cargar data.json remoto:', err);
  }

  const localData = local?.data || null;
  const localUnsynced = local ? Boolean(local.hasUnsyncedChanges) : false;
  const hasLessDrugsThanRemote = Boolean(
    remote && localData && (localData.farmacos || []).length < remote.farmacos.length && !localUnsynced
  );

  if (remote && (!local || !localUnsynced || hasLessDrugsThanRemote)) {
    // Prioridad al repositorio: reemplazar completamente fármacos y plantillas cuando no hay ediciones locales pendientes
    const localCache = localData?.interacciones_cache || {};
    state.data = {
      ...remote,
      farmacos: [...remote.farmacos],
      anamnesis: [...remote.anamnesis],
      interacciones_cache: {
        ...remote.interacciones_cache,
        ...localCache
      }
    };
    state.baseIds = {
      farmacos: remote.farmacos.map((f) => f.id),
      anamnesis: remote.anamnesis.map((a) => a.id)
    };
    state.deletedIds = { farmacos: [], anamnesis: [] };
    state.hasUnsyncedChanges = false;
    state.lastSyncedAt = local?.lastSyncedAt || null;
    saveLocalState(false);
  } else if (remote && local && localUnsynced) {
    // Preservar ediciones locales pendientes e incorporar registros nuevos del repositorio
    const localData = local.data || { farmacos: [], anamnesis: [], interacciones_cache: {} };
    state.data = {
      version: remote.version || localData.version || '1.0.0',
      ultima_actualizacion: localData.ultima_actualizacion || remote.ultima_actualizacion,
      farmacos: mergeArrayById(
        localData.farmacos || [],
        remote.farmacos,
        local.baseIds?.farmacos,
        local.deletedIds?.farmacos
      ),
      anamnesis: mergeArrayById(
        localData.anamnesis || [],
        remote.anamnesis,
        local.baseIds?.anamnesis,
        local.deletedIds?.anamnesis
      ),
      interacciones_cache: {
        ...remote.interacciones_cache,
        ...(localData.interacciones_cache || {})
      }
    };
    state.baseIds = {
      farmacos: remote.farmacos.map((f) => f.id),
      anamnesis: remote.anamnesis.map((a) => a.id)
    };
    state.deletedIds = local.deletedIds || { farmacos: [], anamnesis: [] };
    state.hasUnsyncedChanges = true;
    state.lastSyncedAt = local.lastSyncedAt || null;
    saveLocalState(true);
  } else if (local?.data) {
    state.data = local.data;
    state.baseIds = local.baseIds || { farmacos: [], anamnesis: [] };
    state.deletedIds = local.deletedIds || { farmacos: [], anamnesis: [] };
    state.hasUnsyncedChanges = localUnsynced;
    state.lastSyncedAt = local.lastSyncedAt || null;
    showToast('Trabajando con base local offline.', 'warning');
  } else {
    showToast('No se encontró data.json ni caché local.', 'error');
  }

  updateSyncIndicators();
}

function setTopbarSyncStatus(statusType, text, autoHideMs = 0) {
  const pill = document.getElementById('topbarSyncStatus');
  if (!pill) return;

  if (state.syncBannerTimer) {
    clearTimeout(state.syncBannerTimer);
    state.syncBannerTimer = null;
  }

  if (!statusType || !text) {
    pill.className = 'sync-status-pill hidden';
    pill.textContent = '';
    return;
  }

  pill.className = `sync-status-pill ${statusType}`;
  pill.textContent = text;

  if (autoHideMs > 0) {
    state.syncBannerTimer = setTimeout(() => {
      if (!state.syncInFlight && !state.hasUnsyncedChanges) {
        pill.className = 'sync-status-pill hidden';
        pill.textContent = '';
      }
    }, autoHideMs);
  }
}

function updateSyncIndicators() {
  const dot = document.getElementById('unsyncedBadge');
  const notice = document.getElementById('activeUnsyncedNotice');
  if (dot) dot.classList.toggle('hidden', !state.hasUnsyncedChanges);
  if (notice) notice.classList.toggle('hidden', !state.hasUnsyncedChanges);

  if (state.syncInFlight) {
    setTopbarSyncStatus('syncing', 'Sincronizando...');
  } else if (state.hasUnsyncedChanges) {
    setTopbarSyncStatus('unsynced', 'Cambios locales sin sincronizar');
  }
}

/* ==========================================================================
   Tema Claro/Oscuro & Estado de Red
   ========================================================================== */

function initTheme() {
  const saved = localStorage.getItem(STORAGE_THEME_KEY);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  applyTheme(theme, false);

  document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark', true);
  });
}

function applyTheme(theme, persist = true) {
  document.documentElement.setAttribute('data-theme', theme);
  if (persist) localStorage.setItem(STORAGE_THEME_KEY, theme);
  const sun = document.getElementById('themeIconSun');
  const moon = document.getElementById('themeIconMoon');
  if (sun && moon) {
    sun.classList.toggle('hidden', theme !== 'dark');
    moon.classList.toggle('hidden', theme === 'dark');
  }
}

function initNetworkIndicator() {
  const badge = document.getElementById('networkBadge');
  const update = () => {
    if (!badge) return;
    const online = navigator.onLine;
    badge.textContent = online ? 'En línea' : 'Offline';
    badge.className = `status-pill ${online ? 'status-online' : 'status-offline'}`;
  };
  update();
  window.addEventListener('online', () => {
    update();
    showToast('Conexión restaurada.', 'success');
    if (state.hasUnsyncedChanges) {
      triggerAutoSync();
    }
  });
  window.addEventListener('offline', () => {
    update();
    showToast('Modo offline activo. Datos locales disponibles.', 'warning');
  });
}

/* ==========================================================================
   Navegación entre Pestañas y Modales
   ========================================================================== */

function switchTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    const active = panel.id === `panel-${tabName}`;
    panel.classList.toggle('active', active);
    panel.hidden = !active;
  });
}

function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (!el) return;
  el.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (!el) return;
  el.classList.add('hidden');
  const anyOpen = document.querySelector('.modal-backdrop:not(.hidden)');
  if (!anyOpen) {
    document.body.style.overflow = '';
  }
}

function initNavigationAndModals() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop.id);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach((m) => closeModal(m.id));
    }
  });
}

/* ==========================================================================
   MÓDULO 1: Vademécum, Patologías y Calculadora Pediátrica
   ========================================================================== */

function getDrugQuickChips() {
  const catCounts = new Map();
  const pathCounts = new Map();

  for (const drug of state.data.farmacos) {
    if (drug.categoria) {
      const shortCat = drug.categoria.split('(')[0].trim();
      catCounts.set(shortCat, (catCounts.get(shortCat) || 0) + 1);
    }
    for (const p of drug.patologias || []) {
      pathCounts.set(p, (pathCounts.get(p) || 0) + 1);
    }
  }

  const chips = [
    { id: 'CALC_PED', label: 'Calc. Pediátrica', type: 'calc' }
  ];

  // Top categorías
  const topCats = [...catCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([label]) => ({ id: `cat:${label}`, label, type: 'cat', value: label }));

  // Top patologías frecuentes
  const topPaths = [...pathCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)
    .map(([label]) => ({ id: `path:${label}`, label, type: 'path', value: label }));

  return [...chips, ...topCats, ...topPaths];
}

function filterDrugs() {
  const qNorm = normalizeText(state.drugQuery);
  const tokens = qNorm ? qNorm.split(/\s+/).filter(Boolean) : [];
  const chip = state.drugActiveChip;

  return state.data.farmacos.filter((drug) => {
    // Filtro chip rápido
    if (chip === 'CALC_PED' && !drug.calc_pediatrica) return false;
    if (chip && chip.startsWith('cat:')) {
      const targetCat = normalizeText(chip.slice(4));
      if (!normalizeText(drug.categoria).includes(targetCat)) return false;
    }
    if (chip && chip.startsWith('path:')) {
      const targetPath = normalizeText(chip.slice(5));
      const hasPath = (drug.patologias || []).some((p) => normalizeText(p).includes(targetPath));
      if (!hasPath) return false;
    }

    // Búsqueda instantánea simultánea por principio_activo, categoria y patologias
    if (tokens.length > 0) {
      const haystack = normalizeText([
        drug.principio_activo,
        drug.generic_en,
        drug.categoria,
        ...(drug.patologias || [])
      ].join(' '));
      return tokens.every((t) => haystack.includes(t));
    }
    return true;
  });
}

function calculatePediatricDose(calc, weightKg, presIdx, freqHours) {
  const peso = parseFloat(weightKg);
  if (!peso || peso <= 0 || !calc || !calc.presentaciones?.length) {
    return null;
  }

  const pres = calc.presentaciones[presIdx] || calc.presentaciones[0];
  const freq = Number(freqHours) || calc.frecuencias_horas?.[0] || 8;
  if (!pres || !pres.mg || pres.mg <= 0 || !pres.ml || pres.ml <= 0) {
    return null;
  }

  const rawMin = peso * Number(calc.dosis_min_mg_kg || 0);
  const rawMax = peso * Number(calc.dosis_max_mg_kg || 0);
  const maxAbs = Number(calc.dosis_max_absoluta_mg) || 0;

  let mgTomaMin = 0;
  let mgTomaMax = 0;
  let mgDiaMin = 0;
  let mgDiaMax = 0;
  let capped = false;
  const tomasPorDia = 24 / freq;

  if (calc.tipo === 'por_dosis') {
    mgTomaMin = maxAbs > 0 ? Math.min(rawMin, maxAbs) : rawMin;
    mgTomaMax = maxAbs > 0 ? Math.min(rawMax, maxAbs) : rawMax;
    capped = maxAbs > 0 && (rawMin > maxAbs || rawMax > maxAbs);
    mgDiaMin = mgTomaMin * tomasPorDia;
    mgDiaMax = mgTomaMax * tomasPorDia;
  } else {
    // por_dia
    mgDiaMin = maxAbs > 0 ? Math.min(rawMin, maxAbs) : rawMin;
    mgDiaMax = maxAbs > 0 ? Math.min(rawMax, maxAbs) : rawMax;
    capped = maxAbs > 0 && (rawMin > maxAbs || rawMax > maxAbs);
    mgTomaMin = mgDiaMin / tomasPorDia;
    mgTomaMax = mgDiaMax / tomasPorDia;
  }

  const mlMin = (mgTomaMin * pres.ml) / pres.mg;
  const mlMax = (mgTomaMax * pres.ml) / pres.mg;
  const mlMinRounded = Number(mlMin.toFixed(1));
  const mlMaxRounded = Number(mlMax.toFixed(1));

  let gotasMin = null;
  let gotasMax = null;
  if (pres.es_gotas === true) {
    const gotasPorMl = Number(pres.gotas_por_ml) || 20;
    gotasMin = Math.round(mlMinRounded * gotasPorMl);
    gotasMax = Math.round(mlMaxRounded * gotasPorMl);
  }

  return {
    peso,
    freq,
    pres,
    tipo: calc.tipo,
    maxAbs,
    capped,
    mgTomaMin,
    mgTomaMax,
    mgDiaMin,
    mgDiaMax,
    mlMin: mlMinRounded,
    mlMax: mlMaxRounded,
    gotasMin,
    gotasMax
  };
}

function renderCalcOutputHtml(drug, weightKg, presIdx, freqHours) {
  const calc = drug.calc_pediatrica;
  const res = calculatePediatricDose(calc, weightKg, presIdx, freqHours);

  if (!res) {
    return '<div class="calc-placeholder">Ingresa el peso en kg para calcular la dosis exacta.</div>';
  }

  const mlStr = formatRange(res.mlMin, res.mlMax, 1);
  const mgTomaStr = formatRange(res.mgTomaMin, res.mgTomaMax, 0);
  const mgDiaStr = formatRange(res.mgDiaMin, res.mgDiaMax, 0);

  let mainLine = '';
  if (res.pres.es_gotas) {
    const gotasStr = formatRange(res.gotasMin, res.gotasMax, 0);
    mainLine = `
      <div class="calc-result-main">
        <span class="calc-drops-highlight tabular-nums">${gotasStr} gotas / toma</span>
        <span class="calc-freq-tag">cada ${res.freq} horas</span>
      </div>
    `;
  } else {
    mainLine = `
      <div class="calc-result-main">
        <span class="calc-ml-highlight tabular-nums">${mlStr} mL / toma</span>
        <span class="calc-freq-tag">cada ${res.freq} horas</span>
      </div>
    `;
  }

  const cappedNote = res.capped
    ? `<span class="calc-capped-note">⚠ Tope máx. absoluto aplicado (${res.maxAbs} mg ${res.tipo === 'por_dosis' ? '/toma' : '/día'}).</span>`
    : '';

  return `
    ${mainLine}
    <div class="calc-result-details tabular-nums">
      <span>Equivale a <strong>${mgTomaStr} mg/toma</strong> (${mlStr} mL) · Total diario: ${mgDiaStr} mg/día</span>
      ${cappedNote}
    </div>
  `;
}

function getPediatricDrugs() {
  return state.data.farmacos.filter((d) => d.calc_pediatrica !== null && d.calc_pediatrica !== undefined);
}

function syncPedCalcSelectorsForDrug(drug) {
  const presSel = document.getElementById('pedCalcPresSelect');
  const freqSel = document.getElementById('pedCalcFreqSelect');
  const ruleBanner = document.getElementById('pedCalcRuleBadge');
  const refBox = document.getElementById('pedCalcClinicalRef');
  if (!drug || !drug.calc_pediatrica) return;

  const calc = drug.calc_pediatrica;
  const presList = calc.presentaciones || [];
  const freqList = calc.frecuencias_horas?.length ? calc.frecuencias_horas : [8];

  if (state.pedCalc.presIdx >= presList.length) state.pedCalc.presIdx = 0;
  if (!freqList.includes(Number(state.pedCalc.freq))) state.pedCalc.freq = freqList[0];

  if (presSel) {
    presSel.innerHTML = presList.map((pr, idx) => `
      <option value="${idx}" ${Number(state.pedCalc.presIdx) === idx ? 'selected' : ''}>${escapeHtml(pr.nombre)}</option>
    `).join('');
  }

  if (freqSel) {
    freqSel.innerHTML = freqList.map((h) => `
      <option value="${h}" ${Number(state.pedCalc.freq) === Number(h) ? 'selected' : ''}>Cada ${h} horas (c/${h} h)</option>
    `).join('');
  }

  if (ruleBanner) {
    const tipoLabel = calc.tipo === 'por_dosis' ? 'mg/kg/dosis' : 'mg/kg/día';
    const maxLabel = calc.dosis_max_absoluta_mg ? ` · Tope máx: ${calc.dosis_max_absoluta_mg} mg` : '';
    ruleBanner.textContent = `Esquema: ${formatRange(calc.dosis_min_mg_kg, calc.dosis_max_mg_kg, 1)} ${tipoLabel}${maxLabel}`;
  }

  if (refBox) {
    const parts = [];
    if (drug.posologia_pediatrica_texto) {
      parts.push(`<div><strong>Posología pediátrica:</strong> ${escapeHtml(drug.posologia_pediatrica_texto)}</div>`);
    }
    if (drug.observaciones) {
      parts.push(`<div><strong>Observaciones:</strong> ${escapeHtml(drug.observaciones)}</div>`);
    }
    refBox.innerHTML = parts.join('');
    refBox.classList.toggle('hidden', parts.length === 0);
  }
}

function updatePedCalcOutput() {
  const pedDrugs = getPediatricDrugs();
  const drug = pedDrugs.find((d) => d.id === state.pedCalc.drugId) || pedDrugs[0];
  const outEl = document.getElementById('pedCalcOutput');
  if (!outEl) return;

  if (!drug) {
    outEl.innerHTML = '<div class="calc-placeholder">No hay fármacos con calculadora pediátrica configurada.</div>';
    return;
  }

  outEl.innerHTML = renderCalcOutputHtml(
    drug,
    state.pedCalc.weight,
    state.pedCalc.presIdx,
    state.pedCalc.freq
  );
}

function openPedCalcModal(preselectedDrugId = null) {
  const pedDrugs = getPediatricDrugs();
  const drugSel = document.getElementById('pedCalcDrugSelect');
  const weightInp = document.getElementById('pedCalcWeightInput');

  if (pedDrugs.length === 0) {
    showToast('No hay fármacos con calculadora pediátrica configurada.', 'warning');
    return;
  }

  const targetId = preselectedDrugId && pedDrugs.some((d) => d.id === preselectedDrugId)
    ? preselectedDrugId
    : (pedDrugs.some((d) => d.id === state.pedCalc.drugId) ? state.pedCalc.drugId : pedDrugs[0].id);

  if (targetId !== state.pedCalc.drugId) {
    const nextDrug = pedDrugs.find((d) => d.id === targetId);
    state.pedCalc.drugId = targetId;
    state.pedCalc.presIdx = 0;
    state.pedCalc.freq = nextDrug?.calc_pediatrica?.frecuencias_horas?.[0] || 8;
  }

  if (drugSel) {
    drugSel.innerHTML = pedDrugs.map((d) => `
      <option value="${escapeHtml(d.id)}" ${d.id === state.pedCalc.drugId ? 'selected' : ''}>
        ${escapeHtml(d.principio_activo)} (${escapeHtml(d.categoria)})
      </option>
    `).join('');
  }

  if (weightInp) {
    weightInp.value = state.pedCalc.weight || '';
  }

  const activeDrug = pedDrugs.find((d) => d.id === state.pedCalc.drugId);
  syncPedCalcSelectorsForDrug(activeDrug);
  updatePedCalcOutput();
  openModal('pedCalcModal');
}

function initPedCalcModal() {
  document.getElementById('openPedCalcBtn')?.addEventListener('click', () => openPedCalcModal(null));

  document.getElementById('pedCalcDrugSelect')?.addEventListener('change', (e) => {
    const pedDrugs = getPediatricDrugs();
    const drug = pedDrugs.find((d) => d.id === e.target.value);
    if (!drug) return;
    state.pedCalc.drugId = drug.id;
    state.pedCalc.presIdx = 0;
    state.pedCalc.freq = drug.calc_pediatrica?.frecuencias_horas?.[0] || 8;
    syncPedCalcSelectorsForDrug(drug);
    updatePedCalcOutput();
  });

  document.getElementById('pedCalcWeightInput')?.addEventListener('input', (e) => {
    state.pedCalc.weight = e.target.value;
    updatePedCalcOutput();
  });

  document.getElementById('pedCalcPresSelect')?.addEventListener('change', (e) => {
    state.pedCalc.presIdx = Number(e.target.value);
    updatePedCalcOutput();
  });

  document.getElementById('pedCalcFreqSelect')?.addEventListener('change', (e) => {
    state.pedCalc.freq = Number(e.target.value);
    updatePedCalcOutput();
  });

  document.getElementById('pedCalcClearWeightBtn')?.addEventListener('click', () => {
    state.pedCalc.weight = '';
    const inp = document.getElementById('pedCalcWeightInput');
    if (inp) {
      inp.value = '';
      inp.focus();
    }
    updatePedCalcOutput();
  });
}

function renderDrugChips() {
  const bar = document.getElementById('drugChipsBar');
  if (!bar) return;
  const chips = getDrugQuickChips();
  bar.innerHTML = chips.map((c) => `
    <button type="button"
      class="chip-btn ${state.drugActiveChip === c.id ? 'active' : ''}"
      data-chip-id="${escapeHtml(c.id)}">
      ${escapeHtml(c.label)}
    </button>
  `).join('');

  bar.querySelectorAll('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.chipId;
      state.drugActiveChip = state.drugActiveChip === id ? null : id;
      renderVademecum();
    });
  });
}

function renderVademecum() {
  renderDrugChips();
  const toolbar = document.getElementById('vademecumToolbar');
  const landing = document.getElementById('drugLandingPrompt');
  const grid = document.getElementById('drugGrid');
  const countEl = document.getElementById('drugCountText');
  const showAllBtn = document.getElementById('showAllDrugsBtn');
  if (!grid) return;

  const hasQuery = state.drugQuery.trim().length >= 1;
  const hasFilter = state.drugActiveChip !== null;
  const isSearchIdle = !hasQuery && !hasFilter;

  toolbar?.classList.toggle('is-hero', isSearchIdle);
  if (showAllBtn) {
    showAllBtn.textContent = state.drugActiveChip === 'ALL' ? 'Ocultar lista' : 'Ver todo';
    showAllBtn.classList.toggle('active', state.drugActiveChip === 'ALL');
  }

  if (isSearchIdle) {
    grid.classList.add('hidden');
    grid.innerHTML = '';
    if (countEl) {
      countEl.textContent = `${state.data.farmacos.length} fichas clínicas disponibles`;
    }
    if (landing) {
      landing.classList.remove('hidden');
      landing.innerHTML = `
        <p><strong>${state.data.farmacos.length} fármacos disponibles</strong> — Escribe un fármaco, patología o selecciona una categoría para comenzar.</p>
        <button type="button" class="btn btn-secondary btn-sm" id="landingShowAllDrugsBtn">Ver todos los fármacos</button>
      `;
      document.getElementById('landingShowAllDrugsBtn')?.addEventListener('click', () => {
        state.drugActiveChip = 'ALL';
        renderVademecum();
      });
    }
    return;
  }

  landing?.classList.add('hidden');
  grid.classList.remove('hidden');

  const list = filterDrugs();
  if (countEl) {
    countEl.textContent = `Mostrando ${list.length} de ${state.data.farmacos.length} fármacos`;
  }

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <p>No se encontraron fármacos con los filtros actuales.</p>
        <button type="button" class="btn btn-secondary btn-sm" id="resetDrugFilterBtn">Ver todos los fármacos</button>
      </div>
    `;
    document.getElementById('resetDrugFilterBtn')?.addEventListener('click', () => {
      state.drugQuery = '';
      state.drugActiveChip = 'ALL';
      const inp = document.getElementById('drugSearchInput');
      if (inp) inp.value = '';
      document.getElementById('clearDrugSearchBtn')?.classList.add('hidden');
      renderVademecum();
    });
    return;
  }

  grid.innerHTML = list.map((drug) => {
    const hasCalc = drug.calc_pediatrica !== null && drug.calc_pediatrica !== undefined;
    const tagsHtml = (drug.patologias || []).map((p) => `
      <button type="button" class="path-tag" data-path-filter="${escapeHtml(p)}" title="Filtrar por ${escapeHtml(p)}">${escapeHtml(p)}</button>
    `).join('');

    return `
      <article class="drug-card" data-drug-card="${escapeHtml(drug.id)}">
        <div class="drug-card-header">
          <div class="drug-title-block">
            <h2>${escapeHtml(drug.principio_activo)}</h2>
            <div class="drug-subtitle-row">
              <span class="badge-cat">${escapeHtml(drug.categoria)}</span>
              ${drug.generic_en ? `<span class="badge-generic" title="Nombre genérico OpenFDA">${escapeHtml(drug.generic_en)}</span>` : ''}
            </div>
          </div>
          <div class="card-mini-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-send-poly="${escapeHtml(drug.id)}" title="Enviar a chequeo de interacciones">+ Interac.</button>
            <button type="button" class="btn btn-ghost btn-sm" data-edit-drug="${escapeHtml(drug.id)}" title="Editar fármaco">Editar</button>
          </div>
        </div>

        ${tagsHtml ? `<div class="pathologies-list">${tagsHtml}</div>` : ''}

        <div class="drug-info-list">
          ${drug.indicaciones ? `
            <div class="info-block">
              <span class="info-block-label">Indicaciones</span>
              <span>${escapeHtml(drug.indicaciones)}</span>
            </div>` : ''}
          ${drug.posologia_adulto ? `
            <div class="info-block">
              <span class="info-block-label">Posología Adulto</span>
              <span>${escapeHtml(drug.posologia_adulto)}</span>
            </div>` : ''}
          ${drug.posologia_pediatrica_texto ? `
            <div class="info-block">
              <span class="info-block-label">Posología Pediátrica</span>
              <span>${escapeHtml(drug.posologia_pediatrica_texto)}</span>
            </div>` : ''}
          ${drug.observaciones ? `
            <div class="info-block obs-block">
              <span class="info-block-label">Observaciones Clínicas</span>
              <span>${escapeHtml(drug.observaciones)}</span>
            </div>` : ''}
        </div>

        ${hasCalc ? `
          <div class="drug-card-footer">
            <button type="button" class="btn btn-sm btn-calc-card" data-open-calc="${escapeHtml(drug.id)}">
              Calcular dosis
            </button>
          </div>
        ` : ''}
      </article>
    `;
  }).join('');

  // Eventos dentro de tarjetas
  grid.querySelectorAll('.path-tag').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.drugActiveChip = `path:${btn.dataset.pathFilter}`;
      renderVademecum();
    });
  });

  grid.querySelectorAll('[data-edit-drug]').forEach((btn) => {
    btn.addEventListener('click', () => openDrugModal(btn.dataset.editDrug));
  });

  grid.querySelectorAll('[data-open-calc]').forEach((btn) => {
    btn.addEventListener('click', () => openPedCalcModal(btn.dataset.openCalc));
  });

  grid.querySelectorAll('[data-send-poly]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const drug = state.data.farmacos.find((d) => d.id === btn.dataset.sendPoly);
      if (!drug) return;
      addPolyDrug({
        id: drug.id,
        nombre: drug.principio_activo,
        generic_en: drug.generic_en || normalizeText(drug.principio_activo)
      });
      switchTab('interacciones');
    });
  });
}

/* Modal Agregar / Editar Fármaco */

function appendPresRow(pres = null) {
  const container = document.getElementById('presRowsContainer');
  if (!container) return;
  const row = document.createElement('div');
  row.className = 'pres-row';
  row.innerHTML = `
    <input type="text" class="pres-name" placeholder="Nombre (ej. Jarabe 120 mg / 5 mL)" value="${escapeHtml(pres?.nombre || '')}" required>
    <input type="number" class="pres-mg" placeholder="mg" step="0.1" min="0.1" value="${escapeHtml(pres?.mg ?? '')}" title="Cantidad en mg" required>
    <input type="number" class="pres-ml" placeholder="mL" step="0.1" min="0.1" value="${escapeHtml(pres?.ml ?? 5)}" title="Volumen en mL" required>
    <label class="pres-drops-label">
      <input type="checkbox" class="pres-is-drops" ${pres?.es_gotas ? 'checked' : ''}> Gotas
    </label>
    <input type="number" class="pres-drops-ml" placeholder="gts/mL" min="1" value="${escapeHtml(pres?.gotas_por_ml ?? 20)}" title="Gotas por mL (default 20)" ${pres?.es_gotas ? '' : 'disabled'}>
    <button type="button" class="btn btn-ghost btn-sm remove-pres-btn" title="Quitar">&times;</button>
  `;

  const dropsChk = row.querySelector('.pres-is-drops');
  const dropsMl = row.querySelector('.pres-drops-ml');
  dropsChk.addEventListener('change', () => {
    dropsMl.disabled = !dropsChk.checked;
  });

  row.querySelector('.remove-pres-btn').addEventListener('click', () => {
    if (container.children.length > 1) {
      row.remove();
    } else {
      showToast('Debe existir al menos una presentación.', 'warning');
    }
  });

  container.appendChild(row);
}

function openDrugModal(drugId = null) {
  const isEdit = Boolean(drugId);
  const drug = isEdit ? state.data.farmacos.find((d) => d.id === drugId) : null;

  document.getElementById('drugModalTitle').textContent = isEdit ? `Editar: ${drug.principio_activo}` : 'Agregar Nuevo Fármaco';
  document.getElementById('drugFormId').value = drug?.id || '';
  document.getElementById('drugNameInput').value = drug?.principio_activo || '';
  document.getElementById('drugGenericEnInput').value = drug?.generic_en || '';
  document.getElementById('drugCategoryInput').value = drug?.categoria || '';
  document.getElementById('drugPathologiesInput').value = (drug?.patologias || []).join(', ');
  document.getElementById('drugIndicationsInput').value = drug?.indicaciones || '';
  document.getElementById('drugAdultDoseInput').value = drug?.posologia_adulto || '';
  document.getElementById('drugPedDoseTextInput').value = drug?.posologia_pediatrica_texto || '';
  document.getElementById('drugObsInput').value = drug?.observaciones || '';

  const calcChk = document.getElementById('drugCalcEnableInput');
  const calcPanel = document.getElementById('drugCalcFields');
  const presContainer = document.getElementById('presRowsContainer');
  presContainer.innerHTML = '';

  const calc = drug?.calc_pediatrica;
  calcChk.checked = Boolean(calc);
  calcPanel.classList.toggle('hidden', !calc);

  document.getElementById('calcTipoInput').value = calc?.tipo || 'por_dosis';
  document.getElementById('calcMinInput').value = calc?.dosis_min_mg_kg ?? '';
  document.getElementById('calcMaxInput').value = calc?.dosis_max_mg_kg ?? '';
  document.getElementById('calcMaxAbsInput').value = calc?.dosis_max_absoluta_mg ?? '';
  document.getElementById('calcFreqsInput').value = (calc?.frecuencias_horas || [6, 8]).join(', ');

  if (calc?.presentaciones?.length) {
    calc.presentaciones.forEach((p) => appendPresRow(p));
  } else {
    appendPresRow({ nombre: 'Jarabe 120 mg / 5 mL', mg: 120, ml: 5, es_gotas: false, gotas_por_ml: 20 });
  }

  const delBtn = document.getElementById('deleteDrugModalBtn');
  delBtn.classList.toggle('hidden', !isEdit);

  openModal('drugModal');
}

function initVademecumModule() {
  const searchInp = document.getElementById('drugSearchInput');
  const clearBtn = document.getElementById('clearDrugSearchBtn');

  searchInp?.addEventListener('input', () => {
    state.drugQuery = searchInp.value;
    clearBtn?.classList.toggle('hidden', !searchInp.value);
    renderVademecum();
  });

  clearBtn?.addEventListener('click', () => {
    state.drugQuery = '';
    searchInp.value = '';
    clearBtn.classList.add('hidden');
    searchInp.focus();
    renderVademecum();
  });

  document.getElementById('showAllDrugsBtn')?.addEventListener('click', () => {
    state.drugActiveChip = state.drugActiveChip === 'ALL' ? null : 'ALL';
    renderVademecum();
  });

  document.getElementById('addDrugBtn')?.addEventListener('click', () => openDrugModal(null));

  const calcChk = document.getElementById('drugCalcEnableInput');
  const calcPanel = document.getElementById('drugCalcFields');
  calcChk?.addEventListener('change', () => {
    calcPanel.classList.toggle('hidden', !calcChk.checked);
  });

  document.getElementById('addPresRowBtn')?.addEventListener('click', () => appendPresRow());

  document.getElementById('deleteDrugModalBtn')?.addEventListener('click', () => {
    const id = document.getElementById('drugFormId').value;
    if (!id) return;
    if (!confirm('¿Eliminar este fármaco del vademécum local?')) return;
    state.data.farmacos = state.data.farmacos.filter((d) => d.id !== id);
    if (!state.deletedIds.farmacos.includes(id)) state.deletedIds.farmacos.push(id);
    saveLocalState(true);
    closeModal('drugModal');
    renderVademecum();
    renderPolyQuickChips();
    showToast('Fármaco eliminado.', 'info');
    triggerAutoSync();
  });

  document.getElementById('drugForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const existingId = document.getElementById('drugFormId').value.trim();
    const nombre = document.getElementById('drugNameInput').value.trim();
    const genericEn = document.getElementById('drugGenericEnInput').value.trim();
    const categoria = document.getElementById('drugCategoryInput').value.trim();
    const patologias = document.getElementById('drugPathologiesInput').value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    let id = existingId;
    if (!id) {
      let baseSlug = slugify(nombre);
      id = baseSlug;
      let counter = 2;
      while (state.data.farmacos.some((d) => d.id === id)) {
        id = `${baseSlug}-${counter++}`;
      }
    }

    let calcPed = null;
    if (document.getElementById('drugCalcEnableInput').checked) {
      const minD = parseFloat(document.getElementById('calcMinInput').value);
      const maxD = parseFloat(document.getElementById('calcMaxInput').value);
      const maxAbs = parseFloat(document.getElementById('calcMaxAbsInput').value) || 0;
      const freqs = document.getElementById('calcFreqsInput').value
        .split(',')
        .map((n) => parseInt(n.trim(), 10))
        .filter((n) => n > 0 && n <= 24);

      if (isNaN(minD) || isNaN(maxD) || minD <= 0 || maxD < minD) {
        showToast('Verifica dosis mínima y máxima (mg/kg) de la calculadora.', 'warning');
        return;
      }

      const presentaciones = [];
      document.querySelectorAll('#presRowsContainer .pres-row').forEach((row) => {
        const pName = row.querySelector('.pres-name').value.trim();
        const pMg = parseFloat(row.querySelector('.pres-mg').value);
        const pMl = parseFloat(row.querySelector('.pres-ml').value);
        const isDrops = row.querySelector('.pres-is-drops').checked;
        const dropsMl = parseInt(row.querySelector('.pres-drops-ml').value, 10) || 20;
        if (pName && pMg > 0 && pMl > 0) {
          presentaciones.push({
            nombre: pName,
            mg: pMg,
            ml: pMl,
            es_gotas: isDrops,
            ...(isDrops ? { gotas_por_ml: dropsMl } : {})
          });
        }
      });

      if (presentaciones.length === 0) {
        showToast('Agrega al menos una presentación pediátrica válida.', 'warning');
        return;
      }

      calcPed = {
        tipo: document.getElementById('calcTipoInput').value,
        dosis_min_mg_kg: minD,
        dosis_max_mg_kg: maxD,
        dosis_max_absoluta_mg: maxAbs || null,
        frecuencias_horas: freqs.length ? freqs : [8],
        presentaciones
      };
    }

    const newDrug = {
      id,
      principio_activo: nombre,
      generic_en: genericEn || normalizeText(nombre),
      categoria,
      patologias,
      indicaciones: document.getElementById('drugIndicationsInput').value.trim(),
      posologia_adulto: document.getElementById('drugAdultDoseInput').value.trim(),
      posologia_pediatrica_texto: document.getElementById('drugPedDoseTextInput').value.trim(),
      observaciones: document.getElementById('drugObsInput').value.trim(),
      calc_pediatrica: calcPed
    };

    if (existingId) {
      const idx = state.data.farmacos.findIndex((d) => d.id === existingId);
      if (idx !== -1) state.data.farmacos[idx] = newDrug;
    } else {
      state.data.farmacos.unshift(newDrug);
      if (!state.drugQuery.trim() && state.drugActiveChip === null) {
        state.drugActiveChip = 'ALL';
      }
    }

    saveLocalState(true);
    closeModal('drugModal');
    renderVademecum();
    renderPolyQuickChips();
    showToast(existingId ? 'Fármaco actualizado.' : 'Fármaco agregado.', 'success');
    triggerAutoSync();
  });
}

/* ==========================================================================
   MÓDULO 2: Chequeador Automático de Interacciones (Caché + OpenFDA)
   ========================================================================== */

function makePairKey(idA, idB) {
  return [normalizeText(idA).replace(/\s+/g, '-'), normalizeText(idB).replace(/\s+/g, '-')].sort().join('__');
}

function getSearchTermsForDrug(drug) {
  const generic = normalizeText(drug.generic_en || drug.nombre);
  const terms = new Set([generic]);

  // Agregar palabras individuales si es fármaco combinado (ej. amoxicillin clavulanate)
  generic.split(/[\s/+,-]+/).forEach((w) => {
    if (w.length >= 4) terms.add(w);
  });

  // Sinónimos / clases conocidos
  if (DRUG_SYNONYMS[generic]) {
    DRUG_SYNONYMS[generic].forEach((t) => terms.add(t));
  }
  for (const word of generic.split(/[\s/+,-]+/)) {
    if (DRUG_SYNONYMS[word]) {
      DRUG_SYNONYMS[word].forEach((t) => terms.add(t));
    }
  }

  return [...terms].filter((t) => t.length >= 3);
}

async function fetchOpenFdaLabel(genericEn) {
  const key = normalizeText(genericEn);
  if (!key) return { ok: false, notFound: true, text: '' };
  if (state.fdaLabelMemCache.has(key)) {
    return state.fdaLabelMemCache.get(key);
  }

  const primaryUrl = `https://api.fda.gov/drug/label.json?search=openfda.generic_name:%22${encodeURIComponent(genericEn.trim())}%22&limit=1`;

  try {
    let resp = await fetch(primaryUrl);
    if (resp.status === 404 && genericEn.trim().includes(' ')) {
      const tokens = genericEn.trim().split(/\s+/).filter(Boolean).map((t) => encodeURIComponent(t));
      const fallbackUrl = `https://api.fda.gov/drug/label.json?search=openfda.generic_name:(${tokens.join('+AND+')})&limit=1`;
      resp = await fetch(fallbackUrl);
    }

    if (resp.status === 404) {
      const res = { ok: false, notFound: true, text: '' };
      state.fdaLabelMemCache.set(key, res);
      return res;
    }

    if (!resp.ok) {
      throw new Error(`OpenFDA HTTP ${resp.status}`);
    }

    const json = await resp.json();
    const record = json.results?.[0];
    const interactionsArr = record?.drug_interactions || [];
    const text = Array.isArray(interactionsArr) ? interactionsArr.join('\n\n') : String(interactionsArr || '');
    const res = { ok: true, notFound: false, text };
    state.fdaLabelMemCache.set(key, res);
    return res;
  } catch (err) {
    // Error de red / offline / timeout
    return { ok: false, networkError: true, error: err.message, text: '' };
  }
}

function findDrugMentionsInText(text, targetDrug) {
  if (!text) return [];
  const terms = getSearchTermsForDrug(targetDrug);
  const matches = [];

  for (const term of terms) {
    const rx = new RegExp(`\\b${escapeRegExp(term)}\\b`, 'i');
    const m = rx.exec(text);
    if (m) {
      const idx = m.index;
      const start = Math.max(0, idx - 130);
      const end = Math.min(text.length, idx + m[0].length + 220);
      let snippet = text.slice(start, end).replace(/\s+/g, ' ').trim();
      if (start > 0) snippet = '…' + snippet;
      if (end < text.length) snippet = snippet + '…';

      matches.push({
        matched_term: m[0],
        excerpt: snippet
      });
      // Tomar la primera coincidencia más específica (términos exactos van primero en getSearchTermsForDrug)
      break;
    }
  }
  return matches;
}

function highlightTermHtml(text, term) {
  const escaped = escapeHtml(text);
  if (!term) return escaped;
  const rx = new RegExp(`(${escapeRegExp(escapeHtml(term))})`, 'gi');
  return escaped.replace(rx, '<mark>$1</mark>');
}

async function checkPairInteraction(drugA, drugB) {
  const pairKey = makePairKey(drugA.id, drugB.id);
  const cached = state.data.interacciones_cache[pairKey];
  if (cached) {
    return { ...cached, pairKey, fromCache: true };
  }

  if (!navigator.onLine) {
    return {
      pairKey,
      drugA,
      drugB,
      status: 'offline',
      matches: [],
      fromCache: false
    };
  }

  const [labelA, labelB] = await Promise.all([
    fetchOpenFdaLabel(drugA.generic_en),
    fetchOpenFdaLabel(drugB.generic_en)
  ]);

  if (labelA.networkError && labelB.networkError) {
    return {
      pairKey,
      drugA,
      drugB,
      status: 'offline',
      matches: [],
      fromCache: false
    };
  }

  if (labelA.notFound && labelB.notFound) {
    return {
      pairKey,
      drugA,
      drugB,
      status: 'no_label',
      matches: [],
      fromCache: false
    };
  }

  const foundMatches = [];
  if (labelA.ok && labelA.text) {
    for (const m of findDrugMentionsInText(labelA.text, drugB)) {
      foundMatches.push({
        source: drugA.generic_en,
        matched_term: m.matched_term,
        excerpt: m.excerpt
      });
    }
  }
  if (labelB.ok && labelB.text) {
    for (const m of findDrugMentionsInText(labelB.text, drugA)) {
      foundMatches.push({
        source: drugB.generic_en,
        matched_term: m.matched_term,
        excerpt: m.excerpt
      });
    }
  }

  const resultEntry = {
    pair: pairKey,
    drugA: { id: drugA.id, nombre: drugA.nombre, generic_en: drugA.generic_en },
    drugB: { id: drugB.id, nombre: drugB.nombre, generic_en: drugB.generic_en },
    status: foundMatches.length > 0 ? 'detected' : 'none_found',
    matches: foundMatches,
    checked_at: new Date().toISOString()
  };

  // Guardar resultado resuelto en caché localStorage sin marcar edición manual pendiente
  state.data.interacciones_cache[pairKey] = resultEntry;
  saveLocalState(null);

  return { ...resultEntry, pairKey, fromCache: false };
}

function renderPolyActiveList() {
  const listEl = document.getElementById('polyActiveList');
  const countEl = document.getElementById('polyActiveCount');
  const badgeEl = document.getElementById('polyBadge');
  const clearBtn = document.getElementById('clearPolyBtn');
  const statusEl = document.getElementById('polyAnalysisStatus');

  const n = state.polyDrugs.length;
  if (countEl) countEl.textContent = String(n);
  if (badgeEl) {
    badgeEl.textContent = String(n);
    badgeEl.classList.toggle('hidden', n === 0);
  }
  if (clearBtn) clearBtn.classList.toggle('hidden', n === 0);

  if (statusEl) {
    const pairs = (n * (n - 1)) / 2;
    statusEl.textContent = n < 2
      ? 'Agrega al menos 2 fármacos para iniciar el cruce automático.'
      : `Analizando ${pairs} ${pairs === 1 ? 'par' : 'pares'} (todos contra todos).`;
  }

  if (!listEl) return;
  if (n === 0) {
    listEl.innerHTML = '<span class="meta-hint">Ningún fármaco en polifarmacia activa.</span>';
    return;
  }

  listEl.innerHTML = state.polyDrugs.map((d) => `
    <span class="poly-pill">
      <span>${escapeHtml(d.nombre)} <small>(${escapeHtml(d.generic_en)})</small></span>
      <button type="button" class="poly-pill-remove" data-remove-poly="${escapeHtml(d.id)}" aria-label="Quitar">&times;</button>
    </span>
  `).join('');

  listEl.querySelectorAll('[data-remove-poly]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.polyDrugs = state.polyDrugs.filter((d) => d.id !== btn.dataset.removePoly);
      renderPolyActiveList();
      runAllPairsInteractionCheck();
    });
  });
}

function renderInteractionCard(res) {
  const title = `${escapeHtml(res.drugA.nombre)} + ${escapeHtml(res.drugB.nombre)}`;
  const sub = `${escapeHtml(res.drugA.generic_en)} ↔ ${escapeHtml(res.drugB.generic_en)}`;

  if (res.status === 'loading') {
    return `
      <article class="interaction-card status-loading">
        <div class="interaction-head">
          <div>
            <div class="interaction-pair-title">${title}</div>
            <div class="meta-hint">${sub}</div>
          </div>
          <span class="status-badge badge-cache">Consultando OpenFDA...</span>
        </div>
      </article>
    `;
  }

  if (res.status === 'offline') {
    return `
      <article class="interaction-card status-offline">
        <div class="interaction-head">
          <div>
            <div class="interaction-pair-title">${title}</div>
            <div class="meta-hint">${sub}</div>
          </div>
          <div class="interaction-badges">
            <span class="status-badge badge-warning">Modo Offline / Sin red</span>
          </div>
        </div>
        <p class="clinical-disclaimer">No hay conexión para consultar OpenFDA y este par no está en caché local. Conéctate a internet o revisa referencias clínicas manualmente.</p>
      </article>
    `;
  }

  if (res.status === 'no_label') {
    return `
      <article class="interaction-card status-error">
        <div class="interaction-head">
          <div>
            <div class="interaction-pair-title">${title}</div>
            <div class="meta-hint">${sub}</div>
          </div>
          <span class="status-badge badge-warning">Ficha no encontrada en OpenFDA</span>
        </div>
        <p class="clinical-disclaimer">Verifica que el nombre genérico en inglés esté escrito correctamente (USAN, ej. <em>acetaminophen</em>, <em>albuterol</em>, <em>warfarin</em>) y evalúa clínicamente.</p>
      </article>
    `;
  }

  const cacheBadge = res.fromCache
    ? '<span class="status-badge badge-cache">Desde caché local</span>'
    : '<span class="status-badge badge-cache">OpenFDA en vivo (guardado)</span>';

  const recheckBtn = `<button type="button" class="btn btn-ghost btn-sm" data-recheck-pair="${escapeHtml(res.pairKey)}">Re-consultar</button>`;

  if (res.status === 'detected') {
    const excerptsHtml = (res.matches || []).map((m) => `
      <div class="interaction-excerpt">
        <div class="meta-hint">Fuente ficha <code>${escapeHtml(m.source)}</code> · Coincidencia: <strong>${escapeHtml(m.matched_term)}</strong></div>
        <div>${highlightTermHtml(m.excerpt, m.matched_term)}</div>
      </div>
    `).join('');

    return `
      <article class="interaction-card status-detected">
        <div class="interaction-head">
          <div>
            <div class="interaction-pair-title">⚠ ${title}</div>
            <div class="meta-hint">${sub}</div>
          </div>
          <div class="interaction-badges">
            <span class="status-badge badge-danger">Mención / Interacción Detectada</span>
            ${cacheBadge}
            ${recheckBtn}
          </div>
        </div>
        ${excerptsHtml}
        <p class="clinical-disclaimer">Evalúa significancia clínica, ajuste de dosis o monitoreo según contexto del paciente.</p>
      </article>
    `;
  }

  // none_found
  return `
    <article class="interaction-card status-none">
      <div class="interaction-head">
        <div>
          <div class="interaction-pair-title">${title}</div>
          <div class="meta-hint">${sub}</div>
        </div>
        <div class="interaction-badges">
          <span class="status-badge badge-success">Sin mención directa en OpenFDA</span>
          ${cacheBadge}
          ${recheckBtn}
        </div>
      </div>
      <p class="clinical-disclaimer"><strong>Advertencia clínica:</strong> La ausencia de mención directa en la sección <code>drug_interactions</code> de OpenFDA no descarta interacciones farmacodinámicas, alergias cruzadas ni contraindicaciones por comorbilidad. Siempre confirmar con criterio clínico.</p>
    </article>
  `;
}

async function runAllPairsInteractionCheck() {
  const resultsEl = document.getElementById('interactionResults');
  if (!resultsEl) return;

  const drugs = state.polyDrugs;
  if (drugs.length < 2) {
    resultsEl.innerHTML = `
      <div class="empty-state">
        Agrega 2 o más fármacos arriba para ejecutar automáticamente el cruce de interacciones.
      </div>
    `;
    return;
  }

  const runId = ++state.interactionRunId;
  const pairs = [];
  for (let i = 0; i < drugs.length; i++) {
    for (let j = i + 1; j < drugs.length; j++) {
      pairs.push({
        pairKey: makePairKey(drugs[i].id, drugs[j].id),
        drugA: drugs[i],
        drugB: drugs[j],
        status: 'loading'
      });
    }
  }

  // Mostrar estado inicial (caché inmediato o cargando)
  const currentResults = pairs.map((p) => {
    const cached = state.data.interacciones_cache[p.pairKey];
    return cached ? { ...cached, pairKey: p.pairKey, fromCache: true } : p;
  });

  const paintResults = (items) => {
    // Ordenar alertas detectadas primero
    const rank = { detected: 0, offline: 1, no_label: 2, loading: 3, none_found: 4 };
    const sorted = [...items].sort((a, b) => (rank[a.status] ?? 9) - (rank[b.status] ?? 9));
    resultsEl.innerHTML = sorted.map(renderInteractionCard).join('');

    resultsEl.querySelectorAll('[data-recheck-pair]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.recheckPair;
        delete state.data.interacciones_cache[key];
        state.fdaLabelMemCache.clear();
        saveLocalState(true);
        runAllPairsInteractionCheck();
      });
    });
  };

  paintResults(currentResults);

  // Resolver pares que no estaban en caché
  const resolved = await Promise.all(
    pairs.map((p) => checkPairInteraction(p.drugA, p.drugB))
  );

  if (runId !== state.interactionRunId) return;
  paintResults(resolved);
}

function addPolyDrug(item) {
  const normId = normalizeText(item.id || item.generic_en);
  const normEn = normalizeText(item.generic_en);
  if (!normEn) return;

  const exists = state.polyDrugs.some(
    (d) => normalizeText(d.id) === normId || normalizeText(d.generic_en) === normEn
  );
  if (exists) {
    showToast(`${item.nombre} ya está en la lista.`, 'info');
    return;
  }

  state.polyDrugs.push({
    id: item.id || slugify(item.generic_en),
    nombre: item.nombre || item.generic_en,
    generic_en: item.generic_en.trim()
  });

  renderPolyActiveList();
  runAllPairsInteractionCheck();
}

function renderPolyQuickChips() {
  const container = document.getElementById('polyQuickChips');
  if (!container) return;
  const subset = state.data.farmacos.slice(0, 8);
  container.innerHTML = subset.map((d) => `
    <button type="button" class="chip-btn" data-quick-poly="${escapeHtml(d.id)}">+ ${escapeHtml(d.principio_activo)}</button>
  `).join('');

  container.querySelectorAll('[data-quick-poly]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const drug = state.data.farmacos.find((d) => d.id === btn.dataset.quickPoly);
      if (drug) {
        addPolyDrug({
          id: drug.id,
          nombre: drug.principio_activo,
          generic_en: drug.generic_en || normalizeText(drug.principio_activo)
        });
      }
    });
  });
}

function initInteractionsModule() {
  const input = document.getElementById('polyDrugInput');
  const dropdown = document.getElementById('polySuggestions');
  const addBtn = document.getElementById('addPolyDrugBtn');
  const clearBtn = document.getElementById('clearPolyBtn');

  const closeSuggestions = () => dropdown?.classList.add('hidden');

  const submitFreeOrMatched = () => {
    const val = input.value.trim();
    if (!val) return;
    const norm = normalizeText(val);
    const match = state.data.farmacos.find(
      (d) => normalizeText(d.principio_activo) === norm || normalizeText(d.generic_en) === norm
    );

    if (match) {
      addPolyDrug({
        id: match.id,
        nombre: match.principio_activo,
        generic_en: match.generic_en || normalizeText(match.principio_activo)
      });
    } else {
      addPolyDrug({
        id: slugify(val),
        nombre: val,
        generic_en: val.toLowerCase()
      });
    }
    input.value = '';
    closeSuggestions();
  };

  input?.addEventListener('input', () => {
    const q = normalizeText(input.value);
    if (!q) {
      closeSuggestions();
      return;
    }

    const matches = state.data.farmacos.filter((d) =>
      normalizeText(d.principio_activo).includes(q) ||
      normalizeText(d.generic_en).includes(q)
    ).slice(0, 6);

    const rows = matches.map((d) => `
      <button type="button" class="suggestion-item" data-pick-id="${escapeHtml(d.id)}">
        <span><strong>${escapeHtml(d.principio_activo)}</strong></span>
        <span class="badge-generic">${escapeHtml(d.generic_en || '')}</span>
      </button>
    `);

    rows.push(`
      <button type="button" class="suggestion-item" data-pick-free="${escapeHtml(input.value.trim())}">
        <span>Usar genérico libre en inglés: <strong>${escapeHtml(input.value.trim())}</strong></span>
        <span class="badge-cat">OpenFDA</span>
      </button>
    `);

    dropdown.innerHTML = rows.join('');
    dropdown.classList.remove('hidden');

    dropdown.querySelectorAll('[data-pick-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = state.data.farmacos.find((x) => x.id === btn.dataset.pickId);
        if (d) {
          addPolyDrug({ id: d.id, nombre: d.principio_activo, generic_en: d.generic_en || d.principio_activo });
        }
        input.value = '';
        closeSuggestions();
      });
    });

    dropdown.querySelectorAll('[data-pick-free]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const term = btn.dataset.pickFree;
        addPolyDrug({ id: slugify(term), nombre: term, generic_en: term.toLowerCase() });
        input.value = '';
        closeSuggestions();
      });
    });
  });

  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitFreeOrMatched();
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.autocomplete-wrap')) {
      closeSuggestions();
    }
  });

  addBtn?.addEventListener('click', submitFreeOrMatched);

  clearBtn?.addEventListener('click', () => {
    state.polyDrugs = [];
    renderPolyActiveList();
    runAllPairsInteractionCheck();
  });

  renderPolyQuickChips();
  renderPolyActiveList();
  runAllPairsInteractionCheck();
}

/* ==========================================================================
   MÓDULO 3: Plantillas de Anamnesis (Copiar + Rellenar Rápido + Editor)
   ========================================================================== */

function highlightBracketsHtml(text) {
  const escaped = escapeHtml(text);
  return escaped.replace(/(\[[^\]]*\])/g, '<span class="template-token">$1</span>');
}

function renderTemplateChips() {
  const bar = document.getElementById('templateChipsBar');
  if (!bar) return;

  const categories = [...new Set(state.data.anamnesis.map((t) => t.categoria).filter(Boolean))];

  bar.innerHTML = categories.map((cat) => `
    <button type="button"
      class="chip-btn ${state.templateCategory === cat ? 'active' : ''}"
      data-tpl-cat="${escapeHtml(cat)}">
      ${escapeHtml(cat)}
    </button>
  `).join('');

  bar.querySelectorAll('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.tplCat;
      state.templateCategory = state.templateCategory === cat ? null : cat;
      renderTemplates();
    });
  });
}

function renderTemplates() {
  renderTemplateChips();
  const toolbar = document.getElementById('anamnesisToolbar');
  const landing = document.getElementById('templateLandingPrompt');
  const grid = document.getElementById('templateGrid');
  const countEl = document.getElementById('templateCountText');
  const showAllBtn = document.getElementById('showAllTemplatesBtn');
  if (!grid) return;

  const hasQuery = state.templateQuery.trim().length >= 1;
  const hasCategory = state.templateCategory !== null;
  const isSearchIdle = !hasQuery && !hasCategory;

  toolbar?.classList.toggle('is-hero', isSearchIdle);
  if (showAllBtn) {
    showAllBtn.textContent = state.templateCategory === 'ALL' ? 'Ocultar lista' : 'Ver todo';
    showAllBtn.classList.toggle('active', state.templateCategory === 'ALL');
  }

  if (isSearchIdle) {
    grid.classList.add('hidden');
    grid.innerHTML = '';
    if (countEl) {
      countEl.textContent = `${state.data.anamnesis.length} plantillas disponibles`;
    }
    if (landing) {
      landing.classList.remove('hidden');
      landing.innerHTML = `
        <p><strong>${state.data.anamnesis.length} plantillas disponibles</strong> — Escribe un título o síntoma, o selecciona una categoría para comenzar.</p>
        <button type="button" class="btn btn-secondary btn-sm" id="landingShowAllTemplatesBtn">Ver todas las plantillas</button>
      `;
      document.getElementById('landingShowAllTemplatesBtn')?.addEventListener('click', () => {
        state.templateCategory = 'ALL';
        renderTemplates();
      });
    }
    return;
  }

  landing?.classList.add('hidden');
  grid.classList.remove('hidden');

  const qNorm = normalizeText(state.templateQuery);
  const tokens = qNorm ? qNorm.split(/\s+/).filter(Boolean) : [];

  const filtered = state.data.anamnesis.filter((tpl) => {
    if (state.templateCategory && state.templateCategory !== 'ALL' && tpl.categoria !== state.templateCategory) {
      return false;
    }
    if (tokens.length > 0) {
      const haystack = normalizeText(`${tpl.titulo} ${tpl.categoria} ${tpl.texto}`);
      return tokens.every((t) => haystack.includes(t));
    }
    return true;
  });

  if (countEl) {
    countEl.textContent = `Mostrando ${filtered.length} de ${state.data.anamnesis.length} plantillas`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-state">No se encontraron plantillas con esa búsqueda o categoría.</div>';
    return;
  }

  grid.innerHTML = filtered.map((tpl) => {
    const hasBrackets = /\[[^\]]*\]/.test(tpl.texto || '');
    return `
      <article class="template-card">
        <div class="template-card-head">
          <div>
            <h2>${escapeHtml(tpl.titulo)}</h2>
            <span class="badge-cat">${escapeHtml(tpl.categoria)}</span>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-edit-tpl="${escapeHtml(tpl.id)}">Editar</button>
        </div>

        <div class="template-preview">${highlightBracketsHtml(tpl.texto)}</div>

        <div class="template-actions">
          <button type="button" class="btn btn-primary btn-copy-main" data-copy-tpl="${escapeHtml(tpl.id)}">
            Copiar al portapapeles
          </button>
          ${hasBrackets ? `
            <button type="button" class="btn btn-secondary" data-quickfill-tpl="${escapeHtml(tpl.id)}">
              Rellenar rápido
            </button>
          ` : ''}
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('[data-copy-tpl]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const tpl = state.data.anamnesis.find((t) => t.id === btn.dataset.copyTpl);
      if (!tpl) return;
      const ok = await copyTextToClipboard(tpl.texto);
      if (ok) {
        const orig = btn.textContent;
        btn.textContent = 'Copiado ✓';
        btn.classList.add('btn-success');
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove('btn-success');
        }, 1800);
        showToast('Plantilla copiada al portapapeles.', 'success');
      } else {
        showToast('No se pudo copiar automáticamente.', 'error');
      }
    });
  });

  grid.querySelectorAll('[data-edit-tpl]').forEach((btn) => {
    btn.addEventListener('click', () => openTemplateModal(btn.dataset.editTpl));
  });

  grid.querySelectorAll('[data-quickfill-tpl]').forEach((btn) => {
    btn.addEventListener('click', () => openQuickFillModal(btn.dataset.quickfillTpl));
  });
}

function openTemplateModal(templateId = null) {
  const isEdit = Boolean(templateId);
  const tpl = isEdit ? state.data.anamnesis.find((t) => t.id === templateId) : null;

  document.getElementById('templateModalTitle').textContent = isEdit ? 'Editar Plantilla' : 'Nueva Plantilla de Anamnesis';
  document.getElementById('templateFormId').value = tpl?.id || '';
  document.getElementById('templateTitleInput').value = tpl?.titulo || '';
  document.getElementById('templateCategoryInput').value = tpl?.categoria || '';
  document.getElementById('templateTextInput').value = tpl?.texto || '';
  document.getElementById('deleteTemplateModalBtn').classList.toggle('hidden', !isEdit);

  openModal('templateModal');
}

function openQuickFillModal(templateId) {
  const tpl = state.data.anamnesis.find((t) => t.id === templateId);
  if (!tpl) return;

  const text = tpl.texto || '';
  const regex = /\[([^\]]*)\]/g;
  const tokens = [];
  let match;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    const before = text.slice(Math.max(0, start - 26), start).replace(/\n/g, ' ');
    const after = text.slice(end, Math.min(text.length, end + 26)).replace(/\n/g, ' ');
    tokens.push({
      index: idx++,
      start,
      end,
      raw: match[0],
      inner: match[1].trim(),
      before,
      after,
      value: ''
    });
  }

  state.quickFillContext = { template: tpl, tokens };

  document.getElementById('quickFillTitle').textContent = `Rellenar: ${tpl.titulo}`;
  document.getElementById('quickFillSubtitle').textContent = `${tokens.length} campos editables detectados`;

  const fieldsList = document.getElementById('quickFillFieldsList');
  const previewArea = document.getElementById('quickFillPreviewText');

  const buildPreview = () => {
    let out = '';
    let cursor = 0;
    for (const tok of tokens) {
      out += text.slice(cursor, tok.start);
      out += tok.value !== '' ? tok.value : tok.raw;
      cursor = tok.end;
    }
    out += text.slice(cursor);
    previewArea.value = out;
  };

  fieldsList.innerHTML = tokens.map((tok) => `
    <div class="quickfill-item">
      <div class="quickfill-context">
        <span>${escapeHtml(tok.before)}</span>
        <strong>${escapeHtml(tok.raw)}</strong>
        <span>${escapeHtml(tok.after)}</span>
      </div>
      <input type="text" class="quickfill-input" data-tok-idx="${tok.index}"
        placeholder="${escapeHtml(tok.inner || 'Valor...')}">
    </div>
  `).join('');

  fieldsList.querySelectorAll('.quickfill-input').forEach((inp) => {
    inp.addEventListener('input', () => {
      const i = Number(inp.dataset.tokIdx);
      tokens[i].value = inp.value;
      buildPreview();
    });
  });

  buildPreview();
  openModal('quickFillModal');
}

function initTemplatesModule() {
  const searchInp = document.getElementById('templateSearchInput');
  const clearBtn = document.getElementById('clearTemplateSearchBtn');

  searchInp?.addEventListener('input', () => {
    state.templateQuery = searchInp.value;
    clearBtn?.classList.toggle('hidden', !searchInp.value);
    renderTemplates();
  });

  clearBtn?.addEventListener('click', () => {
    state.templateQuery = '';
    searchInp.value = '';
    clearBtn.classList.add('hidden');
    searchInp.focus();
    renderTemplates();
  });

  document.getElementById('showAllTemplatesBtn')?.addEventListener('click', () => {
    state.templateCategory = state.templateCategory === 'ALL' ? null : 'ALL';
    renderTemplates();
  });

  document.getElementById('addTemplateBtn')?.addEventListener('click', () => openTemplateModal(null));

  document.getElementById('deleteTemplateModalBtn')?.addEventListener('click', () => {
    const id = document.getElementById('templateFormId').value;
    if (!id) return;
    if (!confirm('¿Eliminar esta plantilla de anamnesis?')) return;
    state.data.anamnesis = state.data.anamnesis.filter((t) => t.id !== id);
    if (!state.deletedIds.anamnesis.includes(id)) state.deletedIds.anamnesis.push(id);
    saveLocalState(true);
    closeModal('templateModal');
    renderTemplates();
    showToast('Plantilla eliminada.', 'info');
    triggerAutoSync();
  });

  document.getElementById('templateForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const existingId = document.getElementById('templateFormId').value.trim();
    const titulo = document.getElementById('templateTitleInput').value.trim();
    const categoria = document.getElementById('templateCategoryInput').value.trim();
    const texto = document.getElementById('templateTextInput').value;

    let id = existingId;
    if (!id) {
      const baseSlug = slugify(titulo);
      id = baseSlug;
      let counter = 2;
      while (state.data.anamnesis.some((t) => t.id === id)) {
        id = `${baseSlug}-${counter++}`;
      }
    }

    const item = { id, titulo, categoria, texto };
    if (existingId) {
      const idx = state.data.anamnesis.findIndex((t) => t.id === existingId);
      if (idx !== -1) state.data.anamnesis[idx] = item;
    } else {
      state.data.anamnesis.unshift(item);
      if (!state.templateQuery.trim() && state.templateCategory === null) {
        state.templateCategory = 'ALL';
      }
    }

    saveLocalState(true);
    closeModal('templateModal');
    renderTemplates();
    showToast(existingId ? 'Plantilla actualizada.' : 'Plantilla creada.', 'success');
    triggerAutoSync();
  });

  document.getElementById('quickFillClearBtn')?.addEventListener('click', () => {
    if (!state.quickFillContext) return;
    state.quickFillContext.tokens.forEach((t) => { t.value = ''; });
    document.querySelectorAll('#quickFillFieldsList .quickfill-input').forEach((inp) => {
      inp.value = '';
    });
    document.getElementById('quickFillPreviewText').value = state.quickFillContext.template.texto;
  });

  document.getElementById('quickFillCopyBtn')?.addEventListener('click', async () => {
    const preview = document.getElementById('quickFillPreviewText').value;
    const ok = await copyTextToClipboard(preview);
    if (ok) {
      const btn = document.getElementById('quickFillCopyBtn');
      const orig = btn.textContent;
      btn.textContent = 'Copiado ✓';
      btn.classList.add('btn-success');
      setTimeout(() => {
        btn.textContent = orig;
        btn.classList.remove('btn-success');
      }, 1800);
      showToast('Texto rellenado copiado al portapapeles.', 'success');
    }
  });
}

/* ==========================================================================
   Configuración, Exportación / Importación JSON y GitHub REST API Sync
   ========================================================================== */

function getExportableJsonString() {
  const payload = {
    version: state.data.version || '1.0.0',
    ultima_actualizacion: todayISO(),
    farmacos: state.data.farmacos,
    anamnesis: state.data.anamnesis,
    interacciones_cache: state.data.interacciones_cache
  };
  return JSON.stringify(payload, null, 2);
}

function loadGhConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_GH_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      owner: parsed.owner || '',
      repo: parsed.repo || '',
      branch: parsed.branch || 'main',
      path: parsed.path || 'data.json',
      token: parsed.token || '',
      autoSync: parsed.autoSync !== undefined ? Boolean(parsed.autoSync) : true
    };
  } catch {
    return { owner: '', repo: '', branch: 'main', path: 'data.json', token: '', autoSync: true };
  }
}

function saveGhConfigFromForm() {
  const autoSyncEl = document.getElementById('ghAutoSyncInput');
  const cfg = {
    owner: document.getElementById('ghOwnerInput').value.trim(),
    repo: document.getElementById('ghRepoInput').value.trim(),
    branch: document.getElementById('ghBranchInput').value.trim() || 'main',
    path: document.getElementById('ghPathInput').value.trim() || 'data.json',
    token: document.getElementById('ghTokenInput').value.trim(),
    autoSync: autoSyncEl ? autoSyncEl.checked : true
  };
  localStorage.setItem(STORAGE_GH_KEY, JSON.stringify(cfg));
  return cfg;
}

function refreshSettingsModalView() {
  const statsRow = document.getElementById('dataStatsRow');
  const syncBanner = document.getElementById('syncStateBanner');
  const cacheCount = Object.keys(state.data.interacciones_cache || {}).length;

  if (statsRow) {
    statsRow.innerHTML = `
      <div class="stat-box">
        <span class="stat-value tabular-nums">${state.data.farmacos.length}</span>
        <span class="stat-label">Fármacos</span>
      </div>
      <div class="stat-box">
        <span class="stat-value tabular-nums">${state.data.anamnesis.length}</span>
        <span class="stat-label">Plantillas</span>
      </div>
      <div class="stat-box">
        <span class="stat-value tabular-nums">${cacheCount}</span>
        <span class="stat-label">Pares en caché</span>
      </div>
    `;
  }

  if (syncBanner) {
    if (state.hasUnsyncedChanges) {
      syncBanner.className = 'sync-banner dirty';
      syncBanner.textContent = '⚠ Cambios locales sin sincronizar. Exporta data.json o sincroniza con GitHub.';
    } else {
      syncBanner.className = 'sync-banner clean';
      syncBanner.textContent = state.lastSyncedAt
        ? `✓ Sincronizado (${new Date(state.lastSyncedAt).toLocaleString()})`
        : '✓ Sincronizado con data.json';
    }
  }

  const cfg = loadGhConfig();
  document.getElementById('ghOwnerInput').value = cfg.owner || '';
  document.getElementById('ghRepoInput').value = cfg.repo || '';
  document.getElementById('ghBranchInput').value = cfg.branch || 'main';
  document.getElementById('ghPathInput').value = cfg.path || 'data.json';
  document.getElementById('ghTokenInput').value = cfg.token || '';
  const autoSyncEl = document.getElementById('ghAutoSyncInput');
  if (autoSyncEl) autoSyncEl.checked = cfg.autoSync !== false;
}

async function handleImportFile(file, mode) {
  if (!file) return;
  try {
    const text = await file.text();
    const json = JSON.parse(text);
    if (!json || !Array.isArray(json.farmacos) || !Array.isArray(json.anamnesis)) {
      showToast('El archivo JSON no tiene la estructura esperada (farmacos, anamnesis).', 'error');
      return;
    }

    if (mode === 'overwrite') {
      state.data = {
        version: json.version || state.data.version || '1.0.0',
        ultima_actualizacion: json.ultima_actualizacion || todayISO(),
        farmacos: json.farmacos,
        anamnesis: json.anamnesis,
        interacciones_cache: json.interacciones_cache || {}
      };
    } else {
      // Merge por ID
      const fMap = new Map(state.data.farmacos.map((f) => [f.id, f]));
      json.farmacos.forEach((f) => fMap.set(f.id, f));
      const aMap = new Map(state.data.anamnesis.map((a) => [a.id, a]));
      json.anamnesis.forEach((a) => aMap.set(a.id, a));

      state.data = {
        version: json.version || state.data.version || '1.0.0',
        ultima_actualizacion: todayISO(),
        farmacos: [...fMap.values()],
        anamnesis: [...aMap.values()],
        interacciones_cache: {
          ...(state.data.interacciones_cache || {}),
          ...(json.interacciones_cache || {})
        }
      };
    }

    saveLocalState(true);
    renderVademecum();
    renderPolyQuickChips();
    renderTemplates();
    refreshSettingsModalView();
    showToast(`JSON importado (${mode === 'overwrite' ? 'sobrescrito' : 'fusionado'}).`, 'success');
    triggerAutoSync();
  } catch (err) {
    showToast(`Error al leer JSON: ${err.message}`, 'error');
  }
}

function triggerAutoSync() {
  const cfg = loadGhConfig();
  if (!cfg.autoSync || !cfg.owner || !cfg.repo || !cfg.token || !navigator.onLine) {
    return;
  }
  if (state.syncInFlight) {
    state.pendingAutoSync = true;
    return;
  }
  pushDataToGitHub(cfg, { isAuto: true });
}

async function pushDataToGitHub(cfg, { isAuto = false } = {}) {
  const statusBox = document.getElementById('ghSyncResult');
  const pushBtn = document.getElementById('pushGhBtn');
  const setStatus = (msg, ok) => {
    if (!statusBox) return;
    statusBox.textContent = msg;
    statusBox.className = `gh-status-msg ${ok ? 'ok' : 'err'}`;
    statusBox.classList.remove('hidden');
  };

  if (!cfg.owner || !cfg.repo || !cfg.token) {
    if (!isAuto) setStatus('Completa Owner, Repositorio y Personal Access Token.', false);
    return;
  }
  if (!navigator.onLine) {
    if (!isAuto) setStatus('Estás sin conexión. Conéctate a internet para guardar en GitHub.', false);
    return;
  }

  if (state.syncInFlight) {
    state.pendingAutoSync = true;
    return;
  }

  const encodedPath = cfg.path.split('/').map((seg) => encodeURIComponent(seg)).join('/');
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${encodedPath}`;
  const headers = {
    Authorization: `Bearer ${cfg.token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json'
  };

  state.syncInFlight = true;
  setTopbarSyncStatus('syncing', 'Sincronizando...');
  if (pushBtn) {
    pushBtn.disabled = true;
    pushBtn.textContent = 'Sincronizando...';
  }

  try {
    // 1. Obtener SHA actual del archivo en la rama
    let sha = null;
    const getResp = await fetch(`${apiUrl}?ref=${encodeURIComponent(cfg.branch)}`, {
      headers,
      cache: 'no-store'
    });
    if (getResp.ok) {
      const fileInfo = await getResp.json();
      sha = fileInfo.sha;
    } else if (getResp.status !== 404) {
      const errBody = await getResp.json().catch(() => ({}));
      throw new Error(errBody.message || `Error GET GitHub (${getResp.status})`);
    }

    // 2. PUT con Base64 UTF-8
    const contentBase64 = utf8ToBase64(getExportableJsonString());
    const putBody = {
      message: `chore: actualizar ${cfg.path} desde Vademécum Clínico (${todayISO()})`,
      content: contentBase64,
      branch: cfg.branch,
      ...(sha ? { sha } : {})
    };

    const putResp = await fetch(apiUrl, {
      method: 'PUT',
      headers,
      body: JSON.stringify(putBody)
    });

    const putData = await putResp.json().catch(() => ({}));
    if (!putResp.ok) {
      throw new Error(putData.message || `Error PUT GitHub (${putResp.status})`);
    }

    state.lastSyncedAt = new Date().toISOString();
    state.baseIds = {
      farmacos: state.data.farmacos.map((f) => f.id),
      anamnesis: state.data.anamnesis.map((a) => a.id)
    };
    state.deletedIds = { farmacos: [], anamnesis: [] };
    saveLocalState(false);
    refreshSettingsModalView();

    setTopbarSyncStatus('synced', '✓ Sincronizado en GitHub', 4500);
    const shortSha = putData.commit?.sha ? putData.commit.sha.slice(0, 7) : '';
    if (!isAuto) {
      setStatus(`Sincronizado ✓ Commit ${shortSha} en ${cfg.owner}/${cfg.repo}@${cfg.branch}`, true);
      showToast('Sincronizado con GitHub ✓', 'success');
    }
  } catch (err) {
    updateSyncIndicators();
    if (!isAuto) {
      setStatus(`Error al sincronizar: ${err.message}`, false);
      showToast('Error al guardar en GitHub.', 'error');
    } else {
      showToast(`Auto-Sync pendiente (${err.message}). Cambios guardados localmente.`, 'warning');
    }
  } finally {
    state.syncInFlight = false;
    if (pushBtn) {
      pushBtn.disabled = false;
      pushBtn.textContent = 'Guardar en GitHub';
    }
    if (state.pendingAutoSync) {
      state.pendingAutoSync = false;
      triggerAutoSync();
    }
  }
}

function initSettingsModule() {
  document.getElementById('openSettingsBtn')?.addEventListener('click', () => {
    document.getElementById('ghSyncResult')?.classList.add('hidden');
    refreshSettingsModalView();
    openModal('settingsModal');
  });

  document.getElementById('exportJsonBtn')?.addEventListener('click', () => {
    const jsonStr = getExportableJsonString();
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Archivo data.json exportado.', 'success');
  });

  document.getElementById('importMergeInput')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    handleImportFile(file, 'merge');
    e.target.value = '';
  });

  document.getElementById('importOverwriteInput')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file && confirm('Esto reemplazará tus fármacos y plantillas actuales por los del archivo. ¿Continuar?')) {
      handleImportFile(file, 'overwrite');
    }
    e.target.value = '';
  });

  document.getElementById('clearInteractionsCacheBtn')?.addEventListener('click', () => {
    if (!confirm('¿Vaciar el caché local de interacciones OpenFDA?')) return;
    state.data.interacciones_cache = {};
    state.fdaLabelMemCache.clear();
    saveLocalState(null);
    refreshSettingsModalView();
    runAllPairsInteractionCheck();
    showToast('Caché de interacciones vaciada.', 'info');
  });

  document.getElementById('resetLocalChangesBtn')?.addEventListener('click', async () => {
    const msg = state.hasUnsyncedChanges
      ? 'Tienes ediciones locales sin sincronizar. ¿Forzar limpieza total de caché/SW y recargar desde data.json del repositorio?'
      : '¿Forzar limpieza de caché y recargar directamente desde data.json del repositorio?';
    if (!confirm(msg)) return;
    try {
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((reg) => reg.unregister()));
      }
      if ('caches' in window) {
        const cacheKeys = await caches.keys();
        await Promise.all(cacheKeys.map((key) => caches.delete(key)));
      }
      localStorage.removeItem(STORAGE_STATE_KEY);

      const remote = await fetchRemoteDataJson();
      state.data = {
        ...remote,
        farmacos: [...remote.farmacos],
        anamnesis: [...remote.anamnesis],
        interacciones_cache: { ...(remote.interacciones_cache || {}) }
      };
      state.baseIds = {
        farmacos: remote.farmacos.map((f) => f.id),
        anamnesis: remote.anamnesis.map((a) => a.id)
      };
      state.deletedIds = { farmacos: [], anamnesis: [] };
      saveLocalState(false);
      setTopbarSyncStatus('synced', `✓ ${remote.farmacos.length} fármacos cargados`, 4500);
      renderVademecum();
      renderPolyQuickChips();
      renderTemplates();
      refreshSettingsModalView();
      showToast(`✓ ${remote.farmacos.length} fármacos cargados desde el repositorio`, 'success');
    } catch (err) {
      showToast(`No se pudo recargar data.json: ${err.message}`, 'error');
    }
  });

  document.getElementById('toggleTokenBtn')?.addEventListener('click', () => {
    const inp = document.getElementById('ghTokenInput');
    const btn = document.getElementById('toggleTokenBtn');
    const isPass = inp.type === 'password';
    inp.type = isPass ? 'text' : 'password';
    btn.textContent = isPass ? 'Ocultar' : 'Mostrar';
  });

  document.getElementById('saveGhConfigBtn')?.addEventListener('click', () => {
    saveGhConfigFromForm();
    showToast('Configuración de GitHub guardada en este navegador.', 'success');
  });

  document.getElementById('githubSyncForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cfg = saveGhConfigFromForm();
    pushDataToGitHub(cfg);
  });
}

/* ==========================================================================
   Service Worker & Inicialización General
   ========================================================================== */

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('Registro SW falló:', err);
      });
    });
  }
}

async function bootstrap() {
  initTheme();
  initNetworkIndicator();
  initNavigationAndModals();
  registerServiceWorker();

  await initDataStore();

  initVademecumModule();
  initPedCalcModal();
  initInteractionsModule();
  initTemplatesModule();
  initSettingsModule();

  renderVademecum();
  renderTemplates();
}

bootstrap();
