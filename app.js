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
  drugAgeFilter: 'ALL', // 'ALL' | 'ADULT' | 'PEDIATRIC'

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
  rxNormMemCache: new Map(), // generic_en -> { ok, rxcui, classes, searchTerms }
  translationMemCache: new Map(), // textoEn -> textoEs
  interactionRunId: 0,

  // UI Anamnesis
  templateQuery: '',
  templateCategory: null,
  quickFillContext: null, // { template, tokens: [...] }

  // UI Protocolos
  protocolQuery: '',
  protocolSpecialty: 'ALL',
  detailDrugId: null,

  // Acordeones
  expandedDrugIds: new Set(),
  highlightedDrugId: null,
  expandedProtocolIds: new Set()
};

const DEFAULT_ANAMNESIS_TEMPLATES = [
  {
    id: 'control-nino-sano-aps',
    titulo: 'Control Niño Sano — Chile Crece Contigo',
    categoria: 'Pediatría',
    texto: 'CONTROL DE SALUD INFANTIL (APS / MINSAL)\nEdad actual: [EDAD: meses/años] | Acompañado de: [MADRE / PADRE / TUTOR]\n\nAntecedentes:\n- Perinatales / Mórbidos: [RN término AEG / sin mórbidos]\n- Vacunas PNI: [Al día para la edad / pendientes: __]\n- Alergias / Fármacos: (-)\n\nAlimentación y Suplementación:\n- Alimentación: [LME / Fórmula láctea __ mL x __ tomas / Alimentación sólida __ veces + 2 postres, sin sal ni azúcar añadida]\n- Suplementación: Vitamina D [400 UI/día (10 gotas)] | Fierro profiláctico [1 mg/kg/día (desde 4 meses según indicación)]\n- Salud bucal: [Aseo encías con gasa / Cepillado 2 veces al día con pasta ≥ 1000 ppm flúor tamaño grano de arroz]\n\nAntropometría y Calificación Nutricional:\n- Peso: [ ] kg (P/E: [ ]) | Talla: [ ] cm (T/E: [ ]) | P/T o IMC/E: [ ] | CC: [ ] cm | PC: [ ] cm\n- Diagnóstico Nutricional Integrado: [Eutrófico / Riesgo de desnutrir / Sobrepeso / Obesidad]\n\nDesarrollo Psicomotor (DSM) y Riesgo Biopsicosocial:\n- Hitos / Pauta aplicada: [Breve / EEDP / TEPSI] -> Resultado: [Normal / Rezago / Riesgo / Retraso]\n- Vínculo y cuidado: [Apego seguro, sin signos de maltrato ni sobrecarga del cuidador]\n\nExamen Físico:\n- General: Activo, reactivo, eutrófico, mucosas hidratadas.\n- Cabeza/ORL/Ocular: Fontanela [normotensa / cerrada], rojo pupilar (+ bilateral), alineación ocular normal, otoscopía normal.\n- Cardiopulmonar: RR2TSS sin soplos, MP (+) sin ruidos agregados.\n- Abdomen/Genital/Caderas: Blando, sin masas, testículos en escroto / genitales normales, Ortolani-Barlow (-), simetría de pliegues.\n\nPlan y Guías Anticipatorias:\n- Mantener [LME / alimentación saludable] y suplementación con [Vitamina D / Fierro].\n- Estimulación temprana acorde a edad, sueño seguro (decúbito supino), prevención de accidentes domésticos y caídas.\n- Próximo control: [EN __ MESES / EDAD].'
  },
  {
    id: 'urgencia-pediatrica-general',
    titulo: 'Urgencia Pediátrica — Evaluación General (TEP)',
    categoria: 'Pediatría',
    texto: 'ATENCIÓN DE URGENCIA PEDIÁTRICA\nPeso: [ ] kg | Edad: [ ] | Acompañante: [MADRE / PADRE / TUTOR]\nMC: [MOTIVO DE CONSULTA]\n\nTriángulo de Evaluación Pediátrica (TEP):\n- Apariencia: [Normal: alerta, interactúa, llanto consolable / Alterada]\n- Trabajo Respiratorio: [Normal: sin ruidos audibles ni retracciones / Aumentado]\n- Circulación cutánea: [Normal: rosado, llene capilar < 2 seg / Pálido-moteado]\n-> Estado fisiológico inicial: [Estable / Dificultad respiratoria / Shock compensado]\n\nAnamnesis Próxima:\nCuadro de [ ] horas/días de evolución caracterizado por [SÍNTOMAS PRINCIPALES]. Fiebre hasta [ ] °C (último antipirético: [FÁRMACO / HORA]). Tolerancia oral: [Conservada / Vómitos __ episodios]. Diuresis: [Conservada / Disminuida]. Deposiciones: [Normales / Líquidas __ veces]. Niega [SÍNTOMAS NEGATIVOS].\n\nExamen Físico Segmentario:\n- SV: FC [ ] lpm | FR [ ] rpm | T° [ ] °C | SatO2 [ ] % amb.\n- Hidratación: [Hidratado / Deshidratación leve-moderada -> Plan A / Plan B con SRO 50-100 mL/kg en 4 h]. Mucosas húmedas, ojos no hundidos, signo del pliegue (-).\n- Cabeza/ORL: Faringe [normal / eritematosa sin exudado], otoscopía bilateral [normal / __].\n- Pulmonar: Tórax simétrico, sin retracciones, MP (+) [sin ruidos agregados / __].\n- Cardíaco: RR2TSS, pulsos periféricos simétricos, llene capilar < 2 s.\n- Abdomen: Blando, depresible, indoloro, RHA (+), sin signos peritoneales.\n- Piel/Neurológico: Sin petequias ni exantema purpúrico. Activo, reactivo, signos meníngeos (-).\n\nPlan por Peso ([ ] kg):\n- Hidratación: [Abundante líquido fraccionado / SRO Plan A: __ mL tras cada deposición o vómito].\n- [FÁRMACO 1]: dar [ ] mL / [ ] gotas cada [ ] horas VO por [ ] días.\n- [FÁRMACO 2]: dar [ ] mL cada [ ] horas VO.\n- Signos de alarma (Volver de inmediato a Urgencia): Decaimiento marcado o irritabilidad inconsolable, dificultad para respirar (hundimiento de costillas, aleteo nasal, respiración muy rápida), palidez o coloración azulada, rechazo total de líquidos o vómitos persistentes, disminución de pañales mojados/orina, manchas rojas/violáceas que no desaparecen al presionar la piel, o fiebre > 38°C por más de 48-72 h.'
  },
  {
    id: 'control-pscv-cardiovascular',
    titulo: 'Control Programa Salud Cardiovascular (PSCV - HTA / DM2 / DLP)',
    categoria: 'Controles APS',
    texto: 'CONTROL PROGRAMA SALUD CARDIOVASCULAR (PSCV)\nPatologías crónicas: [HTA / DM2 / Dislipidemia / ERC] | RCV Global: [BAJO / MODERADO / ALTO]\n\nAnamnesis y Adherencia:\n- Fármacos actuales y adherencia: [LISTA FÁRMACOS / Adherencia buena / Mala adherencia por __]\n- Síntomas cardiovasculares: Niega angina de esfuerzo, disnea paroxística nocturna, ortopnea, edema de EEII, claudicación intermitente o hipoglicemias.\n- Hábitos: Tabaco [No / Sí __ cig/día], OH [ ], Actividad física [__ min/sem], Dieta [hiposódica / baja en azúcares].\n\nParámetros y Metas Terapéuticas:\n- PA actual: [ ]/[ ] mmHg (Meta: [< 140/90 o < 130/80 mmHg]) | FC: [ ] lpm | Peso: [ ] kg | IMC: [ ] | CC: [ ] cm\n- HbA1c: [ ] % (Meta: [< 7,0% / < 8,0% adulto mayor frágil]) | Glicemia ayunas: [ ] mg/dL\n- Colesterol LDL: [ ] mg/dL (Meta: [< 100 / < 70 / < 55 mg/dL]) | TG: [ ] mg/dL | HDL: [ ] mg/dL\n\nTamizaje de Daño de Órgano Blanco (DOB):\n- Función renal: Creatinina [ ] mg/dL -> VFG (CKD-EPI) [ ] mL/min/1,73m² | RAC: [ ] mg/g\n- Fondo de ojo: [Vigente normal / Pendiente / Retinopatía __]\n- ECG: [Ritmo sinusal sin signos isquémicos / Pendiente]\n- Evaluación Pie Diabético: Piel/uñas [indemnes], pulsos pedios (+), monofilamento 10 g [conservado bilateral] -> Riesgo: [Bajo / Moderado / Alto].\n\nPlan y Ajuste Farmacológico:\n- Mantener / Ajustar: [FÁRMACO / DOSIS / HORARIO].\n- Educación en dieta DASH/mediterránea, reducción de sodio, actividad física aeróbica 150 min/sem y cuidado de pies.\n- Solicitud de exámenes de control: [HbA1c, perfil lipídico, creatinina/ELP, RAC, ECG].\n- Próximo control PSCV: en [ ] meses con [MÉDICO / ENFERMERA / NUTRICIONISTA].'
  },
  {
    id: 'control-empam-adulto-mayor',
    titulo: 'EMPAM (Examen de Medicina Preventiva del Adulto Mayor)',
    categoria: 'Controles APS',
    texto: 'EXAMEN DE MEDICINA PREVENTIVA DEL ADULTO MAYOR (EMPAM)\nEdad: [ ] años | Vive con: [SOLO / CÓNYUGE / FAMILIA] | Red de apoyo: [BUENA / FRÁGIL]\n\nAntropometría y Signos Vitales:\n- PA sentado/de pie: [ ]/[ ] mmHg (descartar hipotensión ortostática) | FC: [ ] lpm | Peso: [ ] kg | Talla: [ ] m | IMC: [ ] (Normal AM: 23,1 - 27,9) | CC: [ ] cm\n\nEvaluación Funcional y Geriátrica:\n- EFAM-Chile / Índice de Barthel: [ ] pts -> Clasificación: [Autovalente sin riesgo / Autovalente con riesgo / En riesgo de dependencia / Dependiente]\n- Actividades Instrumentales (Lawton-Brody / Pfeffer): [Conservadas / Asistencia en __]\n- Tamizaje Cognitivo (MMSE abreviado / Minimental): [ ]/[19 o 30] pts ([Normal / Sospecha deterioro cognitivo])\n- Tamizaje Depresión (Yesavage): [ ] pts ([Negativo / Positivo])\n\nRiesgo de Caídas y Sensorial:\n- Timed Up and Go (TUG): [ ] seg (Normal ≤ 10 s; Alto riesgo > 20 s)\n- Estación Unipodal: Der [ ] s / Izq [ ] s (< 5 s = alterado)\n- Caídas en últimos 12 meses: [0 / __ episodios]. Audición / Visión: [Conservada / Usa audífono-lentes / Sospecha hipoacusia-catarata].\n\nTamizajes Preventivos, Polifarmacia e Inmunizaciones:\n- Revisión de fármacos (Criterios de Beers): [Sin medicamentos potencialmente inapropiados / Evaluar retiro de __]\n- Tamizajes vigentes: [PAP / Mamografía / Sangre oculta en deposiciones / VDRL / Baciloscopía SOS]\n- Vacunas: Influenza [Al día], Neumococo (PPSV23/PCV) [Al día / Indicar], COVID-19 [Al día].\n- Programa PACAM (alimentación complementaria): [Retira / Indicar].\n\nPlan Integral:\n- [Mantener actividad física / Derivación a Kinesiología o taller de prevención de caídas / Estudio cognitivo / Ajuste farmacológico].\n- Próximo EMPAM / Control en [ ] meses.'
  },
  {
    id: 'ingreso-hospitalizado-medicina',
    titulo: 'Ingreso Médico Hospitalizado (Medicina / Sala)',
    categoria: 'Hospitalizado',
    texto: 'INGRESO MÉDICO DE HOSPITALIZACIÓN\nFecha/Hora: [FECHA] | Servicio: [MEDICINA INTERNA / SALA BÁSICA] | Procedencia: [URGENCIA / POLICLÍNICO]\n\n1. Motivo de Ingreso y Resumen del Problema Actual:\nPaciente de [EDAD] años, antecedentes de [MÓRBIDOS RELEVANTES], ingresa por cuadro de [TIEMPO] de evolución caracterizado por [HISTORIA CLÍNICA RESUMIDA, MANEJO EN URGENCIA Y EXÁMENES INICIALES].\n\n2. Antecedentes:\n- Mórbidos: [ ]\n- Quirúrgicos: [ ]\n- Fármacos habituales: [ ]\n- Alergias: [NINGUNA CONOCIDA / __]\n- Hábitos / Basal funcional: [TBQ / OH / Autovalente / Dependiente]\n\n3. Examen Físico de Ingreso:\n- SV: PA [ ]/[ ] mmHg | FC [ ] lpm | FR [ ] rpm | T° [ ] °C | SatO2 [ ] % con [FiO2 / Naricera __ L/min]\n- General: [CLOTE, vigil, perfusión distal, hidratación].\n- Cabeza y Cuello: Escleras [anicéricas], mucosas [húmedas], yugulares [no ingurgitadas], sin adenopatías.\n- Cardíaco: RR2TSS, [sin soplos / __], sin frote.\n- Pulmonar: MP (+), [crepitaciones en __ / sibilancias / sin ruidos agregados].\n- Abdomen: Blando, depresible, [indoloro / sensible en __], RHA (+), sin visceromegalia ni signos peritoneales.\n- Extremidades: Simétricas, [sin edema / edema +/+++], sin signos de TVP, pulsos distales (+).\n- Neurológico: Glasgow 15/15, sin focalidad motora ni sensitiva.\n\n4. Lista de Problemas Activos / Hipótesis Diagnósticas:\n1) [DIAGNÓSTICO PRINCIPAL Y GRAVEDAD]\n2) [COMORBILIDAD / ALTERACIÓN HIDROELECTROLÍTICA]\n3) [OTRO PROBLEMA ACTIVO]\n\n5. Indicaciones Hospitalarias:\n- Reposo: [Relativo / Semisentado 30-45° / Absoluto con cambio de posición]\n- Régimen: [Común / Liviano / Hiposódico / Diabético / Cero]\n- Oxigenoterapia: [O2 por naricera __ L/min para meta SatO2 92-96% (88-92% si EPOC)]\n- Hidratación parenteral: [Solución Fisiológica 0,9% __ mL/día a __ mL/h / VVP permeable]\n- Tratamiento farmacológico:\n  1. [ANTIBIÓTICO / FÁRMACO PRINCIPAL: dosis, vía, intervalo]\n  2. [TERAPIA CRÓNICA CONCILIADA / ANALGESIA SOS]\n- Profilaxis:\n  * ETE / TVP: [Enoxaparina 40 mg SC c/24 h (ajustar si VFG < 30) / Deambulación precoz]\n  * Úlcera por estrés: [No requiere / Omeprazol 20-40 mg si alto riesgo]\n- Exámenes solicitados: [Hemograma, PCR, VHS, Crea/BUN/ELP, Orina completa, Hemocultivos, Rx Tórax, ECG].\n- Control y Monitoreo: Control de signos vitales cada [4 / 6] horas, balance hídrico [estrícto / diario], HGT cada [6 / 8] h si diabético o con corticoides. Avisar SOS ante deterioro clínico.'
  },
  {
    id: 'salud-mental-integral-aps',
    titulo: 'Evaluación Salud Mental Integral (Depresión / Ansiedad / Riesgo Suicida)',
    categoria: 'Salud Mental',
    texto: 'EVALUACIÓN SALUD MENTAL INTEGRAL (APS)\nMotivo de consulta (MC): [MOTIVO DE CONSULTA]\nEdad: [EDAD] años | Red de apoyo / Acompañante: [RED DE APOYO]\n\nAntecedentes:\n- Psiquiátricos previos / hospitalizaciones / fármacos: [NINGUNO / DETALLAR]\n- Familiares (trastornos del ánimo, suicidio, psicosis): [NIEGA / DETALLAR]\n- Mórbidos orgánicos (descartar hipotiroidismo, anemia, dolor crónico): [ ]\n\nAnamnesis Próxima:\n- Cuadro de [TIEMPO] de evolución caracterizado por: Ánimo [eutímico / depresivo / irritable], anhedonia [presente / ausente], sueño [conservado / insomnio de conciliación-despertar / hipersomnia], apetito/peso [conservado / hiporexia / hiperfagia], energía/fatigabilidad [ ], concentración/atención [ ].\n- Síntomas ansiosos / crisis de pánico: [preocupación excesiva / opresión torácica / disnea / miedo a morir / niega].\n- Estresores psicosociales actuales (laboral, familiar, duelo, violencia): [ ].\n- Consumo de sustancias (alcohol, tabaco, cannabis, otras): [NIEGA / DETALLAR].\n\nTamizaje de Riesgo Suicida y Escalas:\n- Ideación suicida: [NIEGA / Pasiva sin plan / Activa con o sin planificación]\n- Planificación / acceso a medios letales / intentos previos: [NIEGA / DETALLAR]\n- Factores protectores / red de contención familiar: [PRESENTES / FRÁGIL]\n- Escalas aplicadas: PHQ-9: [ ]/27 | GAD-7: [ ]/21\n\nExamen Mental Completo:\n- Aspecto e higiene: [Adecuado / descuidado] | Actitud: [Colaboradora / reticente / angustiada]\n- Conciencia y orientación: [Vigil, lúcido, orientado T-E-P]\n- Psicomotricidad: [Normocinético / enlentecimiento / inquietud psicomotora]\n- Lenguaje: [Fluido, coherente, velocidad y tono normal / bradipsíquico]\n- Afecto / Ánimo: [Hipotímico / ansioso / lábil / congruente]\n- Pensamiento (curso y contenido): [Lineal, coherente; sin ideas delirantes / ideas de culpa-ruina-muerte __]\n- Sensopercepción: [Sin alteraciones / niega alucinaciones]\n- Juicio e insight: [Conservado, conciencia de enfermedad presente]\n\nHipótesis Diagnóstica (Criterios GES Depresión / CIE-10):\n- [Episodio depresivo leve / moderado / grave sin síntomas psicóticos / Trastorno de ansiedad generalizada / Trastorno mixto ansioso-depresivo]\n\nPlan Terapéutico:\n- Psicoterapia / Intervención psicosocial (dupla psicosocial / psicólogo CESFAM): [DERIVADO / EN CONTROL]\n- Farmacoterapia: Iniciar [Sertralina 25 mg/día VO x 7 días luego 50 mg/día / Fluoxetina / Escitalopram]; explicar latencia clínica de 2-4 semanas y posibles efectos adversos iniciales.\n- Medidas generales: Higiene del sueño, actividad física regular, evitar alcohol/drogas.\n- Signos de alarma (Consultar de inmediato a Urgencia): Aparición o incremento de ideas de muerte/autoagresión, agitación severa, insomnio total o síntomas psicóticos.\n- Próximo control médico en [2 - 4] semanas.'
  },
  {
    id: 'control-nino-sano-lactante',
    titulo: 'Control Niño Sano — Lactante (1 a 11 meses)',
    categoria: 'Pediatría',
    texto: 'CONTROL NIÑO SANO — LACTANTE (1 A 11 MESES)\nEdad actual: [ ] meses | Acompañado de: [MADRE / PADRE / CUIDADOR]\n\nAntecedentes y PNI:\n- Perinatales / Mórbidos recientes: [RN término AEG / sin intercurrencias desde último control]\n- Vacunas PNI (2, 4, 6 meses): [Al día para la edad / pendientes: __]\n\nAntropometría y Calificación Nutricional:\n- Peso: [ ] kg (P/E: [ ]) | Talla: [ ] cm (T/E: [ ]) | CC: [ ] cm | P/T: [ ]\n- Calificación Nutricional: [Eutrófico / Riesgo de desnutrir / Sobrepeso / Obesidad]\n\nAlimentación y Suplementación:\n- Alimentación: [LME a libre demanda / Fórmula láctea __ mL x __ tomas / Alimentación complementaria desde los 6 meses: papilla + postre sin sal ni azúcar añadida + agua]\n- Suplementación: Vitamina D [400 UI/día (10 gotas) hasta el año] | Fierro profiláctico [1 mg/kg/día desde los 4 meses si LME hasta el año]\n- Diuresis y deposiciones: [Normales]\n\nDesarrollo Psicomotor (DSM):\n- Hitos para la edad / Pauta aplicada: [Pauta Breve / EEDP 8 meses -> Normal / Rezago / Riesgo]\n\nExamen Físico Dirigido:\n- General: Activo, reactivo, buen incremento ponderal, piel sin lesiones.\n- Cabeza / Ocular / ORL: Fontanela anterior [normotensa __ x __ cm], rojo pupilar [(+) bilateral], alineación ocular normal, otoscopía normal, aseo encías/brote dentario [ ].\n- Cardiopulmonar: RR2TSS sin soplos, MP (+) simétrico, pulsos femorales (+) simétricos.\n- Abdomen / Genitales / Caderas: Blando, sin masas ni visceromegalia; genitales normales / testículos en escroto; caderas Ortolani-Barlow [(-), abducción simétrica] | Rx pelvis 3 meses: [Normal / Solicitada].\n\nPlan y Guías Anticipatorias:\n- Mantener [LME / alimentación según edad] + Vitamina D 400 UI/día + Fierro según indicación.\n- Sueño seguro: Dormir boca arriba (decúbito supino), en cuna propia con colchón firme, sin almohadas ni frazadas sueltas.\n- Prevención de accidentes: No dejar solo en mudador/cama (caídas), vigilar temperatura de líquidos (quemaduras), evitar objetos pequeños (asfixia).\n- Próximo control niño sano: a los [ ] meses.'
  },
  {
    id: 'control-nino-sano-preescolar',
    titulo: 'Control Niño Sano — Preescolar (1 a 5 años)',
    categoria: 'Pediatría',
    texto: 'CONTROL NIÑO SANO — PREESCOLAR (1 A 5 AÑOS)\nEdad actual: [ ] años [ ] meses | Acompañante: [MADRE / PADRE / TUTOR]\n\nAntecedentes e Inmunizaciones:\n- Mórbidos / Alergias / Hospitalizaciones recientes: [(-) / DETALLAR]\n- Vacunas PNI (12 meses, 18 meses, 3 años): [Al día para la edad / pendientes: __]\n\nAntropometría y Diagnóstico Nutricional:\n- Peso: [ ] kg (P/E: [ ]) | Talla: [ ] cm (T/E: [ ]) | P/T o IMC/E: [ ] | CC: [ ] cm\n- Diagnóstico Nutricional Integrado: [Eutrófico / Riesgo de desnutrir / Sobrepeso / Obesidad]\n\nAlimentación, Salud Bucal y Hábitos:\n- Alimentación familiar: [4 comidas estructuradas al día, lácteos 2-3 veces/día, frutas/verduras, evitando azúcares añadidos, bebidas y ultraprocesados]\n- Salud bucal: Cepillado asistido [2-3 veces/día] con pasta fluorada [1000-1500 ppm tamaño arveja] | Control odontológico Programa CERO: [Vigente / Derivado]\n- Control de esfínteres (diurno / nocturno): [Logrado / En proceso / Sin alteraciones]\n- Juego activo y pantallas: [Evitar pantallas en < 2 años; máx. 1 h/día supervisado en 2-5 años]\n\nDesarrollo Psicomotor y Tamizaje Sensorial:\n- Pauta DSM: [EEDP 18 meses / TEPSI 3 años -> Normal / Riesgo / Retraso]\n- Agudeza visual (Test de Tumbling E / Lea >= 4 años): [Normal bilateral / Derivado]\n- Audición y lenguaje: [Normoacusia clínica, lenguaje acorde a la edad]\n\nExamen Físico Segmentario:\n- General: Activo, cooperador, eutrófico, piel indemne.\n- Cabeza/ORL/Dental: Rojo pupilar (+), sin estrabismo, otoscopía normal, piezas dentarias [sanas sin caries evidentes].\n- Cardiopulmonar: RR2TSS sin soplos, MP (+) sin ruidos agregados.\n- Abdomen/Genitourinario/Ortopédico: Blando indoloro, sin masas, testículos en escroto / genitales normales, marcha y columna simétricas.\n\nPlan y Guías Anticipatorias:\n- Reforzar alimentación saludable en mesa familiar, juego activo diario y cepillado dental supervisado.\n- Prevención de accidentes domésticos e intoxicaciones: Guardar medicamentos, cloro y productos de aseo bajo llave y en envases originales; protección de enchufes, ventanas, cocina y piscinas; uso obligatorio de silla de auto a contramarcha/alza según peso.\n- Próximo control: [EN __ MESES / EDAD].'
  },
  {
    id: 'control-adolescente-clap',
    titulo: 'Control Salud Integral Adolescente (10 a 19 años — Ficha CLAP)',
    categoria: 'Pediatría',
    texto: 'CONTROL SALUD INTEGRAL ADOLESCENTE (10 A 19 AÑOS — FICHA CLAP)\nEtapa: [Temprana (10-14) / Media (14-17) / Tardía (≥17 años)] | Edad: [ ] años | Escolaridad / Curso: [ ]\n\nFASE 1 — Acogida y Recepción:\n- Acompañante inicial: [MADRE / PADRE / CUIDADOR / ACUDE SOLO]\n- Motivo de consulta y preocupaciones: [Control sano / Otro: __]\n- Antecedentes mórbidos / fármacos / alergias: [(-)]\n\nFASE 2 — Entrevista Individual Confidencial:\n- Confidencialidad explicada (espacio seguro sin juicios) y límites aclarados (1. riesgo vital/daño propio o a terceros; 2. situación grave para la salud como ideación/intento suicida, abuso o maltrato): [SÍ]\n\nTamizaje Psicosocial HEEADSSS:\n- H (Hogar y familia): [Convive con __; estructura y relación familiar funcional / tiempo juntos / conflictos / violencia física o psicológica / qué le gustaría cambiar]\n- E (Educación y trabajo): [Curso __, promedio __, concentración/aprendizaje, pertenencia, relación con pares/profesores, amigos significativos, bullying (-), colegio como lugar seguro; si trabaja: condiciones y ambiente laboral]\n- E (Alimentación / Eating e imagen corporal): [Encuesta: __ comidas/día, tipos y horarios; percepción imagen corporal adecuada; niega conductas restrictivas, purgativas o pérdida de control] | Screening SCOFF: [Negativo / Positivo (indagar TCA)]\n- A (Actividades, pantallas y sueño): [Deporte/actividad física __ h/sem; hobbies; pantallas __ h/día (percepción); sueño: conciliación, mantención, despertares nocturnos y somnolencia diurna]\n- D (Drogas, alcohol y tabaco / vapeo): [Entorno amigos/familiares; ofrecimiento/consumo: NIEGA / DETALLAR qué, dónde, cuándo, cómo obtiene] | Screening CRAFFT: [0 / ≥2 pts]\n- S (Suicidio, ánimo y factores protectores): [Ánimo estable, autoestima, preocupaciones/angustia, sin anhedonia ni aislamiento de pares, sin autolesiones, sin ideación/planificación suicida ni agresión a terceros] | Factores protectores: [Qué lo detiene / red de apoyo]\n- S (Seguridad, redes sociales y justicia): [Interacción social (rechazo/aislamiento), problemas con ley/justicia (-), lesiones graves (-), RRSS que utiliza (__), daño/ciberacoso (-), solicitud de fotos íntimas y percepción de riesgo]\n- S (Sexualidad — profundidad según etapa): [Dudas desarrollo puberal/sexual; identidad de género y orientación sexual; pareja/pololeo; inicio actividad sexual: NO / SÍ (método de protección/MAC: __); violencia, abuso o acoso sexual: NIEGA]\n\nFASE 3 — Examen Físico (con acompañante o segundo profesional si acude solo) e Indicaciones:\n- Antropometría y SV: Peso [ ] kg | Talla [ ] cm | IMC [ ] (IMC/E: [Normal / Sobrepeso / Obesidad / Bajo peso]) | CC [ ] cm | PA [ ]/[ ] mmHg (< p90 Normal / ≥ p90 Elevada) | FC [ ] lpm\n- Desarrollo puberal (Tanner): Mama/Genital [Tanner __] | Vello púbico [Tanner __] | Menarquia: [Edad __ años / aún no / N/A]\n- Piel y Tiroides: [Sin acantosis nigricans / acné leve; tiroides no palpable sin bocio]\n- Cardiopulmonar y Abdomen: [RR2TSS sin soplos, MP (+), abdomen blando indoloro]\n- Columna (Test de Adams): [Columna alineada, sin giba costal ni asimetría escapular]\n- Agudeza visual (Snellen) y salud bucal: [Normal / Derivado a oftalmología-odontología]\n- Vacunas PNI: VPH (4° básico dosis única / 5° rezago) [Al día] | dTpa (1°/8° básico) [Al día]\n\nManejo, Guías Anticipatorias y Cuidadores:\n- Guías anticipatorias abordadas: [Estilos de vida saludable, enfrentamiento escolar, regulación emocional, educación sexual, prevención embarazo/ITS, accidentes y drogas]\n- Estrategias para cuidadores: [Escucha activa y disponibilidad, interés por actividades del adolescente, refuerzo positivo, negociación de acuerdos/permisos]\n- Factores protectores socioemocionales clave: [Adulto significativo de confianza: SÍ / NO | Cuidadores al tanto de con quién y dónde está: SÍ / NO]\n- Conducta / Seguimiento: [Consejería / Exámenes si obesidad o factores de riesgo / Sesión a solas con padres / Derivación salud mental / Control en __ (puede completarse en 2-3 sesiones según prioridad)].'
  },
  {
    id: 'control-prenatal-aps',
    titulo: 'Control Prenatal — Ingreso / Seguimiento Embarazo APS',
    categoria: 'Ginecología y Obstetricia',
    texto: 'CONTROL PRENATAL (INGRESO / SEGUIMIENTO EMBARAZO APS)\nFórmula Obstétrica: G[ ] P[ ] A[ ] | Tipo control: [INGRESO / SEGUIMIENTO]\nEdad Gestacional (EG): [ ] semanas + [ ] días (por [FUR confiable / ECO precoz]) | FPP: [FECHA]\n\nAnamnesis Obstétrica:\n- Antecedentes mórbidos / obstétricos de riesgo: [Ninguno / HTA / DM / Cesárea previa / Preeclampsia previa]\n- Síntomas fisiológicos: [Náuseas matinales leves / pirosis / lumbalgia leve / sin síntomas]\n- Signos de alarma obstétrica (sangrado genital, pérdida de líquido amniótico, contracciones uterinas rítmicas, cefalea intensa/fotopsias/tinnitus, epigastralgia, disminución de movimientos fetales): [NIEGA TODOS]\n\nSignos Vitales y Antropometría:\n- PA: [ ]/[ ] mmHg | FC: [ ] lpm | Peso: [ ] kg (Incremento ponderal: [ ] kg) | Talla: [ ] m | IMC gestacional: [Normal / Bajo peso / Sobrepeso / Obesidad]\n\nExamen Físico y Obstétrico:\n- General y Cardiopulmonar: Hidratada, sin edema patológico ni petequias, RR2TSS, MP (+).\n- Examen Obstétrico: AU: [ ] cm | LCF: [ ] lpm | Presentación fetal: [Cefálica / Podálica / Indiferente por EG] | Dinámica uterina: [(-)] | Movimientos fetales: [Presentes (+)] | Tono uterino normal.\n\nRevisión de Laboratorio Trimestral:\n- Grupo y Rh: [ ] | Coombs indirecto: [Negativo / No aplica]\n- Hb / Hto: [ ] g/dL / [ ] % | Glicemia ayunas: [ ] mg/dL | PTGO (24-28 sem): [Ayunas __ / 2 h __]\n- Orina completa y Urocultivo: [Negativo / __]\n- Serologías: VDRL/RPR [No reactivo] | VIH [Negativo] | AgHBs [Negativo] | Chagas [Negativo]\n- Cultivo vaginorrectal EGB (35-37 sem): [Pendiente / Negativo / Positivo]\n\nSuplementación, Vacunas y Plan:\n- Suplementación: [Ácido Fólico 400 mcg-1 mg/día (1er trimestre) / Sulfato Ferroso desde 16 sem / Calcio elemental 1-1,5 g/día si baja ingesta o riesgo preeclampsia (+ Aspirina 100-150 mg noche si alto riesgo desde 12-16 sem)]\n- Inmunizaciones: dTpa (>= 28 sem) [Al día / Indicada] | Influenza [Al día] | COVID-19 [Al día]\n- Ecografía obstétrica: [11-14 sem / 20-24 sem / 30-34 sem -> Vigente / Solicitada]\n- Educación en signos de alarma obstétrica y consulta inmediata a Urgencia Maternidad.\n- Próximo control prenatal: en [ ] semanas con [MATRONA / MÉDICO / ARO].'
  },
  {
    id: 'control-regulacion-fertilidad-mac',
    titulo: 'Consejería Regulación de Fertilidad / Salud Sexual (MAC)',
    categoria: 'Ginecología y Obstetricia',
    texto: 'CONSEJERÍA REGULACIÓN DE FERTILIDAD Y SALUD SEXUAL (MAC)\nEdad: [ ] años | Paridad: G[ ] P[ ] A[ ] | FUR: [FECHA] | Deseo gestacional: [Postergar / No desea / Planifica]\n\nTamizaje de Contraindicaciones (Criterios Médicos de Elegibilidad OMS):\n- Migraña con aura: [NO / SÍ (contraindica estrógenos Cat. 4)]\n- HTA (PA >= 140/90 o enfermedad vascular): [NO / SÍ]\n- Tabaquismo >= 15 cig/día y edad >= 35 años: [NO / SÍ]\n- Antecedente de TVP/TEP, trombofilia, cardiopatía isquémica o ACV: [NO / SÍ]\n- Lactancia materna actual (< 6 semanas / >= 6 semanas postparto): [NO / SÍ]\n- Fármacos inductores enzimáticos (anticonvulsivantes, rifampicina): [NO / SÍ]\n\nMétodo Actual, Adherencia y Tamizajes Vigentes:\n- Método actual y tolerancia: [Ninguno / DETALLAR método, olvidos, sangrado intermenstrual]\n- Tamizajes vigentes: PAP / Test VPH [Vigente normal fecha __ / Toma indicada] | Mamografía (>= 50 años) [ ] | Serología VIH/VDRL [Solicitada / Negativa]\n\nExamen Físico Básico:\n- PA: [ ]/[ ] mmHg | Peso: [ ] kg | IMC: [ ] | Examen mamario/ginecológico [Sin alteraciones / diferido]\n\nMétodo Acordado y Consejería:\n- Método elegido de común acuerdo: [ACO combinado (EE/Levonorgestrel) / Progestágeno solo (Desogestrel-Levonorgestrel) / Inyectable mensual o trimestral / Implante subdérmico / DIU T-Cu o SIU-LNG / Preservativo masculino-femenino]\n- Doble protección (Prevención de ITS): [Se entrega preservativo y se educa uso simultáneo]\n- Indicaciones de inicio: [Iniciar primer día de menstruación o Quick Start con abstinencia/preservativo de respaldo por 7 días; explicar conducta ante olvido de píldora].\n- Signos de alarma (especialmente si estrógenos): Dolor o aumento de volumen unilateral de pierna, dolor torácico súbito, disnea, cefalea intensa nueva o alteraciones visuales.\n- Próximo control de regulación de fertilidad: en [ ] meses.'
  },
  {
    id: 'control-era-asma-epoc',
    titulo: 'Control Crónico Respiratorio ERA (Asma / EPOC)',
    categoria: 'Respiratorio / ERA',
    texto: 'CONTROL CRÓNICO RESPIRATORIO — SALA ERA (ASMA / EPOC)\nDiagnóstico principal: [ASMA BRONQUIAL / EPOC] | Gravedad / Fenotipo: [LEVE / MODERADO / SEVERO]\n\nEvaluación de Control Clínico y Carga de Síntomas:\n- Puntajes aplicados: ACT (Asma): [ ]/25 (>= 20 bien controlado) | mMRC (EPOC): [ ]/4 | CAT: [ ]/40\n- Síntomas diurnos (> 2/sem), despertares nocturnos o limitación física: [AUSENTES / __]\n- Uso de inhalador de rescate en últimas 4 semanas: [0 veces / __ veces por semana]\n- Exacerbaciones, visitas a urgencia o cursos de corticoide oral en último año: [0 / __ episodios]\n- Exposición ambiental: Tabaco [No / Ex-fumador __ IPA / Activo __ cig/día] | Biomasa/leña o laboral: [ ]\n\nAdherencia, Técnica Inhalatoria y Funcionalidad:\n- Inhaladores en uso: [Budesonida-Formoterol / Fluticasona / Salmeterol / Tiotropio / Salbutamol]\n- Revisión técnica inhalatoria y uso de aerocámara (enjuague bucal si CI): [Correcta / Corregida en box]\n- Espirometría / PEF: [Vigente fecha __: VEF1 __% / VEF1-CVF __ / PEF actual __ L/min]\n\nExamen Pulmonar:\n- SV: SatO2 [ ] % amb. | FR [ ] rpm | FC [ ] lpm | PA [ ]/[ ] mmHg\n- Tórax y Pulmones: Sin uso de musculatura accesoria, MP (+) simétrico, [sin sibilancias ni crépitos / sibilancias aisladas __].\n\nEscalón Terapéutico (GINA / GOLD) y Plan de Acción:\n- Mantener / Escalar / Desescalar: [ESQUEMA DE MANTENCIÓN Y DOSIS].\n- Rescate indicado: [Budesonida/Formoterol 1-2 puff SOS (Track 1 GINA) / Salbutamol 2 puff con aerocámara SOS].\n- Vacunas respiratorias: Influenza [Al día] | Neumococo [Al día] | COVID-19 [Al día].\n- Plan de acción escrito ante crisis: Entregado y explicado (reconocer aumento de disnea/rescate, iniciar esquema de crisis y consultar a Urgencia si no responde o disnea de reposo).\n- Próximo control Sala ERA: en [ ] meses.'
  },
  {
    id: 'certificado-medico-general',
    titulo: 'Certificado Médico / Constancia de Atención',
    categoria: 'Documentos / Certificados',
    texto: 'CERTIFICADO MÉDICO / CONSTANCIA DE ATENCIÓN\n\nQuien suscribe, Médico Cirujano, certifica que el/la paciente:\n- Nombre completo: [NOMBRE COMPLETO DEL PACIENTE]\n- RUN / Documento de identidad: [RUN]\n- Fecha y hora de atención: [FECHA] a las [HORA] horas\n\nFue atendido(a) en [CESFAM / SAPU / CONSULTA MÉDICA] por cuadro clínico compatible con [DIAGNÓSTICO CLÍNICO / CUADRO AGUDO (omitir diagnóstico específico si paciente solicita resguardo de confidencialidad)].\n\nPor tal motivo, se indica:\n- [Reposo domiciliario / Ausencia laboral o escolar / Eximición de educación física] por [N°] días, a contar desde el [FECHA INICIO] hasta el [FECHA TÉRMINO] inclusive.\n\nSe extiende el presente certificado a petición del/la interesado(a) para ser presentado ante [EMPLEADOR / ESTABLECIMIENTO EDUCACIONAL / TRÁMITE ADMINISTRATIVO / FINES QUE ESTIME CONVENIENTES].\n\nFirma y Timbre Médico: [NOMBRE MÉDICO / RUN / REGISTRO SUPERINTENDENCIA DE SALUD]'
  },
  {
    id: 'consulta-dermatologia-adulto',
    titulo: 'Consulta Dermatológica — Adulto (Lesiones, Placas, Erupciones)',
    categoria: 'Dermatología',
    texto: 'CONSULTA DERMATOLÓGICA — ADULTO\nMC: [Lesiones cutáneas / Prurito / Erupción] de [tiempo] de evolución en [localización]\n\nAntecedentes:\n- Mórbidos / Atopia (asma, rinitis, dermatitis atópica): [(-)]\n- Fármacos habituales y nuevos (últimas 6 semanas): [(-)]\n- Alergias (RAM / contacto): [(-)]\n- Exposiciones (productos nuevos, sol, mascotas, laboral, viajes): [(-)]\n\nAnamnesis Próxima:\nInicio [agudo / subagudo / crónico], evolución [estable / progresiva / en brotes / migratoria].\nSíntomas asociados: [Prurito leve-moderado-intenso / Ardor / Dolor / Descamación / Exudación / Fiebre (-)].\nTratamientos previos aplicados: [Ninguno / Cremas-corticoides-antihistamínicos].\n\nExamen Físico Dermatológico:\n- Lesión elemental primaria: [Mácula / Pápula / Placa / Habón / Vesícula / Ampolla / Pústula / Nódulo]\n- Lesión secundaria: [Escama / Costra / Erosión / Úlcera / Excoriación / Liquenificación / Cicatriz]\n- Color y bordes: [Eritematoso / Violáceo / Hiper-hipopigmentado / Perlado]; bordes [netos / difusos / anulares]\n- Distribución y localización: [Localizada / Generalizada | Simétrica / Asimétrica | Flexural / Extensora / Fotoexpuesta / Dermatomal]\n- Signos asociados: Nikolsky [(-)], mucosas [respetadas], fanéreos/uñas [normales], adenopatías [(-)].\n\nHipótesis Diagnóstica:\n- [Dermatitis de contacto / Urticaria aguda / Dermatitis atópica / Psoriasis / Tiña / Herpes zóster / Celulitis / Reacción medicamentosa]\n\nPlan e Indicaciones:\n- Medidas generales: [Baños cortos tibios, syndet, emoliente sin perfume, fotoprotección SPF 50+, evitar rascado].\n- Tratamiento tópico: [Corticoide tópico potencia ___ / Antifúngico / Emoliente / Antibiótico tópico].\n- Tratamiento sistémico: [Antihistamínico H1 2ª gen. (Cetirizina / Loratadina / Fexofenadina / Levocetirizina) / Antiviral / Antibiótico].\n- Signos de alarma (urgencia): fiebre alta, compromiso de mucosas (ojos/boca/genitales), ampollas extensas, dolor desproporcionado, disnea o edema facial/labial.\n- Control / Derivación: [Control en ___ días / Telemedicina Dermatología con foto clínica].'
  },
  {
    id: 'consulta-dermatologia-pediatrica',
    titulo: 'Consulta Dermatológica Pediátrica (Exantemas, Pápulas, Vesículas)',
    categoria: 'Pediatría',
    texto: 'CONSULTA DERMATOLÓGICA PEDIÁTRICA — EXANTEMAS Y ERUPCIONES\nEdad: [ ] años [ ] meses | Peso: [ ] kg | Acompañante: [Madre / Padre]\n\nAntecedentes:\n- Atopia personal/familiar (dermatitis, asma, rinitis): [(-)]\n- Vacunas PNI al día: [Sí (SRP, Varicela)] | Alergias: [(-)]\n- Fármacos recientes (últimas 2-4 semanas, ej. antibióticos): [(-)]\n- Contactos epidemiológicos (jardín/colegio, cuadros febriles o vesiculares): [(-)]\n\nAnamnesis Próxima:\nInicio hace [ ] días/horas en [cara / tronco / extremidades / pliegues], con progresión [céfalo-caudal / centrífuga / sin progresión].\nPródromo / Síntomas asociados: [Fiebre ___ °C / Coriza / Conjuntivitis / Odinofagia / Diarrea / Prurito intenso / Rechazo alimentario].\n\nExamen Físico General y Dermatológico:\n- TEP: Apariencia [normal], Trabajo respiratorio [normal], Circulación [normal]. Hidratación [adecuada].\n- Lesión elemental: [Mácula / Pápula / Placa / Habón / Vesícula / Pústula / Costra / Petequia-púrpura]\n- Morfología y patrón: [Morbiliforme / Escarlatiniforme / Polimorfo (vesículas-costras) / Anular / Placas flexulares / Microvesículas palmo-plantares]\n- Prueba de vitropresión (vaso/lupa): [Blanquea / No blanquea (descartar púrpura/petequias)]\n- Mucosas y ORL: [Enantema (-) / Úlceras orales (-) / Faringe normal / Lengua en frambuesa (-)]\n- Palpación: Temperatura local [normal], adenopatías [(-)], signo de Nikolsky [(-)].\n\nHipótesis Diagnóstica:\n- [Exantema viral inespecífico / Varicela / Mano-Pie-Boca / Escarlatina / Urticaria aguda / Brote Dermatitis Atópica / Prúrigo insecto / Impétigo / Escabiosis]\n\nPlan e Indicaciones (calculadas por peso):\n- Medidas generales: [Hidratación, baños tibios cortos, uñas cortas, ropa de algodón, emoliente diario sin perfume].\n- Manejo sintomático: [Paracetamol 10-15 mg/kg/dosis si fiebre; Antihistamínico 2ª gen. (Loratadina / Cetirizina / Desloratadina) según peso si prurito; tópico específico si corresponde].\n- Aislamiento escolar/jardín: [No requiere / Hasta costra seca en varicela / 24 h post-antibiótico en escarlatina o impétigo].\n- Signos de alarma (acudir de inmediato a Urgencia): lesiones que NO blanquean a la presión (petequias/púrpura), fiebre persistente > 38,5 °C o decaimiento marcado, compromiso de labios/ojos/genitales, ampollas extensas, secreción purulenta o dificultad respiratoria.'
  }
];

function ensureExtraAnamnesisTemplates() {
  const deletedSet = new Set(state.deletedIds?.anamnesis || []);
  const byId = new Map((state.data.anamnesis || []).map((t) => [t.id, t]));
  let added = false;

  for (const tpl of DEFAULT_ANAMNESIS_TEMPLATES) {
    if (!byId.has(tpl.id) && !deletedSet.has(tpl.id)) {
      state.data.anamnesis.push({ ...tpl });
      byId.set(tpl.id, tpl);
      added = true;
    } else if (byId.has(tpl.id) && !state.hasUnsyncedChanges) {
      const existing = byId.get(tpl.id);
      if (tpl.categoria === 'Pediatría' && existing.categoria !== 'Pediatría') {
        existing.categoria = 'Pediatría';
        existing.titulo = tpl.titulo;
      }
      if (tpl.id === 'control-adolescente-clap' && existing.texto !== tpl.texto) {
        existing.titulo = tpl.titulo;
        existing.texto = tpl.texto;
        added = true;
      }
    }
  }
  return added;
}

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

  ensureExtraAnamnesisTemplates();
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
  const priorityPaths = ['NAC', 'Crisis asmática', 'Exacerbación EPOC'];

  for (const drug of state.data.farmacos) {
    if (drug.categoria) {
      const shortCat = drug.categoria.split('(')[0].trim();
      catCounts.set(shortCat, (catCounts.get(shortCat) || 0) + 1);
    }
    for (const p of drug.patologias || []) {
      pathCounts.set(p, (pathCounts.get(p) || 0) + 1);
    }
  }

  // Top categorías
  const topCats = [...catCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([label]) => ({ id: `cat:${label}`, label, type: 'cat', value: label }));

  // Patologías prioritarias solicitadas + top frecuentes
  const priorityNorms = new Set(priorityPaths.map((p) => normalizeText(p)));
  const priorityChips = priorityPaths.map((label) => ({
    id: `path:${label}`,
    label: label === 'NAC' ? 'NAC (Neumonía)' : label,
    type: 'path',
    value: label
  }));

  const topPaths = [...pathCounts.entries()]
    .filter(([label]) => !priorityNorms.has(normalizeText(label)))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label]) => ({ id: `path:${label}`, label, type: 'path', value: label }));

  return [...topCats, ...priorityChips, ...topPaths];
}

function isPediatricNotIndicated(drug) {
  if (drug?.calc_pediatrica) return false;
  const txt = String(drug?.posologia_pediatrica_texto || '').trim();
  if (!txt) return true;
  return /^\s*(no indicad[oa]|no aprobad[oa]|no recomendad[oa]|no aplica|evitar uso|contraindicad[oa])/i.test(txt);
}

function drugHasPediatricDosing(drug) {
  return Boolean(drug?.calc_pediatrica) || !isPediatricNotIndicated(drug);
}

function drugHasAdultDosing(drug) {
  const txt = String(drug?.posologia_adulto || '').trim();
  return Boolean(txt) && !/^\s*no aplica\b/i.test(txt);
}

function formatAdultDoseHtml(text) {
  const escaped = escapeHtml(text || '');
  const labelPattern = /(^|\s|\n)(Carga:|Mantenci[oó]n:|Mantenimiento:|Ajuste renal:|Dosis m[aá]xima:|M[aá]x\.?:|Urgencia:|Oral:|Ambulatorio:|Adulto joven sano:|Adulto mayor o card[ií]opata:|Intensidad moderada:|Alta intensidad:|Anafilaxia:)/gi;
  return escaped.replace(labelPattern, (match, prefix, label, offset) => {
    const needsBreak = offset > 0 && prefix !== '\n' ? '<br>' : prefix;
    return `${needsBreak}<strong class="dose-key-label">${label}</strong>`;
  });
}

function buildDrugDoseBlocksHtml(drug, { highlightPed = false } = {}) {
  const hasCalc = drug.calc_pediatrica !== null && drug.calc_pediatrica !== undefined;
  const pedNotIndicated = isPediatricNotIndicated(drug);

  const adultHtml = drug.posologia_adulto ? `
    <div class="info-block adult-block">
      <div class="dose-block-header">
        <span class="dose-badge dose-badge-adult">ADULTO</span>
      </div>
      <div>${formatAdultDoseHtml(drug.posologia_adulto)}</div>
    </div>` : '';

  const pedContent = pedNotIndicated
    ? '<span class="dose-not-indicated-badge">No indicado en pediatría</span>'
    : `<div>${escapeHtml(drug.posologia_pediatrica_texto)}</div>`;

  const pedCalcAction = hasCalc
    ? `<div class="ped-block-actions">
         <button type="button" class="btn btn-sm btn-calc-card" data-open-calc="${escapeHtml(drug.id)}">
           Calcular dosis por peso
         </button>
       </div>`
    : '';

  const pedHtml = `
    <div class="info-block ped-block ${highlightPed ? 'ped-highlight' : ''}">
      <div class="dose-block-header">
        <span class="dose-badge dose-badge-ped">PEDIATRÍA</span>
      </div>
      ${pedContent}
      ${pedCalcAction}
    </div>
  `;

  return `${adultHtml}${pedHtml}`;
}

function filterDrugs() {
  const qNorm = normalizeText(state.drugQuery);
  const tokens = qNorm ? qNorm.split(/\s+/).filter(Boolean) : [];
  const chip = state.drugActiveChip;

  return state.data.farmacos.filter((drug) => {
    // Filtro rápido por grupo etario
    if (state.drugAgeFilter === 'PEDIATRIC' && !drugHasPediatricDosing(drug)) return false;
    if (state.drugAgeFilter === 'ADULT' && !drugHasAdultDosing(drug)) return false;

    // Filtro chip rápido
    if (chip && chip.startsWith('cat:')) {
      const targetCat = normalizeText(chip.slice(4));
      if (!normalizeText(drug.categoria).includes(targetCat)) return false;
    }
    if (chip && chip.startsWith('path:')) {
      const targetPath = normalizeText(chip.slice(5));
      const hasPath = (drug.patologias || []).some((p) => {
        const pNorm = normalizeText(p);
        if (targetPath === 'nac') return pNorm.includes('nac') || pNorm.includes('neumonia');
        return pNorm.includes(targetPath);
      });
      if (!hasPath) return false;
    }

    // Búsqueda instantánea simultánea por principio_activo, categoria y patologias (con alias NAC <-> neumonia)
    if (tokens.length > 0) {
      const haystack = normalizeText([
        drug.principio_activo,
        drug.generic_en,
        drug.categoria,
        ...(drug.patologias || [])
      ].join(' '));
      return tokens.every((t) => {
        if (t === 'neumonia' || t === 'nac') {
          return haystack.includes('neumonia') || haystack.includes('nac');
        }
        return haystack.includes(t);
      });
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

function updateToggleAllDrugsButton(list) {
  const toggleBtn = document.getElementById('toggleAllDrugsBtn');
  if (!toggleBtn) return;
  if (!Array.isArray(list) || list.length === 0) {
    toggleBtn.classList.add('hidden');
    return;
  }
  toggleBtn.classList.remove('hidden');
  const allOpen = list.every((d) => state.expandedDrugIds.has(d.id));
  toggleBtn.textContent = allOpen ? 'Colapsar todo' : 'Expandir todo';
  toggleBtn.classList.toggle('active', allOpen);
}

function toggleDrugAccordionCard(cardEl, drugId, visibleList) {
  if (!cardEl) return;
  const collapseEl = cardEl.querySelector('.accordion-collapse');
  const headerEl = cardEl.querySelector('.drug-card-header');
  const chevronEl = cardEl.querySelector('.accordion-chevron');
  const willOpen = !state.expandedDrugIds.has(drugId);

  if (willOpen) {
    state.expandedDrugIds.add(drugId);
  } else {
    state.expandedDrugIds.delete(drugId);
  }
  if (state.highlightedDrugId === drugId) {
    state.highlightedDrugId = null;
    cardEl.classList.remove('is-highlighted');
  }

  cardEl.classList.toggle('is-expanded', willOpen);
  collapseEl?.classList.toggle('is-open', willOpen);
  headerEl?.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  if (chevronEl) chevronEl.textContent = willOpen ? '▾' : '▸';
  updateToggleAllDrugsButton(visibleList);
}

function renderVademecum() {
  renderDrugChips();
  const toolbar = document.getElementById('vademecumToolbar');
  const landing = document.getElementById('drugLandingPrompt');
  const grid = document.getElementById('drugGrid');
  const countEl = document.getElementById('drugCountText');
  const showAllBtn = document.getElementById('showAllDrugsBtn');
  if (!grid) return;

  document.querySelectorAll('#drugAgeFilterGroup .age-pill-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.ageFilter === state.drugAgeFilter);
  });

  const hasQuery = state.drugQuery.trim().length >= 1;
  const hasFilter = state.drugActiveChip !== null || state.drugAgeFilter !== 'ALL';
  const isSearchIdle = !hasQuery && !hasFilter;

  toolbar?.classList.toggle('is-hero', isSearchIdle);
  if (showAllBtn) {
    showAllBtn.textContent = state.drugActiveChip === 'ALL' ? 'Ocultar lista' : 'Ver todo';
    showAllBtn.classList.toggle('active', state.drugActiveChip === 'ALL');
  }

  if (isSearchIdle) {
    grid.classList.add('hidden');
    grid.innerHTML = '';
    updateToggleAllDrugsButton([]);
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
  updateToggleAllDrugsButton(list);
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
      state.drugAgeFilter = 'ALL';
      const inp = document.getElementById('drugSearchInput');
      if (inp) inp.value = '';
      document.getElementById('clearDrugSearchBtn')?.classList.add('hidden');
      renderVademecum();
    });
    return;
  }

  grid.innerHTML = list.map((drug) => {
    const highlightPed = state.drugAgeFilter === 'PEDIATRIC';
    const isExpanded = state.expandedDrugIds.has(drug.id);
    const isHighlighted = state.highlightedDrugId === drug.id;
    const allPaths = Array.isArray(drug.patologias) ? drug.patologias : [];
    const compactPaths = allPaths.slice(0, 3);
    const extraCount = Math.max(0, allPaths.length - 3);

    const compactTagsHtml = compactPaths.map((p) => `
      <button type="button" class="path-tag" data-path-filter="${escapeHtml(p)}" title="Filtrar por ${escapeHtml(p)}">${escapeHtml(p)}</button>
    `).join('');

    const extraTagsHtml = extraCount > 0 ? allPaths.slice(3).map((p) => `
      <button type="button" class="path-tag" data-path-filter="${escapeHtml(p)}" title="Filtrar por ${escapeHtml(p)}">${escapeHtml(p)}</button>
    `).join('') : '';

    return `
      <article class="drug-card ${isExpanded ? 'is-expanded' : ''} ${isHighlighted ? 'is-highlighted' : ''}" data-drug-card="${escapeHtml(drug.id)}">
        <div class="drug-card-header accordion-trigger" role="button" tabindex="0" aria-expanded="${isExpanded}">
          <div class="drug-title-block">
            <h2>${escapeHtml(drug.principio_activo)}</h2>
            <div class="drug-subtitle-row">
              <span class="badge-cat">${escapeHtml(drug.categoria)}</span>
              ${drug.generic_en ? `<span class="badge-generic" title="Nombre genérico OpenFDA">${escapeHtml(drug.generic_en)}</span>` : ''}
            </div>
            ${compactTagsHtml ? `
              <div class="pathologies-list header-pathologies-list">
                ${compactTagsHtml}
                ${extraCount > 0 ? `<span class="path-tag-more" title="Ver más patologías al desplegar">+${extraCount}</span>` : ''}
              </div>` : ''}
          </div>
          <div class="card-mini-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-send-poly="${escapeHtml(drug.id)}" title="Enviar a chequeo de interacciones">+ Interac.</button>
            <button type="button" class="btn btn-ghost btn-sm" data-edit-drug="${escapeHtml(drug.id)}" title="Editar fármaco">Editar</button>
            <span class="accordion-chevron" aria-hidden="true">${isExpanded ? '▾' : '▸'}</span>
          </div>
        </div>

        <div class="accordion-collapse ${isExpanded ? 'is-open' : ''}">
          <div class="accordion-collapse-inner">
            ${extraTagsHtml ? `<div class="pathologies-list extra-pathologies-list">${extraTagsHtml}</div>` : ''}
            <div class="drug-info-list">
              ${drug.indicaciones ? `
                <div class="info-block">
                  <span class="info-block-label">Indicaciones</span>
                  <span>${escapeHtml(drug.indicaciones)}</span>
                </div>` : ''}
              ${buildDrugDoseBlocksHtml(drug, { highlightPed })}
              ${drug.observaciones ? `
                <div class="info-block obs-block">
                  <span class="info-block-label">Observaciones Clínicas</span>
                  <span>${escapeHtml(drug.observaciones)}</span>
                </div>` : ''}
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  // Eventos dentro de tarjetas
  grid.querySelectorAll('.drug-card').forEach((cardEl) => {
    const drugId = cardEl.dataset.drugCard;
    const headerEl = cardEl.querySelector('.drug-card-header');
    headerEl?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      toggleDrugAccordionCard(cardEl, drugId, list);
    });
    headerEl?.addEventListener('keydown', (e) => {
      if (e.target.closest('button')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleDrugAccordionCard(cardEl, drugId, list);
      }
    });
  });

  grid.querySelectorAll('.path-tag').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.drugActiveChip = `path:${btn.dataset.pathFilter}`;
      renderVademecum();
    });
  });

  grid.querySelectorAll('[data-edit-drug]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openDrugModal(btn.dataset.editDrug);
    });
  });

  grid.querySelectorAll('[data-open-calc]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openPedCalcModal(btn.dataset.openCalc);
    });
  });

  grid.querySelectorAll('[data-send-poly]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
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

  document.getElementById('toggleAllDrugsBtn')?.addEventListener('click', () => {
    const list = filterDrugs();
    if (!list.length) return;
    const allOpen = list.every((d) => state.expandedDrugIds.has(d.id));
    if (allOpen) {
      list.forEach((d) => state.expandedDrugIds.delete(d.id));
    } else {
      list.forEach((d) => state.expandedDrugIds.add(d.id));
    }
    state.highlightedDrugId = null;
    renderVademecum();
  });

  document.querySelectorAll('#drugAgeFilterGroup .age-pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.ageFilter || 'ALL';
      state.drugAgeFilter = state.drugAgeFilter === next && next !== 'ALL' ? 'ALL' : next;
      renderVademecum();
    });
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
   MÓDULO 2: Motor Híbrido en Cascada de 3 Capas
   Capa 1: Guías Clínicas Locales (Offline instantáneo)
   Capa 2: RxNorm NIH (Clases terapéuticas EPC/ATC)
   Capa 3: OpenFDA SPL enriquecido + Caché local
   ========================================================================== */

function makePairKey(idA, idB) {
  return [normalizeText(idA).replace(/\s+/g, '-'), normalizeText(idB).replace(/\s+/g, '-')].sort().join('__');
}

function getDrugTokens(str) {
  return normalizeText(str).split(/[\s/+,-]+/).filter(Boolean);
}

function drugMatchesRuleGroup(drug, groupTerms) {
  if (!Array.isArray(groupTerms) || groupTerms.length === 0) return false;
  const genericNorm = normalizeText(drug.generic_en || drug.nombre);
  if (!genericNorm) return false;
  const drugTokens = getDrugTokens(genericNorm);

  return groupTerms.some((term) => {
    const termNorm = normalizeText(term);
    if (!termNorm) return false;
    if (genericNorm === termNorm) return true;
    const termTokens = getDrugTokens(termNorm);
    if (termTokens.length === 0) return false;
    return termTokens.every((tt) => drugTokens.includes(tt));
  });
}

const SALT_EXCIPIENT_WORDS = new Set([
  'sodium', 'potassium', 'hydrochloride', 'hcl', 'calcium', 'maleate',
  'succinate', 'tartrate', 'sulfate', 'carbonate', 'mononitrate', 'dinitrate',
  'clavulanate', 'clavulanic', 'sulbactam', 'tazobactam', 'acid', 'human',
  'fumarate', 'citrate', 'mesylate', 'phosphate', 'acetate', 'propionate',
  'furoate', 'valerate', 'hydrate', 'monohydrate', 'anhydrous'
]);

const GENERIC_RXNORM_NOISE = new Set([
  'antibacterial', 'antibacterials', 'antibiotic', 'antibiotics',
  'antimicrobial', 'antimicrobials', 'anti-infective', 'antiinfective',
  'anti-inflammatory', 'antiinflammatory', 'drug', 'drugs', 'agent', 'agents',
  'medication', 'medications', 'analgesic', 'analgesics', 'antipyretic',
  'antipyretics', 'inhibitor', 'inhibitors', 'agonist', 'agonists',
  'antagonist', 'antagonists', 'blocker', 'blockers', 'receptor',
  'enzyme inhibitor', 'oral', 'systemic', 'topical', 'ophthalmic',
  'inhalation', 'tablet', 'capsule', 'solution', 'suspension',
  'cardiovascular', 'central nervous system'
]);

function getBaseIngredientTokens(drug) {
  return getDrugTokens(drug.generic_en || drug.nombre)
    .filter((t) => t.length >= 4 && !SALT_EXCIPIENT_WORDS.has(t));
}

function evaluateTherapeuticDuplication(drugs) {
  const familias = Array.isArray(window.FAMILIAS_DUPLICIDAD) ? window.FAMILIAS_DUPLICIDAD : [];
  const dupAlerts = [];
  const dupCoveredPairs = new Set();

  for (let i = 0; i < drugs.length; i++) {
    for (let j = i + 1; j < drugs.length; j++) {
      const dA = drugs[i];
      const dB = drugs[j];
      const normA = normalizeText(dA.generic_en || dA.nombre);
      const normB = normalizeText(dB.generic_en || dB.nombre);

      const tokensA = getBaseIngredientTokens(dA);
      const tokensB = getBaseIngredientTokens(dB);
      const sharedTokens = tokensA.filter((t) => tokensB.includes(t));
      const sameBaseIngredient = normA === normB || sharedTokens.length > 0;

      const matchedFamilies = familias.filter(
        (fam) => drugMatchesRuleGroup(dA, fam.miembros) && drugMatchesRuleGroup(dB, fam.miembros)
      );

      if (sameBaseIngredient || matchedFamilies.length > 0) {
        const pairKey = makePairKey(dA.id, dB.id);
        dupCoveredPairs.add(pairKey);

        const motivo = sameBaseIngredient
          ? `Principio activo compartido (${(sharedTokens[0] || normA).toUpperCase()})`
          : `Misma familia terapéutica: ${matchedFamilies.map((f) => f.nombre).join(' / ')}`;

        dupAlerts.push({
          layer: 1,
          isDuplication: true,
          ruleId: `duplicidad-${pairKey}`,
          nombre: `⚠️ Duplicidad Terapéutica: ${dA.nombre} + ${dB.nombre}`,
          severidad: 'moderada',
          motivo,
          involvedDrugs: [dA, dB],
          mensaje: 'Ambos medicamentos comparten principio activo o familia terapéutica. Evitar administración simultánea por riesgo de sobredosis o toxicidad aditiva sin beneficio clínico.'
        });
      }
    }
  }

  return { dupAlerts, dupCoveredPairs };
}

function evaluateLocalRules(drugs) {
  const { dupAlerts, dupCoveredPairs } = evaluateTherapeuticDuplication(drugs);
  const rules = Array.isArray(window.INTERACCIONES_CLINICAS) ? window.INTERACCIONES_CLINICAS : [];
  const alerts = [...dupAlerts];
  const coveredPairs = new Set(dupCoveredPairs);

  for (const rule of rules) {
    const idxA = [];
    const idxB = [];
    const idxC = [];

    drugs.forEach((d, idx) => {
      if (drugMatchesRuleGroup(d, rule.grupoA)) idxA.push(idx);
      if (drugMatchesRuleGroup(d, rule.grupoB)) idxB.push(idx);
      if (Array.isArray(rule.grupoC_opcional) && drugMatchesRuleGroup(d, rule.grupoC_opcional)) {
        idxC.push(idx);
      }
    });

    const validPairs = [];
    const involvedIndices = new Set();

    for (const a of idxA) {
      for (const b of idxB) {
        if (a === b) continue;
        const normA = normalizeText(drugs[a].generic_en || drugs[a].nombre);
        const normB = normalizeText(drugs[b].generic_en || drugs[b].nombre);
        if (normA === normB) continue;
        validPairs.push([a, b]);
        involvedIndices.add(a);
        involvedIndices.add(b);
      }
    }

    if (validPairs.length === 0) continue;

    // Registrar pares A-B cubiertos por Capa 1
    for (const [a, b] of validPairs) {
      coveredPairs.add(makePairKey(drugs[a].id, drugs[b].id));
    }

    // Agregar grupo C opcional si hay fármacos distintos coincidentes
    const matchedCIndices = idxC.filter((c) => !involvedIndices.has(c));
    for (const c of matchedCIndices) {
      involvedIndices.add(c);
      for (const baseIdx of [...involvedIndices]) {
        if (baseIdx !== c) {
          coveredPairs.add(makePairKey(drugs[baseIdx].id, drugs[c].id));
        }
      }
    }

    alerts.push({
      layer: 1,
      ruleId: rule.id,
      nombre: rule.nombre,
      severidad: rule.severidad || 'moderada',
      involvedDrugs: [...involvedIndices].map((i) => drugs[i]),
      hasOptionalC: matchedCIndices.length > 0,
      hasOptionalRule: Array.isArray(rule.grupoC_opcional) && rule.grupoC_opcional.length > 0,
      mecanismo: rule.mecanismo,
      conducta: rule.conducta
    });
  }

  const sevRank = { contraindicated: 0, contraindicada: 0, mayor: 1, moderada: 2 };
  alerts.sort((a, b) => (sevRank[a.severidad] ?? 9) - (sevRank[b.severidad] ?? 9));

  return { alerts, coveredPairs };
}

function deriveClassSearchTerms(rawClassName) {
  const cleaned = String(rawClassName || '')
    .replace(/\[(EPC|MOA|PE|CS|ATC)\]/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];

  const isNoisy = (val) => GENERIC_RXNORM_NOISE.has(String(val || '').trim().toLowerCase());
  const terms = new Set();
  if (!isNoisy(cleaned)) {
    terms.add(cleaned);
  }
  const lower = cleaned.toLowerCase();

  // Mapeos frecuentes FDASPL -> terminología usada en fichas OpenFDA SPL
  const classExpansions = [
    ['nonsteroidal anti-inflammatory', ['NSAID', 'NSAIDs', 'nonsteroidal anti-inflammatory']],
    ['macrolide', ['macrolide', 'macrolides']],
    ['corticosteroid', ['corticosteroid', 'corticosteroids']],
    ['proton pump inhibitor', ['proton pump inhibitor', 'proton pump inhibitors', 'PPI']],
    ['serotonin reuptake inhibitor', ['SSRI', 'SSRIs', 'selective serotonin reuptake inhibitor', 'serotonergic']],
    ['serotonin and norepinephrine reuptake', ['SNRI', 'SNRIs', 'serotonergic']],
    ['angiotensin converting enzyme inhibitor', ['ACE inhibitor', 'ACE inhibitors']],
    ['angiotensin 2 receptor blocker', ['angiotensin II receptor blocker', 'ARB', 'ARBs']],
    ['beta-adrenergic blocker', ['beta-blocker', 'beta-blockers', 'beta blocker']],
    ['calcium channel blocker', ['calcium channel blocker', 'calcium channel blockers']],
    ['thiazide', ['thiazide', 'thiazides', 'diuretic']],
    ['loop diuretic', ['loop diuretic', 'diuretic']],
    ['hmg-coa reductase inhibitor', ['statin', 'statins', 'HMG-CoA reductase inhibitor']],
    ['azole antifungal', ['azole', 'antifungal']],
    ['fluoroquinolone', ['fluoroquinolone', 'fluoroquinolones', 'quinolone']],
    ['aminoglycoside', ['aminoglycoside', 'aminoglycosides']],
    ['penicillin', ['penicillin', 'penicillins']],
    ['cephalosporin', ['cephalosporin', 'cephalosporins']],
    ['benzodiazepine', ['benzodiazepine', 'benzodiazepines']],
    ['opioid', ['opioid', 'opioids']]
  ];

  for (const [needle, extras] of classExpansions) {
    if (lower.includes(needle)) {
      extras.forEach((e) => {
        if (!isNoisy(e)) terms.add(e);
      });
    }
  }

  const root = cleaned
    .replace(/\s+(Drug|Agent|Antibacterial|Antifungal|Antidepressant|Antipsychotic|Inhibitor)s?$/i, '')
    .trim();
  if (root.length >= 5 && !isNoisy(root)) {
    terms.add(root);
  }

  return [...terms].filter((t) => t.length >= 4 && !isNoisy(t));
}

async function fetchSingleRxNormLookup(queryName) {
  const rxcuiUrl = `https://rxnav.nlm.nih.gov/REST/rxcui.json?name=${encodeURIComponent(queryName.trim())}&search=2`;
  const rxcuiResp = await fetch(rxcuiUrl);
  if (!rxcuiResp.ok) throw new Error(`RxNorm rxcui HTTP ${rxcuiResp.status}`);
  const rxcuiJson = await rxcuiResp.json();
  const rxcui = rxcuiJson?.idGroup?.rxnormId?.[0] || null;
  if (!rxcui) return { rxcui: null, classes: [] };

  const classUrl = `https://rxnav.nlm.nih.gov/REST/rxclass/class/byRxcui.json?rxcui=${encodeURIComponent(rxcui)}&relaSource=FDASPL`;
  const classResp = await fetch(classUrl);
  if (!classResp.ok) throw new Error(`RxClass HTTP ${classResp.status}`);
  const classJson = await classResp.json();

  const rawList = classJson?.rxclassDrugInfoList?.rxclassDrugInfo || [];
  const classes = [];
  for (const entry of rawList) {
    const item = entry?.rxclassMinConceptItem;
    if (!item?.className) continue;
    const cleanName = item.className.replace(/\[(EPC|MOA|PE|CS|ATC)\]/gi, '').trim();
    if (!cleanName || GENERIC_RXNORM_NOISE.has(cleanName.toLowerCase())) continue;
    classes.push({ name: cleanName, type: item.classType || 'FDASPL' });
  }
  return { rxcui, classes };
}

async function fetchRxNormClasses(genericEn) {
  const key = normalizeText(genericEn);
  if (!key) return { ok: false, rxcui: null, classes: [], searchTerms: [] };
  if (state.rxNormMemCache.has(key)) {
    return state.rxNormMemCache.get(key);
  }
  if (!navigator.onLine) {
    return { ok: false, offline: true, rxcui: null, classes: [], searchTerms: [] };
  }

  try {
    // Para combinaciones (ej. amoxicillin clavulanate), consultar nombre completo y componentes por separado
    const components = getDrugTokens(genericEn).filter((w) => w.length >= 4 && !SALT_EXCIPIENT_WORDS.has(w));
    const queries = [genericEn.trim()];
    if (components.length >= 2) {
      for (const comp of components) {
        if (normalizeText(comp) !== key) queries.push(comp);
      }
    }

    const lookups = await Promise.all(
      queries.map((q) => fetchSingleRxNormLookup(q).catch(() => ({ rxcui: null, classes: [] })))
    );

    const classMap = new Map();
    const allTerms = new Set();
    let primaryRxcui = null;

    for (const lk of lookups) {
      if (!primaryRxcui && lk.rxcui) primaryRxcui = lk.rxcui;
      for (const c of lk.classes) {
        const normName = normalizeText(c.name);
        if (!classMap.has(normName)) {
          classMap.set(normName, c);
        }
        deriveClassSearchTerms(c.name).forEach((t) => allTerms.add(t));
      }
    }

    const res = {
      ok: true,
      rxcui: primaryRxcui,
      classes: [...classMap.values()],
      searchTerms: [...allTerms]
    };
    state.rxNormMemCache.set(key, res);
    return res;
  } catch (err) {
    console.warn(`RxNorm lookup falló para ${genericEn}:`, err);
    return { ok: false, error: err.message, rxcui: null, classes: [], searchTerms: [] };
  }
}

function getSearchTermsForDrug(drug, rxNormInfo = null) {
  const generic = normalizeText(drug.generic_en || drug.nombre);
  const terms = [];
  const seen = new Set();

  const pushTerm = (t, matchType) => {
    const clean = String(t || '').trim();
    const norm = clean.toLowerCase();
    if (clean.length < 3 || seen.has(norm)) return;
    seen.add(norm);
    terms.push({ term: clean, matchType });
  };

  // 1. Nombre genérico exacto y componentes
  pushTerm(generic, 'generic');
  generic.split(/[\s/+,-]+/).forEach((w) => {
    if (w.length >= 4) pushTerm(w, 'generic');
  });

  // 2. Sinónimos locales
  if (DRUG_SYNONYMS[generic]) {
    DRUG_SYNONYMS[generic].forEach((t) => pushTerm(t, 'generic'));
  }
  for (const word of generic.split(/[\s/+,-]+/)) {
    if (DRUG_SYNONYMS[word]) {
      DRUG_SYNONYMS[word].forEach((t) => pushTerm(t, 'generic'));
    }
  }

  // 3. Clases terapéuticas enriquecidas desde RxNorm NIH (Capa 2)
  if (rxNormInfo?.searchTerms?.length) {
    rxNormInfo.searchTerms.forEach((t) => pushTerm(t, 'rxnorm_class'));
  }

  return terms;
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
    return { ok: false, networkError: true, error: err.message, text: '' };
  }
}

function splitIntoSentenceAwareBlocks(text) {
  const normalized = String(text || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  // Dividir por saltos de línea o cabeceras numeradas de sección FDA (ej. "7.1 ", "7.2 ")
  const rawBlocks = normalized
    .split(/\n+|(?=(?:^|\s)7\.\d+\s+[A-Z])/)
    .map((b) => b.replace(/\s+/g, ' ').trim())
    .filter((b) => b.length > 0);

  const blocks = [];
  for (const block of rawBlocks) {
    if (block.length <= 2400) {
      blocks.push(block);
      continue;
    }
    // Si un bloque individual es muy extenso, agrupar oraciones completas sin cortar ninguna
    const sentences = block.match(/[^.!?]+(?:[.!?]+(?:\s|$)|$)/g) || [block];
    let current = '';
    for (const s of sentences) {
      if (current && (current.length + s.length) > 1400) {
        blocks.push(current.trim());
        current = s;
      } else {
        current += s;
      }
    }
    if (current.trim()) blocks.push(current.trim());
  }
  return blocks;
}

function findDrugMentionsInText(text, targetDrug, targetRxInfo = null, sourceDrug = null) {
  if (!text) return [];

  const sourceGenericNorm = normalizeText(sourceDrug?.generic_en || sourceDrug?.nombre || '');
  const sourceTokens = getDrugTokens(sourceGenericNorm);

  const candidates = getSearchTermsForDrug(targetDrug, targetRxInfo).filter(({ term, matchType }) => {
    const termNorm = normalizeText(term);
    if (!termNorm || GENERIC_RXNORM_NOISE.has(termNorm)) return false;

    // Evitar falsos positivos: ignorar coincidencia si el término es parte del nombre propio del fármaco fuente
    if (matchType === 'generic' && sourceGenericNorm) {
      if (sourceGenericNorm.includes(termNorm) || sourceTokens.includes(termNorm)) {
        return false;
      }
    }
    return true;
  });

  if (candidates.length === 0) return [];

  const blocks = splitIntoSentenceAwareBlocks(text);
  const matchedBlocks = [];
  let bestCandidate = null;

  for (const block of blocks) {
    let blockMatched = null;
    for (const cand of candidates) {
      const rx = new RegExp(`\\b${escapeRegExp(cand.term)}\\b`, 'i');
      const m = rx.exec(block);
      if (m) {
        blockMatched = { matched_term: m[0], match_type: cand.matchType };
        break;
      }
    }
    if (blockMatched) {
      matchedBlocks.push(block);
      if (!bestCandidate || (bestCandidate.match_type === 'rxnorm_class' && blockMatched.match_type === 'generic')) {
        bestCandidate = blockMatched;
      }
    }
  }

  if (matchedBlocks.length === 0 || !bestCandidate) return [];

  return [{
    matched_term: bestCandidate.matched_term,
    match_type: bestCandidate.match_type,
    extracto_en: matchedBlocks.join('\n\n')
  }];
}

function chunkTextForTranslation(text, maxLen = 1500) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const chunks = [];
  const paragraphs = clean.split(/\n{2,}/);
  let current = '';

  const pushChunk = (val) => {
    const trimmed = val.trim();
    if (trimmed) chunks.push(trimmed);
  };

  for (const para of paragraphs) {
    const p = para.trim();
    if (!p) continue;

    if ((current ? current.length + 2 + p.length : p.length) <= maxLen) {
      current = current ? `${current}\n\n${p}` : p;
      continue;
    }

    if (current) {
      pushChunk(current);
      current = '';
    }

    if (p.length <= maxLen) {
      current = p;
      continue;
    }

    // Dividir párrafo largo respetando oraciones completas
    const sentences = p.match(/[^.!?]+(?:[.!?]+(?:\s|$)|$)/g) || [p];
    for (const s of sentences) {
      if (s.length > maxLen) {
        if (current) {
          pushChunk(current);
          current = '';
        }
        // Fallback por palabras si una sola oración supera maxLen
        const words = s.split(/\s+/);
        let wBuf = '';
        for (const w of words) {
          if (wBuf && (wBuf.length + 1 + w.length) > maxLen) {
            pushChunk(wBuf);
            wBuf = w;
          } else {
            wBuf = wBuf ? `${wBuf} ${w}` : w;
          }
        }
        if (wBuf) current = wBuf;
      } else if ((current ? current.length + s.length : s.length) <= maxLen) {
        current += s;
      } else {
        pushChunk(current);
        current = s;
      }
    }
  }

  if (current) pushChunk(current);
  return chunks;
}

async function traducirTextoEnEs(textoEn) {
  const clean = String(textoEn || '').trim();
  if (!clean) return null;
  if (state.translationMemCache.has(clean)) {
    return state.translationMemCache.get(clean);
  }
  if (!navigator.onLine) return null;

  const chunks = chunkTextForTranslation(clean, 1500);
  if (chunks.length === 0) return null;

  try {
    const translatedChunks = [];
    for (const bloque of chunks) {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(bloque)}`;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`Translate HTTP ${resp.status}`);
      const data = await resp.json();
      if (!Array.isArray(data?.[0])) throw new Error('Formato de traducción inesperado');
      const translatedPart = data[0].map((item) => (Array.isArray(item) ? item[0] : '')).join('');
      translatedChunks.push(translatedPart.trim());
    }
    const result = translatedChunks.filter(Boolean).join('\n\n');
    if (!result) return null;
    state.translationMemCache.set(clean, result);
    return result;
  } catch (err) {
    console.warn('Traducción automática falló, usando texto original en inglés:', err);
    return null;
  }
}

function getPreviewRespectingSentence(text, maxChars = 1200) {
  const clean = String(text || '').trim();
  if (clean.length <= maxChars) {
    return { preview: clean, isTruncated: false };
  }

  // Buscar cierre de oración antes o cerca de maxChars sin cortar palabras ni oraciones
  let cutIdx = -1;
  const searchUpper = Math.min(clean.length, maxChars + 260);
  for (let i = Math.min(maxChars, clean.length - 1); i >= Math.floor(maxChars * 0.55); i--) {
    const ch = clean[i];
    if ((ch === '.' || ch === '!' || ch === '?') && (i + 1 === clean.length || /\s/.test(clean[i + 1]))) {
      cutIdx = i + 1;
      break;
    }
  }
  if (cutIdx === -1) {
    for (let i = maxChars; i < searchUpper; i++) {
      const ch = clean[i];
      if ((ch === '.' || ch === '!' || ch === '?') && (i + 1 === clean.length || /\s/.test(clean[i + 1]))) {
        cutIdx = i + 1;
        break;
      }
    }
  }
  if (cutIdx === -1) {
    // Último recurso: salto de línea o espacio completo antes de maxChars
    const nl = clean.lastIndexOf('\n', maxChars);
    const sp = clean.lastIndexOf(' ', maxChars);
    cutIdx = Math.max(nl, sp);
    if (cutIdx <= 0) cutIdx = maxChars;
  }

  return {
    preview: clean.slice(0, cutIdx).trim(),
    isTruncated: cutIdx < clean.length
  };
}

function highlightTermHtml(text, terms = []) {
  const escaped = escapeHtml(text);
  const termList = Array.isArray(terms) ? terms : [terms];
  let out = escaped;
  const seen = new Set();
  for (const t of termList) {
    const clean = String(t || '').trim();
    if (clean.length < 3) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const rx = new RegExp(`(${escapeRegExp(escapeHtml(clean))})`, 'gi');
    out = out.replace(rx, '<mark>$1</mark>');
  }
  return out;
}

function isValidTranslatedCacheEntry(entry) {
  return Boolean(
    entry &&
    entry.status === 'detected' &&
    Array.isArray(entry.matches) &&
    entry.matches.length > 0 &&
    entry.matches.every((m) => Boolean(m.extracto_es) && Boolean(m.extracto_en))
  );
}

async function checkPairWithOpenFdaEnriched(drugA, drugB, rxA, rxB) {
  const pairKey = makePairKey(drugA.id, drugB.id);
  const cached = state.data.interacciones_cache[pairKey];

  if (isValidTranslatedCacheEntry(cached)) {
    return { ...cached, layer: 3, pairKey, fromCache: true };
  }

  // Si el caché antiguo no tiene extracto_es completo y hay conexión, descartarlo y re-consultar
  if (cached && navigator.onLine) {
    delete state.data.interacciones_cache[pairKey];
    saveLocalState(null);
  }

  if (!navigator.onLine) {
    if (cached && cached.status === 'detected') {
      return { ...cached, layer: 3, pairKey, fromCache: true };
    }
    return {
      layer: 3,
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
      layer: 3,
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
      layer: 3,
      pairKey,
      drugA,
      drugB,
      status: 'no_label',
      matches: [],
      fromCache: false
    };
  }

  const rawMatches = [];
  if (labelA.ok && labelA.text) {
    for (const m of findDrugMentionsInText(labelA.text, drugB, rxB, drugA)) {
      rawMatches.push({
        source: drugA.generic_en,
        target_nombre: drugB.nombre,
        matched_term: m.matched_term,
        match_type: m.match_type,
        extracto_en: m.extracto_en
      });
    }
  }
  if (labelB.ok && labelB.text) {
    for (const m of findDrugMentionsInText(labelB.text, drugA, rxA, drugB)) {
      rawMatches.push({
        source: drugB.generic_en,
        target_nombre: drugA.nombre,
        matched_term: m.matched_term,
        match_type: m.match_type,
        extracto_en: m.extracto_en
      });
    }
  }

  if (rawMatches.length > 0) {
    const foundMatches = await Promise.all(rawMatches.map(async (m) => {
      const extractoEs = await traducirTextoEnEs(m.extracto_en);
      return {
        source: m.source,
        target_nombre: m.target_nombre,
        matched_term: m.matched_term,
        match_type: m.match_type,
        extracto_es: extractoEs || null,
        extracto_en: m.extracto_en
      };
    }));

    const positiveEntry = {
      pair: pairKey,
      drugA: { id: drugA.id, nombre: drugA.nombre, generic_en: drugA.generic_en },
      drugB: { id: drugB.id, nombre: drugB.nombre, generic_en: drugB.generic_en },
      status: 'detected',
      matches: foundMatches,
      checked_at: new Date().toISOString()
    };

    // Guardar resultados positivos (extracto_es + extracto_en) en interacciones_cache
    state.data.interacciones_cache[pairKey] = positiveEntry;
    saveLocalState(null);

    return { ...positiveEntry, layer: 3, pairKey, fromCache: false };
  }

  return {
    layer: 3,
    pairKey,
    drugA,
    drugB,
    status: 'none_found',
    matches: [],
    fromCache: false
  };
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
      ? 'Agrega al menos 2 fármacos para iniciar el cruce en 3 capas.'
      : `Motor híbrido analizando ${pairs} ${pairs === 1 ? 'par' : 'pares'} (Guías locales → RxNorm NIH → OpenFDA SPL).`;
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

function renderCapa1AlertCard(alert) {
  if (alert.isDuplication) {
    return `
      <article class="interaction-card severity-moderada">
        <div class="interaction-head">
          <div>
            <div class="interaction-pair-title">${escapeHtml(alert.nombre)}</div>
            <div class="meta-hint">${escapeHtml(alert.motivo)}</div>
          </div>
          <div class="interaction-badges">
            <span class="status-badge badge-sev-moderada">Duplicidad Terapéutica</span>
            <span class="badge-layer">Capa 1 · Guía Clínica Local</span>
          </div>
        </div>
        <div class="interaction-detail-box conducta-box">
          <span class="interaction-detail-label">Advertencia Clínica</span>
          <div>${escapeHtml(alert.mensaje)}</div>
        </div>
      </article>
    `;
  }

  const sevLabels = {
    contraindicada: 'Contraindicada',
    mayor: 'Mayor',
    moderada: 'Moderada'
  };
  const sev = ['contraindicada', 'mayor', 'moderada'].includes(alert.severidad) ? alert.severidad : 'moderada';
  const sevLabel = sevLabels[sev];
  const drugsHtml = alert.involvedDrugs.map((d) => `
    <span class="involved-pill">${escapeHtml(d.nombre)}</span>
  `).join('');

  const optionalNote = alert.hasOptionalRule && !alert.hasOptionalC
    ? '<div class="meta-hint">Asociación de alto riesgo renal (IECA/ARA-II + AINE); riesgo extremo si se suma un diurético (Triple Whammy completo).</div>'
    : '';

  return `
    <article class="interaction-card severity-${sev}">
      <div class="interaction-head">
        <div>
          <div class="interaction-pair-title">${escapeHtml(alert.nombre)}</div>
          ${optionalNote}
        </div>
        <div class="interaction-badges">
          <span class="status-badge badge-sev-${sev}">${escapeHtml(sevLabel)}</span>
          <span class="badge-layer">Capa 1 · Guía Clínica Local</span>
        </div>
      </div>

      <div class="involved-drugs-row">
        <span class="meta-hint">Fármacos involucrados:</span>
        ${drugsHtml}
      </div>

      <div class="interaction-detail-grid">
        <div class="interaction-detail-box">
          <span class="interaction-detail-label">Mecanismo</span>
          <div>${escapeHtml(alert.mecanismo)}</div>
        </div>
        <div class="interaction-detail-box conducta-box">
          <span class="interaction-detail-label">Conducta Clínica</span>
          <div>${escapeHtml(alert.conducta)}</div>
        </div>
      </div>
    </article>
  `;
}

function renderRxNormClassesBar(drugs, rxResultsMap) {
  const chips = [];
  for (const d of drugs) {
    const info = rxResultsMap.get(normalizeText(d.generic_en));
    if (info?.classes?.length) {
      const topClasses = info.classes.slice(0, 3).map((c) => c.name).join(' · ');
      chips.push(`
        <span class="rxnorm-drug-chip">
          <strong>${escapeHtml(d.nombre)}:</strong> ${escapeHtml(topClasses)}
        </span>
      `);
    }
  }
  if (chips.length === 0) return '';
  return `
    <div class="rxnorm-classes-bar">
      <strong>Capa 2 · Clases farmacológicas RxNorm (NIH / FDASPL)</strong>
      <div class="rxnorm-classes-list">${chips.join('')}</div>
    </div>
  `;
}

function formatExcerptHtml(m, uiState = { expanded: false, showEn: false }) {
  const hasEs = Boolean(m.extracto_es);
  const fullEn = m.extracto_en || m.excerpt || '';
  const fullEs = m.extracto_es || '';
  const useEn = uiState.showEn || !hasEs;
  const activeFull = useEn ? fullEn : fullEs;

  const { preview, isTruncated } = getPreviewRespectingSentence(activeFull, 1200);
  const displayedText = uiState.expanded ? activeFull : preview;
  const highlightCandidates = [m.matched_term, m.target_nombre].filter(Boolean);

  const matchVia = m.match_type === 'rxnorm_class'
    ? `Clase RxNorm: <strong>${escapeHtml(m.matched_term)}</strong>`
    : `Genérico: <strong>${escapeHtml(m.matched_term)}</strong>`;
  const langTag = useEn
    ? '<span class="excerpt-lang-tag">EN (FDA)</span>'
    : '<span class="excerpt-lang-tag es">ES (Traducido)</span>';

  const expandBtn = isTruncated
    ? `<button type="button" class="excerpt-link-btn" data-toggle-expand="1">${uiState.expanded ? 'Mostrar menos' : 'Mostrar sección completa'}</button>`
    : '';
  const langBtn = (hasEs && fullEn)
    ? `<button type="button" class="excerpt-link-btn" data-toggle-lang="1">${useEn ? 'Ver traducción al español' : 'Ver original en inglés'}</button>`
    : '';

  return `
    <div class="excerpt-header">
      <div class="meta-hint">Fuente ficha OpenFDA <code>${escapeHtml(m.source)}</code> · Coincidencia por ${matchVia}</div>
      ${langTag}
    </div>
    <div class="excerpt-body">${highlightTermHtml(displayedText, highlightCandidates)}</div>
    ${(expandBtn || langBtn) ? `<div class="excerpt-actions">${expandBtn}${langBtn}</div>` : ''}
  `;
}

function renderInteractionCard(res) {
  const title = `${escapeHtml(res.drugA.nombre)} + ${escapeHtml(res.drugB.nombre)}`;
  const sub = `${escapeHtml(res.drugA.generic_en)} ↔ ${escapeHtml(res.drugB.generic_en)}`;

  if (res.status === 'offline') {
    return `
      <article class="interaction-card status-offline">
        <div class="interaction-head">
          <div>
            <div class="interaction-pair-title">${title}</div>
            <div class="meta-hint">${sub}</div>
          </div>
          <div class="interaction-badges">
            <span class="status-badge badge-warning">Capa 3 Offline / Sin red</span>
          </div>
        </div>
        <p class="clinical-disclaimer">No hay conexión para consultar RxNorm/OpenFDA y este par no tiene alerta en caché local. Las reglas clínicas locales (Capa 1) sí están activas.</p>
      </article>
    `;
  }

  const cacheBadge = res.fromCache
    ? '<span class="status-badge badge-cache">Caché OpenFDA (offline)</span>'
    : '<span class="badge-layer">Capa 3 · OpenFDA + RxNorm</span>';

  const recheckBtn = `<button type="button" class="btn btn-ghost btn-sm" data-recheck-pair="${escapeHtml(res.pairKey)}">Re-consultar</button>`;

  const excerptsHtml = (res.matches || []).map((m, idx) => `
    <div class="interaction-excerpt" data-pair-key="${escapeHtml(res.pairKey)}" data-match-idx="${idx}" data-expanded="0" data-show-en="0">
      ${formatExcerptHtml(m, { expanded: false, showEn: false })}
    </div>
  `).join('');

  return `
    <article class="interaction-card status-detected severity-mayor">
      <div class="interaction-head">
        <div>
          <div class="interaction-pair-title">⚠ ${title}</div>
          <div class="meta-hint">${sub}</div>
        </div>
        <div class="interaction-badges">
          <span class="status-badge badge-danger">Mención en Ficha OpenFDA</span>
          ${cacheBadge}
          ${recheckBtn}
        </div>
      </div>
      ${excerptsHtml}
      <p class="clinical-disclaimer">Evalúa significancia clínica, ajuste de dosis o monitoreo según contexto del paciente.</p>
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
        Agrega 2 o más fármacos arriba para ejecutar automáticamente el análisis en cascada (Guías locales → RxNorm NIH → OpenFDA SPL).
      </div>
    `;
    return;
  }

  const runId = ++state.interactionRunId;

  // CAPA 1: Evaluación instantánea offline con window.INTERACCIONES_CLINICAS
  const { alerts: capa1Alerts, coveredPairs } = evaluateLocalRules(drugs);

  // Determinar pares no cubiertos por Capa 1 para Capa 2 + Capa 3
  const remainingPairs = [];
  for (let i = 0; i < drugs.length; i++) {
    for (let j = i + 1; j < drugs.length; j++) {
      const pairKey = makePairKey(drugs[i].id, drugs[j].id);
      if (!coveredPairs.has(pairKey)) {
        remainingPairs.push({
          pairKey,
          drugA: drugs[i],
          drugB: drugs[j]
        });
      }
    }
  }

  const paintCascade = ({ rxMap = new Map(), capa3Items = [], isLoading = false }) => {
    const parts = [];

    // Mostrar clases RxNorm si hay datos de Capa 2
    const rxBarHtml = renderRxNormClassesBar(drugs, rxMap);
    if (rxBarHtml) parts.push(rxBarHtml);

    // 1) Alertas Capa 1
    parts.push(...capa1Alerts.map(renderCapa1AlertCard));

    // 2) Alertas positivas Capa 3 (OpenFDA + RxNorm / Caché)
    const positiveCapa3 = capa3Items.filter((r) => r.status === 'detected');
    parts.push(...positiveCapa3.map(renderInteractionCard));

    // 3) Indicador de carga para Capa 2/3 si aún consulta en red
    if (isLoading && remainingPairs.length > 0) {
      parts.push(`
        <article class="interaction-card status-loading">
          <div class="interaction-head">
            <div>
              <div class="interaction-pair-title">Consultando RxNorm (NIH) y OpenFDA SPL...</div>
              <div class="meta-hint">Analizando ${remainingPairs.length} ${remainingPairs.length === 1 ? 'par restante' : 'pares restantes'} por nombre genérico y clase terapéutica.</div>
            </div>
            <span class="status-badge badge-cache">Capas 2 y 3 en curso</span>
          </div>
        </article>
      `);
    }

    // 4) Pares sin conexión cuando no estaban en caché
    if (!isLoading) {
      const offlineItems = capa3Items.filter((r) => r.status === 'offline');
      parts.push(...offlineItems.map(renderInteractionCard));

      // Si no hay alertas en Capa 1 ni en Capa 3 (y no quedó todo bloqueado offline)
      if (capa1Alerts.length === 0 && positiveCapa3.length === 0 && offlineItems.length === 0) {
        parts.push(`
          <article class="interaction-card status-none">
            <div class="interaction-head">
              <div>
                <div class="interaction-pair-title">✓ Sin interacciones mayores detectadas</div>
                <div class="meta-hint">${drugs.map((d) => escapeHtml(d.nombre)).join(' + ')}</div>
              </div>
              <span class="status-badge badge-success">Capas 1, 2 y 3 verificadas</span>
            </div>
            <p class="clinical-disclaimer">No se detectaron interacciones mayores en las guías locales ni en OpenFDA/RxNorm. Confirmar siempre según función renal, hepática y antecedentes del paciente.</p>
          </article>
        `);
      }
    }

    resultsEl.innerHTML = parts.join('');

    const itemByPair = new Map(capa3Items.map((it) => [it.pairKey, it]));

    resultsEl.querySelectorAll('[data-recheck-pair]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.recheckPair;
        delete state.data.interacciones_cache[key];
        state.fdaLabelMemCache.clear();
        state.rxNormMemCache.clear();
        state.translationMemCache.clear();
        saveLocalState(null);
        runAllPairsInteractionCheck();
      });
    });

    const wireExcerptButtons = (box) => {
      const pairKey = box.dataset.pairKey;
      const idx = Number(box.dataset.matchIdx);
      const item = itemByPair.get(pairKey) || state.data.interacciones_cache[pairKey];
      const matchObj = item?.matches?.[idx];
      if (!matchObj) return;

      box.querySelector('[data-toggle-expand]')?.addEventListener('click', () => {
        const expanded = box.dataset.expanded === '1' ? false : true;
        box.dataset.expanded = expanded ? '1' : '0';
        const showEn = box.dataset.showEn === '1';
        box.innerHTML = formatExcerptHtml(matchObj, { expanded, showEn });
        wireExcerptButtons(box);
      });

      box.querySelector('[data-toggle-lang]')?.addEventListener('click', () => {
        const showEn = box.dataset.showEn === '1' ? false : true;
        box.dataset.showEn = showEn ? '1' : '0';
        const expanded = box.dataset.expanded === '1';
        box.innerHTML = formatExcerptHtml(matchObj, { expanded, showEn });
        wireExcerptButtons(box);
      });
    };

    resultsEl.querySelectorAll('.interaction-excerpt[data-pair-key]').forEach(wireExcerptButtons);
  };

  // Pintado inmediato (Capa 1 + caché Capa 3 válido con traducción)
  const initialCached = remainingPairs
    .map((p) => {
      const c = state.data.interacciones_cache[p.pairKey];
      return isValidTranslatedCacheEntry(c) ? { ...c, layer: 3, pairKey: p.pairKey, fromCache: true } : null;
    })
    .filter(Boolean);

  if (remainingPairs.length === 0) {
    paintCascade({ capa3Items: [], isLoading: false });
    return;
  }

  paintCascade({ capa3Items: initialCached, isLoading: true });

  // CAPA 2: Obtener clases terapéuticas RxNorm NIH en paralelo para todos los fármacos
  const rxMap = new Map();
  await Promise.all(
    drugs.map(async (d) => {
      const info = await fetchRxNormClasses(d.generic_en);
      rxMap.set(normalizeText(d.generic_en), info);
    })
  );

  if (runId !== state.interactionRunId) return;

  // CAPA 3: Consultar OpenFDA SPL enriquecido con clases RxNorm para pares no cubiertos por Capa 1
  const resolvedCapa3 = await Promise.all(
    remainingPairs.map((p) => {
      const rxA = rxMap.get(normalizeText(p.drugA.generic_en));
      const rxB = rxMap.get(normalizeText(p.drugB.generic_en));
      return checkPairWithOpenFdaEnriched(p.drugA, p.drugB, rxA, rxB);
    })
  );

  if (runId !== state.interactionRunId) return;
  paintCascade({ rxMap, capa3Items: resolvedCapa3, isLoading: false });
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

const FEATURED_TEMPLATE_CHIPS = [
  'Urgencia Adulto',
  'Pediatría',
  'Dermatología',
  'Controles APS',
  'Salud Mental',
  'Ginecología y Obstetricia',
  'Respiratorio / ERA',
  'Hospitalizado',
  'Documentos / Certificados'
];

const ADULT_URGENCY_SUBCATS = new Set([
  'Urgencia Adulto',
  'Respiratorio',
  'Urología / Nefrología',
  'Gastrointestinal',
  'Traumatología',
  'ORL',
  'Oftalmología',
  'Dermatología / Infeccioso'
]);

function templateMatchesCategory(tpl, cat) {
  if (!cat || cat === 'ALL') return true;
  if (tpl.categoria === cat) return true;
  if (cat === 'Urgencia Adulto') {
    return ADULT_URGENCY_SUBCATS.has(tpl.categoria) && !normalizeText(tpl.titulo).includes('pediatric');
  }
  if (cat === 'Pediatría') {
    return tpl.categoria === 'Pediatría' ||
      tpl.categoria === 'Urgencia Pediátrica' ||
      tpl.categoria === 'Control Niño Sano' ||
      normalizeText(tpl.titulo).includes('pediatric') ||
      normalizeText(tpl.titulo).includes('nino sano') ||
      normalizeText(tpl.titulo).includes('adolescente');
  }
  if (cat === 'Dermatología') {
    return tpl.categoria === 'Dermatología' ||
      tpl.categoria === 'Dermatología / Infeccioso' ||
      normalizeText(tpl.titulo).includes('dermatolog');
  }
  return false;
}

function renderTemplateChips() {
  const bar = document.getElementById('templateChipsBar');
  if (!bar) return;

  const existingCats = [...new Set(state.data.anamnesis.map((t) => t.categoria).filter(Boolean))];
  const extraCats = existingCats.filter((c) => !FEATURED_TEMPLATE_CHIPS.includes(c));
  const chips = [
    { id: 'ALL', label: 'Todas' },
    ...FEATURED_TEMPLATE_CHIPS.map((c) => ({ id: c, label: c })),
    ...extraCats.map((c) => ({ id: c, label: c }))
  ];

  bar.innerHTML = chips.map((ch) => `
    <button type="button"
      class="chip-btn ${state.templateCategory === ch.id ? 'active' : ''}"
      data-tpl-cat="${escapeHtml(ch.id)}">
      ${escapeHtml(ch.label)}
    </button>
  `).join('');

  bar.querySelectorAll('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.tplCat;
      if (cat === 'ALL') {
        state.templateCategory = state.templateCategory === 'ALL' ? null : 'ALL';
      } else {
        state.templateCategory = state.templateCategory === cat ? null : cat;
      }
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
    if (!templateMatchesCategory(tpl, state.templateCategory)) {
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

function extractQuickFillLabel(texto, matchIndex, inner) {
  const lineStart = texto.lastIndexOf('\n', matchIndex - 1) + 1;

  // Solo el texto de ESA misma línea antes del corchete actual
  let beforeInLine = texto.slice(lineStart, matchIndex);

  // Si hay varios campos en la misma línea separados por "|" o ";", quedarse solo con el último segmento
  if (beforeInLine.includes('|')) {
    beforeInLine = beforeInLine.split('|').pop();
  } else if (beforeInLine.includes(';')) {
    beforeInLine = beforeInLine.split(';').pop();
  }

  // Si contiene otro [...] previo en la misma línea, eliminar corchetes previos o cortar desde el último "(" / "]"
  if (beforeInLine.includes('[')) {
    const afterPrev = beforeInLine.slice(beforeInLine.lastIndexOf(']') + 1);
    if (afterPrev.includes('(')) {
      beforeInLine = afterPrev.slice(afterPrev.lastIndexOf('(') + 1);
    } else if (afterPrev.replace(/[\s/().,-]+/g, '').length > 0) {
      beforeInLine = afterPrev;
    } else {
      beforeInLine = beforeInLine.replace(/\[[^\]]*\]/g, ' ');
    }
  }

  // Limpiar guiones de lista, viñetas y espacios extras al inicio/final (SIN cortar palabras con .slice())
  const label = beforeInLine
    .replace(/^\s*[-•*]\s*/, '')
    .replace(/^\s*[:.,()]\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();

  return label || inner || 'Campo';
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
    const inner = match[1].trim();
    const label = extractQuickFillLabel(text, start, inner);
    tokens.push({
      index: idx++,
      start,
      end,
      raw: match[0],
      inner,
      label,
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
      <label class="quickfill-context" for="quickfillInput-${tok.index}">${escapeHtml(tok.label)}</label>
      <input type="text" id="quickfillInput-${tok.index}" class="quickfill-input" data-tok-idx="${tok.index}"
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
    state.rxNormMemCache.clear();
    state.translationMemCache.clear();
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
      ensureExtraAnamnesisTemplates();
      saveLocalState(false);
      setTopbarSyncStatus('synced', `✓ ${remote.farmacos.length} fármacos cargados`, 4500);
      renderVademecum();
      renderPolyQuickChips();
      renderTemplates();
      renderProtocols();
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
   MÓDULO 4: Protocolos Clínicos y Escalamiento por Patología
   ========================================================================== */

function findDrugInVademecum(drugId, labelHint = '') {
  const byId = state.data.farmacos.find((d) => d.id === drugId);
  if (byId) return byId;

  const normId = normalizeText(drugId).replace(/-/g, ' ');
  const normHint = normalizeText(labelHint);
  return state.data.farmacos.find((d) => {
    const pNorm = normalizeText(d.principio_activo);
    const gNorm = normalizeText(d.generic_en);
    return pNorm === normHint || gNorm === normId || (normHint.length >= 4 && pNorm.includes(normHint));
  }) || null;
}

function jumpToDrugInVademecum(drugId, labelHint = '') {
  const drug = findDrugInVademecum(drugId, labelHint);
  state.drugAgeFilter = 'ALL';
  state.drugActiveChip = null;
  state.drugQuery = drug ? drug.principio_activo : (labelHint || drugId);

  const inp = document.getElementById('drugSearchInput');
  if (inp) inp.value = state.drugQuery;
  document.getElementById('clearDrugSearchBtn')?.classList.toggle('hidden', !state.drugQuery);

  let targetId = drug ? drug.id : null;
  if (!targetId) {
    const matches = filterDrugs();
    if (matches.length > 0) targetId = matches[0].id;
  }

  if (targetId) {
    state.expandedDrugIds.add(targetId);
    state.highlightedDrugId = targetId;
  } else {
    state.highlightedDrugId = null;
  }

  switchTab('vademecum');
  renderVademecum();

  if (targetId) {
    requestAnimationFrame(() => {
      const card = document.querySelector(`[data-drug-card="${CSS.escape(targetId)}"]`);
      card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
}

function openDrugDetailModal(drugId, labelHint = '') {
  const drug = findDrugInVademecum(drugId, labelHint);
  if (!drug) {
    // Si el fármaco aún no existe en el data.json local, redirigir al buscador de Vademécum
    showToast(`"${labelHint || drugId}" no está en el data.json local actual; buscando en Vademécum...`, 'info');
    jumpToDrugInVademecum(drugId, labelHint);
    return;
  }

  state.detailDrugId = drug.id;
  document.getElementById('drugDetailTitle').textContent = drug.principio_activo;
  document.getElementById('drugDetailSubtitle').textContent = `${drug.categoria}${drug.generic_en ? ` · ${drug.generic_en}` : ''}`;

  const bodyEl = document.getElementById('drugDetailBody');
  if (bodyEl) {
    const tags = (drug.patologias || []).map((p) => `<span class="path-tag">${escapeHtml(p)}</span>`).join('');
    bodyEl.innerHTML = `
      ${tags ? `<div class="pathologies-list">${tags}</div>` : ''}
      <div class="drug-info-list">
        ${drug.indicaciones ? `
          <div class="info-block">
            <span class="info-block-label">Indicaciones</span>
            <span>${escapeHtml(drug.indicaciones)}</span>
          </div>` : ''}
        ${buildDrugDoseBlocksHtml(drug, { highlightPed: false })}
        ${drug.observaciones ? `
          <div class="info-block obs-block">
            <span class="info-block-label">Observaciones Clínicas</span>
            <span>${escapeHtml(drug.observaciones)}</span>
          </div>` : ''}
      </div>
    `;
    bodyEl.querySelectorAll('[data-open-calc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal('drugDetailModal');
        openPedCalcModal(btn.dataset.openCalc);
      });
    });
  }

  const hasCalc = Boolean(drug.calc_pediatrica);
  const calcBtn = document.getElementById('drugDetailCalcBtn');
  if (calcBtn) {
    calcBtn.classList.toggle('hidden', !hasCalc);
  }

  openModal('drugDetailModal');
}

const PROTOCOL_AREA_FILTERS = [
  { key: 'ALL', label: 'Todos', pattern: null },
  { key: 'Cardiovascular / PSCV', label: 'Cardiovascular / PSCV', pattern: /cardiovascular|pscv|hipertens|coronari|insuficiencia cardiaca|dislipidemia/i },
  { key: 'Endocrino / Metabólico', label: 'Endocrino / Metabólico', pattern: /endocrin|metabolic|diabetes|hipotiroid|anemia|gota|hiperuricemia/i },
  { key: 'Gastroenterología', label: 'Gastroenterología', pattern: /gastro|helicobacter|dispepsia|erge|sangrado gi|hemorragia digestiva|intestino irritable|gastroenteritis/i },
  { key: 'Respiratorio', label: 'Respiratorio', pattern: /respiratorio|neumon|asma|epoc|laringitis|orl/i },
  { key: 'Infectología / ITS', label: 'Infectología / ITS', pattern: /infecc|infectolog|its|itu|piel|helicobacter|gastroenteritis|neumon|orl/i },
  { key: 'Nefrología / Urología', label: 'Nefrología / Urología', pattern: /nefro|urolog|renal|erc|itu/i },
  { key: 'Neurología / Salud Mental', label: 'Neurología / Salud Mental', pattern: /neurolog|salud mental|acv|migran|cefalea|depres|ansios|lumbago/i },
  { key: 'Pediatría', label: 'Pediatría', pattern: /pediatr|laringitis|crup/i },
  { key: 'Urgencia APS', label: 'Urgencia APS', pattern: /urgencia|crisis asmatica|crisis hipertensiva|sca|iam|acv|anafilaxia|hipoglicemia|hemorragia digestiva|laringitis/i },
  { key: 'Reumatología / Piel', label: 'Reumatología / Piel', pattern: /reumatolog|artrosis|gota|lumbago|dermatolog|piel|escabiosis/i }
];

function getProtocolSpecialties() {
  return PROTOCOL_AREA_FILTERS;
}

function renderProtocolChips() {
  const bar = document.getElementById('protocolChipsBar');
  if (!bar) return;
  const areas = getProtocolSpecialties();

  bar.innerHTML = areas.map((area) => `
    <button type="button"
      class="chip-btn ${state.protocolSpecialty === area.key ? 'active' : ''}"
      data-proto-sp="${escapeHtml(area.key)}">
      ${escapeHtml(area.label)}
    </button>
  `).join('');

  bar.querySelectorAll('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sp = btn.dataset.protoSp;
      state.protocolSpecialty = state.protocolSpecialty === sp && sp !== 'ALL' ? 'ALL' : sp;
      renderProtocols();
    });
  });
}

function getFilteredProtocols() {
  const protocols = Array.isArray(window.PROTOCOLOS_CLINICOS) ? window.PROTOCOLOS_CLINICOS : [];
  const qNorm = normalizeText(state.protocolQuery);
  const tokens = qNorm ? qNorm.split(/\s+/).filter(Boolean) : [];
  const activeArea = PROTOCOL_AREA_FILTERS.find((a) => a.key === state.protocolSpecialty);

  return protocols.filter((p) => {
    if (activeArea && activeArea.pattern) {
      const areaTarget = normalizeText(`${p.especialidad || ''} ${p.titulo || ''}`);
      if (!activeArea.pattern.test(areaTarget)) return false;
    }
    if (tokens.length > 0) {
      const escText = (p.escalones || []).map((e) => `${e.nivel} ${e.primera_linea} ${e.alternativa_alergia} ${e.notas}`).join(' ');
      const haystack = normalizeText(`${p.titulo} ${p.especialidad} ${p.criterios_estratificacion} ${escText} ${p.signos_alarma}`);
      return tokens.every((t) => haystack.includes(t));
    }
    return true;
  });
}

function updateToggleAllProtocolsButton(filtered) {
  const toggleBtn = document.getElementById('toggleAllProtocolsBtn');
  if (!toggleBtn) return;
  if (!Array.isArray(filtered) || filtered.length === 0) {
    toggleBtn.classList.add('hidden');
    return;
  }
  toggleBtn.classList.remove('hidden');
  const allOpen = filtered.every((p) => state.expandedProtocolIds.has(p.id));
  toggleBtn.textContent = allOpen ? 'Colapsar todo' : 'Expandir todo';
  toggleBtn.classList.toggle('active', allOpen);
}

function toggleProtocolAccordionCard(cardEl, protocolId, filteredList) {
  if (!cardEl) return;
  const collapseEl = cardEl.querySelector('.accordion-collapse');
  const headerEl = cardEl.querySelector('.protocol-header');
  const chevronEl = cardEl.querySelector('.accordion-chevron');
  const willOpen = !state.expandedProtocolIds.has(protocolId);

  if (willOpen) {
    state.expandedProtocolIds.add(protocolId);
  } else {
    state.expandedProtocolIds.delete(protocolId);
  }

  cardEl.classList.toggle('is-expanded', willOpen);
  collapseEl?.classList.toggle('is-open', willOpen);
  headerEl?.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  if (chevronEl) chevronEl.textContent = willOpen ? '▾' : '▸';
  updateToggleAllProtocolsButton(filteredList);
}

function renderProtocols() {
  renderProtocolChips();
  const grid = document.getElementById('protocolGrid');
  const countEl = document.getElementById('protocolCountText');
  if (!grid) return;

  const protocols = Array.isArray(window.PROTOCOLOS_CLINICOS) ? window.PROTOCOLOS_CLINICOS : [];
  const filtered = getFilteredProtocols();
  updateToggleAllProtocolsButton(filtered);

  if (countEl) {
    countEl.textContent = `Mostrando ${filtered.length} de ${protocols.length} protocolos clínicos`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-state">No se encontraron protocolos con esa búsqueda o especialidad.</div>';
    return;
  }

  grid.innerHTML = filtered.map((p) => {
    const isExpanded = state.expandedProtocolIds.has(p.id);
    const stepCount = (p.escalones || []).length;
    const escalonesHtml = (p.escalones || []).map((esc, idx) => {
      const isHigh = /grave|sever|uci|emergencia|hospitaliz/i.test(esc.nivel || '');
      const chipsHtml = (esc.farmacos_ids || []).map((item) => {
        const drugId = typeof item === 'string' ? item : item.id;
        const label = typeof item === 'string' ? item : item.label;
        return `
          <button type="button" class="protocol-drug-chip" data-proto-drug-id="${escapeHtml(drugId)}" data-proto-drug-label="${escapeHtml(label)}" title="Ver dosis y detalles">
            ${escapeHtml(label)}
          </button>
        `;
      }).join('');

      return `
        <div class="escalon-item ${isHigh ? 'escalon-high' : ''}">
          <div class="escalon-header">
            <span class="escalon-num">${idx + 1}</span>
            <span class="escalon-level">${escapeHtml(esc.nivel)}</span>
          </div>
          <div class="escalon-grid">
            <div class="escalon-box">
              <span class="escalon-box-label">Primera Línea</span>
              <div>${escapeHtml(esc.primera_linea)}</div>
            </div>
            <div class="escalon-box">
              <span class="escalon-box-label">Alternativa / Alergia</span>
              <div>${escapeHtml(esc.alternativa_alergia)}</div>
            </div>
          </div>
          ${esc.notas ? `<div class="escalon-notes"><strong>Nota clínica:</strong> ${escapeHtml(esc.notas)}</div>` : ''}
          ${chipsHtml ? `<div class="protocol-drug-chips"><span class="meta-hint">Fármacos:</span>${chipsHtml}</div>` : ''}
        </div>
      `;
    }).join('');

    return `
      <article class="protocol-card ${isExpanded ? 'is-expanded' : ''}" data-protocol-card="${escapeHtml(p.id)}">
        <div class="protocol-header accordion-trigger" role="button" tabindex="0" aria-expanded="${isExpanded}">
          <h2>${escapeHtml(p.titulo)}</h2>
          <div class="protocol-header-meta">
            <span class="badge-cat">${escapeHtml(p.especialidad)}</span>
            <span class="badge-steps">${stepCount} ${stepCount === 1 ? 'escalón' : 'escalones'}</span>
            <span class="accordion-chevron" aria-hidden="true">${isExpanded ? '▾' : '▸'}</span>
          </div>
        </div>

        <div class="accordion-collapse ${isExpanded ? 'is-open' : ''}">
          <div class="accordion-collapse-inner">
            ${p.criterios_estratificacion ? `
              <div class="protocol-criteria">
                <strong>Estratificación:</strong> ${escapeHtml(p.criterios_estratificacion)}
              </div>
            ` : ''}

            <div class="escalones-list">${escalonesHtml}</div>

            ${p.signos_alarma ? `
              <div class="protocol-alarm-box">
                <strong>Signos de alarma / Derivación urgente:</strong> ${escapeHtml(p.signos_alarma)}
              </div>
            ` : ''}
          </div>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.protocol-card').forEach((cardEl) => {
    const protocolId = cardEl.dataset.protocolCard;
    const headerEl = cardEl.querySelector('.protocol-header');
    headerEl?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      toggleProtocolAccordionCard(cardEl, protocolId, filtered);
    });
    headerEl?.addEventListener('keydown', (e) => {
      if (e.target.closest('button')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleProtocolAccordionCard(cardEl, protocolId, filtered);
      }
    });
  });

  grid.querySelectorAll('[data-proto-drug-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openDrugDetailModal(btn.dataset.protoDrugId, btn.dataset.protoDrugLabel);
    });
  });
}

function initProtocolsModule() {
  const searchInp = document.getElementById('protocolSearchInput');
  const clearBtn = document.getElementById('clearProtocolSearchBtn');

  searchInp?.addEventListener('input', () => {
    state.protocolQuery = searchInp.value;
    clearBtn?.classList.toggle('hidden', !searchInp.value);
    renderProtocols();
  });

  clearBtn?.addEventListener('click', () => {
    state.protocolQuery = '';
    searchInp.value = '';
    clearBtn.classList.add('hidden');
    searchInp.focus();
    renderProtocols();
  });

  document.getElementById('toggleAllProtocolsBtn')?.addEventListener('click', () => {
    const filtered = getFilteredProtocols();
    if (!filtered.length) return;
    const allOpen = filtered.every((p) => state.expandedProtocolIds.has(p.id));
    if (allOpen) {
      filtered.forEach((p) => state.expandedProtocolIds.delete(p.id));
    } else {
      filtered.forEach((p) => state.expandedProtocolIds.add(p.id));
    }
    renderProtocols();
  });

  document.getElementById('drugDetailJumpBtn')?.addEventListener('click', () => {
    if (!state.detailDrugId) return;
    const targetId = state.detailDrugId;
    closeModal('drugDetailModal');
    jumpToDrugInVademecum(targetId);
  });

  document.getElementById('drugDetailCalcBtn')?.addEventListener('click', () => {
    if (!state.detailDrugId) return;
    closeModal('drugDetailModal');
    openPedCalcModal(state.detailDrugId);
  });

  document.getElementById('drugDetailSendPolyBtn')?.addEventListener('click', () => {
    const drug = state.data.farmacos.find((d) => d.id === state.detailDrugId);
    if (!drug) return;
    addPolyDrug({
      id: drug.id,
      nombre: drug.principio_activo,
      generic_en: drug.generic_en || normalizeText(drug.principio_activo)
    });
    closeModal('drugDetailModal');
    switchTab('interacciones');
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
  initProtocolsModule();
  initSettingsModule();

  renderVademecum();
  renderTemplates();
  renderProtocols();
}

bootstrap();
