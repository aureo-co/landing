export const Icon = ({ name, cls = 'ci-icono', s = 24, c }) => {
  if (!name) return null;
  return (
    <svg aria-hidden="true" width={s} height={s} className={cls} style={c ? { color: c } : undefined}>
      <use href={`/brand/icons/sprite.svg#${name}`} />
    </svg>
  );
};

export const FOR_YOU_ICONS = [
  'ahorro-quieto',
  'ruido',
  'dormir-tranquilo',
  'formacion',
  'cifra-magica',
  'sin-tecnicismos'
];

export const SESSION_ICONS = [
  'mentalidad',
  'fundamentos',
  'renta-fija',
  'renta-variable',
  'alternativas',
  'fondos',
  'inmobiliario',
  'administracion'
];

export const INCLUDES_ICONS = [
  'en-vivo',
  'grabaciones',
  'sesion-personalizada',
  'guia-paso-a-paso',
  'primera-inversion',
  'taller',
  'colombia-y-mundo',
  'sin-tecnicismos'
];
