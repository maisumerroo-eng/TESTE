// Caveira do logo Skull redesenhada como linhas (metade esquerda espelhada), base dos tubos 3D.
// Coordenadas no quadro de 680 px do logo original; o centro da caveira é x = 311.
type P = [number, number];

const L: P[][] = [
  // calota até a têmpora
  [
    [311, 82],
    [257, 88],
    [203, 112],
    [170, 138],
    [143, 162],
    [137, 195],
  ],
  // têmpora (losango lateral)
  [
    [137, 195],
    [127, 200],
    [112, 262],
    [113, 290],
    [128, 345],
    [138, 353],
    [160, 353],
  ],
  [
    [148, 200],
    [170, 272],
    [165, 322],
  ],
  // sobrancelha e órbita
  [
    [165, 322],
    [244, 301],
    [284, 326],
    [311, 322],
  ],
  [
    [284, 326],
    [279, 350],
    [260, 382],
    [210, 402],
    [190, 401],
    [170, 385],
    [162, 353],
    [165, 322],
  ],
  // maçã do rosto e maxilar superior
  [
    [138, 353],
    [128, 410],
    [163, 456],
    [212, 447],
    [238, 474],
    [242, 512],
    [275, 526],
    [311, 530],
  ],
  // nariz
  [
    [311, 376],
    [300, 380],
    [277, 443],
    [287, 457],
    [311, 460],
  ],
  // mandíbula
  [
    [195, 480],
    [178, 485],
    [185, 562],
    [245, 600],
    [275, 630],
    [311, 630],
  ],
  [
    [195, 480],
    [232, 545],
    [245, 600],
  ],
  [
    [232, 545],
    [290, 558],
    [311, 558],
  ],
];

const CENTER: P = [311, 356];
const SCALE = 2 / 548;

function norm([x, y]: P): P {
  return [(x - CENTER[0]) * SCALE, -(y - CENTER[1]) * SCALE];
}

/** Polilinhas normalizadas (altura 2, centro na origem): metade esquerda, espelho e linha central. */
export function skullPolylines(): P[][] {
  const mirror = (pl: P[]) => pl.map(([x, y]) => [622 - x, y] as P);
  const all = [
    ...L,
    ...L.map(mirror),
    [
      [311, 82],
      [311, 530],
    ] as P[],
  ];
  return all.map((pl) => pl.map(norm));
}
