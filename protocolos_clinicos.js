/* ==========================================================================
   Protocolos Clínicos y Escalamiento Terapéutico (APS / Urgencia / Hospitalizado)
   Adaptado a la práctica clínica chilena (Guías MINSAL / SOCHINF / SER / SOCHICAR)
   ========================================================================== */

(function (global) {
  'use strict';

  const PROTOCOLOS_CLINICOS = [
    {
      id: 'nac-adulto',
      titulo: 'Neumonía Adquirida en la Comunidad (NAC) — Adulto',
      especialidad: 'Respiratorio / Adulto',
      criterios_estratificacion: 'Estratificar gravedad con puntaje CURB-65 (Confusión, Urea > 42 mg/dL o BUN > 19, FR ≥ 30 rpm, PAS < 90 o PAD ≤ 60 mmHg, Edad ≥ 65 años) + evaluación de comorbilidades (EPOC, DM2, ERC, IC, uso reciente de antibióticos < 90 días) y SatO2 ambiental.',
      escalones: [
        {
          nivel: 'CURB-65 0–1 pt sin comorbilidades (< 65 años) — Ambulatorio',
          primera_linea: 'Amoxicilina 1 g cada 8 horas VO por 5 a 7 días.',
          alternativa_alergia: 'Azitromicina 500 mg cada 24 horas VO por 5 días o Claritromicina 500 mg cada 12 horas VO por 5-7 días (o Doxiciclina 100 mg c/12 h).',
          farmacos_ids: [
            { id: 'amoxicilina', label: 'Amoxicilina' },
            { id: 'azitromicina', label: 'Azitromicina' },
            { id: 'claritromicina', label: 'Claritromicina' },
            { id: 'paracetamol', label: 'Paracetamol' }
          ],
          notas: 'Control clínico a las 48-72 horas. Evaluar radiografía de tórax PA y lateral para confirmar consolidación y descartar derrame.'
        },
        {
          nivel: 'CURB-65 1 pt con comorbilidades o ≥ 65 años — Ambulatorio reforzado',
          primera_linea: 'Amoxicilina / Ácido Clavulánico 875/125 mg cada 12 horas VO (o 500/125 mg c/8 h) por 7 días; considerar asociar Azitromicina 500 mg c/24 h x 3-5 días si sospecha de atípicos.',
          alternativa_alergia: 'Levofloxacino 750 mg cada 24 horas VO por 5-7 días (monoterapia respiratoria).',
          farmacos_ids: [
            { id: 'amoxicilina-clavulanico', label: 'Amoxicilina / Clavulánico' },
            { id: 'azitromicina', label: 'Azitromicina' },
            { id: 'levofloxacino', label: 'Levofloxacino' }
          ],
          notas: 'En EPOC, cardiopatía o diabetes descompensada vigilar oximetría y tolerancia oral estricta.'
        },
        {
          nivel: 'CURB-65 2 pts o hipoxemia (SatO2 < 92%) — Sala Básica Hospitalizado',
          primera_linea: 'Ceftriaxona 1 a 2 g EV cada 24 horas + Azitromicina 500 mg VO/EV cada 24 horas (o Claritromicina 500 mg c/12 h).',
          alternativa_alergia: 'Levofloxacino 750 mg EV/VO cada 24 horas (o Moxifloxacino 400 mg c/24 h).',
          farmacos_ids: [
            { id: 'ceftriaxona', label: 'Ceftriaxona' },
            { id: 'azitromicina', label: 'Azitromicina' },
            { id: 'levofloxacino', label: 'Levofloxacino' }
          ],
          notas: 'Oxigenoterapia para meta SatO2 92-96% (88-92% si EPOC retenedor). Hemocultivos x 2 previos a antibiótico si hay fiebre/sepsis.'
        },
        {
          nivel: 'CURB-65 ≥ 3 pts (NAC Grave) — UCI / Intermedio',
          primera_linea: 'Piperacilina / Tazobactam 4,5 g EV cada 6 horas (o Ceftriaxona 2 g c/24 h si sin riesgo de Pseudomonas) + Azitromicina 500 mg EV cada 24 horas ± Vancomicina 15-20 mg/kg EV c/8-12 h si sospecha de SAMR.',
          alternativa_alergia: 'Levofloxacino 750 mg EV c/24 h + Aztreonam (o Meropenem según riesgo de BLEE) + Vancomicina si factores de riesgo SAMR.',
          farmacos_ids: [
            { id: 'piperacilina-tazobactam', label: 'Piperacilina / Tazobactam' },
            { id: 'azitromicina', label: 'Azitromicina' },
            { id: 'vancomicina', label: 'Vancomicina' },
            { id: 'ceftriaxona', label: 'Ceftriaxona' }
          ],
          notas: 'Considerar Hidrocortisona 200 mg/día EV en choque séptico refractario o NAC grave con requerimiento ventilatorio.'
        }
      ],
      signos_alarma: 'Polipnea (FR ≥ 30 rpm), SatO2 < 90-92%, hipotensión (PAS < 90 mmHg), compromiso de conciencia, intolerancia oral, derrame pleural complicado o falta de respuesta tras 48-72 horas de antibiótico.'
    },
    {
      id: 'nac-pediatrica',
      titulo: 'Neumonía Adquirida en la Comunidad (NAC) — Pediátrica',
      especialidad: 'Pediatría / Respiratorio',
      criterios_estratificacion: 'Evaluar edad (< 3 meses hospitalizar siempre), taquipnea según edad OMS (< 2 m: ≥ 60; 2-11 m: ≥ 50; 1-5 años: ≥ 40; > 5 años: ≥ 30 rpm), retracciones costales, quejido, SatO2 ≤ 93% y tolerancia oral.',
      escalones: [
        {
          nivel: 'NAC Ambulatoria (< 5 años — sospecha neumocócica)',
          primera_linea: 'Amoxicilina 80 a 90 mg/kg/día VO dividido cada 8 o 12 horas por 7 días (máx. 3 g/día).',
          alternativa_alergia: 'Azitromicina 10 mg/kg/día VO cada 24 horas por 5 días (en alergia mediada por IgE; considerar cobertura menor frente a neumococo resistente).',
          farmacos_ids: [
            { id: 'amoxicilina', label: 'Amoxicilina' },
            { id: 'azitromicina', label: 'Azitromicina' },
            { id: 'paracetamol', label: 'Paracetamol' },
            { id: 'ibuprofeno', label: 'Ibuprofeno' }
          ],
          notas: 'Control médico obligatorio a las 24-48 horas. En ≥ 5 años con cuadro subagudo/tos seca persistente (sospecha Mycoplasma), preferir Azitromicina 10 mg/kg/día x 5 días.'
        },
        {
          nivel: 'NAC Ambulatoria con falla inicial o sin vacuna / sospecha productora de betalactamasa',
          primera_linea: 'Amoxicilina / Ácido Clavulánico 80-90 mg/kg/día (en base a amoxicilina) VO dividido cada 12 horas por 7 días.',
          alternativa_alergia: 'Claritromicina 15 mg/kg/día VO c/12 h o Cefuroxima (según tipo de reacción alérgica).',
          farmacos_ids: [
            { id: 'amoxicilina-clavulanico', label: 'Amoxicilina / Clavulánico' },
            { id: 'claritromicina', label: 'Claritromicina' }
          ],
          notas: 'Preferir formulaciones 14:1 o 7:1 en dosis altas para minimizar diarrea por clavulánico.'
        },
        {
          nivel: 'Criterios de Hospitalización (SatO2 ≤ 93%, < 3 meses, dificultad respiratoria o intolerancia oral)',
          primera_linea: 'Ampicilina 150-200 mg/kg/día EV c/6 h o Ceftriaxona 50-75 mg/kg/día EV cada 24 horas (máx. 2 g/día). Asociar Azitromicina si sospecha de atípicos o coqueluche.',
          alternativa_alergia: 'Clindamicina 40 mg/kg/día EV c/6-8 h o Vancomicina 40-60 mg/kg/día EV si empiema o neumonía necrotizante/SAMR.',
          farmacos_ids: [
            { id: 'ceftriaxona', label: 'Ceftriaxona' },
            { id: 'azitromicina', label: 'Azitromicina' },
            { id: 'vancomicina', label: 'Vancomicina' }
          ],
          notas: 'En lactantes < 3 meses cubrir gérmenes neonatales y Chlamydia trachomatis. Solicitar radiografía de tórax y electrolitos si requiere hidratación EV.'
        }
      ],
      signos_alarma: 'Menor de 3 meses, saturación ≤ 93%, retracción subcostal/intercostal marcada, aleteo nasal, quejido espiratorio, cianosis, apneas, rechazo alimentario o vómitos persistentes.'
    },
    {
      id: 'crisis-asmatica',
      titulo: 'Crisis Asmática — Adulto y Pediátrica (GINA 2026)',
      especialidad: 'Urgencia / Respiratorio',
      criterios_estratificacion: 'Evaluar clínica, habla (frases vs. palabras), musculatura accesoria, FR, FC, SatO2 y PEF (% del mejor personal/teórico): Leve (> 70% PEF, SatO2 > 95%), Moderada (50-70%, SatO2 91-95%), Severa (< 50%, SatO2 ≤ 90%, tórax silente o agotamiento). Según GINA 2026, priorizar rescate antiinflamatorio (Track 1 AIR/MART) frente a SABA solo.',
      escalones: [
        {
          nivel: 'Track 1 Preferente (≥ 12 años y Adultos con crisis leve-moderada) — Rescate Antiinflamatorio AIR/MART',
          primera_linea: 'Budesonida / Formoterol (160/4,5 mcg o 200/6 mcg): 1 a 2 inhalaciones a demanda según síntomas (máximo 12 inhalaciones/día en total). Alternativa preferente GINA 2026 frente a SABA solo por reducir exacerbaciones severas.',
          alternativa_alergia: 'Si no se dispone de Budesonida/Formoterol: usar Track 2 (Salbutamol IDM con aerocámara + corticoide inhalado en dosis altas o Prednisona precoz según respuesta).',
          farmacos_ids: [
            { id: 'budesonida-formoterol', label: 'Budesonida / Formoterol' },
            { id: 'salbutamol', label: 'Salbutamol IDM' },
            { id: 'prednisona', label: 'Prednisona' }
          ],
          notas: 'En mayores de 12 años nunca indicar SABA solo como estrategia crónica; asegurar continuación o inicio de terapia AIR/MART al alta.'
        },
        {
          nivel: 'Track 2 / Crisis Moderada en Urgencia (Adulto y Pediátrica)',
          primera_linea: 'Oxígeno para SatO2 93-95% (94-98% en niños) + Salbutamol IDM con aerocámara (4-8 puffs cada 20 min por 1 hora) + Bromuro de Ipratropio IDM (4-8 puffs cada 20 min en crisis moderada/severa durante la 1ª hora) + Corticoide sistémico precoz: Prednisona 40-50 mg/día VO por 5-7 días en adultos; 1-2 mg/kg/día (máx. 40 mg) por 3-5 días en pediatría (o Hidrocortisona EV si intolerancia oral).',
          alternativa_alergia: 'Corticoides inhalados en dosis altas en urgencia/alta cuando no se dispone de Budesonida/Formoterol: Budesonida nebulizada 1-2 mg c/12 h en pediatría (o inhalada en dosis altas) o Fluticasona propionato 250-500 mcg c/12 h con aerocámara en adultos (125-250 mcg c/12 h en pediatría). En lactantes/niños que vomitan corticoides orales: Dexametasona 0,3-0,6 mg/kg dosis única o Betametasona gotas.',
          farmacos_ids: [
            { id: 'salbutamol', label: 'Salbutamol IDM' },
            { id: 'ipratropio', label: 'Ipratropio' },
            { id: 'prednisona', label: 'Prednisona' },
            { id: 'hidrocortisona', label: 'Hidrocortisona' },
            { id: 'budesonida', label: 'Budesonida' },
            { id: 'fluticasona', label: 'Fluticasona' },
            { id: 'dexametasona', label: 'Dexametasona' }
          ],
          notas: 'El Bromuro de Ipratropio reduce hospitalizaciones cuando se asocia en las primeras 1-3 horas; suspender al estabilizar. Al alta, asegurar corticoide inhalado (Budesonida/Formoterol, Budesonida o Fluticasona).'
        },
        {
          nivel: 'Crisis Severa / Riesgo Vital — Polichoque / UCI',
          primera_linea: 'Oxígeno alto flujo + Salbutamol + Ipratropio IDM/nebulizado continuo + Hidrocortisona 200 mg EV (o Metilprednisolona 40-80 mg EV; niños 1-2 mg/kg EV) + Sulfato de Magnesio 2 g EV diluido en 20 min (niños 40-50 mg/kg EV en 20 min, máx. 2 g).',
          alternativa_alergia: 'Si hay broncoespasmo refractario o anafilaxia asociada: Adrenalina IM 0,3-0,5 mg (0,01 mg/kg en niños) y preparar soporte ventilatorio no invasivo o intubación.',
          farmacos_ids: [
            { id: 'salbutamol', label: 'Salbutamol IDM' },
            { id: 'ipratropio', label: 'Ipratropio' },
            { id: 'hidrocortisona', label: 'Hidrocortisona' },
            { id: 'metilprednisolona', label: 'Metilprednisolona' },
            { id: 'sulfato-magnesio', label: 'Sulfato de Magnesio' },
            { id: 'adrenalina', label: 'Adrenalina' }
          ],
          notas: 'Al egreso hospitalario iniciar o escalar terapia controladora con CI + Formoterol (Track 1) o dosis altas de Budesonida/Fluticasona con aerocámara.'
        }
      ],
      signos_alarma: 'Tórax silente, bradicardia, hipotensión, incapacidad para hablar, confusión/somnolencia, cianosis, SatO2 < 90% pese a oxígeno o PEF < 33%.'
    },
    {
      id: 'epoc-exacerbacion',
      titulo: 'Exacerbación Aguda de EPOC',
      especialidad: 'Respiratorio / Adulto',
      criterios_estratificacion: 'Criterios de Anthonisen (3 síntomas cardinales: aumento de disnea, aumento de volumen del esputo, purulencia del esputo). Indicar antibiótico si cumple 3/3 criterios, 2/3 incluyendo purulencia del esputo, o requiere ventilación mecánica.',
      escalones: [
        {
          nivel: 'Exacerbación Leve a Moderada sin criterios de infección bacteriana',
          primera_linea: 'Salbutamol IDM 4-8 puff + Bromuro de Ipratropio IDM 4 puff cada 20-30 min con aerocámara (luego c/4-6 h) + Prednisona 40 mg/día VO por 5 días.',
          alternativa_alergia: 'Mantener broncodilatadores de acción larga basales (ej. Tiotropio) durante y después de la exacerbación.',
          farmacos_ids: [
            { id: 'salbutamol', label: 'Salbutamol IDM' },
            { id: 'ipratropio', label: 'Ipratropio' },
            { id: 'prednisona', label: 'Prednisona' },
            { id: 'tiotropio', label: 'Tiotropio' }
          ],
          notas: 'Ciclos cortos de Prednisona (5 días) tienen igual eficacia que 14 días con menor riesgo de hiperglicemia. No requieren reducción gradual.'
        },
        {
          nivel: 'Exacerbación con Criterios de Anthonisen (+) — Manejo Ambulatorio',
          primera_linea: 'Amoxicilina / Ácido Clavulánico 875/125 mg cada 12 horas VO por 5 a 7 días + Prednisona 40 mg/día x 5 días + SABA/SAMA.',
          alternativa_alergia: 'Azitromicina 500 mg c/24 h x 3-5 días o Doxiciclina 100 mg c/12 h x 5-7 días (Levofloxacino 500-750 mg c/24 h en exacerbación severa/reciente).',
          farmacos_ids: [
            { id: 'amoxicilina-clavulanico', label: 'Amoxicilina / Clavulánico' },
            { id: 'azitromicina', label: 'Azitromicina' },
            { id: 'prednisona', label: 'Prednisona' }
          ],
          notas: 'Revisar técnica inhalatoria y adherencia a terapia controladora (Tiotropio o Fluticasona/Salmeterol).'
        },
        {
          nivel: 'Exacerbación Severa / Insuficiencia Respiratoria — Urgencia / Hospitalizado',
          primera_linea: 'Oxigenoterapia controlada para meta SatO2 88-92% (evitar hiperoxia) + SABA/SAMA nebulizado o IDM + Hidrocortisona 100 mg EV c/8 h (o Metilprednisolona 40 mg EV c/12-24 h) + Ceftriaxona 1-2 g EV c/24 h (o Piperacilina/Tazobactam si riesgo de Pseudomonas aeruginosa).',
          alternativa_alergia: 'Levofloxacino 750 mg EV c/24 h.',
          farmacos_ids: [
            { id: 'hidrocortisona', label: 'Hidrocortisona' },
            { id: 'ceftriaxona', label: 'Ceftriaxona' },
            { id: 'piperacilina-tazobactam', label: 'Piperacilina / Tazobactam' },
            { id: 'salbutamol', label: 'Salbutamol IDM' },
            { id: 'ipratropio', label: 'Ipratropio' }
          ],
          notas: 'Evaluar Ventilación Mecánica No Invasiva (VMNI) precoz si pH < 7,35 con PaCO2 > 45 mmHg y uso de musculatura accesoria.'
        }
      ],
      signos_alarma: 'Acidosis respiratoria (pH < 7,35), compromiso de conciencia (narcosis hipercápnica), SatO2 < 88% refractaria, inestabilidad hemodinámica o arritmias.'
    },
    {
      id: 'laringitis-crup',
      titulo: 'Laringitis Aguda (Crup) — Pediátrica',
      especialidad: 'Pediatría / ORL / Urgencia',
      criterios_estratificacion: 'Clasificar mediante Escala de Westley (estridor en reposo, retracciones, entrada de aire, cianosis, nivel de conciencia): Leve (0-2 pts: sin estridor en reposo), Moderada (3-7 pts: estridor en reposo + retracción leve-moderada), Severa (≥ 8 pts: estridor intenso, retracción severa, hipoxemia o agitación).',
      escalones: [
        {
          nivel: 'Grado I / Leve (Westley 0-2 pts) — Tos perruna sin estridor en reposo',
          primera_linea: 'Dexametasona 0,15 a 0,6 mg/kg dosis única VO/IM (máx. 10-16 mg) o Betametasona gotas 0,4 mg/kg dosis única VO.',
          alternativa_alergia: 'Prednisona 1-2 mg/kg VO (máx. 40 mg) por 1 a 3 días si no se dispone de dexametasona/betametasona.',
          farmacos_ids: [
            { id: 'dexametasona', label: 'Dexametasona' },
            { id: 'betametasona', label: 'Betametasona' },
            { id: 'prednisona', label: 'Prednisona' }
          ],
          notas: 'Mantener calma del niño (el llanto empeora el flujo turbulento subglótico). No requiere antibióticos ni nebulizaciones de rutina.'
        },
        {
          nivel: 'Grado II-III / Moderada (Westley 3-7 pts) — Estridor en reposo',
          primera_linea: 'Dexametasona 0,6 mg/kg dosis única VO/IM/EV (máx. 10-16 mg) + Adrenalina corriente (1:1000) 0,5 mL/kg (máx. 5 mL = 5 ampollas) nebulizada sin diluir o completada a 4-5 mL con SF con O2.',
          alternativa_alergia: 'Budesonida nebulizada 2 mg dosis única solo si intolerancia absoluta a corticoides sistémicos (preferir siempre Dexametasona IM/EV).',
          farmacos_ids: [
            { id: 'dexametasona', label: 'Dexametasona' },
            { id: 'adrenalina', label: 'Adrenalina' },
            { id: 'betametasona', label: 'Betametasona' }
          ],
          notas: 'Observar al menos 3 a 4 horas post-adrenalina nebulizada por posible efecto rebote cuando cede la vasoconstricción subglótica (su efecto dura ~2 h).'
        },
        {
          nivel: 'Grado IV / Severa (Westley ≥ 8 pts) — Riesgo de obstrucción crítica',
          primera_linea: 'Oxígeno humidificado + Adrenalina nebulizada 5 mL (1:1000) repetible cada 20-30 min bajo monitorización + Dexametasona 0,6 mg/kg EV/IM.',
          alternativa_alergia: 'Preparar vía aérea avanzada (tubo endotraqueal 0,5-1 mm menor al esperado por edad) y traslado a UCI pediátrica.',
          farmacos_ids: [
            { id: 'adrenalina', label: 'Adrenalina' },
            { id: 'dexametasona', label: 'Dexametasona' }
          ],
          notas: 'Evitar procedimientos invasivos innecesarios (exámenes de sangre o bajar la lengua) que desencadenen laringoespasmo.'
        }
      ],
      signos_alarma: 'Estridor en reposo que no cede tras 2 nebulizaciones de adrenalina, cianosis, SatO2 < 92%, agotamiento, somnolencia, babeo (descartar epiglotitis/cuerpo extraño).'
    },
    {
      id: 'itu-adulto',
      titulo: 'Infección del Tracto Urinario (ITU) — Adulto',
      especialidad: 'Urología / Nefrología / APS',
      criterios_estratificacion: 'Diferenciar ITU baja no complicada (disuria, poliaquiuria, sin fiebre ni dolor lumbar) de Pielonefritis aguda / ITU complicada (fiebre ≥ 38°C, calofríos, puño percusión positiva, náuseas/vómitos, embarazo, sexo masculino, sonda o ERC). Tomar urocultivo previo al antibiótico en toda ITU.',
      escalones: [
        {
          nivel: 'Cistitis Aguda No Complicada (Mujer sin fiebre ni embarazo)',
          primera_linea: 'Nitrofurantoína 100 mg cada 12 horas VO (macrocristales/liberación prolongada) o 50-100 mg c/6 h por 5 días; o Cefadroxilo 500 mg cada 12 horas VO por 5 días.',
          alternativa_alergia: 'Fosfomicina trometamol 3 g VO dosis única (o Cotrimoxazol 800/160 mg c/12 h x 3 días si sensibilidad local confirmada).',
          farmacos_ids: [
            { id: 'nitrofurantoina', label: 'Nitrofurantoína' },
            { id: 'cefadroxilo', label: 'Cefadroxilo' },
            { id: 'paracetamol', label: 'Paracetamol' }
          ],
          notas: 'No usar Nitrofurantoína si VFG < 30 mL/min ni en pielonefritis (no alcanza concentración parenquimatosa renal). Embarazo: preferir Cefadroxilo o Nitrofurantoína (evitar nitrofurantoína en término/trabajo de parto).'
        },
        {
          nivel: 'Pielonefritis Aguda Ambulatoria (Buena tolerancia oral, sin sepsis)',
          primera_linea: 'Cefadroxilo 500 mg a 1 g c/12 h VO (o Cefuroxima 500 mg c/12 h) por 7 a 10 días tras dosis inicial parenteral opcional de Ceftriaxona 1 g EV/IM; o Ciprofloxacino 500 mg cada 12 horas VO por 7 días.',
          alternativa_alergia: 'Ciprofloxacino 500 mg c/12 h VO (si alergia a betalactámicos) o Cotrimoxazol 800/160 mg c/12 h x 10-14 días solo con antibiograma.',
          farmacos_ids: [
            { id: 'ceftriaxona', label: 'Ceftriaxona' },
            { id: 'ciprofloxacino', label: 'Ciprofloxacino' },
            { id: 'cefadroxilo', label: 'Cefadroxilo' }
          ],
          notas: 'Ajustar esquema obligatoriamente según resultado de urocultivo a las 48-72 h (alta tasa de resistencia comunitaria de E. coli a quinolonas).'
        },
        {
          nivel: 'Pielonefritis Complicada / Embarazada / Intolerancia Oral o Sepsis — Hospitalizado',
          primera_linea: 'Ceftriaxona 1 a 2 g EV cada 24 horas (ajustar tras urocultivo y traslapar a VO al completar 48 h afebril).',
          alternativa_alergia: 'Amikacina 15 mg/kg/día EV c/24 h (vigilar función renal) o Ciprofloxacino 400 mg EV c/12 h. Si factores de riesgo BLEE o choque séptico: Ertapenem / Meropenem + Vancomicina según foco.',
          farmacos_ids: [
            { id: 'ceftriaxona', label: 'Ceftriaxona' },
            { id: 'amikacina', label: 'Amikacina' },
            { id: 'ciprofloxacino', label: 'Ciprofloxacino' }
          ],
          notas: 'Realizar ecografía renal/vesical si persiste fiebre > 72 horas para descartar obstrucción, litiasis o absceso renal.'
        }
      ],
      signos_alarma: 'Fiebre persistente > 48-72 h pese a antibiótico, vómitos incoercibles, hipotensión/taquicardia, oliguria/anuria, dolor lumbar cólico asociado (litiasis infectada) o embarazo.'
    },
    {
      id: 'itu-pediatrica',
      titulo: 'ITU Febril / Pielonefritis — Pediátrica',
      especialidad: 'Pediatría / Nefrología',
      criterios_estratificacion: 'En todo lactante/niño con fiebre sin foco tomar Orina Completa + Urocultivo por técnica estéril (sondeo vesical o punción suprapúbica en no continentes; segundo chorro en continentes; nunca bolsa recolectora para urocultivo). Hospitalizar < 3 meses, aspecto tóxico o vómitos.',
      escalones: [
        {
          nivel: 'ITU Baja Afebril (> 2 años, sin compromiso sistémico)',
          primera_linea: 'Cefadroxilo 30 mg/kg/día VO dividido cada 12 horas por 5 a 7 días (máx. 2 g/día).',
          alternativa_alergia: 'Nitrofurantoína 5-7 mg/kg/día VO dividido cada 6-8 horas (no usar si sospecha de pielonefritis).',
          farmacos_ids: [
            { id: 'cefadroxilo', label: 'Cefadroxilo' },
            { id: 'nitrofurantoina', label: 'Nitrofurantoína' }
          ],
          notas: 'Controlar con resultado de urocultivo a las 48-72 h.'
        },
        {
          nivel: 'Pielonefritis / ITU Febril Ambulatoria (≥ 3 meses, buen estado general y tolerancia oral)',
          primera_linea: 'Cefixima 8 mg/kg/día VO cada 12-24 horas (máx. 400 mg/día) por 7 a 10 días; o Cefadroxilo 50 mg/kg/día VO c/12 h (o Amoxicilina/Clavulánico según perfil local) tras evaluar dosis carga de Ceftriaxona si vómito aislado.',
          alternativa_alergia: 'Cotrimoxazol (según antibiograma) o Amikacino EV ambulatoria/hospitalaria si alergia severa a cefalosporinas.',
          farmacos_ids: [
            { id: 'cefixima', label: 'Cefixima' },
            { id: 'cefadroxilo', label: 'Cefadroxilo' },
            { id: 'amoxicilina-clavulanico', label: 'Amoxicilina / Clavulánico' },
            { id: 'ceftriaxona', label: 'Ceftriaxona' }
          ],
          notas: 'Solicitar ecografía renal y de vías urinarias en todo primer episodio de ITU febril pediátrica.'
        },
        {
          nivel: 'ITU Febril Hospitalizada (< 3 meses, sepsis, deshidratación o rechazo oral)',
          primera_linea: 'Ceftriaxona 50 a 75 mg/kg/día EV cada 24 horas (en < 1 mes preferir Ampicilina + Amikacina o Cefotaxima) o Amikacina 15 mg/kg/día EV cada 24 horas.',
          alternativa_alergia: 'Amikacina 15 mg/kg/día EV en dosis única diaria (controlar función renal y audición si tratamiento prolongado).',
          farmacos_ids: [
            { id: 'ceftriaxona', label: 'Ceftriaxona' },
            { id: 'amikacina', label: 'Amikacina' },
            { id: 'paracetamol', label: 'Paracetamol' }
          ],
          notas: 'Traslapar a antibiótico oral sensible según urocultivo al completar 48 h afebril y buena tolerancia digestiva (completar 7-10 días totales).'
        }
      ],
      signos_alarma: 'Edad < 3 meses, decaimiento extremo/irritabilidad inconsolable, vómitos repetidos, mala perfusión periférica, oligoanuria o fiebre persistente > 48 h bajo tratamiento.'
    },
    {
      id: 'infecciones-orl',
      titulo: 'Infecciones Respiratorias Altas ORL (Faringitis, OMA y Sinusitis)',
      especialidad: 'ORL / APS / Pediatría',
      criterios_estratificacion: 'Diferenciar etiología viral (mayoría) de bacteriana: Faringitis (criterios de Centor modificados ≥ 3-4 pts o test rápido positivo para EBHGA), OMA (otalgia aguda + abombamiento/opacidad timpánica o otorrea aguda), Rinosinusitis bacteriana (síntomas ≥ 10 días sin mejoría, fiebre ≥ 39°C + descarga purulenta ≥ 3-4 días o empeoramiento bifásico).',
      escalones: [
        {
          nivel: 'Faringoamigdalitis Estreptocócica (EBHGA)',
          primera_linea: 'Amoxicilina 50 mg/kg/día VO (máx. 1 g/día) cada 12 o 24 h por 10 días en niños; Adulto: Amoxicilina 500 mg c/8-12 h x 10 días o Penicilina Benzatina 1.200.000 UI IM dosis única (< 27 kg: 600.000 UI IM).',
          alternativa_alergia: 'Cefadroxilo 30 mg/kg/día c/12 h x 10 días (si alergia no anafiláctica) o Azitromicina 10-12 mg/kg/día x 5 días (Adulto 500 mg/día x 3-5 días) / Clindamicina.',
          farmacos_ids: [
            { id: 'amoxicilina', label: 'Amoxicilina' },
            { id: 'penicilina-benzatina', label: 'Penicilina Benzatina' },
            { id: 'cefadroxilo', label: 'Cefadroxilo' },
            { id: 'azitromicina', label: 'Azitromicina' }
          ],
          notas: 'No requiere antibiótico en rinofaringitis viral (tos, rinorrea, disfonía, conjuntivitis).'
        },
        {
          nivel: 'Otitis Media Aguda (OMA)',
          primera_linea: 'Amoxicilina 80 a 90 mg/kg/día VO dividido cada 8 o 12 horas (Adulto: 500-875 mg c/8-12 h) por 7 días (10 días en < 2 años o perforación). Si falla a las 48-72 h o recibió amoxicilina < 30 días: Amoxicilina/Clavulánico 90 mg/kg/día c/12 h.',
          alternativa_alergia: 'Cefuroxima / Cefpodoxima (si no anafiláctica) o Azitromicina / Claritromicina (o Ceftriaxona 50 mg/kg IM x 1-3 días en falla/intolerancia oral).',
          farmacos_ids: [
            { id: 'amoxicilina', label: 'Amoxicilina' },
            { id: 'amoxicilina-clavulanico', label: 'Amoxicilina / Clavulánico' },
            { id: 'ceftriaxona', label: 'Ceftriaxona' },
            { id: 'ibuprofeno', label: 'Ibuprofeno' },
            { id: 'paracetamol', label: 'Paracetamol' }
          ],
          notas: 'Analgesia precoz es fundamental (Paracetamol o Ibuprofeno). En > 2 años con OMA leve unilateral no complicada puede observarse 48 h con analgesia.'
        },
        {
          nivel: 'Rinosinusitis Aguda Bacteriana',
          primera_linea: 'Amoxicilina / Ácido Clavulánico 875/125 mg c/12 h VO por 5 a 7 días (Niños: 45-90 mg/kg/día c/12 h por 7-10 días) + Aseo nasal con SF.',
          alternativa_alergia: 'Doxiciclina 100 mg c/12 h VO x 5-7 días (adultos) o Levofloxacino 500-750 mg/día solo si falla o alergia severa.',
          farmacos_ids: [
            { id: 'amoxicilina-clavulanico', label: 'Amoxicilina / Clavulánico' },
            { id: 'amoxicilina', label: 'Amoxicilina' },
            { id: 'paracetamol', label: 'Paracetamol' }
          ],
          notas: 'Evitar descongestionantes tópicos > 3 días por rinitis medicamentosa; corticoides nasales útiles si rinitis alérgica de base.'
        }
      ],
      signos_alarma: 'Trismo o asimetría amigdalina/desviación úvula (absceso periamigdalino), eritema/edema retroauricular (mastoiditis), edema periorbitario, diplopía, cefalea intensa o rigidez de nuca.'
    },
    {
      id: 'crisis-hipertensiva',
      titulo: 'Crisis Hipertensiva (Pseudocrisis, Urgencia y Emergencia HTA)',
      especialidad: 'Urgencia / Cardiovascular',
      criterios_estratificacion: 'PA >= 180/110-120 mmHg. Diferenciar Pseudocrisis (gatillada por dolor, ansiedad o retención urinaria), Urgencia HTA (sin daño agudo de órgano blanco) y Emergencia HTA (CON daño agudo de órgano blanco: SCA, EPA, ACV, encefalopatía, disección aórtica, eclampsia).',
      escalones: [
        {
          nivel: 'Escalón 1: Pseudocrisis Hipertensiva (Dolor, ansiedad, retención urinaria)',
          primera_linea: 'Tratar la causa gatillante (analgesia si dolor, ansiolítico si crisis de pánico o sondeo si globo vesical), reposo en ambiente tranquilo por 30 minutos y recontrolar PA. No usar antihipertensivos de acción rápida.',
          alternativa_alergia: 'Medidas no farmacológicas y control ambulatorio de adherencia terapéutica.',
          farmacos_ids: [
            { id: 'paracetamol', label: 'Paracetamol' },
            { id: 'clonazepam', label: 'Clonazepam (si ansiedad aguda)' }
          ],
          notas: 'Hasta un 30% de las alzas tensionales en urgencia descienden espontáneamente tras reposo y control del dolor/ansiedad.'
        },
        {
          nivel: 'Escalón 2: Urgencia Hipertensiva (PA >= 180/110 SIN daño de órgano blanco)',
          primera_linea: 'Descenso gradual en 24-48 horas (máx. 20-25% en las primeras 24 h). Captopril 25 mg VO, Losartán 50 mg VO o Amlodipino 5-10 mg VO (si es hipertenso crónico sin adherencia, reiniciar su fármaco habitual). PROHIBIDO Nifedipino sublingual.',
          alternativa_alergia: 'En pacientes con taquicardia sin asma ni BAV, considerar Betabloqueador oral o Enalapril VO según perfil clínico.',
          farmacos_ids: [
            { id: 'captopril', label: 'Captopril' },
            { id: 'losartan', label: 'Losartán' },
            { id: 'amlodipino', label: 'Amlodipino' },
            { id: 'enalapril', label: 'Enalapril' }
          ],
          notas: 'Nunca buscar normotensión brusca en box APS/SAPU por riesgo de hipoperfusión cerebral, coronaria o renal.'
        },
        {
          nivel: 'Escalón 3: Emergencia Hipertensiva (CON daño agudo de órgano blanco)',
          primera_linea: 'Estabilización inicial (O2 si SatO2 < 90-94%, vía venosa periférica, monitorización y ECG de 12 derivaciones) y derivación inmediata a Urgencia Hospitalaria/UCI para terapia EV titulable (Labetalol EV o Nitroglicerina EV + Furosemida si EPA).',
          alternativa_alergia: 'Según órgano blanco en hospital: Nitroprusiato o Nicardipino EV. En ACV isquémico no bajar PA en APS salvo > 220/120 mmHg.',
          farmacos_ids: [
            { id: 'labetalol', label: 'Labetalol' },
            { id: 'nitroglicerina', label: 'Nitroglicerina' },
            { id: 'furosemida', label: 'Furosemida' }
          ],
          notas: 'Meta hospitalaria general: reducir PAM 15-25% en la 1ª hora (en disección aórtica bajar PAS < 120 mmHg y FC < 60 lpm de inmediato).'
        }
      ],
      signos_alarma: 'Dolor torácico opresivo, disnea súbita/crepitaciones pulmonares (EPA), cefalea explosiva, déficit neurológico focal, convulsiones, visión borrosa aguda o embarazo >= 20 semanas (preeclampsia severa).'
    },
    {
      id: 'piel-partes-blandas',
      titulo: 'Infecciones de Piel y Partes Blandas (Impétigo, Celulitis y Absceso)',
      especialidad: 'Dermatología / Infeccioso / APS',
      criterios_estratificacion: 'Distinguir infección no purulenta (Impétigo, Erisipela, Celulitis — predominio Streptococcus pyogenes / S. aureus MSSA) de infección purulenta o absceso (drenaje + sospecha de SAMR comunitario). Evaluar signos de fascitis necrotizante.',
      escalones: [
        {
          nivel: 'Impétigo Localizado vs. Extenso',
          primera_linea: 'Localizado (pocas lesiones): Mupirocina 2% ungüento tópico cada 8 horas por 5-7 días + aseo con agua y jabón. Extenso o múltiples lesiones: Cefadroxilo 500 mg c/12 h VO (niños 30 mg/kg/día c/12 h) o Flucloxacilina 500 mg c/8 h VO por 7 días.',
          alternativa_alergia: 'Clindamicina 300-450 mg c/8 h VO (niños 20-30 mg/kg/día c/8 h) o Azitromicina si alergia severa a betalactámicos.',
          farmacos_ids: [
            { id: 'cefadroxilo', label: 'Cefadroxilo' },
            { id: 'flucloxacilina', label: 'Flucloxacilina' },
            { id: 'clindamicina', label: 'Clindamicina' }
          ],
          notas: 'Remover costras suavemente con agua tibia antes de aplicar ungüento. Indicar lavado de manos y toallas individuales.'
        },
        {
          nivel: 'Celulitis / Erisipela No Purulenta (Ambulatoria)',
          primera_linea: 'Cefadroxilo 500 mg cada 12 horas VO por 7 días (niños 30-50 mg/kg/día c/12 h) o Flucloxacilina 500 mg cada 6-8 horas VO (en ayunas) por 7 días.',
          alternativa_alergia: 'Clindamicina 300-450 mg cada 8 horas VO por 7 días.',
          farmacos_ids: [
            { id: 'cefadroxilo', label: 'Cefadroxilo' },
            { id: 'flucloxacilina', label: 'Flucloxacilina' },
            { id: 'clindamicina', label: 'Clindamicina' },
            { id: 'paracetamol', label: 'Paracetamol' },
            { id: 'ibuprofeno', label: 'Ibuprofeno' }
          ],
          notas: 'Delimitar bordes del eritema con lápiz pasta para vigilar progresión en 24-48 h. Mantener extremidad afectada elevada.'
        },
        {
          nivel: 'Absceso Cutáneo / Celulitis Purulenta (Cobertura SAMR comunitario)',
          primera_linea: 'Incisión y drenaje quirúrgico (pilar terapéutico). Si requiere antibiótico (celulitis extensa > 5 cm, fiebre, inmunosupresión o cara/mano): Cotrimoxazol 800/160 mg cada 12 horas VO (niños 8-12 mg/kg/día trimetoprim c/12 h) o Clindamicina 300-450 mg c/8 h VO (o Doxiciclina 100 mg c/12 h) por 5-7 días.',
          alternativa_alergia: 'En cuadro severo hospitalizado o sepsis: Vancomicina 15-20 mg/kg EV c/8-12 h + cobertura gramnegativos/anaerobios si fascitis o pie diabético.',
          farmacos_ids: [
            { id: 'cotrimoxazol', label: 'Cotrimoxazol' },
            { id: 'clindamicina', label: 'Clindamicina' },
            { id: 'vancomicina', label: 'Vancomicina' }
          ],
          notas: 'Cotrimoxazol cubre SAMR pero tiene cobertura limitada sobre Streptococcus; si hay celulitis extensa sin pus asociar betalactámico (Cefadroxilo + Cotrimoxazol) o usar Clindamicina.'
        }
      ],
      signos_alarma: 'Dolor desproporcionado al examen físico, crepitación subcutánea, ampollas hemorrágicas, anestesia cutánea, necrosis, progresión rápida en horas o fiebre/hipotensión (sospechar fascitis necrotizante → derivación quirúrgica inmediata).'
    },
    {
      id: 'hta-cronica-pscv',
      titulo: 'Hipertensión Arterial — Vía Clínica HEARTS Chile (MINSAL)',
      especialidad: 'Cardiovascular / PSCV',
      criterios_estratificacion: 'Confirmación diagnóstica con perfil de PA (>= 140/90 mmHg) o MAPA/AMPA. Meta general < 140/90 mmHg; meta < 130/80 mmHg en RCV alto, DM2, ERC o prevención secundaria.',
      escalones: [
        {
          nivel: 'Escalón 1: Inicio — Terapia Dual Estándar',
          primera_linea: 'Losartán 50 mg + Hidroclorotiazida 12,5 mg/día VO (o Enalapril 10 mg + Hidroclorotiazida 12,5 mg/día VO).',
          alternativa_alergia: 'Si tos por IECA (Enalapril), cambiar a ARA-II (Losartán). Si alergia/contraindicación a tiazida (gota severa, hiponatremia), combinar IECA/ARA-II + Amlodipino 5 mg/día.',
          farmacos_ids: [
            { id: 'losartan', label: 'Losartán 50 mg' },
            { id: 'enalapril', label: 'Enalapril 10 mg' },
            { id: 'hidroclorotiazida', label: 'Hidroclorotiazida 12,5 mg' }
          ],
          notas: 'Reservar monoterapia solo para adulto mayor frágil o casos seleccionados con PA limítrofe y riesgo de hipotensión ortostática.'
        },
        {
          nivel: 'Escalón 2: Semana 4 (Si fuera de meta) — Duplicar Dosis de Terapia Dual',
          primera_linea: 'Losartán 100 mg + Hidroclorotiazida 25 mg/día VO (o Enalapril 20 mg + Hidroclorotiazida 25 mg/día VO).',
          alternativa_alergia: 'Verificar adherencia terapéutica, técnica correcta de medición de PA y descartar consumo crónico de AINEs o exceso de sodio.',
          farmacos_ids: [
            { id: 'losartan', label: 'Losartán 100 mg' },
            { id: 'enalapril', label: 'Enalapril 20 mg' },
            { id: 'hidroclorotiazida', label: 'Hidroclorotiazida 25 mg' }
          ],
          notas: 'Controlar electrolitos plasmáticos y creatinina si no se cuenta con control reciente tras ajustar IECA/ARA-II + tiazida.'
        },
        {
          nivel: 'Escalón 3: Semana 8 — Agregar Calcioantagonista a Dosis Inicial',
          primera_linea: 'Losartán 100 mg + Hidroclorotiazida 25 mg + Amlodipino 5 mg/día VO (o Enalapril 20 mg + Hidroclorotiazida 25 mg + Amlodipino 5 mg/día VO).',
          alternativa_alergia: 'Si edema maleolar molesto por Amlodipino o VFG < 30 mL/min, evaluar ajuste diurético o reemplazo según nivel secundario.',
          farmacos_ids: [
            { id: 'losartan', label: 'Losartán 100 mg' },
            { id: 'hidroclorotiazida', label: 'Hidroclorotiazida 25 mg' },
            { id: 'amlodipino', label: 'Amlodipino 5 mg' }
          ],
          notas: 'Triple terapia estandarizada de alta eficacia; administrar idealmente en el mismo horario cada mañana para favorecer adherencia.'
        },
        {
          nivel: 'Escalón 4: Semana 12 — Duplicar Dosis de Calcioantagonista',
          primera_linea: 'Losartán 100 mg + Hidroclorotiazida 25 mg + Amlodipino 10 mg/día VO. Monitorizar función renal y electrolitos plasmáticos (ELP). Si persiste PA >= 140/90 mmHg tras confirmar adherencia, derivar a nivel secundario o evaluar Espironolactona 25 mg/día VO.',
          alternativa_alergia: 'Si hiperkalemia o intolerancia a Espironolactona (K+ >= 4,5 mEq/L o VFG < 30 mL/min): considerar Carvedilol o Bisoprolol junto con derivación a Cardiología/Medicina Interna.',
          farmacos_ids: [
            { id: 'losartan', label: 'Losartán 100 mg' },
            { id: 'hidroclorotiazida', label: 'Hidroclorotiazida 25 mg' },
            { id: 'amlodipino', label: 'Amlodipino 10 mg' },
            { id: 'espironolactona', label: 'Espironolactona 25 mg' }
          ],
          notas: 'Vigilar potasio sérico y creatinina a las 2-4 semanas de agregar Espironolactona sobre bloqueo SRAA.'
        }
      ],
      signos_alarma: 'PA >= 180/110-120 mmHg con daño agudo de órgano blanco, deterioro rápido de VFG > 30% tras iniciar IECA/ARA-II o sospecha de HTA secundaria (hipokalemia espontánea, soplo abdominal, inicio < 30 años).'
    },
    {
      id: 'dm2-pscv',
      titulo: 'Diabetes Mellitus Tipo 2 — Algoritmo ADA 2026 (Cardio-Reno-Metabólico)',
      especialidad: 'Endocrino / Metabólico / PSCV',
      criterios_estratificacion: 'HbA1c diagnóstica >= 6,5% o glicemia ayuno >= 126 mg/dL x2. Metas: HbA1c < 7,0% (adulto general), < 6,5% (joven sin riesgo de hipoglicemia), < 7,5-8,0% (adulto mayor frágil o multimórbido). Evaluar VFG, RAC, IC y ECV desde el diagnóstico.',
      escalones: [
        {
          nivel: 'Escalón 1: Base Universal + Estilo de Vida',
          primera_linea: 'Metformina (iniciar 500-850 mg con la cena, titular semanalmente hasta 1700-2000 mg/día; usar liberación prolongada XR si intolerancia GI; reducir a máx. 1000 mg/día si VFG 30-44 mL/min; SUSPENDER si VFG < 30 mL/min).',
          alternativa_alergia: 'Si intolerancia GI persistente pese a Metformina XR o VFG < 30 mL/min: iniciar directamente según fenotipo cardio-renal con iSGLT2 o iDPP-4 (Linagliptina).',
          farmacos_ids: [
            { id: 'metformina', label: 'Metformina' }
          ],
          notas: 'Monitorizar vitamina B12 en uso prolongado (> 4 años) de Metformina o neuropatía/anemia macrocítica.'
        },
        {
          nivel: 'Escalón 2A: Fenotipo ERC / Albuminuria (RAC >= 30 mg/g) o Insuficiencia Cardíaca',
          primera_linea: 'Independiente de HbA1c basal o uso de metformina, asociar iSGLT2: Empagliflozina 10-25 mg/día VO o Dapagliflozina 10 mg/día VO por protección renal y reducción comprobada de hospitalización/mortalidad cardiovascular.',
          alternativa_alergia: 'Si VFG < 20 mL/min para iniciar iSGLT2 o intolerancia (candidiasis genital recurrente / cetoacidosis previa): considerar Linagliptina 5 mg/día o arGLP-1.',
          farmacos_ids: [
            { id: 'empagliflozina', label: 'Empagliflozina' },
            { id: 'dapagliflozina', label: 'Dapagliflozina' }
          ],
          notas: 'Suspender temporalmente iSGLT2 ante ayuno prolongado, deshidratación, cirugía mayor o infección severa (riesgo de CAD euglicémica).'
        },
        {
          nivel: 'Escalón 2B: Fenotipo Enfermedad CV Aterosclerótica, Alto RCV u Obesidad',
          primera_linea: 'Asociar arGLP-1 (Semaglutida semanal/oral según disponibilidad) o iSGLT2 (Empagliflozina / Dapagliflozina) por beneficio demostrado en eventos cardiovasculares mayores y control de peso.',
          alternativa_alergia: 'Si arGLP-1 no disponible en canasta local o intolerancia digestiva: priorizar iSGLT2 + optimización metabólica y estatinas.',
          farmacos_ids: [
            { id: 'semaglutida', label: 'Semaglutida' },
            { id: 'empagliflozina', label: 'Empagliflozina' },
            { id: 'dapagliflozina', label: 'Dapagliflozina' }
          ],
          notas: 'Combinar iSGLT2 + arGLP-1 ofrece protección aditiva en enfermedad CV establecida con obesidad.'
        },
        {
          nivel: 'Escalón 2C: Sin Comorbilidad Cardio-Renal (Control Glicémico / Canasta APS)',
          primera_linea: 'Asociar iDPP-4 (Sitagliptina 100 mg/día o Linagliptina 5 mg/día — segura sin ajuste en ERC) o Sulfonilurea de 2ª generación (Glimepirida 1-4 mg/día o Glibenclamida 5-10 mg/día).',
          alternativa_alergia: 'EVITAR Glibenclamida en >= 65 años o VFG < 60 mL/min por altísimo riesgo de hipoglicemia severa prolongada; preferir iDPP-4.',
          farmacos_ids: [
            { id: 'sitagliptina', label: 'Sitagliptina' },
            { id: 'linagliptina', label: 'Linagliptina' },
            { id: 'glimepirida', label: 'Glimepirida' },
            { id: 'glibenclamida', label: 'Glibenclamida' }
          ],
          notas: 'Educar síntomas de hipoglicemia y suspender/reducir sulfonilurea si se inicia insulina.'
        },
        {
          nivel: 'Escalón 3: Insulinización Basal en APS (HbA1c > 8,5-9% pese a terapia dual/triple)',
          primera_linea: 'Mantener Metformina + iSGLT2; iniciar Insulina NPH 10 UI o 0,1-0,2 UI/kg SC a las 22:00 h (o Insulina Glargina si alto riesgo de hipoglicemia nocturna). Titular +2 UI cada 3 días hasta lograr glicemia de ayuno 80-130 mg/dL (reducir 4 UI si glicemia < 70 mg/dL).',
          alternativa_alergia: 'Si hipoglicemias nocturnas repetidas con NPH pese a ajuste, preferir Insulina Glargina o pasar NPH nocturna más tarde con colación proteica.',
          farmacos_ids: [
            { id: 'insulina-nph', label: 'Insulina NPH' },
            { id: 'insulina-glargina', label: 'Insulina Glargina' },
            { id: 'metformina', label: 'Metformina' }
          ],
          notas: 'Capacitar en técnica de inyección, rotación de sitios abdominales y regla 15x15 ante hipoglicemia.'
        },
        {
          nivel: 'Escalón 4: Intensificación Basal-Plus / Basal-Bolus y Derivación',
          primera_linea: 'Si HbA1c sigue fuera de meta con NPH > 0,5 UI/kg/día: dividir NPH (2/3 AM - 1/3 PM) o agregar Insulina Cristalina / Rápida 4 UI preprandial antes de la comida principal. Derivar a Policlínico Diabetes/Endocrinología si descompensación persistente o VFG < 30 mL/min.',
          alternativa_alergia: 'Derivación inmediata a Urgencia ante sospecha clínica/bioquímica de CAD o Estado Hiperosmolar.',
          farmacos_ids: [
            { id: 'insulina-nph', label: 'Insulina NPH' },
            { id: 'insulina-cristalina', label: 'Insulina Cristalina' },
            { id: 'insulina-glargina', label: 'Insulina Glargina' }
          ],
          notas: 'Suspender sulfonilureas al intensificar con esquema basal-bolus.'
        }
      ],
      signos_alarma: 'Respiración de Kussmaul, aliento cetónico, dolor abdominal/vómitos, compromiso de conciencia o deshidratación severa (CAD/EHH), hipoglicemia recurrente o pie diabético infectado/isquémico (derivación urgente).'
    },
    {
      id: 'dislipidemia-pscv',
      titulo: 'Dislipidemia y Prevención Cardiovascular (PSCV / ACC-AHA)',
      especialidad: 'Cardiovascular / PSCV / Metabólico',
      criterios_estratificacion: 'Estratificar Riesgo Cardiovascular (PSCV MINSAL / ACC-AHA): Moderado, Alto (DM2, ERC etapa 3b-4, HTA + factores de riesgo o LDL >= 190 mg/dL) y Muy Alto (Prevención secundaria: IAM, ACV/AIT, enfermedad arterial periférica).',
      escalones: [
        {
          nivel: 'Escalón 1: RCV Moderado / Prevención Primaria',
          primera_linea: 'Atorvastatina 10 a 20 mg/día VO nocturna (meta LDL < 100 mg/dL) junto a dieta cardioprotectora, ejercicio regular y cese tabáquico.',
          alternativa_alergia: 'Si mialgias leves sin alza de CK: cambiar a Rosuvastatina 5-10 mg o esquema en días alternos antes de suspender estatina.',
          farmacos_ids: [
            { id: 'atorvastatina', label: 'Atorvastatina' },
            { id: 'rosuvastatina', label: 'Rosuvastatina' }
          ],
          notas: 'Controlar perfil lipídico a las 6-8 semanas de iniciado o ajustado el tratamiento.'
        },
        {
          nivel: 'Escalón 2: RCV Alto (DM2, ERC 3b-4, HTA + FR o LDL >= 190 mg/dL)',
          primera_linea: 'Atorvastatina 40 mg/día VO (meta LDL < 70 mg/dL y reducción >= 50% respecto al basal).',
          alternativa_alergia: 'Rosuvastatina 10-20 mg/día si intolerancia o interacciones CYP3A4 relevantes con atorvastatina.',
          farmacos_ids: [
            { id: 'atorvastatina', label: 'Atorvastatina 40 mg' },
            { id: 'rosuvastatina', label: 'Rosuvastatina' }
          ],
          notas: 'En DM2 de larga data o ERC etapa 3b-4 iniciar estatina independiente del valor basal de LDL.'
        },
        {
          nivel: 'Escalón 3: RCV Muy Alto / Prevención Secundaria (IAM, ACV, EAP)',
          primera_linea: 'Atorvastatina 80 mg/día VO (o Rosuvastatina 20-40 mg/día) para meta LDL < 55 mg/dL. Si no alcanza meta a las 6-8 semanas, agregar Ezetimiba 10 mg/día VO.',
          alternativa_alergia: 'Si intolerancia a dosis altas de estatina, combinar dosis máxima tolerada + Ezetimiba 10 mg/día.',
          farmacos_ids: [
            { id: 'atorvastatina', label: 'Atorvastatina 80 mg' },
            { id: 'rosuvastatina', label: 'Rosuvastatina 20-40 mg' },
            { id: 'ezetimiba', label: 'Ezetimiba 10 mg' }
          ],
          notas: 'Vigilar interacciones de Atorvastatina con Claritromicina, Eritromicina, Fluconazol y Gemfibrozilo.'
        },
        {
          nivel: 'Escalón 4: Hipertrigliceridemia',
          primera_linea: 'TG 150-499 mg/dL: optimizar dieta sin alcohol/azúcares simples, control glicémico y estatina según RCV. TG >= 500 mg/dL (riesgo de pancreatitis aguda): Fenofibrato 160-200 mg/día o Gemfibrozilo 600 mg c/12 h VO.',
          alternativa_alergia: 'NUNCA combinar Gemfibrozilo con estatina por alto riesgo de rabdomiólisis; si se requiere fibrato + estatina por especialista, usar Fenofibrato.',
          farmacos_ids: [
            { id: 'fenofibrato', label: 'Fenofibrato' },
            { id: 'gemfibrozilo', label: 'Gemfibrozilo' },
            { id: 'atorvastatina', label: 'Atorvastatina' }
          ],
          notas: 'Descartar DM2 descompensada, hipotiroidismo y uso de estrógenos/corticoides ante hipertrigliceridemia severa.'
        }
      ],
      signos_alarma: 'Dolor abdominal en faja con vómitos en hipertrigliceridemia severa (pancreatitis aguda), dolor muscular intenso/debilidad proximal con coluria (rabdomiólisis -> medir CK y suspender).'
    },
    {
      id: 'insuficiencia-cardiaca-pscv',
      titulo: 'Insuficiencia Cardíaca Crónica (IC con FEVI Reducida — APS)',
      especialidad: 'Cardiovascular / Crónicos APS',
      criterios_estratificacion: 'Clasificación funcional NYHA (I-IV) y fracción de eyección (FEVI <= 40%). Evaluar estado de volemia (congestión pulmonar/periférica), PA, FC, K+ y VFG en cada control. Todo paciente con FEVI reducida requiere cuádruple terapia modificadora de pronóstico según tolerancia.',
      escalones: [
        {
          nivel: 'Escalón 1: Pilares Fundamentales (Neurohormonales)',
          primera_linea: 'IECA/ARA-II (Enalapril 10-20 mg c/12 h o Losartán 50-100 mg/día) o ARNI (Sacubitrilo/Valsartán si persiste sintomático) + Betabloqueador con evidencia en IC (Carvedilol o Bisoprolol, iniciar en paciente euvolémico y titular cada 2 semanas).',
          alternativa_alergia: 'Si cambia de Enalapril a Sacubitrilo/Valsartán, cumplir washout estricto de 36 horas sin IECA por riesgo de angioedema.',
          farmacos_ids: [
            { id: 'enalapril', label: 'Enalapril' },
            { id: 'losartan', label: 'Losartán' },
            { id: 'sacubitril-valsartan', label: 'Sacubitrilo / Valsartán' },
            { id: 'carvedilol', label: 'Carvedilol' },
            { id: 'bisoprolol', label: 'Bisoprolol' }
          ],
          notas: 'No suspender betabloqueadores crónicos ante descompensaciones leves salvo shock cardiogénico o bradicardia severa.'
        },
        {
          nivel: 'Escalón 2: Bloqueo Neurohormonal Completo (Cuádruple Terapia)',
          primera_linea: 'Agregar antagonista mineralocorticoide (Espironolactona 25 mg/día VO) + iSGLT2 (Empagliflozina 10 mg/día o Dapagliflozina 10 mg/día VO, con beneficio independiente de diabetes).',
          alternativa_alergia: 'Si K+ > 5,0 mEq/L o VFG < 30 mL/min diferir espironolactona hasta estabilización y ajustar con Cardiología.',
          farmacos_ids: [
            { id: 'espironolactona', label: 'Espironolactona' },
            { id: 'empagliflozina', label: 'Empagliflozina' },
            { id: 'dapagliflozina', label: 'Dapagliflozina' }
          ],
          notas: 'Controlar K+ y creatinina a los 7-14 días tras iniciar o subir dosis de Espironolactona/IECA/ARNI.'
        },
        {
          nivel: 'Escalón 3: Manejo de Congestión (Sintomático)',
          primera_linea: 'Furosemida 20 a 40 mg VO al día (o c/12 h según sobrecarga hídrica) + restricción hidrosalina moderada y control diario de peso corporal (alertar si sube > 2 kg en 3 días).',
          alternativa_alergia: 'En edema refractario a dosis altas de furosemida oral o disnea de reposo: derivar a urgencia/especialista para diurético EV.',
          farmacos_ids: [
            { id: 'furosemida', label: 'Furosemida' }
          ],
          notas: 'Evitar AINEs (ibuprofeno, diclofenaco, ketoprofeno) porque precipitan descompensación aguda e insuficiencia renal.'
        }
      ],
      signos_alarma: 'Ortopnea o disnea paroxística nocturna progresiva, disnea de reposo, crepitaciones pulmonares/edema pulmonar agudo, hipotensión sintomática, síncope o alza súbita de peso >= 2 kg en 48-72 h.'
    },
    {
      id: 'hipotiroidismo-pscv',
      titulo: 'Hipotiroidismo Primario y Subclínico (APS)',
      especialidad: 'Endocrino / Metabólico / PSCV',
      criterios_estratificacion: 'Diferenciar Hipotiroidismo Clínico (TSH elevada + T4L baja) vs. Subclínico (TSH elevada + T4L normal). Evaluar edad (< 65 vs. >= 65 años), cardiopatía isquémica/arritmias y embarazo/deseo gestacional.',
      escalones: [
        {
          nivel: 'Escalón 1: Hipotiroidismo Clínico (Adulto < 65 años sin cardiopatía)',
          primera_linea: 'Levotiroxina 1,6 mcg/kg/día VO dosis plena en ayunas (30-60 min antes del desayuno solo con agua; separar 4 horas de hierro, calcio, antiácidos e IBP). Control TSH en 6-8 semanas (meta TSH 0,5-2,5 mUI/L; en adulto mayor 3,0-5,0 mUI/L).',
          alternativa_alergia: 'Si mala adherencia en ayunas matinal, puede indicarse al acostarse 3-4 horas tras la cena.',
          farmacos_ids: [
            { id: 'levotiroxina', label: 'Levotiroxina' }
          ],
          notas: 'Confirmar adecuada absorción y adherencia antes de escalar sobre 2 mcg/kg/día.'
        },
        {
          nivel: 'Escalón 2: Adulto Mayor >= 65 años o Cardiopatía Isquémica / Arritmias',
          primera_linea: 'Esquema "Start low, go slow": iniciar Levotiroxina 12,5 a 25 mcg/día VO y titular de a 12,5-25 mcg cada 4-6 semanas vigilando aparición de angina, disnea o palpitaciones.',
          alternativa_alergia: 'En pacientes muy añosos (> 80 años) aceptar meta más conservadora (TSH 3,0-6,0 mUI/L) evitando sobretratamiento.',
          farmacos_ids: [
            { id: 'levotiroxina', label: 'Levotiroxina' }
          ],
          notas: 'La reposición brusca en coronarios puede desencadenar angina o arritmias ventriculares/FA.'
        },
        {
          nivel: 'Escalón 3: Hipotiroidismo Subclínico (TSH elevada + T4L normal)',
          primera_linea: 'Repetir TSH + T4L + Anti-TPO en 2-3 meses para confirmar persistencia. Tratar con Levotiroxina si TSH >= 10 mUI/L, o si TSH 4,5-9,9 mUI/L en embarazo/deseo gestacional, síntomas claros de hipotiroidismo o Anti-TPO (+) con alto RCV.',
          alternativa_alergia: 'En TSH 4,5-9,9 mUI/L asintomática en adulto mayor > 65-70 años: conducta expectante con control anual.',
          farmacos_ids: [
            { id: 'levotiroxina', label: 'Levotiroxina' }
          ],
          notas: 'Hasta un 30-50% de las elevaciones leves transitorias de TSH se normalizan espontáneamente al repetir el examen.'
        },
        {
          nivel: 'Escalón 4: Hipotiroidismo en Embarazo (Derivación ARO)',
          primera_linea: 'Aumentar dosis semanal habitual en ~25-30% (ej. tomar 2 dosis extra por semana repartidas) apenas se confirme embarazo y derivar a Alto Riesgo Obstétrico (meta TSH < 2,5 mUI/L en 1er trimestre).',
          alternativa_alergia: 'Si diagnóstico de novo en gestación, iniciar inmediatamente según TSH y recontrolar cada 4 semanas.',
          farmacos_ids: [
            { id: 'levotiroxina', label: 'Levotiroxina' }
          ],
          notas: 'Separar Levotiroxina al menos 4 horas del sulfato ferroso y carbonato de calcio prenatales.'
        }
      ],
      signos_alarma: 'Compromiso de conciencia, hipotermia, hipoventilación, hiponatremia o bradicardia severa (coma mixedematoso -> Urgencia UCI); dolor torácico o palpitaciones tras alza de dosis.'
    },
    {
      id: 'sca-iam-aps',
      titulo: 'Síndrome Coronario Agudo / IAM — Medidas Iniciales APS/SAPU',
      especialidad: 'Urgencia / Cardiovascular',
      criterios_estratificacion: 'Dolor torácico anginoso > 15-20 min o equivalente isquémico. ECG de 12 derivaciones en < 10 min para diferenciar IAM con supradesnivel ST (IAM con SDST -> reperfusión inmediata < 30 min trombólisis / < 120 min ICP) vs. SCA sin SDST.',
      escalones: [
        {
          nivel: 'Paso 1: Primeros 10 Minutos — Estabilización y ECG',
          primera_linea: 'Reposo absoluto en camilla, monitorización ECG continua + SatO2 + PA bilateral, ECG de 12 derivaciones (agregar V3R-V4R y V7-V9 si sospecha VD/posterior) y 2 vías venosas periféricas. Oxígeno SOLO si SatO2 < 90% o disnea/EPA.',
          alternativa_alergia: 'Tomar tele-ECG inmediato si disponible en SAPU/SAR para validación cardiológica urgente.',
          farmacos_ids: [],
          notas: 'Evitar hiperoxia innecesaria (O2 con SatO2 >= 90% puede causar vasoconstricción coronaria). No tomar vías arteriales si es candidato a trombólisis.'
        },
        {
          nivel: 'Paso 2: Antiagregación de Carga Inmediata',
          primera_linea: 'Ácido Acetilsalicílico (Aspirina) 250 a 300 mg VO masticados sin recubrimiento entérico + Clopidogrel 300 mg VO dosis de carga (dar 75 mg si edad >= 75 años y candidato a trombólisis; 600 mg si ICP primaria coordinada).',
          alternativa_alergia: 'Si alergia confirmada a Aspirina (anafilaxia), administrar carga de Clopidogrel 300-600 mg y notificar en hoja de traslado.',
          farmacos_ids: [
            { id: 'aspirina', label: 'Aspirina 250-300 mg' },
            { id: 'clopidogrel', label: 'Clopidogrel 300 mg' },
            { id: 'atorvastatina', label: 'Atorvastatina 80 mg' }
          ],
          notas: 'Asociar Atorvastatina 80 mg VO precoz según protocolo local una vez estabilizado.'
        },
        {
          nivel: 'Paso 3: Analgesia y Antiisquémicos (Con Precauciones)',
          primera_linea: 'Nitroglicerina 0,6 mg sublingual (repetir c/5 min hasta 3 dosis si PAS > 90 mmHg). Si dolor isquémico refractario a nitratos: Morfina 2 a 4 mg EV titulados lentamente.',
          alternativa_alergia: 'Si bradicardia o hipotensión en IAM inferior/VD: administrar carga suave de SF 0,9% 250-500 mL EV y EVITAR nitratos/morfina.',
          farmacos_ids: [
            { id: 'nitroglicerina', label: 'Nitroglicerina' },
            { id: 'morfina', label: 'Morfina EV' }
          ],
          notas: 'Nitroglicerina CONTRAINDICADA si PAS < 90 mmHg, IAM de pared inferior/VD, bradicardia < 50 lpm o uso reciente de Sildenafilo/Tadalafilo (< 24-48 h).'
        },
        {
          nivel: 'Paso 4: Activación Red GES IAM y Traslado SAMU',
          primera_linea: 'Notificación GES IAM inmediata y coordinación de traslado medicalizado urgente con desfibrilador a centro con trombólisis (meta puerta-aguja < 30 min) o hemodinamia (puerta-balón < 120 min).',
          alternativa_alergia: 'Si SAPU/hospital rural cuenta con trombólisis protocolizada y sin contraindicaciones, activar protocolo de fibrinolisis sin retraso.',
          farmacos_ids: [
            { id: 'aspirina', label: 'Aspirina' },
            { id: 'clopidogrel', label: 'Clopidogrel' }
          ],
          notas: 'Tener carro de paro y desfibrilador al lado del paciente en todo momento por riesgo de fibrilación ventricular precoz.'
        }
      ],
      signos_alarma: 'Arritmias ventriculares/FV, bradicardia extrema o BAV completo, hipotensión/shock cardiogénico, edema pulmonar agudo o dolor torácico persistente con supradesnivel ST.'
    },
    {
      id: 'acv-codigo-aps',
      titulo: 'Accidente Cerebrovascular (ACV) Agudo — Código ACV en APS',
      especialidad: 'Urgencia / Neurología',
      criterios_estratificacion: 'Escala de Cincinnati / FAST positiva (asimetría facial, paresia braquial, disartria/afasia de inicio súbito). Determinar hora exacta de inicio de síntomas o última vez visto asintomático (ventana trombólisis EV < 4,5 h). Descartar hipoglicemia de inmediato.',
      escalones: [
        {
          nivel: 'Paso 1: Detección Rápida, Hora Exacta y Descartar Hipoglicemia',
          primera_linea: 'Aplicar FAST/Cincinnati, consignar hora exacta de inicio ("última vez visto normal") y realizar Hemoglucotest (HGT) capilar inmediato (< 5 min) para descartar hipoglicemia simuladora.',
          alternativa_alergia: 'Si HGT < 60-70 mg/dL, corregir hipoglicemia EV de inmediato y reevaluar déficit neurológico.',
          farmacos_ids: [],
          notas: 'Cada minuto perdido en APS reduce la probabilidad de independencia funcional y ventana terapéutica de trombólisis/trombectomía.'
        },
        {
          nivel: 'Paso 2: Estabilización Pre-Traslado (Neuroprotección Básica)',
          primera_linea: 'Cabecera a 30°, régimen cero absoluto (riesgo de broncoaspiración), vía venosa periférica con Suero Fisiológico 0,9% (EVITAR sueros glucosados), O2 solo si SatO2 < 94% y control térmico si fiebre (Paracetamol). NO bajar PA en APS salvo PAS > 220 mmHg o PAD > 120 mmHg.',
          alternativa_alergia: 'Si PAS > 220 o PAD > 120 mmHg sostenida y médico indica descenso suave pre-traslado, usar Labetalol EV titulado con meta máx. -15%. NO dar Nifedipino ni Aspirina antes del TC cerebral.',
          farmacos_ids: [
            { id: 'labetalol', label: 'Labetalol (solo si >220/120)' },
            { id: 'paracetamol', label: 'Paracetamol (si fiebre)' }
          ],
          notas: 'PROHIBIDO administrar Aspirina o anticoagulantes en APS antes de descartar ACV hemorrágico mediante TC cerebral sin contraste.'
        },
        {
          nivel: 'Paso 3: Activación Código ACV y Derivación Urgente',
          primera_linea: 'Notificación GES ACV, pre-aviso a Urgencia receptora ("Código ACV" con hora de inicio y déficit) y traslado prioritario en ambulancia a centro con TC cerebral y trombólisis disponible.',
          alternativa_alergia: 'Registrar teléfono de familiar/testigo clave para confirmación de hora de inicio y antecedentes (uso de anticoagulantes) al llegar a Urgencia.',
          farmacos_ids: [
            { id: 'aspirina', label: 'Aspirina (solo post-TC)' }
          ],
          notas: 'Documentar explícitamente si el paciente toma anticoagulantes orales (acenocumarol, warfarina, apixabán, rivaroxabán, dabigatrán).'
        }
      ],
      signos_alarma: 'Deterioro progresivo de Glasgow, anisocoria, cefalea en estallido, vómitos explosivos, convulsiones, compromiso respiratorio o hipertensión extrema (PA > 220/120 mmHg).'
    },
    {
      id: 'anafilaxia-aguda',
      titulo: 'Anafilaxia Aguda (Adulto y Pediátrica — Urgencia APS)',
      especialidad: 'Urgencia / Pediatría',
      criterios_estratificacion: 'Inicio agudo (minutos a horas) con compromiso mucocutáneo (urticaria, angioedema) + compromiso respiratorio (estridor, sibilancias, hipoxemia) y/o hemodinámico (hipotensión, síncope) o síntomas GI persistentes tras exposición a alérgeno probable.',
      escalones: [
        {
          nivel: 'Paso 1: Adrenalina Intramuscular Inmediata (Primera Línea Única)',
          primera_linea: 'Adrenalina (Epinefrina 1:1000 = 1 mg/mL) 0,01 mg/kg IM en cara anterolateral del tercio medio del muslo (Adulto: 0,5 mg IM; Pediatría: 0,15 mg si < 25-30 kg, 0,3 mg si >= 30 kg). Repetir cada 5-15 minutos si persiste compromiso respiratorio o hipotensión.',
          alternativa_alergia: 'No tiene contraindicaciones absolutas en anafilaxia potencialmente fatal.',
          farmacos_ids: [
            { id: 'adrenalina', label: 'Adrenalina 1:1000 IM' }
          ],
          notas: 'El retraso en administrar adrenalina IM es el principal factor asociado a mortalidad. No usar vía subcutánea.'
        },
        {
          nivel: 'Paso 2: Soporte Hemodinámico y Vía Aérea',
          primera_linea: 'Posición supina con extremidades inferiores elevadas (sentado solo si disnea severa/vómitos; lateral en embarazada), Oxígeno 100% mascarilla con reservorio y bolo rápido de Suero Fisiológico 0,9% 20 mL/kg EV (repetir según perfusión).',
          alternativa_alergia: 'Si estridor laríngeo refractario tras adrenalina IM: agregar Adrenalina nebulizada 3-5 mL sin diluir y preparar manejo avanzado de vía aérea.',
          farmacos_ids: [
            { id: 'adrenalina', label: 'Adrenalina' }
          ],
          notas: 'Nunca poner de pie bruscamente al paciente durante anafilaxia por riesgo de síndrome de ventrículo vacío y paro súbito.'
        },
        {
          nivel: 'Paso 3: Coadyuvantes Segunda Línea y Observación Hospitalaria',
          primera_linea: 'Una vez asegurada la adrenalina: Hidrocortisona 200 mg EV (pediatría 4-5 mg/kg) o Prednisona VO + Clorfenamina 10 mg EV/IM (pediatría 0,25 mg/kg) + Salbutamol IDM/NBZ si broncoespasmo persistente. Derivar a Urgencia hospitalaria.',
          alternativa_alergia: 'Si el paciente recibe betabloqueadores y tiene hipotensión/bradicardia refractaria a adrenalina, considerar Glucagón EV en hospital.',
          farmacos_ids: [
            { id: 'hidrocortisona', label: 'Hidrocortisona' },
            { id: 'prednisona', label: 'Prednisona' },
            { id: 'clorfenamina', label: 'Clorfenamina' },
            { id: 'salbutamol', label: 'Salbutamol' }
          ],
          notas: 'Corticoides y antihistamínicos NUNCA reemplazan la adrenalina. Observar al menos 4-8 h (o derivar) por riesgo de reacción bifásica.'
        }
      ],
      signos_alarma: 'Estridor progresivo, edema lingual/faríngeo, ronquera aguda, hipotensión refractaria a 2 dosis de adrenalina IM + volumen o paro cardiorrespiratorio.'
    },
    {
      id: 'hipoglicemia-aguda',
      titulo: 'Hipoglicemia Aguda (Adulto y Pediátrica — APS)',
      especialidad: 'Urgencia / Endocrino / Pediatría',
      criterios_estratificacion: 'Glicemia capilar < 70 mg/dL (clínicamente significativa < 54 mg/dL o síntomas autonómicos/neuroglucopénicos). Evaluar nivel de conciencia, seguridad de vía oral y causa desencadenante (insulina, sulfonilureas como Glibenclamida, ayuno o sepsis).',
      escalones: [
        {
          nivel: 'Escalón 1: Paciente Consciente con Vía Oral Segura (Regla 15x15)',
          primera_linea: 'Administrar 15 a 20 g de carbohidratos de absorción rápida (ej. 1 vaso de agua con 3 cucharaditas de azúcar, 200 mL de jugo azucarado o 3 tabletas de glucosa). Recontrolar HGT a los 15 minutos; repetir carga si sigue < 70 mg/dL y luego dar colación con carbohidratos complejos/proteína.',
          alternativa_alergia: 'En lactantes o niños pequeños ajustar carga oral a 0,3 g/kg de glucosa o leche materna/fórmula si consciente.',
          farmacos_ids: [
            { id: 'glibenclamida', label: 'Glibenclamida (revisar uso)' },
            { id: 'insulina-nph', label: 'Insulina NPH' }
          ],
          notas: 'No usar alimentos con alta grasa (chocolate, pasteles) inicialmente porque retrasan la absorción gástrica de la glucosa.'
        },
        {
          nivel: 'Escalón 2: Compromiso de Conciencia o Intolerancia Oral (Vía EV)',
          primera_linea: 'Suero Glucosado EV inmediato: Adulto 15-25 g glucosa EV (50-80 mL de SG 30% o 150-250 mL de SG 10% en bolo lento); Pediatría 2 mL/kg de SG 10% EV lento (0,2 g/kg). Recontrolar HGT a los 15 min e iniciar mantención con SG 5-10% según requerimiento.',
          alternativa_alergia: 'Si no se logra acceso venoso en domicilio/box: Glucagón 1 mg IM/SC (0,5 mg si < 25 kg) si está disponible.',
          farmacos_ids: [
            { id: 'glibenclamida', label: 'Glibenclamida (riesgo prolongado)' },
            { id: 'insulina-cristalina', label: 'Insulina Cristalina' }
          ],
          notas: 'Si la hipoglicemia es secundaria a Sulfonilureas (Glibenclamida) o insulina de acción prolongada, DERIVAR a Urgencia Hospitalaria por alto riesgo de recurrencia durante 24-48 horas.'
        }
      ],
      signos_alarma: 'Convulsiones, coma o déficit neurológico persistente tras normalizar HGT, hipoglicemia por Glibenclamida o sobredosis de insulina, falla renal/hepática aguda o imposibilidad de mantener normoglicemia.'
    },
    {
      id: 'hda-aps',
      titulo: 'Hemorragia Digestiva Alta (HDA) — Estabilización en APS',
      especialidad: 'Urgencia / Digestivo',
      criterios_estratificacion: 'Hematemesis, vómitos en borra de café o melena con/sin compromiso hemodinámico. Evaluar signos vitales (taquicardia, hipotensión ortostática o shock), antecedentes de daño hepático crónico (várices esofágicas), uso de AINEs, Aspirina o anticoagulantes.',
      escalones: [
        {
          nivel: 'Paso 1: Reanimación Hemodinámica y Medidas Generales',
          primera_linea: 'Instalar 2 vías venosas periféricas gruesas (16-18G), reposición prudente de volumen con cristaloides SF 0,9% (bolos de 250-500 mL según PA/FC manteniendo PAS 90-100 mmHg), régimen cero absoluto, O2 si SatO2 < 94% y suspender de inmediato AINEs, antiagregantes y anticoagulantes.',
          alternativa_alergia: 'Solicitar grupo/Rh y hemograma/pruebas de coagulación si el centro cuenta con laboratorio rápido mientras llega ambulancia.',
          farmacos_ids: [],
          notas: 'Evitar sobre-resucitación agresiva con volumen en sospecha de sangrado variceal por riesgo de aumentar presión portal y resangrado.'
        },
        {
          nivel: 'Paso 2: Farmacoterapia Inicial y Derivación Urgente',
          primera_linea: 'Omeprazol 80 mg EV en bolo (2 ampollas de 40 mg EV lento) antes del traslado y derivación urgente a Urgencia Hospitalaria con disponibilidad de endoscopía digestiva alta y banco de sangre.',
          alternativa_alergia: 'Si se sospecha HDA variceal (paciente cirrótico), priorizar traslado inmediato a centro con terapia vasoactiva EV (terlipresina/octreótido), profilaxis antibiótica y ligadura endoscópica.',
          farmacos_ids: [
            { id: 'omeprazol', label: 'Omeprazol 80 mg EV' }
          ],
          notas: 'No colocar sonda nasogástrica de rutina en APS ni administrar carbón activado (dificulta la endoscopía).'
        }
      ],
      signos_alarma: 'Hipotensión (PAS < 90 mmHg), taquicardia marcada, síncope, hematemesis fresca abundante, compromiso de conciencia o estigmas de cirrosis descompensada (ascitis, ictericia, encefalopatía).'
    },
    {
      id: 'gea-deshidratacion',
      titulo: 'Gastroenteritis Aguda y Deshidratación (Pediátrica y Adulto)',
      especialidad: 'Pediatría / Digestivo / APS',
      criterios_estratificacion: 'Evaluar grado de deshidratación: Sin deshidratación (Plan A: alerta, lágrimas presentes, mucosas húmedas, diuresis normal); Leve a Moderada (Plan B: sed intensa, mucosas secas, ojos levemente hundidos, signo del pliegue lento, decaimiento); Severa/Shock (Plan C: letargia, llene capilar > 2-3 s, incapacidad de beber, taquicardia/hipotensión).',
      escalones: [
        {
          nivel: 'Escalón 1: Plan A — Sin Deshidratación (Manejo Ambulatorio)',
          primera_linea: 'Sales de Rehidratación Oral (SRO hipoosmolares) fraccionadas tras cada deposición líquida o vómito (50-100 mL en < 2 años; 100-200 mL en >= 2 años). Mantener lactancia materna a demanda y alimentación habitual sin forzar ni suspender.',
          alternativa_alergia: 'Evitar bebidas gaseosas, jugos muy azucarados o té cargado; en niños evitar antidiarreicos (loperamida) y antieméticos repetidos en domicilio.',
          farmacos_ids: [],
          notas: 'Los antibióticos NO están indicados de rutina (mayoría etiología viral); educar signos de reconsulta a cuidadores.'
        },
        {
          nivel: 'Escalón 2: Plan B — Deshidratación Leve a Moderada (Sala IRA/ERA o Box)',
          primera_linea: 'SRO 50 a 100 mL/kg fraccionado en 4 horas (cucharaditas o jeringa de 5 mL cada 1-2 minutos). Si vómitos incoercibles que impiden tolerar TRO: Ondansetrón dosis única (0,15 mg/kg VO/EV; orientativo 2 mg si 8-15 kg, 4 mg si 15-30 kg, 8 mg si > 30 kg).',
          alternativa_alergia: 'Si falla tolerancia oral tras Ondansetrón y SRO fraccionada, considerar gastroclisis por SNG en centro capacitado o hidratación EV.',
          farmacos_ids: [
            { id: 'ondansetron', label: 'Ondansetrón' },
            { id: 'paracetamol', label: 'Paracetamol (si fiebre)' }
          ],
          notas: 'Reevaluar hidratación a las 4 horas; al hidratarse pasar a Plan A. Evitar ondansetrón en síndrome QT largo o diarrea disentérica grave.'
        },
        {
          nivel: 'Escalón 3: Plan C — Deshidratación Severa / Shock Hipovolémico',
          primera_linea: 'Acceso venoso inmediato (o intraóseo si shock pediátrico sin vía) y bolo rápido de Suero Fisiológico 0,9% 20 mL/kg EV en 15-20 minutos (repetir si persiste shock) + derivación inmediata a Urgencia Hospitalaria.',
          alternativa_alergia: 'Ringer Lactato 20 mL/kg EV como alternativa equivalente a SF 0,9%.',
          farmacos_ids: [
            { id: 'ondansetron', label: 'Ondansetrón' }
          ],
          notas: 'Controlar HGT en lactantes deshidratados graves para descartar hipoglicemia asociada.'
        }
      ],
      signos_alarma: 'Letargia/somnolencia extrema, llene capilar > 2-3 s, ojos muy hundidos sin lágrimas, vómitos biliosos o persistentes pese a TRO fraccionada, disentería (sangre/mucus en deposiciones con fiebre alta), oligoanuria > 6-8 h o edad < 3 meses.'
    },
    {
      id: 'lumbago-agudo-aps',
      titulo: 'Lumbago Agudo y Dolor Musculoesquelético Mecánico (APS)',
      especialidad: 'Dolor / Crónicos APS',
      criterios_estratificacion: 'Descartar Banderas Rojas antes de asumir origen mecánico: síndrome de cauda equina (retención urinaria, anestesia en silla de montar), déficit motor progresivo, fiebre/escalofríos (espondilodiscitis), antecedente de cáncer, trauma mayor u osteoporosis con fractura vertebral.',
      escalones: [
        {
          nivel: 'Escalón 1: Lumbago Mecánico Sin Banderas Rojas (Base)',
          primera_linea: 'Educación tranquilizadora (curso benigno autolimitado), mantener actividad física tolerable evitando reposo absoluto en cama, calor local superficial y Paracetamol 1 g cada 8 horas VO.',
          alternativa_alergia: 'Medidas físicas y kinesioterapia precoz según disponibilidad.',
          farmacos_ids: [
            { id: 'paracetamol', label: 'Paracetamol' }
          ],
          notas: 'No solicitar radiografía ni resonancia de rutina en lumbago agudo (< 4-6 semanas) sin banderas rojas.'
        },
        {
          nivel: 'Escalón 2: Dolor Inflamatorio Moderado',
          primera_linea: 'Agregar AINE oral por ciclo corto de 3 a 5 días: Ibuprofeno 400-600 mg c/8 h VO, Naproxeno 500 mg c/12 h VO o Ketoprofeno 50 mg c/8 h VO + Omeprazol 20 mg/día si factores de riesgo GI.',
          alternativa_alergia: 'Si contraindicación a AINEs (ERC, HDA previa, IC, adulto mayor frágil): optimizar Paracetamol o considerar Tramadol dosis bajas por curso muy breve.',
          farmacos_ids: [
            { id: 'ibuprofeno', label: 'Ibuprofeno' },
            { id: 'naproxeno', label: 'Naproxeno' },
            { id: 'ketoprofeno', label: 'Ketoprofeno' },
            { id: 'omeprazol', label: 'Omeprazol' }
          ],
          notas: 'Limitar duración de AINEs al mínimo tiempo eficaz para reducir toxicidad renal, GI y cardiovascular.'
        },
        {
          nivel: 'Escalón 3: Contractura Muscular Severa o Componente Radicular (Ciática)',
          primera_linea: 'Si contractura severa asociada: agregar relajante muscular nocturno por máx. 5 días (Ciclobenzaprina 5-10 mg en la noche, advertir somnolencia y evitar en adulto mayor). Si radiculopatía/ciática neuropática persistente: evaluar Pregabalina (iniciar 75 mg/noche y titular) o derivar.',
          alternativa_alergia: 'Si dolor radicular agudo incapacitante sin respuesta, evaluar derivación a Traumatología/Neurología; en urgencia sin mejoría puede usarse dosis breve de analgesia EV.',
          farmacos_ids: [
            { id: 'ciclobenzaprina', label: 'Ciclobenzaprina' },
            { id: 'pregabalina', label: 'Pregabalina' }
          ],
          notas: 'No prolongar relajantes musculares más de 5-7 días y advertir no conducir si produce sedación.'
        }
      ],
      signos_alarma: 'Retención/incontinencia urinaria o fecal, anestesia perineal en silla de montar, paresia progresiva o pie caído (derivación neuroquirúrgica INMEDIATA), fiebre o baja de peso inexplicable.'
    },
    {
      id: 'migrana-cefalea-aps',
      titulo: 'Crisis Migrañosa y Cefalea Primaria en APS',
      especialidad: 'Neurología / APS',
      criterios_estratificacion: 'Descartar Banderas Rojas de cefalea secundaria (inicio en estallido/trueno, fiebre/rigidez de nuca, focalidad neurológica, edema de papila, > 50 años primer episodio, embarazo/puerperio o cáncer). Tratar precozmente al inicio de la crisis.',
      escalones: [
        {
          nivel: 'Escalón 1: Crisis Migrañosa Leve a Moderada (Tratamiento Precoz)',
          primera_linea: 'Administrar al inicio del dolor: Ibuprofeno 600 mg VO o Naproxeno 500-550 mg VO o Paracetamol 1 g VO + Metoclopramida 10 mg VO (mejora la motilidad/absorción gástrica y controla náuseas).',
          alternativa_alergia: 'Reposo en habitación oscura y silenciosa junto a hidratación.',
          farmacos_ids: [
            { id: 'ibuprofeno', label: 'Ibuprofeno' },
            { id: 'naproxeno', label: 'Naproxeno' },
            { id: 'paracetamol', label: 'Paracetamol' },
            { id: 'metoclopramida', label: 'Metoclopramida' }
          ],
          notas: 'Limitar analgésicos/AINEs a < 10-15 días al mes para evitar cefalea por abuso de medicación.'
        },
        {
          nivel: 'Escalón 2: Crisis Moderada a Severa o Refractaria a AINEs',
          primera_linea: 'Sumatriptán 50 a 100 mg VO al inicio de la fase de cefalea (no durante el aura; repetir 1 dosis a las 2 h si recurre, máx. 200 mg/día). En box/urgencia SAPU: Ketoprofeno 100 mg EV (o Ketorolaco) + Metoclopramida 10 mg EV en SF 0,9%.',
          alternativa_alergia: 'En pacientes con contraindicación a triptanes (cardiopatía isquémica, HTA no controlada, ACV previo), usar esquema EV con Metoclopramida + AINE EV (o Dexametasona dosis única en estatus migrañoso para reducir recurrencia).',
          farmacos_ids: [
            { id: 'sumatriptan', label: 'Sumatriptán' },
            { id: 'ketoprofeno', label: 'Ketoprofeno' },
            { id: 'metoclopramida', label: 'Metoclopramida' },
            { id: 'dexametasona', label: 'Dexametasona' }
          ],
          notas: 'Sumatriptán CONTRAINDICADO en cardiopatía coronaria, angina, ACV/AIT, HTA mal controlada o uso < 24 h con ergotamina. Evitar opioides (tramadol/morfina) en migraña.'
        },
        {
          nivel: 'Escalón 3: Profilaxis en APS (>= 4 crisis/mes o alta discapacidad)',
          primera_linea: 'Amitriptilina 12,5 a 25 mg/noche VO (útil si coexiste insomnio o cefalea tensional; evitar en adulto mayor) o Propranolol 40 a 80 mg/día VO dividido c/12 h (evitar si asma, bradicardia o depresión severa).',
          alternativa_alergia: 'Topiramato o Ácido Valproico (prohibido en mujeres en edad fértil sin anticoncepción segura por teratogenicidad) según disponibilidad/derivación.',
          farmacos_ids: [
            { id: 'amitriptilina', label: 'Amitriptilina' },
            { id: 'propranolol', label: 'Propranolol' }
          ],
          notas: 'La profilaxis requiere 6 a 8 semanas a dosis estable para evaluar eficacia (reducción >= 50% de días de migraña). Llevar calendario de cefaleas.'
        }
      ],
      signos_alarma: 'Cefalea en estallido ("el peor dolor de mi vida"), fiebre o rigidez de nuca, déficit neurológico focal persistente, convulsiones, edema de papila, cambio de patrón en > 50 años o embarazo/puerperio (descartar preeclampsia/trombosis venosa).'
    },
    {
      id: 'depresion-ansiedad-aps',
      titulo: 'Episodio Depresivo y Trastorno Ansioso en APS (Salud Mental)',
      especialidad: 'Salud Mental / Crónicos APS',
      criterios_estratificacion: 'Evaluar severidad clínica (PHQ-9 / GAD-7 o criterios CIE-10/GES Depresión), tamizar SIEMPRE riesgo suicida (ideación, plan, intentos previos), episodios previos de manía/hipomanía (descartar trastorno bipolar antes de ISRS) y consumo de sustancias.',
      escalones: [
        {
          nivel: 'Escalón 1: Depresión Leve / Ansiedad Inicial (Sin Riesgo Suicida)',
          primera_linea: 'Psicoeducación, intervención psicosocial individual o grupal, higiene del sueño, activación conductual y ejercicio físico regular supervisado. Reevaluar evolución en 2-4 semanas.',
          alternativa_alergia: 'Asociar farmacoterapia si persisten síntomas pese a medidas psicosociales o antecedente de depresión moderada-grave previa.',
          farmacos_ids: [],
          notas: 'Confirmar acceso a programa Salud Mental del CESFAM y apoyo psicosocial/dupla.'
        },
        {
          nivel: 'Escalón 2: Depresión Moderada o TAG — Primera Línea ISRS',
          primera_linea: 'Sertralina 50 mg/día VO en la mañana (iniciar 25 mg x 7 días; rango 50-150 mg/día) o Fluoxetina 20 mg/día (iniciar 10 mg si ansiedad marcada) o Escitalopram 10 mg/día (máx. 20 mg/día; 10 mg en > 65 años). Evaluar respuesta clínica a las 4-6 semanas.',
          alternativa_alergia: 'Si ansiedad inicial severa o insomnio agudo mientras inicia efecto del ISRS: Clonazepam 0,25-0,5 mg c/12 h VO por máximo 2 a 4 semanas con plan explícito de retiro gradual.',
          farmacos_ids: [
            { id: 'sertralina', label: 'Sertralina' },
            { id: 'fluoxetina', label: 'Fluoxetina' },
            { id: 'escitalopram', label: 'Escitalopram' },
            { id: 'clonazepam', label: 'Clonazepam (uso breve)' }
          ],
          notas: 'Advertir al paciente que el efecto antidepresivo demora 2-4 semanas y puede haber leve aumento transitorio de ansiedad/náuseas los primeros días. No suspender bruscamente.'
        },
        {
          nivel: 'Escalón 3: Falla a Primer ISRS o Comorbilidad (Dolor / Insomnio)',
          primera_linea: 'Tras verificar dosis plena y adherencia por 6-8 semanas sin respuesta: cambiar a otro ISRS o a antidepresivo dual (Venlafaxina 75-150 mg/día o Duloxetina 60 mg/día si dolor neuropático asociado; o Mirtazapina 15-30 mg/noche si insomnio marcado e hiporexia).',
          alternativa_alergia: 'Si depresión grave con riesgo suicida, síntomas psicóticos, depresión refractaria a 2 esquemas o sospecha de bipolaridad: derivar a Psiquiatría (GES / COSAM).',
          farmacos_ids: [
            { id: 'venlafaxina', label: 'Venlafaxina' },
            { id: 'duloxetina', label: 'Duloxetina' },
            { id: 'mirtazapina', label: 'Mirtazapina' }
          ],
          notas: 'Mantener tratamiento antidepresivo exitoso al menos 6 a 12 meses tras remisión completa en primer episodio.'
        }
      ],
      signos_alarma: 'Ideación suicida activa con planificación o intención, intento suicida reciente, síntomas psicóticos (delirios/alucinaciones), viraje maníaco/hipomaníaco o deterioro funcional grave con rechazo alimentario -> Derivación URGENTE a Psiquiatría/Urgencia.'
    },
    {
      id: 'dermatitis-escabiosis-aps',
      titulo: 'Dermatitis Atópica y Escabiosis (Dermatología APS)',
      especialidad: 'Dermatología / Pediatría / APS',
      criterios_estratificacion: 'En Dermatitis Atópica diferenciar mantenimiento (xerosis) vs. brote agudo leve/moderado y zona comprometida (cara/pliegues vs. tronco/extremidades) o sobreinfección bacteriana. En Escabiosis confirmar prurito de predominio nocturno, lesiones en surcos/pliegues interdigitales y contactos sintomáticos.',
      escalones: [
        {
          nivel: 'Dermatitis Atópica — Escalón 1: Mantenimiento Diario',
          primera_linea: 'Emolientes espesos sin perfume aplicados 2 veces al día (especialmente dentro de los 3 minutos post-baño) + baños cortos (5-10 min) con agua tibia usando syndet o sustituto de jabón sin fragancia.',
          alternativa_alergia: 'Evitar ropa sintética/lana en contacto directo con la piel (preferir algodón) y suavizantes perfumados.',
          farmacos_ids: [],
          notas: 'La restauración continua de la barrera cutánea reduce significativamente la frecuencia de brotes y uso de corticoides.'
        },
        {
          nivel: 'Dermatitis Atópica — Escalón 2: Brote Agudo Leve a Moderado',
          primera_linea: 'Corticoide tópico según zona por 7-14 días: Hidrocortisona 1% crema c/12 h en cara, cuello, pliegues o lactantes; Betametasona 0,05% o Mometasona 0,1% crema c/24 h en tronco y extremidades. Si prurito nocturno interrumpe el sueño: Clorfenamina o Hidroxicina nocturna por ciclo breve.',
          alternativa_alergia: 'En dermatitis crónica liquenificada o brotes con impetiginización (costras melicéricas): asociar manejo antibiótico tópico/oral (Cefadroxilo/Flucloxacilina).',
          farmacos_ids: [
            { id: 'hidrocortisona-topica', label: 'Hidrocortisona 1% Tópica' },
            { id: 'betametasona-topica', label: 'Betametasona 0,05% Tópica' },
            { id: 'mometasona-topica', label: 'Mometasona 0,1% Tópica' },
            { id: 'clorfenamina', label: 'Clorfenamina' },
            { id: 'hidroxicina', label: 'Hidroxicina' }
          ],
          notas: 'Nunca usar corticoides tópicos de alta potencia en cara, genitales, axilas ni bajo oclusión del pañal.'
        },
        {
          nivel: 'Escabiosis (Sarna) — Tratamiento Familiar Simultáneo',
          primera_linea: 'Permetrina 5% crema aplicada en piel limpia y seca del cuello hacia abajo (incluyendo espacios interdigitales, pliegues, bajo uñas y genitales externos) durante 8-12 horas en la noche; lavar al despertar y REPETIR estrictamente a los 7 días.',
          alternativa_alergia: 'En < 2 meses consultar esquema seguro (vaselina azufrada según indicación); en lactantes/adultos mayores frágiles incluir cuero cabelludo/retroauricular evitando ojos y boca.',
          farmacos_ids: [
            { id: 'permetrina-5', label: 'Permetrina 5% Crema' },
            { id: 'clorfenamina', label: 'Clorfenamina (prurito residual)' }
          ],
          notas: 'CLAVE DEL ÉXITO: Tratar el MISMO DÍA a todos los convivientes y contactos estrechos aunque no tengan picazón. Lavar ropa de cama/vestir en agua caliente (>= 60 °C) o aislar en bolsa cerrada por 72 horas.'
        }
      ],
      signos_alarma: 'Erupción generalizada con fiebre y vesículas umbilicadas dolorosas (eccema herpético -> Urgencia), eritrodermia (> 90% superficie corporal), impetiginización extensa o escabiosis costrosa (noruega) en inmunosuprimidos.'
    },
    {
      id: 'erc-nefroproteccion-aps',
      titulo: 'Enfermedad Renal Crónica (ERC) — Nefroprotección en APS',
      especialidad: 'Nefrología / Cardiovascular / PSCV',
      criterios_estratificacion: 'Clasificación KDIGO según VFG (G1-G5 por CKD-EPI) y Albuminuria (A1 < 30, A2 30-300, A3 > 300 mg/g). Confirmar cronicidad >= 3 meses. Tamizaje anual obligatorio en todo paciente con HTA, DM2 o enfermedad cardiovascular.',
      escalones: [
        {
          nivel: 'Escalón 1: Tamizaje, Clasificación KDIGO y Control de Factores',
          primera_linea: 'Calcular VFG (CKD-EPI) y medir relación Albuminuria/Creatininuria (RAC) anual en todo paciente con HTA o DM2. Control estricto de PA (< 130/80 mmHg si albuminuria), HbA1c y estatinas según RCV.',
          alternativa_alergia: 'Solicitar ecografía renal y sedimento de orina completo ante sospecha de causa obstructiva o glomerular.',
          farmacos_ids: [
            { id: 'atorvastatina', label: 'Atorvastatina' }
          ],
          notas: 'Educar restricción de sodio, cese tabáquico e inmunización (influenza, neumococo y VHB si progresión).'
        },
        {
          nivel: 'Escalón 2: Bloqueo SRAA + iSGLT2 (Pilares de Nefroprotección)',
          primera_linea: 'Iniciar Enalapril o Losartán a dosis máxima tolerada si RAC >= 30 mg/g (o HTA) + Empagliflozina o Dapagliflozina 10 mg/día VO (si VFG >= 20 mL/min). Tolerar caída inicial funcional de VFG hasta 20-25% y alza de K+ hasta 5,4 mEq/L.',
          alternativa_alergia: 'Si no tolera iSGLT2 o VFG < 20 mL/min, mantener máximo bloqueo SRAA tolerado controlando ELP y creatinina a las 2-4 semanas.',
          farmacos_ids: [
            { id: 'enalapril', label: 'Enalapril' },
            { id: 'losartan', label: 'Losartán' },
            { id: 'empagliflozina', label: 'Empagliflozina' },
            { id: 'dapagliflozina', label: 'Dapagliflozina' }
          ],
          notas: 'La combinación IECA/ARA-II + iSGLT2 frena significativamente la progresión a diálisis y reduce eventos cardiovasculares.'
        },
        {
          nivel: 'Escalón 3: Ajuste de Fármacos Nefrotóxicos y Derivación a Nefrología',
          primera_linea: 'SUSPENDER AINEs de forma estricta (preferir Paracetamol), ajustar Metformina (máx. 1000 mg/día si VFG 30-44; suspender si < 30), antibióticos y estatinas según VFG. Derivar a Nefrología si VFG < 30 mL/min (Etapa 4), RAC >= 300 mg/g persistente, caída de VFG > 5 mL/min/año o hematuria glomerular.',
          alternativa_alergia: 'En DM2 con VFG < 30 mL/min preferir Linagliptina 5 mg/día o Insulina con titulación cuidadosa.',
          farmacos_ids: [
            { id: 'metformina', label: 'Metformina (ajustar)' },
            { id: 'linagliptina', label: 'Linagliptina' },
            { id: 'paracetamol', label: 'Paracetamol (analgesia segura)' }
          ],
          notas: 'Vigilar anemia normocítica o alteraciones calcio/fósforo desde ERC etapa 3b-4.'
        }
      ],
      signos_alarma: 'Alza aguda de creatinina > 30% o hiperkalemia >= 5,5-6,0 mEq/L, síndrome nefrótico/nefrítico agudo, hematuria macroscópica, oligoanuria o sobrecarga hídrica refractaria (derivación urgente).'
    },
    {
      id: 'h-pylori-ulcera-aps',
      titulo: 'Erradicación de Helicobacter pylori y Úlcera Péptica (Consenso Chileno / Maastricht VI)',
      especialidad: 'Gastroenterología / Infectología',
      criterios_estratificacion: 'Indicado en úlcera péptica activa o previa, dispepsia investigada con test (+) (ureasa rápida, antígeno en deposiciones o test aire espirado), gastritis atrófica/metaplasia, antecedente familiar de cáncer gástrico o inicio de uso crónico de AINEs/AAS. En Chile se prefiere terapia cuádruple de 14 días por alta resistencia a claritromicina.',
      escalones: [
        {
          nivel: 'Escalón 1: Primera Línea — Terapia Cuádruple Sin Bismuto (Concomitante 14 días)',
          primera_linea: 'Omeprazol 20 a 40 mg c/12 h VO + Amoxicilina 1 g c/12 h VO + Claritromicina 500 mg c/12 h VO + Metronidazol 500 mg c/12 h VO por 14 días completos.',
          alternativa_alergia: 'Si alergia a Penicilina o exposición previa a macrólidos/metronidazol, pasar directo a Escalón 2 (Terapia Cuádruple con Bismuto).',
          farmacos_ids: [
            { id: 'omeprazol', label: 'Omeprazol' },
            { id: 'amoxicilina', label: 'Amoxicilina' },
            { id: 'claritromicina', label: 'Claritromicina' },
            { id: 'metronidazol', label: 'Metronidazol' }
          ],
          notas: 'Evitar alcohol durante y hasta 48 h después de Metronidazol. Reforzar cumplimiento estricto de los 14 días para evitar resistencia.'
        },
        {
          nivel: 'Escalón 2: Primera Línea Alternativa / Alergia a Penicilina (Cuádruple con Bismuto 14 días)',
          primera_linea: 'Omeprazol 20 a 40 mg c/12 h VO + Subsalicilato de Bismuto 524 mg (2 comp) c/6-12 h VO + Tetraciclina 500 mg c/6 h VO (o Doxiciclina 100 mg c/12 h) + Metronidazol 500 mg c/8 h VO por 14 días.',
          alternativa_alergia: 'Esomeprazol 40 mg c/12 h en reemplazo de Omeprazol si metabolizador rápido o falla ácida.',
          farmacos_ids: [
            { id: 'omeprazol', label: 'Omeprazol' },
            { id: 'bismuto-subsalicilato', label: 'Subsalicilato de Bismuto' },
            { id: 'tetraciclina', label: 'Tetraciclina' },
            { id: 'doxiciclina', label: 'Doxiciclina' },
            { id: 'metronidazol', label: 'Metronidazol' }
          ],
          notas: 'Advertir al paciente que el bismuto oscurece las deposiciones (heces negras benignas, no confundir con melena). Contraindicadas tetraciclinas en embarazo.'
        },
        {
          nivel: 'Escalón 3: Segunda Línea / Rescate (Tras falla a primera línea)',
          primera_linea: 'Omeprazol 40 mg c/12 h VO + Amoxicilina 1 g c/12 h VO + Levofloxacino 500 mg/día VO (o 250 mg c/12 h) por 14 días (evitar quinolonas si uso reciente). Confirmación de erradicación: Antígeno de H. pylori en deposiciones >= 4 semanas post-antibióticos y >= 2 semanas sin IBP.',
          alternativa_alergia: 'Si falla a segunda línea o alergia a penicilina + quinolona, derivar a Gastroenterología para terapia de rescate guiada/rifabutina.',
          farmacos_ids: [
            { id: 'omeprazol', label: 'Omeprazol 40 mg' },
            { id: 'amoxicilina', label: 'Amoxicilina' },
            { id: 'levofloxacino', label: 'Levofloxacino' }
          ],
          notas: 'Suspender IBP al menos 14 días antes de tomar antígeno en deposiciones o test de aire espirado para evitar falsos negativos.'
        }
      ],
      signos_alarma: 'Hematemesis, melena, anemia ferropénica inexplicable, disfagia progresiva, baja de peso involuntaria o vómitos persistentes -> Endoscopía Digestiva Alta (EDA) / Urgencia inmediata.'
    },
    {
      id: 'dispepsia-erge-aps',
      titulo: 'Dispepsia y Enfermedad por Reflujo Gastroesofágico (ERGE) en APS',
      especialidad: 'Gastroenterología / APS',
      criterios_estratificacion: 'Descartar siempre Banderas Rojas antes de prueba terapéutica: edad >= 40 años con epigastralgia > 15 días (criterio GES Cáncer Gástrico para EDA), disfagia, baja de peso, anemia ferropénica, vómitos persistentes, masa epigástrica o HDA.',
      escalones: [
        {
          nivel: 'Escalón 1: Medidas Higiénico-Dietéticas + Prueba Terapéutica IBP',
          primera_linea: 'Elevar cabecera de la cama, evitar cenas tardías (< 2-3 h antes de dormir), tabaco, alcohol, café, grasas, menta y AINEs. Omeprazol 20 mg/día VO (30 minutos antes del desayuno) por 4 a 8 semanas.',
          alternativa_alergia: 'Si toma Clopidogrel simultáneamente, evitar Omeprazol/Esomeprazol y preferir Famotidina 20 mg c/12 h o Pantoprazol.',
          farmacos_ids: [
            { id: 'omeprazol', label: 'Omeprazol' },
            { id: 'famotidina', label: 'Famotidina' }
          ],
          notas: 'La toma estricta 30 minutos antes del desayuno optimiza el bloqueo de bombas de protones activadas.'
        },
        {
          nivel: 'Escalón 2: Respuesta Parcial o Síntomas Nocturnos',
          primera_linea: 'Escalar a Omeprazol 20 mg c/12 h VO (30 min antes de desayuno y cena) o cambiar a Esomeprazol 40 mg/día por 8 semanas; evaluar añadir Famotidina 20-40 mg en la noche o alginato postprandial.',
          alternativa_alergia: 'Investigar infección por H. pylori si predomina dispepsia epigástrica o evaluar traslape con SII.',
          farmacos_ids: [
            { id: 'omeprazol', label: 'Omeprazol 20 mg c/12h' },
            { id: 'esomeprazol', label: 'Esomeprazol 40 mg' },
            { id: 'famotidina', label: 'Famotidina nocturna' }
          ],
          notas: 'Confirmar adherencia y horario correcto del IBP antes de declarar refractariedad.'
        },
        {
          nivel: 'Escalón 3: Desescalamiento e Indicaciones de Endoscopía Digestiva Alta (EDA)',
          primera_linea: 'Tras 8 semanas asintomático (sin esofagitis severa ni Barrett), reducir a dosis mínima eficaz o uso a demanda para evitar uso crónico innecesario de IBP. Solicitar EDA preferente (GES >= 40 años con epigastralgia > 15 días) o inmediata ante banderas rojas.',
          alternativa_alergia: 'En pacientes con esofagitis severa Los Ángeles C/D o esófago de Barrett mantener IBP crónico supervisado.',
          farmacos_ids: [
            { id: 'omeprazol', label: 'Omeprazol (desescalar)' }
          ],
          notas: 'El uso crónico injustificado de IBP se asocia a hipomagnesemia, déficit de B12, fracturas e infecciones entéricas.'
        }
      ],
      signos_alarma: 'Disfagia progresiva u odinofagia, baja de peso involuntaria, anemia ferropénica, vómitos recurrentes, masa abdominal, hematemesis/melena o antecedente familiar de cáncer gástrico -> Solicitar EDA urgente/GES.'
    },
    {
      id: 'sangrado-gi-oculto-aps',
      titulo: 'Sangrado Gastrointestinal No Urgente / Crónico Oculto en APS',
      especialidad: 'Gastroenterología / APS',
      criterios_estratificacion: 'Evaluación ambulatoria de anemia ferropénica o hematoquezia leve/intermitente SIN compromiso hemodinámico. Siempre descartar primero HDA/HDB aguda inestable (activar protocolo de urgencia). En >= 45-50 años o anemia ferropénica inexplicable priorizar estudio endoscópico bidireccional.',
      escalones: [
        {
          nivel: 'Paso 1: Descartar Inestabilidad Hemodinámica o Sangrado Agudo',
          primera_linea: 'Verificar PA, FC, ortostatismo, ausencia de melena activa o rectorragia abundante. Si existe taquicardia, hipotensión o sangrado activo cuantioso, activar protocolo HDA/Urgencia y derivar en ambulancia.',
          alternativa_alergia: 'Registrar hábito intestinal previo, baja de peso y antecedentes familiares de cáncer colorrectal o gástrico.',
          farmacos_ids: [],
          notas: 'Nunca diferir evaluación de urgencia si hay repercusión hemodinámica o Hb muy baja sintomática.'
        },
        {
          nivel: 'Paso 2: Estudio Etiológico Ambulatorio en APS',
          primera_linea: 'Solicitar Hemograma completo + ferritina/cinética de fierro, perfil hepático, coagulación, función renal y Test de Sangre Oculta en Deposiciones (TSOD inmunológico) si no hay sangrado visible. Revisar y suspender AINEs/AAS innecesarios.',
          alternativa_alergia: 'Si requiere antiagregación imprescindible (ej. stent reciente), no suspender AAS sin coordinación cardiológica y asociar gastroprotección.',
          farmacos_ids: [
            { id: 'omeprazol', label: 'Omeprazol (si riesgo GI)' }
          ],
          notas: 'Realizar siempre examen físico abdominal y tacto rectal/anoscopía básica si hematoquezia roja rutilante.'
        },
        {
          nivel: 'Paso 3: Manejo de Causa Anorrectal Benigna Leve (Hemorroides / Fisura Anal)',
          primera_linea: 'Baños de asiento tibios, fibra dietética (Psyllium) + abundante agua, Lactulosa 15-30 mL/día o Polietilenglicol 17 g/día para evitar pujo y traumatismo fecal, junto a crema/supositorios antihemorroidales por ciclo corto (5-7 días).',
          alternativa_alergia: 'Analgesia segura con Paracetamol evitando AINEs si hubo sangrado reciente.',
          farmacos_ids: [
            { id: 'polietilenglicol', label: 'Polietilenglicol' },
            { id: 'lactulosa', label: 'Lactulosa' },
            { id: 'psyllium', label: 'Psyllium' }
          ],
          notas: 'La presencia de hemorroides NO excluye patología proximal en >= 45-50 años o si hay anemia/cambio de hábito intestinal.'
        },
        {
          nivel: 'Paso 4: Derivación a Gastroenterología / Coloproctología — Estudio Bidireccional',
          primera_linea: 'Todo hombre o mujer postmenopáusica con anemia ferropénica inexplicable, TSOD (+) o hematoquezia persistente en >= 45-50 años requiere EDA + Colonoscopía para descartar neoplasia colorrectal o gástrica. Iniciar Sulfato Ferroso 200 mg (65 mg hierro elemental) día por medio en ayunas con vitamina C mientras completa estudio.',
          alternativa_alergia: 'Si intolerancia digestiva al sulfato ferroso oral o falta de respuesta, considerar hierro parenteral en nivel secundario.',
          farmacos_ids: [
            { id: 'sulfato-ferroso', label: 'Sulfato Ferroso' },
            { id: 'hierro-sacarato', label: 'Hierro Sacarato EV' }
          ],
          notas: 'El sulfato ferroso oscurece las deposiciones (gris-verdoso/negruzco); advertirlo al paciente para no confundir con melena.'
        }
      ],
      signos_alarma: 'Melena franca, rectorragia abundante, síncope/lipotimia, ortostatismo, angina anémica o masa abdominal/rectal palpable -> Derivación urgente.'
    },
    {
      id: 'sii-constipacion-aps',
      titulo: 'Síndrome de Intestino Irritable (SII) y Constipación Crónica Funcional',
      especialidad: 'Gastroenterología / APS',
      criterios_estratificacion: 'Criterios de Roma IV para SII (dolor abdominal recurrente >= 1 día/semana en últimos 3 meses asociado a defecación o cambio de frecuencia/forma). Clasificar subtipo (SII-E estreñimiento, SII-D diarrea, SII-M mixto). Descartar banderas rojas (> 50 años inicio reciente, sangrado, anemia, baja de peso, diarrea nocturna).',
      escalones: [
        {
          nivel: 'Escalón 1: Medidas Generales, Dieta y Fibra Soluble',
          primera_linea: 'Educación sobre curso funcional benigno, hidratación adecuada, actividad física regular, dieta baja en FODMAPs supervisada en SII y fibra soluble (Psyllium 3,5-7 g/día con abundante agua).',
          alternativa_alergia: 'Evitar fibra insoluble (salvado de trigo) en SII porque empeora el meteorismo y dolor abdominal.',
          farmacos_ids: [
            { id: 'psyllium', label: 'Psyllium' }
          ],
          notas: 'En diarrea crónica o SII-D descartar primero enfermedad celíaca, intolerancia a lactosa e infecciones.'
        },
        {
          nivel: 'Escalón 2: Manejo Sintomático según Subtipo',
          primera_linea: '• Dolor/Espasmo: Trimebutino 100-200 mg c/8 h o Butilescopolamina 10-20 mg c/8 h SOS.\n• Constipación crónica / SII-E: Polietilenglicol 17 g/día o Lactulosa 15-30 mL/día (evitar laxantes estimulantes crónicos).\n• SII con diarrea (SII-D): Loperamida 2 mg SOS (máx. 8-12 mg/día tras descartar infección/celiaquía).',
          alternativa_alergia: 'Pargeverina como antiespasmódico alternativo si contraindicación relativa o disponibilidad local.',
          farmacos_ids: [
            { id: 'trimebutino', label: 'Trimebutino' },
            { id: 'butilescopolamina', label: 'Butilescopolamina' },
            { id: 'pargeverina', label: 'Pargeverina' },
            { id: 'polietilenglicol', label: 'Polietilenglicol' },
            { id: 'lactulosa', label: 'Lactulosa' },
            { id: 'loperamida', label: 'Loperamida' }
          ],
          notas: 'Loperamida contraindicada si diarrea febril o con sangre. Usar antiespasmódicos por ciclos acotados en crisis de dolor.'
        },
        {
          nivel: 'Escalón 3: SII Refractario — Neuromodulación Intestinal',
          primera_linea: 'En dolor abdominal crónico refractario o SII-D persistente: Amitriptilina 10 a 25 mg en la noche VO por 8-12 semanas (modula hipersensibilidad visceral a dosis bajas).',
          alternativa_alergia: 'En SII-E refractario o adulto mayor donde tricíclicos empeoran estreñimiento/caídas, evaluar ISRS (Sertralina/Fluoxetina) o derivación a Gastroenterología.',
          farmacos_ids: [
            { id: 'amitriptilina', label: 'Amitriptilina' },
            { id: 'sertralina', label: 'Sertralina' }
          ],
          notas: 'Explicar claramente al paciente que Amitriptilina en dosis bajas se usa como modulador del dolor visceral y no solo como antidepresivo.'
        }
      ],
      signos_alarma: 'Inicio > 50 años, rectorragia/melena, anemia ferropénica, baja de peso involuntaria, diarrea nocturna o fiebre, antecedente familiar de cáncer colorrectal o enfermedad inflamatoria intestinal.'
    },
    {
      id: 'gota-hiperuricemia-aps',
      titulo: 'Gota Aguda e Hiperuricemia Crónica (APS)',
      especialidad: 'Reumatología / Dolor / Metabólico',
      criterios_estratificacion: 'Monoartritis aguda intensa (clásica 1ª metatarsofalángica / podagra, tobillo o rodilla). Descartar artritis séptica ante duda diagnóstica o fiebre elevada. Diferenciar manejo de la crisis aguda vs. terapia hipouricemiante crónica.',
      escalones: [
        {
          nivel: 'Escalón 1: Crisis Aguda de Gota (Iniciar en primeras 24 h)',
          primera_linea: 'Elegir según comorbilidad: Colchicina 1 mg carga seguido de 0,5 mg a la hora en día 1, luego 0,5 mg c/12 h hasta ceder crisis (ajustar si ERC); O AINE dosis plena (Naproxeno 500 mg c/12 h / Ibuprofeno 600 mg c/8 h); O Prednisona 30-40 mg/día VO por 5 días (de elección si ERC, HDA previa o anticoagulación).',
          alternativa_alergia: 'NO iniciar ni suspender Alopurinol durante la crisis aguda (las fluctuaciones bruscas de uricemia prolongan o empeoran el brote).',
          farmacos_ids: [
            { id: 'colchicina', label: 'Colchicina' },
            { id: 'naproxeno', label: 'Naproxeno' },
            { id: 'ibuprofeno', label: 'Ibuprofeno' },
            { id: 'prednisona', label: 'Prednisona' }
          ],
          notas: 'Vigilar toxicidad de Colchicina si ERC avanzada o uso concomitante de Claritromicina/Fluconazol.'
        },
        {
          nivel: 'Escalón 2: Terapia Hipouricemiante Crónica (Indicaciones Específicas)',
          primera_linea: 'Indicada si >= 2 crisis/año, presencia de tofos, urolitiasis o ERC etapa >= 3. Iniciar 2 a 4 semanas después de resuelta la crisis: Alopurinol 100 mg/día VO (50 mg/día si VFG < 30 mL/min), titulando de 100 mg cada 2-4 semanas hasta lograr uricemia < 6,0 mg/dL (< 5,0 mg/dL si gota tofácea).',
          alternativa_alergia: 'Si hipersensibilidad cutánea a Alopurinol (suspender de inmediato por riesgo de SJS/DRESS), derivar a Reumatología para Febuxostat.',
          farmacos_ids: [
            { id: 'alopurinol', label: 'Alopurinol' }
          ],
          notas: 'No tratar hiperuricemia asintomática sin crisis ni daño orgánico. Evaluar cambio de Hidroclorotiazida por Losartán (efecto uricosúrico leve) si es hipertenso.'
        },
        {
          nivel: 'Escalón 3: Profilaxis de Brotes al Iniciar Alopurinol',
          primera_linea: 'Asociar Colchicina 0,5 mg/día VO (o AINE a dosis bajas si función renal normal) durante los primeros 3 a 6 meses de titulación del alopurinol para evitar crisis por movilización de cristales.',
          alternativa_alergia: 'En ERC etapa 3b-4 donde colchicina y AINEs están restringidos, usar dosis bajas de Prednisona (5 mg/día) por tiempo acotado si ocurren brotes frecuentes.',
          farmacos_ids: [
            { id: 'colchicina', label: 'Colchicina 0,5 mg/día' },
            { id: 'alopurinol', label: 'Alopurinol' }
          ],
          notas: 'Educar reducción de alcohol (especialmente cerveza), fructosa/bebidas azucaradas, vísceras y mariscos.'
        }
      ],
      signos_alarma: 'Sospecha de artritis séptica (fiebre alta, compromiso general, articulación caliente con limitación extrema en paciente diabético/inmunosuprimido -> artrocentesis urgente) o exantema/fiebre tras iniciar Alopurinol (DRESS/SJS).'
    },
    {
      id: 'artrosis-aps',
      titulo: 'Artrosis (Osteoartritis de Rodilla y Cadera — GES / APS)',
      especialidad: 'Reumatología / Dolor / APS',
      criterios_estratificacion: 'Dolor articular mecánico que empeora con carga y mejora en reposo, rigidez matinal < 30 minutos y limitación funcional progresiva. Confirmación radiológica según guía GES en >= 55 años con artrosis leve-moderada de cadera/rodilla.',
      escalones: [
        {
          nivel: 'Escalón 1: Base No Farmacológica + Terapia Tópica',
          primera_linea: 'Baja de peso (>= 5-10% del peso corporal si sobrepeso/obesidad), fortalecimiento de cuádriceps/kinesioterapia motora y Diclofenaco gel tópico 1% aplicado 3-4 veces/día en rodillas o manos (primera elección farmacológica en >= 75 años o comorbilidad GI/CV/renal).',
          alternativa_alergia: 'Órtesis de descarga/bastón en mano contralateral y calor local superficial.',
          farmacos_ids: [
            { id: 'diclofenaco-topico', label: 'Diclofenaco Gel Tópico' }
          ],
          notas: 'La kinesioterapia y baja de peso modifican la funcionalidad más que cualquier analgésico aislado.'
        },
        {
          nivel: 'Escalón 2: Analgesia Oral Escalonada',
          primera_linea: 'Paracetamol 1 g c/8 h VO (máx. 3 g/día en adulto mayor). Si dolor inflamatorio persistente: Celecoxib 200 mg/día o Naproxeno 500 mg c/12 h VO + Omeprazol 20 mg/día por ciclos cortos evaluando riesgo GI, renal y cardiovascular.',
          alternativa_alergia: 'Evitar AINEs orales en ERC, insuficiencia cardíaca, HDA previa o anticoagulación; mantener analgesia tópica + paracetamol.',
          farmacos_ids: [
            { id: 'paracetamol', label: 'Paracetamol' },
            { id: 'celecoxib', label: 'Celecoxib' },
            { id: 'naproxeno', label: 'Naproxeno' },
            { id: 'omeprazol', label: 'Omeprazol' }
          ],
          notas: 'Reevaluar periódicamente necesidad de AINE oral y suspender apenas ceda el brote doloroso.'
        },
        {
          nivel: 'Escalón 3: Dolor Refractario / Criterios GES Endoprótesis',
          primera_linea: 'Tramadol 37,5 mg / Paracetamol 325 mg (1 comprimido c/8-12 h VO por tiempo acotado vigilando caídas/mareos) y derivación a Traumatología para evaluación quirúrgica (endoprótesis total de cadera/rodilla GES si limitación severa y daño radiológico avanzado).',
          alternativa_alergia: 'Evaluar infiltración articular con corticoide por médico capacitado en derrame sinovial doloroso refractario de rodilla.',
          farmacos_ids: [
            { id: 'tramadol-paracetamol', label: 'Tramadol / Paracetamol' },
            { id: 'tramadol', label: 'Tramadol' }
          ],
          notas: 'No exceder dosis máxima diaria total de Paracetamol al combinar medicamentos.'
        }
      ],
      signos_alarma: 'Monoartritis aguda febril con calor intenso y bloqueo articular (descartar artritis séptica -> Urgencia), déficit neurológico asociado en cadera/columna o trauma con incapacidad de carga.'
    },
    {
      id: 'its-sindromico-aps',
      titulo: 'Infecciones de Transmisión Sexual (ITS) — Manejo Sindrómico APS (Norma MINSAL)',
      especialidad: 'Infectología / ITS / APS',
      criterios_estratificacion: 'Abordaje sindrómico en box APS/UNACESS según Norma MINSAL: descargar uretral/cervicitis, úlcera genital/sífilis y flujo vaginal. Solicitar SIEMPRE en todo caso: serología VIH, VDRL/RPR y HBsAg (VHB), consejería y manejo/estudio obligatorio de parejas sexuales.',
      escalones: [
        {
          nivel: 'Escalón 1: Uretritis / Cervicitis (Cobertura Dual Gonococo + Chlamydia)',
          primera_linea: 'Ceftriaxona 500 mg IM dosis única + Azitromicina 1 g VO dosis única (o Doxiciclina 100 mg c/12 h VO por 7 días; evitar doxiciclina en embarazo).',
          alternativa_alergia: 'Si alergia anafiláctica severa a cefalosporinas: Gentamicina 240 mg IM + Azitromicina 2 g VO (coordinar con UNACESS). Tratar siempre a pareja(s) de últimos 60 días y abstinencia x 7 días.',
          farmacos_ids: [
            { id: 'ceftriaxona', label: 'Ceftriaxona 500 mg IM' },
            { id: 'azitromicina', label: 'Azitromicina 1 g' },
            { id: 'doxiciclina', label: 'Doxiciclina 100 mg' }
          ],
          notas: 'Si hay dolor pélvico/fiebre/sensibilidad anexial en mujer, escalar a manejo de Enfermedad Inflamatoria Pélvica (EIP).'
        },
        {
          nivel: 'Escalón 2: Sífilis Primaria, Secundaria o Latente Precoz (< 1 año)',
          primera_linea: 'Penicilina Benzatina 2.400.000 UI IM dosis única (administrada como 1.200.000 UI en cada glúteo). En sífilis latente tardía (> 1 año o duración desconocida): 2.400.000 UI IM semanal por 3 semanas.',
          alternativa_alergia: 'Si alergia a penicilina en NO embarazada: Doxiciclina 100 mg c/12 h VO por 14 días (28 días si latente tardía). En EMBARAZADA alérgica a penicilina: DERIVAR URGENTE para desensibilización (único esquema válido que previene sífilis congénita).',
          farmacos_ids: [
            { id: 'penicilina-benzatina', label: 'Penicilina Benzatina' },
            { id: 'doxiciclina', label: 'Doxiciclina' }
          ],
          notas: 'Advertir reacción de Jarisch-Herxheimer (fiebre/mialgias en primeras 24 h, manejar con Paracetamol). Notificación ENO obligatoria y seguimiento VDRL/RPR.'
        },
        {
          nivel: 'Escalón 3: Flujo Vaginal (Candidiasis vs. Vaginosis Bacteriana / Tricomoniasis)',
          primera_linea: '• Vulvovaginitis Candidiásica: Clotrimazol 500 mg óvulo intravaginal dosis única (o 100 mg/noche x 6-7 días en embarazo) o Fluconazol 150 mg VO dosis única (evitar en embarazo).\n• Vaginosis Bacteriana / Tricomoniasis: Metronidazol 500 mg c/12 h VO por 7 días (o 2 g VO dosis única en tricomoniasis; tratar pareja en tricomoniasis, gonorrea, chlamydia y sífilis).',
          alternativa_alergia: 'En vaginosis bacteriana durante el embarazo o intolerancia a metronidazol oral: Clindamicina óvulos/crema o esquema oral según indicación obstétrica.',
          farmacos_ids: [
            { id: 'clotrimazol', label: 'Clotrimazol' },
            { id: 'fluconazol', label: 'Fluconazol' },
            { id: 'metronidazol', label: 'Metronidazol' }
          ],
          notas: 'En toda consulta de ITS realizar consejería de uso de preservativo, tamizaje VIH/VDRL/VHB y citación de contactos.'
        }
      ],
      signos_alarma: 'Dolor pélvico intenso, fiebre, signos peritoneales o masa anexial (EIP / absceso tuboovárico), sospecha de sífilis en gestante (manejo inmediato), neurosífilis/sífilis ocular (alteración visual/neurológica) o dolor escrotal agudo.'
    },
    {
      id: 'anemia-ferropriva-aps',
      titulo: 'Anemia Ferropriva del Adulto y Embarazada en APS',
      especialidad: 'Endocrino / Metabólico / APS',
      criterios_estratificacion: 'Diagnóstico OMS: Hb < 13 g/dL (hombre), < 12 g/dL (mujer no embarazada), < 11 g/dL (embarazada) + Ferritina < 30 ng/mL (< 100 ng/mL si inflamación crónica). SIEMPRE buscar la causa de pérdida (hemorragia digestiva o ginecológica/hipermenorrea, celiaquía).',
      escalones: [
        {
          nivel: 'Escalón 1: Estudio Etiológico Inicial y Evaluación de Severidad',
          primera_linea: 'Confirmar microcitosis/hipocromía (VCM/CHCM bajos), ferritina baja y reticulocitos. En hombres, mujeres postmenopáusicas y >= 45 años iniciar estudio digestivo bidireccional (ver Sangrado GI oculto); en edad fértil evaluar metrorragia/hipermenorrea.',
          alternativa_alergia: 'Si Hb < 7-8 g/dL sintomática (disnea de reposo, angina, lipotimia): derivar a Urgencia para evaluación transfusional.',
          farmacos_ids: [],
          notas: 'No suplir hierro crónicamente sin investigar el origen de la ferropenia en adultos.'
        },
        {
          nivel: 'Escalón 2: Reposición Oral Optimizada (Primera Línea APS)',
          primera_linea: 'Sulfato Ferroso 200 mg (65 mg de hierro elemental) 1 comprimido DÍA POR MEDIO VO en ayunas con agua o jugo cítrico (vitamina C). El esquema día por medio reduce hepcidina, maximiza absorción fraccional y disminuye intolerancia GI. Mantener por 3 a 6 meses tras normalizar Hb para reponer depósitos de ferritina.',
          alternativa_alergia: 'Separar al menos 2-4 horas de Levotiroxina, Tetraciclinas, Fluoroquinolonas, calcio, café, té y lácteos.',
          farmacos_ids: [
            { id: 'sulfato-ferroso', label: 'Sulfato Ferroso' }
          ],
          notas: 'Controlar hemograma/reticulocitos a las 3-4 semanas (esperar alza de Hb >= 1-2 g/dL en 4 semanas).'
        },
        {
          nivel: 'Escalón 3: Intolerancia Oral o Falta de Respuesta (Hierro Parenteral)',
          primera_linea: 'Cambiar a hierro polimaltosado/bisglicinato si intolerancia leve; si intolerancia severa, falta de respuesta tras adherencia confirmada, enfermedad inflamatoria intestinal, cirugía bariátrica/celiaquía, ERC o sangrado activo no controlado: derivar para hierro endovenoso (Hierro Sacarato / Carboximaltosa férrica).',
          alternativa_alergia: 'En segundo/tercer trimestre de embarazo con anemia moderada refractaria a hierro oral, coordinar hierro EV con Obstetricia.',
          farmacos_ids: [
            { id: 'hierro-sacarato', label: 'Hierro Sacarato EV' },
            { id: 'sulfato-ferroso', label: 'Sulfato Ferroso' }
          ],
          notas: 'Si falla el hierro oral, descartar mala adherencia, pérdida oculta activa, infección por H. pylori, enfermedad celíaca o talasemia menor.'
        }
      ],
      signos_alarma: 'Hb < 7 g/dL o síntomas de hipoxia tisular/cardiovascular (angina, disnea de reposo, síncope), melena o hematoquezia activa, embarazo avanzado con anemia severa.'
    },
    {
      id: 'urticaria-rinitis-antihistaminicos',
      titulo: 'Urticaria, Rinitis Alérgica y Elección de Antihistamínico',
      especialidad: 'Dermatología / Alergia',
      criterios_estratificacion: 'Diferenciar Urticaria aguda (< 6 semanas) vs. Urticaria crónica (> 6 semanas) y Rinitis alérgica intermitente/leve vs. persistente moderada-severa. Descartar siempre signos de Anafilaxia (compromiso respiratorio, edema laríngeo/disfonía, hipotensión o vómitos). Seleccionar antihistamínico H1 de 2ª generación como primera línea según perfil de sedación y edad.',
      escalones: [
        {
          nivel: 'Escalón 1: Rinitis Alérgica Leve / Urticaria Aguda Leve (Primera Línea No Sedante)',
          primera_linea: 'Antihistamínico H1 de 2ª generación a dosis estándar diaria: Loratadina 10 mg/día VO (canasta APS), Desloratadina 5 mg/día VO (apta desde 6 meses en solución) o Fexofenadina 120 mg/día (rinitis) - 180 mg/día (urticaria) si requiere cero sedación (conductores, estudiantes, operadores).',
          alternativa_alergia: 'Bilastina 20 mg/día VO en ayunas (1 h antes o 2 h después de comidas/jugos) si intolerancia o somnolencia previa.',
          farmacos_ids: [
            { id: 'loratadina', label: 'Loratadina' },
            { id: 'desloratadina', label: 'Desloratadina' },
            { id: 'fexofenadina', label: 'Fexofenadina' },
            { id: 'bilastina', label: 'Bilastina' }
          ],
          notas: 'En niños menores de 30 kg o < 12 años ajustar dosis por edad/peso según ficha pediátrica (ej. Loratadina 5 mg/día en 2-5 años o < 30 kg).'
        },
        {
          nivel: 'Escalón 2: Prurito Marcado / Urticaria Persistente o Rinitis Moderada',
          primera_linea: 'Preferir Cetirizina 10 mg/día VO o Levocetirizina 5 mg/día VO en la noche (mayor potencia antipruriginosa y rapidez de acción; en urticaria crónica refractaria, considerar escalar dosis de H1 2ª gen. hasta 2-4 veces la dosis estándar diaria bajo supervisión médica). En rinitis persistente, asociar corticoide intranasal (Mometasona o Fluticasona nasal).',
          alternativa_alergia: 'Si ERC moderada-severa ajustar dosis de Cetirizina y Levocetirizina; si persiste somnolencia preferir Fexofenadina o Bilastina.',
          farmacos_ids: [
            { id: 'cetirizina', label: 'Cetirizina' },
            { id: 'levocetirizina', label: 'Levocetirizina' },
            { id: 'mometasona-nasal', label: 'Mometasona Nasal' },
            { id: 'fluticasona-nasal', label: 'Fluticasona Nasal' }
          ],
          notas: 'El corticoide intranasal es el tratamiento más eficaz para obstrucción nasal en rinitis alérgica persistente (efecto pleno en 1-2 semanas).'
        },
        {
          nivel: 'Escalón 3: Prurito Nocturno Severo / Brote de Dermatitis Atópica',
          primera_linea: 'Asociar antihistamínico sedante de 1ª generación SOLO de noche si el prurito impide el sueño: Hidroxicina 25 mg/noche VO (pediatría 0,5-1 mg/kg nocturno) o Clorfenamina 4 mg/noche en adulto sin riesgo anticolinérgico + emolientes espesos sin perfume y corticoide tópico según zona (Hidrocortisona 1% en cara/pliegues; Betametasona 0,05% / Mometasona 0,1% en tronco/extremidades).',
          alternativa_alergia: 'EVITAR antihistamínicos de 1ª generación (Clorfenamina, Hidroxicina) en adulto mayor por alto riesgo de caídas, retención urinaria, boca seca y delirium; evitar Hidroxicina si QT prolongado.',
          farmacos_ids: [
            { id: 'hidroxicina', label: 'Hidroxicina' },
            { id: 'clorfenamina', label: 'Clorfenamina' },
            { id: 'hidrocortisona-topica', label: 'Hidrocortisona 1% Tópica' },
            { id: 'mometasona-topica', label: 'Mometasona 0,1% Tópica' }
          ],
          notas: 'En dermatitis atópica el pilar del control inflamatorio es el corticoide tópico + emoliente; los antihistamínicos no reemplazan el manejo tópico.'
        },
        {
          nivel: 'Escalón 4: Urticaria Aguda Extensa / Angioedema Sin Anafilaxia (Urgencia)',
          primera_linea: 'Antihistamínico H1 de 2ª generación + ciclo corto de Prednisona 30 a 50 mg/día VO por 3 a 5 días (pediatría: 1 mg/kg/día máx. 40 mg/día por 3 días). Si requiere vía parenteral inicial en box sin compromiso sistémico: Clorfenamina 10 mg EV/IM + Hidrocortisona EV.',
          alternativa_alergia: 'En angioedema aislado sin respuesta a antihistamínico/corticoide o sospecha de angioedema por IECA (Enalapril): suspender IECA de inmediato y observar vía aérea.',
          farmacos_ids: [
            { id: 'prednisona', label: 'Prednisona' },
            { id: 'cetirizina', label: 'Cetirizina' },
            { id: 'clorfenamina', label: 'Clorfenamina EV/IM' },
            { id: 'hidrocortisona', label: 'Hidrocortisona EV' },
            { id: 'adrenalina', label: 'Adrenalina (si anafilaxia)' }
          ],
          notas: 'Los antihistamínicos y corticoides NUNCA reemplazan la adrenalina si existe sospecha de compromiso sistémico o respiratorio.'
        }
      ],
      signos_alarma: 'Si compromiso respiratorio (disnea, sibilancias, estridor), disfonía/sensación de cierre faríngeo, edema lingual, hipotensión/síncope o vómitos persistentes -> ACTIVAR PROTOCOLO DE ANAFILAXIA (Adrenalina 1:1000 IM inmediata).'
    }
  ];

  global.PROTOCOLOS_CLINICOS = PROTOCOLOS_CLINICOS;
})(window);
