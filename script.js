'use strict';

// ============================================================
// Constantes financieras de referencia (Ecuador)
// ============================================================

const COSTO_VACUNA = 2.50;
const COSTO_KIT_ESCOLAR = 22.00;
const COSTO_CHALECO = 650.00;
const COSTO_QUIMIO = 1200.00;
const COSTO_ASFALTO_KM = 90000.00;
const COSTO_CENTRO_SALUD = 2500000.00;

const VEHI_PERFIL_BAJO = 8500.00;
const INM_ENTRADA_DEPA = 15000.00;
const VEHI_GAMA_MEDIA = 38000.00;
const INM_TERRENO_URB = 45000.00;
const VEHI_GAMA_ALTA = 95000.00;
const VEHI_BLINDADO = 160000.00;
const INM_DEPA_LUJO = 180000.00;
const INM_MANSION = 600000.00;

// ============================================================
// Formateo (es-EC)
// ============================================================

const fmtMoney = new Intl.NumberFormat('es-EC', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const fmtNumber = new Intl.NumberFormat('es-EC');

function money(n) {
  return fmtMoney.format(n);
}

function num(n) {
  return fmtNumber.format(n);
}

function fechaActual() {
  const d = new Date();
  const fecha = d.toLocaleDateString('es-EC', { year: 'numeric', month: '2-digit', day: '2-digit' });
  const hora = d.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });
  return `FECHA: ${fecha}  ${hora}`;
}

function capitalizar(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ============================================================
// Catálogo completo de equivalencias (para "más opciones")
// ============================================================

const PUEBLO_ITEMS = [
  { key: 'vacuna', costo: COSTO_VACUNA, singular: 'vacuna del esquema básico (MSP)', plural: 'vacunas del esquema básico (MSP)' },
  { key: 'kit', costo: COSTO_KIT_ESCOLAR, singular: 'kit escolar (Min. de Educación)', plural: 'kits escolares (Min. de Educación)' },
  { key: 'chaleco', costo: COSTO_CHALECO, singular: 'chaleco antibalas III-A (Policía Nacional)', plural: 'chalecos antibalas III-A (Policía Nacional)' },
  { key: 'quimio', costo: COSTO_QUIMIO, singular: 'sesión de quimioterapia hospitalaria (SOLCA)', plural: 'sesiones de quimioterapia hospitalaria (SOLCA)' },
  { key: 'asfalto', costo: COSTO_ASFALTO_KM, singular: 'Km de asfaltado estructural (MTOP)', plural: 'Km de asfaltado estructural (MTOP)' },
  { key: 'centro', costo: COSTO_CENTRO_SALUD, singular: 'Centro de Salud Tipo B completo', plural: 'Centros de Salud Tipo B completos' },
];

const CORRUPTO_ITEMS = [
  { key: 'autoBajo', costo: VEHI_PERFIL_BAJO, singular: 'auto de perfil bajo para testaferro', plural: 'autos de perfil bajo para testaferros' },
  { key: 'entradaDepa', costo: INM_ENTRADA_DEPA, singular: 'entrada de departamento en planos', plural: 'entradas de departamento en planos' },
  { key: 'autoMedia', costo: VEHI_GAMA_MEDIA, singular: 'camioneta comercial gama media', plural: 'camionetas comerciales gama media' },
  { key: 'terreno', costo: INM_TERRENO_URB, singular: 'terreno en urbanización privada', plural: 'terrenos en urbanización privada' },
  { key: 'autoAlta', costo: VEHI_GAMA_ALTA, singular: 'camioneta/SUV premium (gama alta)', plural: 'camionetas/SUV premium (gama alta)' },
  { key: 'blindado', costo: VEHI_BLINDADO, singular: 'SUV con blindaje balístico completo', plural: 'SUVs con blindaje balístico completo' },
  { key: 'depaLujo', costo: INM_DEPA_LUJO, singular: 'departamento de lujo frente al mar', plural: 'departamentos de lujo frente al mar' },
  { key: 'mansion', costo: INM_MANSION, singular: 'mansión en Cumbayá/Samborondón', plural: 'mansiones en Cumbayá/Samborondón' },
];

function formatearPorcentaje(pct) {
  if (pct < 0.01) return null;
  if (pct < 1) return `${pct.toFixed(2)}%`;
  return `${pct.toFixed(1)}%`;
}

function equivalenciaItem(monto, item) {
  const cantidad = Math.floor(monto / item.costo);

  if (cantidad >= 1) {
    return {
      label: capitalizar(cantidad === 1 ? item.singular : item.plural),
      valor: `${num(cantidad)} unidad(es)`,
      detalle: `${num(cantidad)} × ${money(item.costo)}`,
    };
  }

  const pctStr = formatearPorcentaje((monto / item.costo) * 100);
  if (pctStr === null) return null;

  return {
    label: capitalizar(item.singular),
    valor: pctStr,
    detalle: `${money(monto)} / ${money(item.costo)}`,
  };
}

function masEquivalencias(monto, items, excluir) {
  const extras = items
    .filter((item) => !excluir.includes(item.key))
    .map((item) => equivalenciaItem(monto, item))
    .filter(Boolean);

  if (extras.length === 0) return [];

  return [{ subheader: 'Más equivalencias' }, ...extras];
}

// ============================================================
// Algoritmo de segmentación progresiva
// ============================================================

function calcularFactura(monto) {
  if (monto < 2000) {
    return calcularRango1(monto);
  } else if (monto < 10000) {
    return calcularRango2(monto);
  } else if (monto < 100000) {
    return calcularRango3(monto);
  } else if (monto < 500000) {
    return calcularRango4(monto);
  }
  return calcularRango5(monto);
}

function calcularRango1(monto) {
  const vacunas = Math.floor(monto / COSTO_VACUNA);

  const pueblo = [
    {
      label: 'Vacunas del esquema básico (MSP)',
      valor: `${num(vacunas)} dosis`,
      detalle: `${num(vacunas)} × ${money(COSTO_VACUNA)}`,
    },
    ...masEquivalencias(monto, PUEBLO_ITEMS, ['vacuna']),
  ];

  const corrupto = [
    {
      narrativa: 'Alcanza para mantenimiento mecánico, accesorios innecesarios y tanqueo de combustible premium durante todo un año.',
    },
    ...masEquivalencias(monto, CORRUPTO_ITEMS, []),
  ];

  return {
    rango: 'RANGO 1 · MICRO-CORRUPCIÓN',
    pueblo,
    corrupto,
    nota: 'El daño silencioso: los desvíos de "caja chica" en gobiernos locales rara vez se investigan, pero se acumulan mes a mes hasta volverse invisibles.',
  };
}

function calcularRango2(monto) {
  const kits = Math.floor(monto / COSTO_KIT_ESCOLAR);
  const autos = Math.floor(monto / VEHI_PERFIL_BAJO);

  const pueblo = [
    {
      label: 'Kits escolares (Ministerio de Educación)',
      valor: `${num(kits)} niños`,
      detalle: `${num(kits)} × ${money(COSTO_KIT_ESCOLAR)}`,
    },
    ...masEquivalencias(monto, PUEBLO_ITEMS, ['kit']),
  ];

  const corrupto = [
    {
      label: 'Autos de perfil bajo a nombre de terceros',
      valor: `${num(autos)} unidad(es)`,
      detalle: `${num(autos)} × ${money(VEHI_PERFIL_BAJO)}`,
    },
    ...masEquivalencias(monto, CORRUPTO_ITEMS, ['autoBajo']),
  ];

  return {
    rango: 'RANGO 2 · GASTOS INFLADOS',
    pueblo,
    corrupto,
    nota: 'Mientras los subcentros de salud carecen de papelería básica, el entorno del funcionario asegura su movilidad privada.',
  };
}

function calcularRango3(monto) {
  const chalecos = Math.floor(monto / COSTO_CHALECO);
  const mostrarAsfalto = monto > COSTO_ASFALTO_KM * 0.10;
  const porcentajeAsfalto = (monto / COSTO_ASFALTO_KM) * 100;

  const camionetas = Math.floor(monto / VEHI_GAMA_MEDIA);
  const remanente = monto - camionetas * VEHI_GAMA_MEDIA;
  const entradasDepa = Math.floor(remanente / INM_ENTRADA_DEPA);
  const terrenos = Math.floor(remanente / INM_TERRENO_URB);

  const pueblo = [
    {
      label: 'Chalecos antibalas nivel III-A (Policía Nacional)',
      valor: `${num(chalecos)} unidad(es)`,
      detalle: `${num(chalecos)} × ${money(COSTO_CHALECO)}`,
    },
  ];

  if (mostrarAsfalto) {
    pueblo.push({
      label: 'Bacheo estructural de 1 Km de calle barrial',
      valor: `${porcentajeAsfalto.toFixed(1)}% sin ejecutar`,
      detalle: `${money(monto)} / ${money(COSTO_ASFALTO_KM)}`,
    });
  }

  const corrupto = [
    {
      label: 'Camionetas comerciales de trabajo (gama media)',
      valor: `${num(camionetas)} unidad(es)`,
      detalle: `${num(camionetas)} × ${money(VEHI_GAMA_MEDIA)}`,
    },
  ];

  if (remanente > 0) {
    corrupto.push({
      label: 'Con el remanente, alternativamente',
      valor: `${money(remanente)}`,
      detalle: `≈ ${num(entradasDepa)} entrada(s) de depa en planos, o ${num(terrenos)} terreno(s) urbanizado(s)`,
    });
  }

  pueblo.push(...masEquivalencias(monto, PUEBLO_ITEMS, ['chaleco', 'asfalto']));
  corrupto.push(...masEquivalencias(monto, CORRUPTO_ITEMS, ['autoMedia', 'entradaDepa', 'terreno']));

  return {
    rango: 'RANGO 3 · CONTRATOS LOCALES Y CONSULTORÍAS',
    pueblo,
    corrupto,
    nota: 'Los contratistas estrenan camionetas del año mientras las patrullas policiales locales siguen dañadas en los talleres por falta de presupuesto.',
  };
}

function calcularRango4(monto) {
  const km = Math.floor(monto / COSTO_ASFALTO_KM);

  const depas = Math.floor(monto / INM_DEPA_LUJO);
  const remanente = monto - depas * INM_DEPA_LUJO;
  const camionetasAltas = Math.floor(remanente / VEHI_GAMA_ALTA);

  const corrupto = [
    {
      label: 'Departamentos de lujo frente al mar (Manta/Salinas)',
      valor: `${num(depas)} unidad(es)`,
      detalle: `${num(depas)} × ${money(INM_DEPA_LUJO)}`,
    },
  ];

  if (remanente > 0) {
    corrupto.push({
      label: 'Con el remanente, camionetas premium / SUV alemanas',
      valor: `${num(camionetasAltas)} unidad(es)`,
      detalle: `${num(camionetasAltas)} × ${money(VEHI_GAMA_ALTA)}`,
    });
  }

  corrupto.push(...masEquivalencias(monto, CORRUPTO_ITEMS, ['depaLujo', 'autoAlta']));

  const pueblo = [
    {
      label: 'Kilómetros de asfaltado vial estructural (MTOP)',
      valor: `${num(km)} Km`,
      detalle: `${num(km)} × ${money(COSTO_ASFALTO_KM)}`,
    },
    ...masEquivalencias(monto, PUEBLO_ITEMS, ['asfalto']),
  ];

  return {
    rango: 'RANGO 4 · LICITACIONES MEDIANAS',
    pueblo,
    corrupto,
    nota: 'Las segundas residencias vacacionales privadas aumentan mientras las carreteras provinciales de conexión colapsan por falta de presupuesto.',
  };
}

function calcularRango5(monto) {
  const centros = Math.floor(monto / COSTO_CENTRO_SALUD);
  const remanenteSalud = monto - centros * COSTO_CENTRO_SALUD;
  const quimios = Math.floor(remanenteSalud / COSTO_QUIMIO);

  const mansiones = Math.floor(monto / INM_MANSION);
  const remanenteMansion = monto - mansiones * INM_MANSION;
  const blindados = Math.floor(remanenteMansion / VEHI_BLINDADO);
  const offshore = remanenteMansion - blindados * VEHI_BLINDADO;

  const depreciacion = monto * 0.35;

  const pueblo = [];

  if (centros > 0) {
    pueblo.push({
      label: 'Centros de Salud Tipo B completos',
      valor: `${num(centros)} unidad(es)`,
      detalle: `${num(centros)} × ${money(COSTO_CENTRO_SALUD)}`,
    });
  }

  pueblo.push({
    label: 'Sesiones de quimioterapia hospitalaria (SOLCA)',
    valor: `${num(quimios)} sesiones`,
    detalle: `${money(centros > 0 ? remanenteSalud : monto)} / ${money(COSTO_QUIMIO)}`,
  });

  pueblo.push(...masEquivalencias(monto, PUEBLO_ITEMS, ['centro', 'quimio']));

  const corrupto = [
    {
      label: 'Mansiones en Cumbayá / Samborondón',
      valor: `${num(mansiones)} unidad(es)`,
      detalle: `${num(mansiones)} × ${money(INM_MANSION)}`,
    },
    {
      label: 'SUV con blindaje balístico completo (RB4/RB5)',
      valor: `${num(blindados)} unidad(es)`,
      detalle: `${num(blindados)} × ${money(VEHI_BLINDADO)}`,
    },
    {
      label: 'Capital enviado a cuentas offshore',
      valor: money(offshore),
      detalle: 'Paraísos fiscales',
    },
    ...masEquivalencias(monto, CORRUPTO_ITEMS, ['mansion', 'blindado']),
  ];

  return {
    rango: 'RANGO 5 · GRANDES TRAMAS Y MEGAPROYECTOS',
    pueblo,
    corrupto,
    nota: 'A esta escala, el desvío no solo roba presupuesto: paraliza obra pública completa y hospitales enteros.',
    depreciacion: `ADVERTENCIA — DEPRECIACIÓN ESTRUCTURAL: el abandono de esta obra por litigios costará un 35% extra (${money(depreciacion)}) debido al daño de estructuras de hormigón y hierro expuestas a la intemperie.`,
  };
}

// ============================================================
// Render del DOM
// ============================================================

function renderItem(item) {
  if (item.subheader) {
    const sub = document.createElement('div');
    sub.className = 'ticket-sublabel';
    sub.textContent = `· ${item.subheader} ·`;
    return sub;
  }

  const wrap = document.createElement('div');
  wrap.className = 'ticket-item';

  if (item.narrativa) {
    wrap.classList.add('ticket-item--narrative');
    wrap.textContent = item.narrativa;
    return wrap;
  }

  const row = document.createElement('div');
  row.className = 'ticket-item-row';

  const label = document.createElement('span');
  label.textContent = item.label;

  const valor = document.createElement('span');
  valor.textContent = item.valor;

  row.appendChild(label);
  row.appendChild(valor);
  wrap.appendChild(row);

  if (item.detalle) {
    const detalle = document.createElement('div');
    detalle.className = 'ticket-item-detail';
    detalle.textContent = item.detalle;
    wrap.appendChild(detalle);
  }

  return wrap;
}

function renderLista(container, items) {
  container.innerHTML = '';
  items.forEach((item) => container.appendChild(renderItem(item)));
}

function imprimirFactura(monto) {
  const resultado = calcularFactura(monto);

  document.getElementById('ticketFecha').textContent = fechaActual();
  document.getElementById('ticketMonto').textContent = money(monto);
  document.getElementById('ticketRango').textContent = resultado.rango;

  renderLista(document.getElementById('listaPueblo'), resultado.pueblo);
  renderLista(document.getElementById('listaCorrupto'), resultado.corrupto);

  document.getElementById('ticketNota').textContent = resultado.nota;

  const depreciacionBox = document.getElementById('depreciacionBox');
  if (resultado.depreciacion) {
    document.getElementById('ticketDepreciacion').textContent = resultado.depreciacion;
    depreciacionBox.hidden = false;
  } else {
    depreciacionBox.hidden = true;
  }

  const ticketWrap = document.getElementById('ticketWrap');
  const ticket = document.getElementById('ticket');

  ticketWrap.hidden = false;
  // Reinicia la animación de "impresión" en cada cálculo.
  ticket.style.animation = 'none';
  void ticket.offsetWidth;
  ticket.style.animation = '';

  ticketWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============================================================
// Eventos
// ============================================================

function onCalcular() {
  const input = document.getElementById('monto');
  const errorMsg = document.getElementById('errorMsg');
  const monto = parseFloat(input.value);

  if (!Number.isFinite(monto) || monto < 1) {
    errorMsg.hidden = false;
    document.getElementById('ticketWrap').hidden = true;
    return;
  }

  errorMsg.hidden = true;
  imprimirFactura(monto);
}

document.getElementById('btnCalcular').addEventListener('click', onCalcular);
document.getElementById('monto').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') onCalcular();
});
