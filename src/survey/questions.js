// Survey content. Copy is fixed in code on purpose (not part of src/data.js or the admin).
// Responses are saved by the Vercel Function api/survey.js (private Vercel Blob).
// If ENDPOINT is emptied the page runs in review mode: nothing is saved.
export const ENDPOINT = '/api/survey';

// t: 'una' | 'varias' | 'abierta'   max: max checkboxes   solas: options that cannot be combined with others
const LUGAR = ['Cuenta de ahorros', 'CDT', 'Fondo colectivo o fiducia', 'Acciones o ETF', 'Finca raíz', 'Pensiones voluntarias', 'Criptoactivos', 'Hoy no tengo dinero disponible', 'Otro'];
const MONTO = ['Menos de $5 millones', 'Entre $5 y $20 millones', 'Entre $20 y $50 millones', 'Entre $50 y $100 millones', 'Entre $100 y $300 millones', 'Más de $300 millones', 'Prefiero no decir'];
const NA = ['No aplica: ya invertí', 'No aplica: no quería invertir'];
const FRENO = ['No sé en qué invertir', 'Hay demasiadas opciones', 'Miedo a perder dinero', 'Desconfianza en las entidades o en quien ofrece', 'Falta de tiempo', 'Trámites y papeleo', 'No sé con quién hablarlo', 'Quiero que alguien me acompañe', 'Prefiero tener el dinero disponible', 'Estoy esperando un mejor momento', ...NA, 'Otro'];

export const P = {
  inversionistas: {
    k: 'A', n: 'Ya invertí en el Fondo Life Growth Fund', q: [
      { id: 'A1', t: 'una', p: '¿Cómo conociste el fondo?', o: ['Programa de formación', 'Conversación directa con Luis Felipe Giraldo', 'Recomendación de alguien', 'Contenido en redes, newsletter o charlas', 'Otro'] },
      { id: 'A2', t: 'varias', p: 'Justo antes de pasar ese dinero al fondo, ¿dónde estaba?', o: ['Cuenta de ahorros', 'Cuenta de ahorros de alta rentabilidad', 'CDT', 'Fondo colectivo o fiducia', 'Acciones o ETF', 'Finca raíz', 'Era dinero nuevo (prima, bonificación o venta)', 'Otro'] },
      { id: 'A3', t: 'varias', p: '¿Qué otras opciones de inversión consideraste para invertir el dinero disponible?', o: ['Dejarlo donde estaba', 'CDT', 'Fondos o fiducias', 'Acciones o ETF', 'Finca raíz', 'Pensiones voluntarias', 'Criptoactivos', 'Ninguna', 'Otro'], solas: ['Ninguna'] },
      { id: 'A4', t: 'varias', max: 2, p: '¿Qué te dio confianza para elegir el fondo frente a esas otras opciones?', o: ['Confianza en quien lo gestiona', 'La rentabilidad esperada', 'No tener que gestionarlo yo', 'Invertir con personas conocidas', 'Diversificar', 'Un monto accesible', 'La información que recibí', 'La recomendación de alguien', 'Otro'] },
      { id: 'A5', t: 'una', p: 'Aproximadamente, ¿qué parte de tu dinero tienes hoy invertido?', o: ['Menos del 10 %', 'Entre el 10 y el 20 %', 'Entre el 20 y el 40 %', 'Más del 40 %', 'Prefiero no decir'] },
      { id: 'A6', t: 'una', p: '¿Qué tendrías en mente hacer con los dividendos del fondo?', o: ['Reinvertirlos', 'Sacar toda la plata', 'Dejar un porcentaje y sacar el resto'] },
      { id: 'A7', t: 'varias', p: '¿Qué te haría un mejor inversionista?', o: ['Herramientas digitales', 'Asesorías con una persona experta que me diga cómo manejar mis inversiones', 'Ver mi saldo y rentabilidad en una app', 'Aportes automáticos mensuales', 'Otro'] },
      { id: 'A8', t: 'abierta', p: '¿Qué dudas tuviste al invertir y qué te ayudó a resolverlas?' }
    ]
  },
  programa: {
    k: 'B', n: 'Hice el programa de inversión y no he invertido en el fondo', q: [
      { id: 'B1', t: 'varias', p: 'Desde que hiciste el programa, ¿qué has hecho con tu dinero?', o: ['Creé mi portafolio como se recomendó en el programa', 'Empecé una inversión nueva', 'Aumenté inversiones que ya tenía', 'Armé un plan, pero no lo he ejecutado', 'Lo dejé donde estaba o tuve una emergencia', 'Lo usé para otros gastos', 'Todavía estoy en el programa', 'Otro'] },
      { id: 'B2', t: 'una', p: '¿Dónde tienes hoy la mayor parte del dinero que no necesitas para tus gastos del mes?', o: LUGAR },
      { id: 'B3', t: 'una', p: '¿Cuánto dinero tienes quieto que podrías invertir sin afectar tu día a día?', o: MONTO, nota: 'En pesos colombianos.' },
      { id: 'B4', t: 'varias', max: 3, p: 'Si querías invertir después del curso y no lo has hecho, ¿qué te ha detenido?', o: FRENO, solas: NA }
    ]
  },
  contactos: {
    k: 'C', n: 'No hice el programa ni he invertido en el fondo', q: [
      { id: 'C1', t: 'una', p: '¿Dónde tienes hoy la mayor parte del dinero que no necesitas para tus gastos del mes?', o: LUGAR },
      { id: 'C2', t: 'varias', max: 2, p: '¿Cómo decides hoy dónde poner tu dinero?', o: ['Investigo y decido solo o sola', 'Sigo la recomendación del banco', 'Consulto a un asesor independiente', 'Pregunto a familia o amigos', 'Veo contenido en redes, YouTube o newsletters', 'Consulto con la IA cuál sería la mejor opción', 'El dinero se queda donde está', 'Otro'] },
      { id: 'C3', t: 'una', p: '¿Cuánto dinero tienes quieto que podrías invertir sin afectar tu día a día?', o: MONTO, nota: 'En pesos colombianos.' },
      { id: 'C4', t: 'una', p: '¿Hiciste alguna inversión nueva en los últimos 12 meses?', o: ['Sí, varias', 'Sí, una', 'No, aunque lo pensé', 'No, y no lo he pensado'] },
      { id: 'C5', t: 'varias', max: 3, p: 'Piensa en la última vez que quisiste invertir y no lo hiciste. ¿Qué te frenó?', o: FRENO, solas: NA }
    ]
  }
};
