/** One path of a paw sticker. `pad` = toe beans, `extra` = sparkles, zzz, notes around the paw. */
export type PawPath = {
  d: string;
  fill: string;
  role: 'body' | 'pad' | 'extra';
  opacity?: number;
};

export type PawVector = {
  /** [x, y, width, height], cropped to the art; the arm always touches the bottom edge. */
  viewBox: [number, number, number, number];
  paths: PawPath[];
};
