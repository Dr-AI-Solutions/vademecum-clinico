/* ==========================================================================
   Reglas Clínicas Curadas de Interacciones Farmacológicas (Capa 1 Offline)
   Categorías de severidad: 'contraindicada' | 'mayor' | 'moderada'
   ========================================================================== */

(function (global) {
  'use strict';

  const INTERACCIONES_CLINICAS = [
    {
      id: 'triple-whammy',
      nombre: 'Triple Whammy (Falla Renal Aguda)',
      severidad: 'contraindicada',
      grupoA: [
        'enalapril', 'captopril', 'ramipril', 'lisinopril', 'perindopril',
        'losartan', 'valsartan', 'irbesartan', 'candesartan', 'telmisartan', 'olmesartan',
        'sacubitril valsartan'
      ],
      grupoB: [
        'ibuprofen', 'ketoprofen', 'naproxen', 'diclofenac', 'celecoxib',
        'meloxicam', 'ketorolac', 'aspirin', 'piroxicam', 'indomethacin', 'etoricoxib'
      ],
      grupoC_opcional: [
        'furosemide', 'hydrochlorothiazide', 'spironolactone',
        'chlorthalidone', 'indapamide', 'torsemide'
      ],
      mecanismo: 'Vasoconstricción de la arteriola aferente (AINE) sumada a vasodilatación de la arteriola eferente (IECA/ARA-II/ARNI) y depleción de volumen (diurético), colapsando la presión de filtración glomerular.',
      conducta: 'Evitar esta combinación (especialmente si coexisten los 3 grupos). Suspender el AINE, sustituir por paracetamol o analgesia no nefrotóxica y controlar creatinina y electrolitos plasmáticos en 48-72 horas.'
    },
    {
      id: 'hiperkalemia-severa',
      nombre: 'Hiperkalemia Severa',
      severidad: 'mayor',
      grupoA: [
        'enalapril', 'captopril', 'ramipril', 'lisinopril',
        'losartan', 'valsartan', 'irbesartan', 'candesartan', 'telmisartan',
        'sacubitril valsartan', 'spironolactone', 'eplerenone'
      ],
      grupoB: [
        'spironolactone', 'eplerenone', 'potassium chloride',
        'sulfamethoxazole trimethoprim', 'trimethoprim sulfamethoxazole',
        'amiloride', 'triamterene'
      ],
      mecanismo: 'Efecto aditivo de retención renal de potasio por bloqueo del eje renina-angiotensina-aldosterona, antagonismo de aldosterona o bloqueo de canales epiteliales de sodio (ENaC por trimetoprim).',
      conducta: 'Evitar asociación rutinaria en ERC o adultos mayores. Si es indispensable, monitorizar potasio sérico y función renal a los 3-7 días y solicitar ECG ante sospecha de hiperkalemia.'
    },
    {
      id: 'angioedema-arni-ieca',
      nombre: 'Angioedema Grave por ARNI + IECA',
      severidad: 'contraindicada',
      grupoA: ['sacubitril valsartan', 'sacubitril'],
      grupoB: ['enalapril', 'captopril', 'ramipril', 'lisinopril', 'perindopril'],
      mecanismo: 'Inhibición simultánea de la neprilisina (sacubitril) y de la enzima convertidora de angiotensina (IECA), impidiendo la degradación de bradicinina con alto riesgo de angioedema potencialmente fatal.',
      conducta: 'CONTRAINDICADO. Debe existir un periodo de lavado (washout) estricto de al menos 36 horas entre la última dosis de IECA y el inicio de sacubitril/valsartán (y viceversa).'
    },
    {
      id: 'prolongacion-qtc',
      nombre: 'Prolongación del Intervalo QTc / Torsades de Pointes',
      severidad: 'mayor',
      grupoA: [
        'amiodarone', 'haloperidol', 'clarithromycin', 'azithromycin', 'erythromycin',
        'ciprofloxacin', 'levofloxacin', 'moxifloxacin', 'ondansetron', 'domperidone',
        'fluconazole', 'escitalopram', 'citalopram', 'quetiapine', 'risperidone', 'chlorpromazine'
      ],
      grupoB: [
        'amiodarone', 'haloperidol', 'clarithromycin', 'azithromycin', 'erythromycin',
        'ciprofloxacin', 'levofloxacin', 'moxifloxacin', 'ondansetron', 'domperidone',
        'fluconazole', 'escitalopram', 'citalopram', 'quetiapine', 'risperidone', 'chlorpromazine'
      ],
      mecanismo: 'Bloqueo sinérgico de canales de potasio rectificadores tardíos cardíacos (IKr / hERG), retrasando la repolarización ventricular y favoreciendo arritmias tipo Torsades de Pointes.',
      conducta: 'Evitar combinar fármacos que prolongan el QTc cuando existan alternativas seguras (ej. preferir metoclopramida o cefalosporina si aplica). Si se requiere uso conjunto, realizar ECG basal y corregir hipokalemia/hipomagnesemia.'
    },
    {
      id: 'sindrome-serotoninergico',
      nombre: 'Síndrome Serotoninérgico',
      severidad: 'mayor',
      grupoA: [
        'sertraline', 'fluoxetine', 'escitalopram', 'citalopram', 'paroxetine',
        'venlafaxine', 'duloxetine', 'desvenlafaxine',
        'amitriptyline', 'clomipramine', 'imipramine', 'trazodone', 'mirtazapine'
      ],
      grupoB: [
        'tramadol', 'fentanyl', 'meperidine', 'methadone', 'linezolid',
        'methylene blue', 'sumatriptan', 'lithium', 'lithium carbonate',
        'sertraline', 'fluoxetine', 'escitalopram', 'paroxetine',
        'venlafaxine', 'duloxetine', 'amitriptyline', 'trazodone', 'mirtazapine'
      ],
      mecanismo: 'Exceso sinérgico de serotonina en el sistema nervioso central por inhibición de recaptación sumada a agonismo o liberación presináptica (ej. tramadol, linezolid).',
      conducta: 'Evitar combinar ISRS/IRSN/tricíclicos con tramadol o duplicar antidepresivos serotoninérgicos. Preferir analgésicos no serotoninérgicos y vigilar agitación, diaforesis, hiperreflexia, clonus o fiebre.'
    },
    {
      id: 'hemorragia-digestiva-sistemica',
      nombre: 'Hemorragia Digestiva y Sistémica',
      severidad: 'mayor',
      grupoA: [
        'warfarin', 'acenocoumarol', 'apixaban', 'rivaroxaban',
        'dabigatran', 'edoxaban', 'enoxaparin', 'heparin', 'dalteparin'
      ],
      grupoB: [
        'ibuprofen', 'ketoprofen', 'naproxen', 'diclofenac', 'celecoxib',
        'meloxicam', 'ketorolac', 'aspirin', 'clopidogrel', 'prasugrel', 'ticagrelor'
      ],
      mecanismo: 'Sinergia entre anticoagulación sistémica e inhibición plaquetaria o lesión de la mucosa gástrica por inhibición de prostaglandinas (AINEs), multiplicando el riesgo de sangrado mayor.',
      conducta: 'Evitar AINEs en pacientes anticoagulados (preferir paracetamol). Si se combina anticoagulante con antiagregante por indicación cardiológica formal, asociar gastroprotección con IBP (pantoprazol/omeprazol según caso) y vigilar signos de sangrado.'
    },
    {
      id: 'potenciacion-avk-inr',
      nombre: 'Potenciación de Antivitamina K (Alza de INR)',
      severidad: 'mayor',
      grupoA: ['warfarin', 'acenocoumarol'],
      grupoB: [
        'sulfamethoxazole trimethoprim', 'trimethoprim sulfamethoxazole',
        'metronidazole', 'fluconazole', 'clarithromycin', 'erythromycin',
        'ciprofloxacin', 'amiodarone', 'miconazole', 'voriconazole'
      ],
      mecanismo: 'Inhibición potente del metabolismo hepático CYP2C9/CYP3A4 de los cumarínicos y desplazamiento de proteínas plasmáticas, elevando bruscamente el INR.',
      conducta: 'Preferir antimicrobianos sin interacción sobre CYP2C9 cuando sea posible. Si es imprescindible utilizarlos, reducir empíricamente la dosis de warfarina/acenocumarol (25-50% según fármaco) y controlar INR a los 3-5 días.'
    },
    {
      id: 'antagonismo-clopidogrel',
      nombre: 'Antagonismo de Clopidogrel (Pérdida de Efecto Antiagregante)',
      severidad: 'mayor',
      grupoA: ['clopidogrel'],
      grupoB: ['omeprazole', 'esomeprazole', 'fluconazole', 'fluvoxamine'],
      mecanismo: 'Clopidogrel es un profármaco que requiere bioactivación hepática vía CYP2C19; omeprazol, esomeprazol y fluconazol inhiben CYP2C19, reduciendo la formación del metabolito activo.',
      conducta: 'Suspender omeprazol o esomeprazol y reemplazar por Pantoprazol (mínima inhibición de CYP2C19) o famotidina si se requiere gastroprotección.'
    },
    {
      id: 'toxicidad-litio',
      nombre: 'Intoxicación por Litio',
      severidad: 'mayor',
      grupoA: ['lithium', 'lithium carbonate'],
      grupoB: [
        'ibuprofen', 'ketoprofen', 'naproxen', 'diclofenac', 'celecoxib',
        'meloxicam', 'ketorolac', 'enalapril', 'captopril', 'ramipril', 'lisinopril',
        'losartan', 'valsartan', 'candesartan',
        'hydrochlorothiazide', 'furosemide', 'chlorthalidone', 'metronidazole'
      ],
      mecanismo: 'Disminución de la depuración renal del litio por reducción de la perfusión glomerular (AINEs/IECA/ARA-II) o aumento compensatorio de la reabsorción tubular proximal de sodio y litio (tiazidas/diuréticos).',
      conducta: 'Evitar AINEs y tiazidas en usuarios de litio. Si se requiere iniciar IECA/ARA-II, diurético o metronidazol, controlar litemia y función renal a los 5-7 días y vigilar temblor grueso, ataxia, confusión o diarrea.'
    },
    {
      id: 'riesgo-sjs-net',
      nombre: 'Riesgo de Síndrome de Stevens-Johnson / NET',
      severidad: 'mayor',
      grupoA: ['lamotrigine'],
      grupoB: ['valproic acid', 'divalproex', 'valproate', 'sodium valproate'],
      mecanismo: 'El ácido valproico inhibe la glucuronidación hepática (UGT1A4) de lamotrigina, duplicando su vida media y elevando sus niveles plasmáticos y el riesgo de reacciones cutáneas graves.',
      conducta: 'Reducir la dosis inicial y de mantenimiento de lamotrigina al 50% siguiendo titulación ultra lenta. Instruir consulta inmediata a Urgencias ante cualquier exantema, fiebre o compromiso de mucosas.'
    },
    {
      id: 'rabdomiolisis-estatinas',
      nombre: 'Rabdomiólisis / Miopatía por Estatinas',
      severidad: 'mayor',
      grupoA: ['atorvastatin', 'simvastatin', 'lovastatin'],
      grupoB: [
        'clarithromycin', 'erythromycin', 'fluconazole', 'itraconazole',
        'ketoconazole', 'amiodarone', 'gemfibrozil', 'cyclosporine'
      ],
      mecanismo: 'Inhibición potente del metabolismo CYP3A4 o de transportadores hepáticos (OATP1B1) de la estatina, multiplicando su exposición sistémica y toxicidad muscular.',
      conducta: 'Suspender temporalmente simvastatina/atorvastatina durante cursos cortos de claritromicina/eritromicina o azoles, o cambiar a azitromicina / estatina no metabolizada por CYP3A4 (ej. rosuvastatina o pravastatina). Vigilar mialgias y CK.'
    },
    {
      id: 'toxicidad-digitalica',
      nombre: 'Toxicidad Digitálica (por Hipokalemia o Inhibición P-gp)',
      severidad: 'mayor',
      grupoA: ['digoxin', 'lanatoside c', 'deslanoside'],
      grupoB: [
        'furosemide', 'hydrochlorothiazide', 'chlorthalidone',
        'salbutamol', 'albuterol', 'insulin', 'insulin human',
        'prednisone', 'methylprednisolone', 'hydrocortisone', 'betamethasone', 'dexamethasone',
        'amiodarone', 'verapamil'
      ],
      mecanismo: 'La hipokalemia inducida por diuréticos, beta-2 agonistas, insulina o corticoides sensibiliza la bomba Na+/K+-ATPasa a los digitálicos; amiodarona y verapamilo además reducen su depuración vía P-gp.',
      conducta: 'Monitorizar potasio y magnesio séricos estrechamente (mantener K+ ≥ 4,0 mEq/L). Vigilar náuseas, visión amarillenta o bradicardia/arritmias; con amiodarona/verapamilo reducir digoxina al 50% y medir digoxinemia.'
    },
    {
      id: 'depresion-respiratoria-snc',
      nombre: 'Depresión Respiratoria y del SNC',
      severidad: 'mayor',
      grupoA: [
        'clonazepam', 'diazepam', 'lorazepam', 'alprazolam', 'midazolam',
        'bromazepam', 'zopiclone', 'eszopiclone', 'zolpidem'
      ],
      grupoB: [
        'tramadol', 'morphine', 'fentanyl', 'codeine', 'oxycodone',
        'methadone', 'buprenorphine', 'pregabalin', 'gabapentin',
        'olanzapine', 'chlorpromazine', 'quetiapine', 'haloperidol'
      ],
      mecanismo: 'Depresión sinérgica de los centros respiratorios del tronco encefálico y del nivel de alerta por potenciación gabaérgica combinada con opioides, gabapentinoides o antipsicóticos sedantes.',
      conducta: 'Evitar prescripción concomitante de benzodiacepinas con opioides. Si es clínicamente inevitable, usar las dosis mínimas efectivas por el menor tiempo posible y advertir riesgo de sedación extrema, caídas e hipoventilación.'
    },
    {
      id: 'ergotismo',
      nombre: 'Ergotismo Agudo (Isquemia Periférica y Cerebral)',
      severidad: 'contraindicada',
      grupoA: ['ergotamine', 'dihydroergotamine', 'ergotamine caffeine'],
      grupoB: [
        'clarithromycin', 'erythromycin', 'azithromycin',
        'fluconazole', 'itraconazole', 'ketoconazole', 'voriconazole', 'ritonavir'
      ],
      mecanismo: 'Inhibición severa del metabolismo CYP3A4 de los alcaloides del ergot, provocando niveles tóxicos y vasoespasmo arterial intenso con riesgo de necrosis distal e isquemia miocárdica o cerebral.',
      conducta: 'CONTRAINDICADO. Suspender ergotamina inmediatamente antes de iniciar macrólidos o azoles. Utilizar alternativas analgésicas o antimigrañosas seguras.'
    },
    {
      id: 'hipotension-nitratos-ipde5',
      nombre: 'Hipotensión Refractaria por Nitratos + iPDE5',
      severidad: 'contraindicada',
      grupoA: ['nitroglycerin', 'isosorbide', 'isosorbide dinitrate', 'isosorbide mononitrate'],
      grupoB: ['sildenafil', 'tadalafil', 'vardenafil', 'avanafil'],
      mecanismo: 'Los nitratos aumentan la producción de GMPc y los inhibidores de PDE5 bloquean su degradación, generando vasodilatación masiva e hipotensión severa refractaria a volumen.',
      conducta: 'CONTRAINDICADO. No administrar nitroglicerina ni dinitrato/mononitrato de isosorbide si el paciente utilizó sildenafil/vardenafil en las últimas 24 h o tadalafilo en las últimas 48 h.'
    },
    {
      id: 'nefrotoxicidad-sinergica',
      nombre: 'Nefrotoxicidad Sinérgica',
      severidad: 'moderada',
      grupoA: ['vancomycin'],
      grupoB: [
        'piperacillin tazobactam', 'furosemide', 'gentamicin', 'amikacin',
        'ibuprofen', 'ketoprofen', 'naproxen', 'diclofenac', 'ketorolac', 'meloxicam'
      ],
      mecanismo: 'Lesión tubular renal acumulativa o necrosis tubular aguda por asociación de vancomicina con piperacilina/tazobactam, aminoglucósidos, diuréticos de asa o AINEs.',
      conducta: 'Evaluar alternativa a piperacilina/tazobactam si aplica (ej. cefepime o meropenem según foco), mantener adecuada volemia y controlar creatinina diaria y niveles valle de vancomicina.'
    },
    {
      id: 'quelacion-falla-absorcion',
      nombre: 'Quelación / Falla de Absorción Oral',
      severidad: 'moderada',
      grupoA: [
        'doxycycline', 'tetracycline', 'minocycline',
        'ciprofloxacin', 'levofloxacin', 'moxifloxacin', 'norfloxacin', 'levothyroxine'
      ],
      grupoB: [
        'calcium carbonate', 'ferrous sulfate', 'sucralfate',
        'aluminum hydroxide', 'magnesium hydroxide', 'aluminum magnesium hydroxide', 'omeprazole'
      ],
      mecanismo: 'Formación de complejos quelatos insolubles en el lumen intestinal con cationes divalentes/trivalentes (Ca2+, Fe2+, Al3+, Mg2+) o reducción de acidez gástrica (IBP en levotiroxina), impidiendo la absorción.',
      conducta: 'Espaciar estrictamente las tomas al menos 2 a 4 horas (administrar levotiroxina en ayunas con agua sola, separada 4 horas de hierro, calcio, antiácidos u omeprazol).'
    },
    {
      id: 'bradicardia-bav',
      nombre: 'Bradicardia Severa / Bloqueo Auriculoventricular',
      severidad: 'mayor',
      grupoA: [
        'propranolol', 'atenolol', 'bisoprolol', 'carvedilol',
        'metoprolol', 'nebivolol', 'labetalol'
      ],
      grupoB: ['verapamil', 'diltiazem', 'amiodarone', 'digoxin', 'lanatoside c'],
      mecanismo: 'Efecto cronótropo y dromótropo negativo aditivo sobre el nodo sinusal y el nodo auriculoventricular (betabloqueador + calcioantagonista no dihidropiridínico, amiodarona o digitálico).',
      conducta: 'Evitar combinar betabloqueadores con verapamilo o diltiazem (especialmente por vía EV o en falla cardíaca). Monitorizar frecuencia cardíaca, presión arterial y PR en ECG.'
    }
  ];

  const FAMILIAS_DUPLICIDAD = [
    {
      id: 'dup-aines',
      nombre: 'AINEs (Antiinflamatorios No Esteroidales)',
      miembros: [
        'ibuprofen', 'ketoprofen', 'naproxen', 'diclofenac', 'celecoxib',
        'meloxicam', 'ketorolac', 'piroxicam', 'indomethacin', 'etoricoxib'
      ]
    },
    {
      id: 'dup-sraa',
      nombre: 'Bloqueadores del Eje Renina-Angiotensina (IECA / ARA-II / ARNI)',
      miembros: [
        'enalapril', 'captopril', 'ramipril', 'lisinopril', 'perindopril',
        'losartan', 'valsartan', 'irbesartan', 'candesartan', 'telmisartan',
        'olmesartan', 'sacubitril valsartan'
      ]
    },
    {
      id: 'dup-isrs-irsn',
      nombre: 'Antidepresivos ISRS / IRSN',
      miembros: [
        'sertraline', 'fluoxetine', 'escitalopram', 'citalopram', 'paroxetine',
        'fluvoxamine', 'venlafaxine', 'duloxetine', 'desvenlafaxine'
      ]
    },
    {
      id: 'dup-aminopenicilinas',
      nombre: 'Aminopenicilinas (Betalactámicos)',
      miembros: ['amoxicillin', 'amoxicillin clavulanate', 'ampicillin', 'ampicillin sulbactam']
    },
    {
      id: 'dup-macrolidos',
      nombre: 'Antibióticos Macrólidos',
      miembros: ['azithromycin', 'clarithromycin', 'erythromycin']
    },
    {
      id: 'dup-benzodiacepinas',
      nombre: 'Benzodiacepinas / Hipnóticos Z',
      miembros: [
        'clonazepam', 'diazepam', 'lorazepam', 'alprazolam', 'midazolam',
        'bromazepam', 'zopiclone', 'eszopiclone', 'zolpidem'
      ]
    },
    {
      id: 'dup-corticoides-sistemicos',
      nombre: 'Corticoides Sistémicos',
      miembros: [
        'prednisone', 'prednisolone', 'methylprednisolone',
        'dexamethasone', 'betamethasone', 'hydrocortisone'
      ]
    },
    {
      id: 'dup-ibp',
      nombre: 'Inhibidores de la Bomba de Protones (IBP)',
      miembros: ['omeprazole', 'esomeprazole', 'pantoprazole', 'lansoprazole', 'rabeprazole']
    },
    {
      id: 'dup-estatinas',
      nombre: 'Estatinas (Inhibidores HMG-CoA Reductasa)',
      miembros: ['atorvastatin', 'simvastatin', 'rosuvastatin', 'pravastatin', 'lovastatin']
    },
    {
      id: 'dup-antihistaminicos',
      nombre: 'Antihistamínicos H1',
      miembros: ['desloratadine', 'loratadine', 'cetirizine', 'levocetirizine', 'fexofenadine', 'chlorpheniramine']
    },
    {
      id: 'dup-anticoagulantes',
      nombre: 'Anticoagulantes Sistémicos',
      miembros: ['warfarin', 'acenocoumarol', 'apixaban', 'rivaroxaban', 'dabigatran', 'edoxaban']
    },
    {
      id: 'dup-betabloqueadores',
      nombre: 'Betabloqueadores',
      miembros: ['propranolol', 'atenolol', 'bisoprolol', 'carvedilol', 'metoprolol', 'nebivolol', 'labetalol']
    },
    {
      id: 'dup-calciobloq-dhp',
      nombre: 'Calcioantagonistas Dihidropiridínicos',
      miembros: ['amlodipine', 'nifedipine', 'felodipine', 'lercanidipine']
    }
  ];

  global.INTERACCIONES_CLINICAS = INTERACCIONES_CLINICAS;
  global.FAMILIAS_DUPLICIDAD = FAMILIAS_DUPLICIDAD;
})(window);
