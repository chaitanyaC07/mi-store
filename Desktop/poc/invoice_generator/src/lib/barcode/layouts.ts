// Physical sizes in millimetres. Avery-style presets come from commonly published specs and
// MUST be checked against the manufacturer's datasheet (verified: false) before relying on them.
export interface SheetLayout {
  id: string;
  name: string;
  pageWmm: number;
  pageHmm: number;
  cols: number;
  rows: number;
  labelWmm: number;
  labelHmm: number;
  marginLeftMm: number;
  marginTopMm: number;
  gapXmm: number;
  gapYmm: number;
  verified: boolean;
}

export const LAYOUTS: SheetLayout[] = [
  {
    id: "thermal-4x6",
    name: "Thermal 4x6 in (one per page)",
    pageWmm: 101.6,
    pageHmm: 152.4,
    cols: 1,
    rows: 1,
    labelWmm: 101.6,
    labelHmm: 152.4,
    marginLeftMm: 0,
    marginTopMm: 0,
    gapXmm: 0,
    gapYmm: 0,
    verified: true,
  },
  {
    id: "thermal-50x25",
    name: "Thermal 50 x 25 mm (one per page)",
    pageWmm: 50,
    pageHmm: 25,
    cols: 1,
    rows: 1,
    labelWmm: 50,
    labelHmm: 25,
    marginLeftMm: 0,
    marginTopMm: 0,
    gapXmm: 0,
    gapYmm: 0,
    verified: true,
  },
  {
    id: "a4-3x7",
    name: "A4 sheet, 21 labels of 63.5 x 38.1 mm (Avery L7160 style)",
    pageWmm: 210,
    pageHmm: 297,
    cols: 3,
    rows: 7,
    labelWmm: 63.5,
    labelHmm: 38.1,
    marginLeftMm: 7.2,
    marginTopMm: 15.1,
    gapXmm: 2.5,
    gapYmm: 0,
    verified: false,
  },
  {
    id: "a4-4x12",
    name: "A4 sheet, 48 labels of 45.7 x 21.2 mm (Avery L7164 style)",
    pageWmm: 210,
    pageHmm: 297,
    cols: 4,
    rows: 12,
    labelWmm: 45.7,
    labelHmm: 21.2,
    marginLeftMm: 9.7,
    marginTopMm: 21.4,
    gapXmm: 2.5,
    gapYmm: 0,
    verified: false,
  },
];

export const MM_TO_PT = 72 / 25.4;

export interface CellPos {
  page: number;
  xMm: number;
  yMmFromTop: number;
}

export function perPage(l: SheetLayout): number {
  return l.cols * l.rows;
}

export function cellPosition(l: SheetLayout, index: number): CellPos {
  const per = perPage(l);
  const page = Math.floor(index / per);
  const i = index % per;
  const col = i % l.cols;
  const row = Math.floor(i / l.cols);
  return {
    page,
    xMm: l.marginLeftMm + col * (l.labelWmm + l.gapXmm),
    yMmFromTop: l.marginTopMm + row * (l.labelHmm + l.gapYmm),
  };
}

export function pageCount(l: SheetLayout, labels: number): number {
  return Math.max(1, Math.ceil(labels / perPage(l)));
}
