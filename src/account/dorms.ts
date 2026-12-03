/**
 * Suggestions for the dorm field. The field takes any text, so a missing or
 * renamed residence never blocks sign-up.
 */
const HALLS: Record<string, string[]> = {
  'Wilbur Hall': ['Arroyo', 'Cedro', 'Junipero', 'Okada', 'Otero', 'Rinconada', 'Soto', 'Trancos'],
  'Stern Hall': ['Burbank', 'Casa Zapata', 'Donner', 'Larkin', 'Serra', 'Twain'],
  'Florence Moore Hall': ['Alondra', 'Cardenal', 'Faisan', 'Gavilan', 'Loro', 'Mirlo', 'Paloma'],
  'Lagunita Court': ['Adelfa', 'Eucalipto', 'Granada', 'Meier', 'Naranja', 'Norte', 'Ujamaa'],
};

const STANDALONE = [
  'Branner Hall',
  'Crothers Hall',
  'Crothers Memorial Hall',
  'Gerhard Casper Quad',
  'Kimball Hall',
  'Lantana Hall',
  'Castaño Hall',
  'Ng House',
  'Roble Hall',
  'Toyon Hall',
  'Mirrielees',
  "Governor's Corner",
  'Row house',
  'Escondido Village',
  'Escondido Village Graduate Residences',
  'Lyman Graduate Residences',
  'Munger Graduate Residences',
  'Rains Houses',
];

export const DORM_SUGGESTIONS: string[] = [
  ...Object.entries(HALLS).flatMap(([hall, houses]) => [hall, ...houses.map((h) => `${h} (${hall})`)]),
  ...STANDALONE,
  'Off campus',
].sort((a, b) => a.localeCompare(b));

export const OFF_CAMPUS = 'Off campus';
