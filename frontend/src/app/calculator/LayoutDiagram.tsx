/** SVG floor-plan illustration for a layout shape — straight / parallel /
 * l-shape / u-shape, with 2 or 3 labeled sides (A, B, C). Stands in for the
 * PDF's "enclose images of each shape" request — a drawn diagram fits this
 * site's visual language better than stock photography, and can show the
 * actual entered measurements to scale. */

const FT_MIN = 4;
const FT_MAX = 20;
function lenPx(v: number, pxMin: number, pxMax: number) {
  const t = Math.max(0, Math.min(1, (v - FT_MIN) / (FT_MAX - FT_MIN)));
  return pxMin + t * (pxMax - pxMin);
}

type Dims = { A: number; B: number; C: number };

/** One label per wall — reads "A" alone, or "A · 10 ft" once a length is
 * entered. Always rendered clear of every rect's fill and border, never on
 * top of a line, at a fixed offset chosen per shape below. */
function Label({
  x,
  y,
  anchor = "middle",
  fill,
  children,
}: {
  x: number;
  y: number;
  anchor?: "start" | "middle" | "end";
  fill: string;
  children: React.ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      className="font-sans"
      style={{ fontSize: 9, fill, letterSpacing: 0.3 }}
    >
      {children}
    </text>
  );
}

export default function LayoutDiagram({
  id,
  dims,
  dark,
}: {
  id: string;
  dims?: Dims;
  dark?: boolean;
}) {
  const stroke = dark ? "#C4AA8A" : "#372314";
  const fill = dark ? "rgba(196,170,138,0.14)" : "rgba(55,35,20,0.09)";
  const tc = dark ? "#C4AA8A" : "#372314";
  const lbl = (letter: string, v: number) => (dims ? `${letter} · ${v} ft` : letter);

  const grid = dims && (
    <defs>
      <pattern id={`grid-${id}`} width={10} height={10} patternUnits="userSpaceOnUse">
        <path d="M 10 0 L 0 0 0 10" fill="none" stroke={stroke} strokeOpacity={0.08} strokeWidth={0.5} />
      </pattern>
    </defs>
  );

  const thickness = 16;

  let body: React.ReactNode;

  if (id === "straight") {
    const aw = dims ? lenPx(dims.A, 60, 116) : 116;
    body = (
      <>
        <rect x={12} y={52} width={aw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        {/* Below the bar, well clear of its bottom edge. */}
        <Label x={12 + aw / 2} y={82} fill={tc}>{lbl("A", dims?.A ?? 0)}</Label>
      </>
    );
  } else if (id === "l-shape") {
    const aw = dims ? lenPx(dims.A, 60, 100) : 100;
    const bh = dims ? lenPx(dims.B, 50, 86) : 86;
    body = (
      <>
        <rect x={12} y={20} width={aw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <rect x={12} y={20} width={thickness} height={bh} fill={fill} stroke={stroke} strokeWidth={1.5} />
        {/* A: above the top bar. B: beside the vertical bar, clear of both
            its own fill and the top bar it meets at the corner. */}
        <Label x={12 + aw / 2} y={12} fill={tc}>{lbl("A", dims?.A ?? 0)}</Label>
        <Label x={36} y={20 + bh / 2} anchor="start" fill={tc}>{lbl("B", dims?.B ?? 0)}</Label>
      </>
    );
  } else if (id === "u-shape") {
    const bw = dims ? lenPx(dims.B, 60, 108) : 108;
    const ah = dims ? lenPx(dims.A, 40, 80) : 80;
    const ch = dims ? lenPx(dims.C, 40, 80) : 80;
    const rightX = 12 + bw - thickness;
    body = (
      <>
        <rect x={12} y={20} width={thickness} height={ah} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <rect x={12} y={20 + ah - thickness} width={bw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <rect x={rightX} y={20 + ah - ch} width={thickness} height={ch} fill={fill} stroke={stroke} strokeWidth={1.5} />
        {/* A and C sit inside the U's open interior, just clear of their own
            arm's inner edge near its top. B sits centred in that same
            interior, above the base bar — none of the three ever lands on
            a fill or a border. Letter-only here (not the "A · 10 ft" form
            the other shapes use): at the narrowest width the cavity is too
            tight for all three full strings to fit without colliding —
            the entered lengths are already shown in the Wall A/B/C fields
            beside this diagram. */}
        <Label x={38} y={38} anchor="start" fill={tc}>A</Label>
        <Label x={12 + bw / 2} y={20 + ah - 30} fill={tc}>B</Label>
        <Label x={rightX + 22} y={20 + ah - ch + 18} anchor="start" fill={tc}>C</Label>
      </>
    );
  } else {
    // parallel — two facing runs with an aisle between
    const aw = dims ? lenPx(dims.A, 60, 116) : 116;
    const bw = dims ? lenPx(dims.B, 60, 116) : 116;
    body = (
      <>
        <rect x={12} y={28} width={aw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <rect x={12} y={76} width={bw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        {/* Above the top run, below the bottom run — outside the aisle on
            each far side, never touching either bar. */}
        <Label x={12 + aw / 2} y={20} fill={tc}>{lbl("A", dims?.A ?? 0)}</Label>
        <Label x={12 + bw / 2} y={106} fill={tc}>{lbl("B", dims?.B ?? 0)}</Label>
      </>
    );
  }

  return (
    <svg viewBox="0 0 140 120" className="h-full w-full">
      {grid}
      {dims && <rect x={0} y={0} width={140} height={120} fill={`url(#grid-${id})`} />}
      {body}
    </svg>
  );
}
