// Caveira do board hero-A redesenhada como linhas (metade esquerda espelhada), base das tiras 3D.
// Coordenadas no recorte de 600 x 810 px do board; o eixo da caveira é x = 270.
type P = [number, number];

const L: P[][] = [
  // calota
  [
    [270, 22],
    [205, 28],
    [150, 48],
    [100, 82],
    [60, 128],
    [32, 185],
    [17, 245],
    [15, 300],
    [22, 360],
    [35, 420],
  ],
  // têmpora
  [
    [62, 172],
    [100, 292],
    [48, 330],
  ],
  // órbita (EYE)
  [
    [95, 338],
    [150, 318],
    [212, 328],
    [238, 352],
    [232, 405],
    [190, 448],
    [125, 456],
    [88, 428],
    [82, 370],
    [95, 338],
  ],
  // ponte entre as órbitas
  [
    [238, 352],
    [270, 348],
  ],
  // maçã do rosto
  [
    [35, 420],
    [45, 470],
    [55, 515],
    [140, 522],
    [165, 520],
  ],
  // maxilar superior
  [
    [165, 520],
    [178, 600],
    [270, 615],
  ],
  // nariz
  [
    [270, 408],
    [240, 470],
    [226, 505],
    [246, 528],
    [270, 520],
  ],
  // sorriso
  [
    [100, 565],
    [130, 625],
    [185, 668],
    [270, 688],
  ],
  // mandíbula
  [
    [90, 562],
    [110, 700],
    [150, 760],
    [200, 778],
    [270, 780],
  ],
  [
    [125, 560],
    [170, 690],
    [200, 778],
  ],
];

/** Índice da órbita esquerda em L (a direita é EYE + L.length). */
export const EYE = 2;
export const HALF = L.length;

const CX = 270;
const CY = 401;
const SCALE = 2 / 758;

function norm([x, y]: P): P {
  return [(x - CX) * SCALE, -(y - CY) * SCALE];
}

/** Polilinhas normalizadas (altura 2, centro na origem): metade esquerda, espelho e eixo central. */
export function skullPolylines(): P[][] {
  const mirror = (pl: P[]) => pl.map(([x, y]) => [2 * CX - x, y] as P);
  const axis: P[][] = [
    [
      [CX, 22],
      [CX, 408],
    ],
    [
      [CX, 520],
      [CX, 688],
    ],
  ];
  return [...L, ...L.map(mirror), ...axis].map((pl) => pl.map(norm));
}
