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
      titulo: 'Crisis Hipertensiva (Urgencia vs. Emergencia HTA)',
      especialidad: 'Cardiovascular / Urgencia',
      criterios_estratificacion: 'PA ≥ 180/120 mmHg. Evaluar de inmediato presencia de Daño Agudo de Órgano Blanco (DAOB): dolor torácico/SCA, disnea/EPA, déficit neurológico focal/ACV, encefalopatía hipertensiva, disección aórtica, insuficiencia renal aguda o eclampsia. Sin DAOB = Urgencia HTA; Con DAOB = Emergencia HTA.',
      escalones: [
        {
          nivel: 'Urgencia Hipertensiva (PA ≥ 180/120 mmHg SIN daño agudo de órgano blanco)',
          primera_linea: 'Reposo en ambiente tranquilo por 30 min y reevaluar PA (30% desciende solo con reposo). Si persiste elevada: Captopril 25 mg VO (tragar, NO sublingual) o Amlodipino 5-10 mg VO o Losartán 50 mg VO; reiniciar o ajustar esquema habitual.',
          alternativa_alergia: 'En pacientes con taquicardia/ansiedad sin asma ni BAV: considerar Betabloqueador oral o Clonidina según contexto.',
          farmacos_ids: [
            { id: 'captopril', label: 'Captopril' },
            { id: 'amlodipino', label: 'Amlodipino' },
            { id: 'losartan', label: 'Losartán' },
            { id: 'enalapril', label: 'Enalapril' }
          ],
          notas: 'Meta: descenso gradual en 24-48 horas (NO bajar más de 20-25% en las primeras horas) para evitar isquemia cerebral o renal. NUNCA usar nifedipino de liberación inmediata sublingual.'
        },
        {
          nivel: 'Emergencia Hipertensiva (PA elevada CON daño agudo de órgano blanco)',
          primera_linea: 'Monitorización continua, vía venosa, ECG y derivación/ingreso inmediato a Polichoque / UCI. Labetalol EV (bolo 10-20 mg EV lento, repetir c/10 min o infusión) o Nitroglicerina EV/SL (si EPA o SCA) + Furosemida EV si sobrecarga de volumen/EPA.',
          alternativa_alergia: 'Nitroprusiato de sodio EV o Nicardipino EV en bomba de infusión continua según órgano comprometido (en ACV isquémico sin trombólisis solo tratar si PA > 220/120 mmHg).',
          farmacos_ids: [
            { id: 'labetalol', label: 'Labetalol' },
            { id: 'nitroglicerina', label: 'Nitroglicerina' },
            { id: 'furosemida', label: 'Furosemida' }
          ],
          notas: 'Meta general en emergencia: bajar PAM máx. 15-25% en la 1ª hora (en disección aórtica bajar PAS < 120 mmHg y FC < 60 lpm en 20 min; en EPA bajar rápido la postcarga).'
        }
      ],
      signos_alarma: 'Dolor torácico opresivo, disnea súbita/crepitaciones pulmonares (EPA), cefalea explosiva, déficit motor/habla, convulsiones, visión borrosa aguda o embarazo ≥ 20 semanas (preeclampsia severa).'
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
    }
  ];

  global.PROTOCOLOS_CLINICOS = PROTOCOLOS_CLINICOS;
})(window);
