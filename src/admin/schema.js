// Field schema that drives the generic editors in editors.jsx.
//
// Field spec: { key, label, type, hint? }
//   type 'text' | 'long'  string (input / textarea); optional inputMode
//   type 'list'           list of strings; itemLabel
//   type 'tuples'         list of arrays of strings; cols: [{ label, long?, optional? }]; itemLabel
//   type 'object'         object with `fields` (any field specs, nested)
//   type 'mix'            list of [color, weight, title, desc] with live proportional preview
//   type 'sessions'       list of objects; `fields` are the keys of every item; itemLabel
// Section: { id, title, fields, alerts?: [{ kind: 'warn' | 'hint', text }], scan?: [keys], preview?: 'wa' }
// `scan` lists the content keys checked by the soft copy heuristics (validate.js scanWarnings).

const t = (key, label, extra) => ({ key, label, type: 'text', ...extra });
const l = (key, label, extra) => ({ key, label, type: 'long', ...extra });
const obj = (key, label, fields, extra) => ({ key, label, type: 'object', fields, ...extra });

const CURRENCY = { kind: 'warn', text: 'Formato de dinero: $1.500.000 COP (puntos como separador de miles, sin decimales). Nunca prometas rentabilidades garantizadas ni cifras de retorno específicas.' };
const DATES = { kind: 'hint', text: 'Formato de fechas: "18 nov", "25 nov", "15 dic", "28 ene".' };

export const SECTIONS = [
  {
    id: 'nav', title: 'Navegación', fields: [
      { key: 'nav', label: 'Enlaces del menú', type: 'tuples', itemLabel: 'Enlace', hint: 'La clave debe coincidir con el id de una sección de la página (por ejemplo "inversion"). Si no estás seguro, no la cambies.', cols: [{ label: 'Clave de la sección' }, { label: 'Texto del enlace' }] },
      obj('cta', 'Botones de acción', [t('nav', 'Botón del menú'), t('main', 'Botón principal'), t('team', 'Botón "hablar con el equipo"')])
    ]
  },
  {
    id: 'hero', title: 'Hero', fields: [
      obj('hero', 'Textos principales', [t('badge', 'Etiqueta superior'), l('title', 'Título'), l('lead', 'Texto de apoyo'), t('chipGold', 'Etiqueta dorada')]),
      { key: 'chips', label: 'Etiquetas bajo el título', type: 'list', itemLabel: 'Etiqueta' }
    ],
    alerts: [{ kind: 'hint', text: 'La fecha de inicio (18 nov) también aparece en el programa, el cierre y "Qué incluye". Cada texto se edita por separado.' }]
  },
  {
    id: 'panel', title: 'Panel del hero y mezcla de inversiones', fields: [
      obj('heroPanel', 'Textos del panel', [t('eyebrow', 'Sobretítulo'), t('title', 'Título'), t('tag', 'Etiqueta'), t('mixTitle', 'Título de la mezcla')]),
      { key: 'mix', label: 'Mezcla del portafolio', type: 'mix', itemLabel: 'Tipo', hint: 'El peso solo define la proporción de la barra: no es un porcentaje que se muestre en la página.' }
    ]
  },
  {
    id: 'stats', title: 'Estadísticas', fields: [
      { key: 'stats', label: 'Cifras', type: 'tuples', itemLabel: 'Cifra', cols: [{ label: 'Cifra' }, { label: 'Descripción' }] },
      l('statsText', 'Texto bajo las cifras')
    ]
  },
  {
    id: 'forYou', title: 'Para quién es', fields: [
      obj('forYouCopy', 'Textos de la sección', [t('eyebrow', 'Sobretítulo'), l('title', 'Título'), t('yesTitle', 'Título "es para ti"'), t('pill', 'Etiqueta de coincidencia'), t('noTitle', 'Título "no es para ti"'), l('callout', 'Frase destacada')]),
      { key: 'forYou', label: 'Es para ti si…', type: 'tuples', itemLabel: 'Motivo', cols: [{ label: 'Título' }, { label: 'Descripción', long: true }] },
      { key: 'notForYou', label: 'No es para ti si…', type: 'list', itemLabel: 'Motivo' }
    ]
  },
  {
    id: 'transform', title: 'Transformación', fields: [
      obj('transformCopy', 'Textos de la sección', [t('eyebrow', 'Sobretítulo'), l('title', 'Título'), t('from', 'Etiqueta de inicio'), t('to', 'Etiqueta final')]),
      { key: 'transform', label: 'Del antes al después', type: 'tuples', itemLabel: 'Cambio', cols: [{ label: 'Antes', long: true }, { label: 'Después', long: true }] }
    ],
    alerts: [DATES, { kind: 'hint', text: 'La etiqueta final ("28 ene") se repite en el taller, el rango del programa y el cierre. Actualízala en cada lugar.' }]
  },
  {
    id: 'program', title: 'Programa, sesiones y taller', fields: [
      obj('programCopy', 'Textos de la sección', [t('eyebrow', 'Sobretítulo'), l('title', 'Título'), l('sub', 'Subtítulo'), t('range', 'Rango de fechas'), t('sessionLabel', 'Etiqueta de sesión', { hint: 'La página le agrega el número (SESIÓN 01, 02…).' })]),
      {
        key: 'sessions', label: 'Sesiones', type: 'sessions', itemLabel: 'Sesión', fields: [
          t('date', 'Fecha'), t('title', 'Título'), t('sub', 'Subtítulo'), l('outcome', 'Resultado'),
          { key: 'items', label: 'Temas', type: 'tuples', itemLabel: 'Tema', cols: [{ label: 'Tema' }, { label: 'Detalle', long: true, optional: true }] }
        ]
      },
      obj('workshop', 'Taller final', [
        t('label', 'Etiqueta'), t('date', 'Fecha'), t('title', 'Título'), l('sub', 'Subtítulo'),
        t('stepsTitle', 'Título de los pasos'), { key: 'steps', label: 'Pasos', type: 'list', itemLabel: 'Paso' },
        t('assetsTitle', 'Título de los activos'), { key: 'assets', label: 'Activos', type: 'list', itemLabel: 'Activo' },
        t('resultTitle', 'Título del resultado'), l('result', 'Resultado')
      ])
    ],
    alerts: [DATES, { kind: 'hint', text: 'Estas fechas se repiten en otras secciones: rango del programa, fecha del taller, etiqueta final de "Transformación", "Qué incluye", preguntas frecuentes y cierre. Edítalas en cada lugar.' }]
  },
  {
    id: 'includes', title: 'Qué incluye', fields: [
      obj('includesCopy', 'Textos de la sección', [t('eyebrow', 'Sobretítulo'), l('title', 'Título')]),
      { key: 'includes', label: 'Beneficios', type: 'tuples', itemLabel: 'Beneficio', cols: [{ label: 'Título' }, { label: 'Descripción', long: true }] }
    ],
    alerts: [{ kind: 'hint', text: 'El monto de $500.000 y las fechas también aparecen en Inversión, preguntas frecuentes y cierre. Edítalos en cada lugar.' }]
  },
  {
    id: 'about', title: 'Autor y cifras', fields: [
      obj('about', 'Presentación del autor', [t('photoTag', 'Etiqueta de la foto'), t('eyebrow', 'Sobretítulo'), t('name', 'Nombre'), t('role', 'Cargo'), l('bio', 'Biografía'), l('quote', 'Cita'), t('linkedinUrl', 'URL de LinkedIn', { hint: 'Debe empezar por https://', inputMode: 'url' }), t('linkedinLabel', 'Texto del enlace'), t('credit', 'Créditos')]),
      { key: 'authorStats', label: 'Cifras del autor', type: 'tuples', itemLabel: 'Cifra', cols: [{ label: 'Cifra' }, { label: 'Descripción' }] }
    ]
  },
  {
    id: 'testimonials', title: 'Testimonios', fields: [
      obj('testimonialsCopy', 'Textos de la sección', [t('eyebrow', 'Sobretítulo'), l('title', 'Título')]),
      { key: 'testimonials', label: 'Testimonios', type: 'tuples', itemLabel: 'Testimonio', cols: [{ label: 'Iniciales' }, { label: 'Nombre' }, { label: 'Cargo' }, { label: 'Testimonio', long: true }] }
    ]
  },
  {
    id: 'pricing', title: 'Inversión', fields: [
      obj('pricing', 'Precio y textos', [
        t('eyebrow', 'Sobretítulo'), l('title', 'Título'), t('tag', 'Etiqueta de la cohorte'), t('scarcity', 'Mensaje de cupos'),
        t('amount', 'Monto', { hint: 'Ejemplo: $1.500.000' }), t('amountNote', 'Nota del monto', { hint: 'Ejemplo: COP · pago único' }),
        t('calloutTitle', 'Título destacado'), l('calloutText', 'Texto destacado'), l('note', 'Nota final'),
        { key: 'aside', label: 'Tarjetas laterales', type: 'tuples', itemLabel: 'Tarjeta', cols: [{ label: 'Título' }, { label: 'Texto', long: true }] }
      ]),
      { key: 'priceList', label: 'Qué incluye el precio', type: 'list', itemLabel: 'Elemento' }
    ],
    scan: ['pricing', 'priceList'],
    alerts: [CURRENCY, { kind: 'hint', text: '"$1.500.000" y "$500.000" aparecen también en "Qué incluye", preguntas frecuentes y cierre. Si cambian, actualízalos en cada lugar.' }]
  },
  {
    id: 'faq', title: 'Preguntas frecuentes', fields: [
      obj('faqCopy', 'Textos de la sección', [t('eyebrow', 'Sobretítulo'), l('title', 'Título'), t('ask', 'Texto "otra pregunta"'), t('link', 'Texto del enlace a WhatsApp')]),
      { key: 'faqs', label: 'Preguntas', type: 'tuples', itemLabel: 'Pregunta', cols: [{ label: 'Pregunta' }, { label: 'Respuesta', long: true }] }
    ],
    scan: ['faqs'],
    alerts: [{ kind: 'warn', text: 'Las respuestas tienen implicaciones legales. Mantén el aviso de que el contenido es educativo y no prometas rentabilidades garantizadas ni cifras de retorno específicas. Revisa con el equipo legal antes de cambiar.' }, CURRENCY]
  },
  {
    id: 'closing', title: 'Cierre', fields: [
      obj('closing', 'Textos del cierre', [t('eyebrow', 'Sobretítulo', { hint: 'Repite el rango de fechas del programa.' }), l('title', 'Título'), l('lead', 'Texto de apoyo'), l('note', 'Nota con precio')])
    ],
    scan: ['closing'],
    alerts: [CURRENCY, DATES, { kind: 'hint', text: 'El sobretítulo, el título y la nota repiten fechas y montos que también están en Programa e Inversión.' }]
  },
  {
    id: 'footer', title: 'Pie de página', fields: [
      obj('footer', 'Pie de página', [
        t('credit', 'Créditos'), t('siteUrl', 'URL del sitio', { hint: 'Debe empezar por https://', inputMode: 'url' }), t('siteLabel', 'Texto del sitio'),
        { key: 'contacts', label: 'Contactos', type: 'tuples', itemLabel: 'Contacto', cols: [{ label: 'Nombre' }, { label: 'Empresa y teléfono' }, { label: 'Correo' }] },
        l('legal', 'Aviso legal')
      ])
    ],
    scan: ['footer'],
    alerts: [{ kind: 'warn', text: 'Aviso legal: no prometas rentabilidades garantizadas ni cifras de retorno específicas; revisa con el equipo legal antes de cambiar.' }]
  },
  {
    id: 'whatsapp', title: 'WhatsApp', preview: 'wa', fields: [
      t('waPhone', 'Teléfono de WhatsApp', { hint: 'Solo dígitos, con indicativo del país y sin "+" (de 8 a 15 dígitos). Ejemplo: 573127433687', inputMode: 'numeric' }),
      l('waMessage', 'Mensaje prellenado')
    ],
    alerts: [{ kind: 'hint', text: 'Todos los botones de la página usan este número y este mensaje.' }]
  }
];

// New row for a list field (used by the "add" buttons). Empty texts fail validation until filled in.
export function blank(spec) {
  switch (spec.type) {
    case 'tuples': return spec.cols.map(() => '');
    case 'mix': return ['#C9A45C', 10, '', ''];
    case 'sessions': return Object.fromEntries(spec.fields.map((f) => [f.key, f.type === 'tuples' ? [blank(f)] : '']));
    default: return '';
  }
}
