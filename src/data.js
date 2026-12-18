export const waPhone = '573127433687';
export const waMessage = 'Hola, quiero información para inscribirme en el siguiente cohorte del programa Aprende a invertir de Cimiento.';
export const WA = `https://wa.me/${waPhone}?text=` + encodeURIComponent(waMessage);

export const nav = [['para-quien', 'Para quién es'], ['programa', 'Programa y fechas'], ['incluye', 'Qué incluye'], ['inversion', 'Inversión'], ['dudas', 'Dudas']];
export const chips = ['9 sesiones en vivo', 'Todas quedan grabadas', '~18 h de formación práctica', 'Sesiones personalizadas para tu portafolio'];
export const mix = [
  ['#C9A45C', 30, 'Renta fija', 'CDTs, bonos y TES'], ['#9ED2B4', 25, 'Renta variable', 'Acciones y ETFs globales'],
  ['#F4EFE7', 20, 'Fondos', 'FICs y pensiones voluntarias'], ['#5FA38A', 15, 'Inmobiliario', 'Vivienda en planos, Airbnb, remates, Senior living'],
  ['#8C7A55', 10, 'Alternativos', 'Libranzas, factoring, franquicias, energia solar, maquinaria amarilla']
];
export const forYou = [
  ['Tienes ahorros quietos', 'Tu dinero está en una cuenta o en un CDT y sientes que podría rendir más.'],
  ['Te abruma el ruido', 'Quieres empezar a invertir, pero hay demasiadas opciones y opiniones.'],
  ['Quieres dormir tranquilo', 'Buscas construir patrimonio con calma, sin sustos ni apuestas.'],
  ['Quieres entender antes de invertir', 'Prefieres saber en qué inviertes antes de entregarle tu dinero a alguien.'],
  ['Quieres tu cifra mágica', 'Quieres saber cuánto necesitas para vivir de tus inversiones algún día.'],
  ['Prefieres cero tecnicismos', 'Buscas aprender con lenguaje simple y casos aplicados a Colombia.']
];
export const notForYou = ['Buscas hacerte rico rápido', 'Quieres hacer trading diario', 'Esperas que alguien invierta por ti', 'No vas a dedicarle tiempo al programa'];
export const transform = [
  ['Tu dinero está quieto en una cuenta de ahorros.', 'Sabes qué instrumento usar para cada una de tus metas.'],
  ['No sabes cuánto patrimonio necesitas para vivir tranquilo.', 'Tienes tu cifra mágica definida.'],
  ['Cripto, acciones, finca raíz, CDTs… todo suena igual de confuso.', 'Tienes una ruta de inversión clara y simple.'],
  ['Inviertes por recomendación de otros.', 'Evalúas fondos, gestores y comisiones con criterio propio.'],
  ['Llevas meses posponiendo tu primera inversión.', 'Ejecutaste tu primera inversión.'],
  ['Ahorras lo que sobra, cuando sobra.', 'Tienes un plan de aportes mensuales automáticos.']
];
export const sessions = [
  {
    date: '18 nov', title: 'Mentalidad inversionista', 
    sub: '5 reglas para transformar tus finanzas', 
    outcome: 'Cambias tu mentalidad para tomar decisiones financieras inteligentes.',
    items: [
      ['Dormir tranquilo', 'despertar financiero, rompe malos hábitos'], 
      ['Cifra mágica', 'define el patrimonio a construir'], 
      ['Ruta de inversión', 'de la primera inversión a la libertad financiera'], 
      ['Interés compuesto', 'el poder del tiempo y la disciplina'], 
      ['Presión social', 'casa vs. arriendo, deudas buenas vs. malas']
    ]
  },
  {
    date: '25 nov', 
    title: 'Fundamentos de un portafolio', 
    sub: 'Construye un portafolio sólido', 
    outcome: 'Estructuras un portafolio adaptado a tus metas personales.',
    items: [
      ['Glosario básico', 'términos clave de inversión'], 
      ['Diversificación', 'por país, moneda, activo y nivel de riesgo'], 
      ['Tipos de ingresos', 'capitalización, rentas, intereses, dividendos'], 
      ['Fuentes confiables', 'Morningstar y herramientas de análisis'], 
      ['Rebalanceo', 'ajusta para maximizar rentabilidad'],
      ['Plazos del portafolio y maduración']
    ]
  },
  {
    date: '2 dic', title: 'Renta fija', sub: 'Inversiones predecibles y de menor riesgo', outcome: 'Generas ingresos predecibles con bajo riesgo.',
    items: [['Bonos y TES', 'deuda pública y privada'], ['CDTs', 'primarios y secundarios, protección Fogafín'], ['Créditos directos', 'oportunidades en deuda mezzanine'], ['Manejo de efectivo', 'supercuentas, Money Market FICs']]
  },
  {
    date: '10 dic', title: 'Renta variable', sub: 'El poder del mercado accionario', outcome: 'Aprovechas el potencial de crecimiento del mercado.',
    items: [['Mercados locales y globales', 'acciones ordinarias y preferentes'], ['Dividendos y valorización', 'estrategias de alto rendimiento'], ['Growth vs. Value', 'encuentra tu estilo de inversión'], ['Índices y ETFs', 'diversificación accesible a bajo costo'], ['Taller práctico', 'crea tu portafolio de acciones']]
  },
  {
    date: '15 dic', 
    title: 'Alternativas de inversión en Colombia', 
    sub: 'Oportunidades únicas del mercado local', 
    outcome: 'Exploras opciones innovadoras del mercado colombiano.',
    items: [
      ['Libranzas y factoring', 'altas tasas, garantías, flujo de caja'], 
      ['Franquicias', 'inversión en negocios establecidos'], 
      ['Titularizaciones', 'negocios de rentas innovadores'], 
      ['Maquinaria y alquiler', 'línea amarilla, taxis, plataformas'],
      ['Alternativos', 'Uber, Energia Solar, Sentencias Judiciales']
    ]
  },
  {
    date: '13 ene', title: 'Fondos de inversión', sub: 'Versatilidad y accesibilidad', outcome: 'Inviertes como profesional con mínima complejidad.',
    items: [['FICs', 'diversificación con bajos montos de entrada'], ['Pensiones voluntarias', 'beneficios tributarios, mejor rentabilidad'], ['Capital privado', 'ganadería, energía, inmobiliario'], ['Cómo elegir fondos', 'track record y equipo gestor'], ['Comisiones', 'el impacto del 1% a largo plazo']]
  },
  {
    date: '18 ene', 
    title: 'Sector inmobiliario', 
    sub: 'Crea patrimonio con bienes raíces', 
    outcome: 'Dominas el sector inmobiliario para crecer tu patrimonio.',
    items: [
      ['Tipos de inversión', 'vivienda, comercial, airbnb, co-livings, remates, senior living, fondos inmobiliarios, rent-to-own, credito con hipoteca'], 
      ['Estrategias', 'flujo de caja, valorización, apalancamiento'],
      ['Oportunidades', 'preventa, remates, flipping']
    ]
  },
  {
    date: '21 ene', title: 'Administración del portafolio', sub: 'Protege y optimiza tus inversiones', outcome: 'Gestionas tu patrimonio con criterio profesional.',
    items: [['Perfil de riesgo', 'instrumentos adecuados para tu momento'], ['Debida diligencia', 'evalúa gestores y entidades'], ['Planeación tributaria', 'maximiza beneficios legales'], ['Plataformas', 'herramientas para invertir con confianza'], ['Rebalanceo', 'mantén el portafolio alineado con tus metas']]
  }
];
export const workshop = {
  label: 'SESIÓN 09',
  date: '28 ene',
  title: 'Taller: construyendo mi portafolio de inversión',
  sub: 'De la teoría a la primera inversión real, paso a paso.',
  stepsTitle: 'Pasos del taller',
  steps: ['Define metas, prioridades y perfil de riesgo', 'Busca, analiza y diseña tu portafolio personalizado', 'Ejecuta y planifica aportes mensuales automáticos'],
  assetsTitle: 'Activos que trabajamos',
  assets: ['Acciones locales e internacionales', 'Bonos y TES', 'ETFs diversificados', 'CDTs e instrumentos de renta fija', 'Activos inmobiliarios'],
  resultTitle: 'Resultado',
  result: 'Terminas con tu portafolio diseñado, tu primera inversión ejecutada y un plan de aportes mensuales activado.'
};
export const includes = [
  ['9 sesiones en vivo', 'Del 18 de noviembre al 28 de enero, con espacio para tus preguntas en cada sesión.'],
  ['Todas las sesiones grabadas', 'Repasa cuando quieras o ponte al día si no pudiste conectarte.'],
  ['Sesiones personalizadas para crear tu portafolio', 'Uno a uno, para diseñar tu portafolio según tus metas, prioridades y perfil de riesgo.'],
  ['Guía paso a paso en tus primeras inversiones', 'Te acompañamos a activar usuarios, abrir tus cuentas y elegir las estructuras más eficientes, en entidades correctas y seguras.'],
  ['$500.000 para tus primeras inversiones', 'Parte de tu inscripción se destina a invertir de verdad, para que aprendas haciendo.'],
  ['Taller práctico final', 'Sales con tu portafolio diseñado y tu primera inversión ejecutada.'],
  ['Colombia y el mundo', 'Renta fija, renta variable, fondos, inmobiliario y alternativas locales.'],
  ['Sin tecnicismos', 'Lenguaje simple y casos reales para decidir con criterio propio.']
];
export const authorStats = [['+4.000', 'personas capacitadas'], ['+700', 'familias asesoradas'], ['USD 120 M', 'invertidos por nuestras familias y el family office'], ['118', 'empresas han dado el programa a sus colaboradores'], ['#19', 'cohorte de nuestro programa']];
export const testimonials = [
  ['MM', 'Mateo Marulanda R.', 'Head de Expansión · Pluria', 'Hacer este training con Luis Felipe ha sido una transformación en mi forma de ver las inversiones, aplicarlas y, sobre todo, estar tranquilo de cara a mi futuro. Es un excelente contenido, de muy alto valor, y lo mejor: el networking que uno puede llegar a tener.'],
  ['ED', 'Esteban Díaz', 'Desarrollador Senior · IBM', 'Las bases y las herramientas con las que quedas luego de hacer el curso son extraordinarias. Tener la posibilidad de actuar apenas acaba el entrenamiento es genial. Además, cuando finalizas ya puedes tener creado tu portafolio.'],
  ['MR', 'María Camila Ramírez', 'Business Development', 'Luis es una persona con una historia y una experiencia enormes. Siempre quiere darnos el valor más alto. Sus recomendaciones y su empuje para hacer nuestras primeras inversiones me dieron la confianza que necesitaba.']
];
export const priceList = ['9 sesiones en vivo y grabadas', 'Sesiones personalizadas para crear tu portafolio', 'Guía paso a paso para invertir en las entidades correctas y seguras', 'Te devolvemos $500.000 en forma de tu primer portafolio', 'Taller práctico: tu portafolio diseñado', 'Plan de aportes mensuales activado'];
export const faqs = [
  ['¿Necesito saber de finanzas para tomarlo?', 'No. El programa es práctico y sin tecnicismos. Empezamos por la mentalidad y un glosario básico, y vamos construyendo desde ahí.'],
  ['¿Qué pasa si no puedo asistir a una sesión en vivo?', 'Todas las sesiones quedan grabadas para que las veas cuando quieras y no te quedes atrás.'],
  ['¿Cuánto dinero necesito para empezar a invertir?', 'No necesitas un monto mínimo para tomar el programa. Revisamos alternativas con montos de entrada bajos, como los fondos de inversión colectiva (FICs), y defines un plan de aportes acorde a tu realidad.'],
  ['¿Cómo funcionan los $500.000 para mis primeras inversiones?', 'De los $1.500.000 de la inscripción, $500.000 se destinan a hacer tus primeras inversiones. Las haces acompañado por nosotros, para que aprendas haciendo: el proceso, las entidades y cómo invertir de forma correcta y segura.'],
  ['¿En qué consisten las sesiones personalizadas?', 'Son sesiones uno a uno para crear tu portafolio según tus metas y perfil de riesgo, y guiarte paso a paso para hacer tus inversiones en las entidades correctas y seguras. [Confirmar número y duración de la sesion.]'],
  ['¿Con qué me voy al terminar?', 'Con tu portafolio diseñado, tu primera inversión ejecutada y un plan de aportes mensuales activado.'],
  ['¿Las sesiones son virtuales o presenciales? ¿En qué horario?', 'Las sesiones son en vivo virtuales de 5 a 7 pm y todas quedan grabadas.'],
  ['¿Ustedes me dicen en qué invertir?', 'Te damos el criterio y las herramientas para que tomes tus propias decisiones. El contenido es educativo y no constituye una recomendación profesional de inversión.'],
  ['¿Cómo me inscribo y cómo pago?', 'Escríbenos por WhatsApp y te enviamos los pasos de inscripción. Medios de pago: [tarjeta / transferencia / PSE].']
];

export const cta = { nav: 'Quiero mi cupo', main: 'Quiero mi cupo →', team: 'Hablar con el equipo' };
export const hero = {
  badge: 'Cohorte #19 · Inicia el 18 de noviembre',
  title: 'Diseña tu ruta de inversión y haz tu primera inversión con criterio.',
  lead: 'Un programa práctico y sin tecnicismos para tomar control de tus finanzas, entender las alternativas que existen en Colombia y el mundo, y empezar a construir patrimonio para dormir más tranquilo.',
  chipGold: '+4.000 personas capacitadas'
};
export const heroPanel = {
  eyebrow: 'Tu ruta de inversión',
  title: 'De tu primera inversión a tu cifra mágica',
  tag: 'Ilustrativo',
  mixTitle: 'Un portafolio diversificado en 5 tipos de inversión'
};
export const stats = [['73%', 'de los colombianos no saben dónde invertir'], ['1 de 10', 'trabajadores formales invierte activamente']];
export const statsText = 'El problema no es la falta de opciones. Es el ruido. Este programa te da una ruta clara y simple para tomar tus primeras decisiones.';
export const forYouCopy = {
  eyebrow: 'Antes de inscribirte',
  title: 'Lo diseñamos para quien quiere tomar el control, no para quien busca atajos.',
  yesTitle: 'Es para ti si…',
  pill: 'Te identificas con 2 o más',
  noTitle: 'No es para ti si…',
  callout: 'Aquí no hay fórmulas mágicas: hay criterio, disciplina y tiempo.'
};
export const transformCopy = {
  eyebrow: 'La transformación',
  title: 'Del ruido a una ruta de inversión clara en 9 sesiones.',
  from: 'Hoy',
  to: '28 ene'
};
export const programCopy = {
  eyebrow: 'Programa y fechas',
  title: '9 sesiones hacia la tranquilidad financiera.',
  sub: 'Cubrimos todos los activos disponibles en Colombia y el mundo, en el orden en que los necesitas para armar tu portafolio.',
  range: '18 nov 2026 → 28 ene 2027',
  sessionLabel: 'SESIÓN'
};
export const includesCopy = {
  eyebrow: 'Qué incluye',
  title: 'Todo lo que necesitas para pasar de la teoría a la práctica.'
};
export const about = {
  photoTag: '15 años enseñando a invertir',
  eyebrow: 'Quién te acompaña',
  name: 'Luis Felipe Giraldo',
  role: 'Exbanquero de inversión e inversionista · Grandes Patrimonios',
  bio: 'Crecí en una familia de empresarios y me crié en Atlanta, donde empecé a trabajar en el mundo financiero. Pero lo que realmente me ha apasionado en los últimos 15 años ha sido ayudar a que cualquier persona pueda aprender, empezar a invertir y, como diría mi madre, “dormir tranquila”.',
  quote: '“Cuando controlas tus números y aseguras tu futuro financiero, nada te robará el sueño.”',
  linkedinUrl: 'https://www.linkedin.com/in/luisfelipegiraldo/',
  linkedinLabel: 'Ver LinkedIn',
  credit: 'Programa creado y operado por Grandes Patrimonios × Zetta Ventures'
};
export const testimonialsCopy = {
  eyebrow: 'Impacto real',
  title: 'Lo que dicen quienes ya lo vivieron.'
};
export const pricing = {
  eyebrow: 'Inversión',
  title: 'La mejor primera inversión es entender dónde poner tu dinero.',
  tag: 'Cohorte #19 · Aprende a invertir',
  scarcity: 'Pocos cupos disponibles',
  amount: '$1.500.000',
  amountNote: 'COP · pago único',
  calloutTitle: '$500.000 van a tus primeras inversiones',
  calloutText: 'No es solo teoría: parte de tu inscripción se destina a hacer tus primeras inversiones, para que entiendas el proceso, las entidades y cómo hacerlo de principio a fin.',
  note: 'Te respondemos por WhatsApp con los pasos de inscripción y pago.',
  aside: [
    ['Por qué ahora', 'Cada mes que tu dinero sigue quieto, el interés compuesto trabaja para alguien más. Empiezas en noviembre y en enero ya tienes tu portafolio y tu plan de aportes activo para arrancar el año.'],
    ['¿Conoces a alguien que lo necesita?', 'Si un amigo o familiar necesita tomar control de sus finanzas o empezar a construir patrimonio para dormir más tranquilo, lo diseñamos para él. Compártele esta página.']
  ]
};
export const faqCopy = {
  eyebrow: 'Dudas',
  title: 'Esto es lo que más nos preguntan.',
  ask: '¿Otra pregunta?',
  link: 'Habla con el equipo por WhatsApp'
};
export const closing = {
  eyebrow: 'Cohorte #19 · 18 nov 2026 — 28 ene 2027',
  title: 'El 28 de enero puedes tener tu portafolio diseñado y tu primera inversión hecha.',
  lead: 'O puedes seguir esperando a entender el mercado por tu cuenta. Nosotros te damos la ruta.',
  note: '$1.500.000 COP · incluye $500.000 para tus primeras inversiones · 9 sesiones en vivo y grabadas · sesiones personalizadas'
};
export const footer = {
  credit: 'Creado y operado por Grandes Patrimonios × Zetta Ventures',
  siteUrl: 'https://www.cimientoinvest.co/',
  siteLabel: 'cimientoinvest.co',
  contacts: [
    ['Luis Felipe Giraldo', 'Grandes Patrimonios · +57 312 743 3687', 'luis.giraldo@grandespatrimonios.co'],
    ['Alejandra López de Mesa', 'Zetta Ventures · +57 301 457 1041', 'alejandra@zettaventures.co']
  ],
  legal: 'Nuestro contenido es orientación educativa y no constituye una recomendación profesional para realizar inversiones. © 2027 Cimiento. Todos los derechos reservados.'
};
