/** SVG floor-plan illustration for a layout shape — straight / parallel /
 * l-shape / u-shape, with 2 or 3 labeled sides (A, B, C). Stands in for the
 * PDF's "enclose images of each shape" request — a drawn diagram fits this
 * site's visual language better than stock photography, and can show the
 * actual entered measurements to scale. Every label is connected to its
 * wall by a short arrow rather than relying on nearby placement alone —
 * the u-shape in particular has three walls packed into one small frame,
 * and proximity stopped being enough to tell them apart. */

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
      style={{ fontSize: 9, fontWeight: 600, letterSpacing: 0.3, fill }}
    >
      {children}
    </text>
  );
}

/** Short leader line from near a label to the wall it names, arrowhead
 * resting right on the wall's edge so the connection reads unambiguously
 * even when two labels sit close together. */
function Arrow({
  x1,
  y1,
  x2,
  y2,
  stroke,
  markerId,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  markerId: string;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={stroke}
      strokeWidth={1}
      markerEnd={`url(#${markerId})`}
    />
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
  const markerId = `arrow-${id}`;

  const defs = (
    <defs>
      {dims && (
        <pattern id={`grid-${id}`} width={10} height={10} patternUnits="userSpaceOnUse">
          <path d="M 10 0 L 0 0 0 10" fill="none" stroke={stroke} strokeOpacity={0.08} strokeWidth={0.5} />
        </pattern>
      )}
      <marker id={markerId} viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth={5} markerHeight={5} orient="auto-start-reverse">
        <path d="M0,0 L8,4 L0,8 Z" fill={tc} />
      </marker>
    </defs>
  );

  const thickness = 16;

  let body: React.ReactNode;

  if (id === "straight") {
    const aw = dims ? lenPx(dims.A, 60, 116) : 116;
    const midX = 12 + aw / 2;
    body = (
      <>
        <rect x={12} y={52} width={aw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        {/* Arrow runs up from the label into the bar's bottom edge. */}
        <Arrow x1={midX} y1={90} x2={midX} y2={69} stroke={tc} markerId={markerId} />
        <Label x={midX} y={100} fill={tc}>{lbl("A", dims?.A ?? 0)}</Label>
      </>
    );
  } else if (id === "l-shape") {
    const aw = dims ? lenPx(dims.A, 60, 100) : 100;
    const bh = dims ? lenPx(dims.B, 50, 86) : 86;
    const aMidX = 12 + aw / 2;
    const bMidY = 20 + bh / 2;
    body = (
      <>
        <rect x={12} y={20} width={aw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <rect x={12} y={20} width={thickness} height={bh} fill={fill} stroke={stroke} strokeWidth={1.5} />
        {/* A: arrow drops from the label into the top bar. B: arrow runs
            left from the label into the vertical bar. */}
        <Arrow x1={aMidX} y1={6} x2={aMidX} y2={19} stroke={tc} markerId={markerId} />
        <Label x={aMidX} y={14} fill={tc}>{lbl("A", dims?.A ?? 0)}</Label>
        <Arrow x1={46} y1={bMidY} x2={29} y2={bMidY} stroke={tc} markerId={markerId} />
        <Label x={50} y={bMidY + 3} anchor="start" fill={tc}>{lbl("B", dims?.B ?? 0)}</Label>
      </>
    );
  } else if (id === "u-shape") {
    const bw = dims ? lenPx(dims.B, 60, 108) : 108;
    const ah = dims ? lenPx(dims.A, 40, 80) : 80;
    const ch = dims ? lenPx(dims.C, 40, 80) : 80;
    const rightX = 12 + bw - thickness;
    const aMidX = 12 + thickness / 2;
    const cMidX = rightX + thickness / 2;
    const baseBottom = 20 + ah;
    const baseMidX = 12 + bw / 2;
    body = (
      <>
        <rect x={12} y={20} width={thickness} height={ah} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <rect x={12} y={20 + ah - thickness} width={bw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <rect x={rightX} y={20 + ah - ch} width={thickness} height={ch} fill={fill} stroke={stroke} strokeWidth={1.5} />
        {/* Each of the three walls gets its own label pulled clear into
            open canvas space, with an arrow pointing back at the wall it
            names — A above the left arm, C above the right arm, B below
            the base — so no two labels ever compete for the same spot. */}
        <Arrow x1={aMidX} y1={6} x2={aMidX} y2={19} stroke={tc} markerId={markerId} />
        <Label x={aMidX} y={14} fill={tc}>{lbl("A", dims?.A ?? 0)}</Label>
        {/* Clamped: the right arm's top edge shifts with how A and C
            compare in length (it shares the base bar's bottom, not top),
            so when C runs much longer than A its top can push toward or
            past the canvas edge — keep the arrow landing on-canvas either way. */}
        <Arrow x1={cMidX} y1={6} x2={cMidX} y2={Math.max(8, 20 + ah - ch - 1)} stroke={tc} markerId={markerId} />
        <Label x={cMidX} y={14} fill={tc}>{lbl("C", dims?.C ?? 0)}</Label>
        <Arrow x1={baseMidX} y1={114} x2={baseMidX} y2={baseBottom + 1} stroke={tc} markerId={markerId} />
        <Label x={baseMidX} y={112} fill={tc}>{lbl("B", dims?.B ?? 0)}</Label>
      </>
    );
  } else {
    // parallel — two facing runs with an aisle between
    const aw = dims ? lenPx(dims.A, 60, 116) : 116;
    const bw = dims ? lenPx(dims.B, 60, 116) : 116;
    const aMidX = 12 + aw / 2;
    const bMidX = 12 + bw / 2;
    body = (
      <>
        <rect x={12} y={28} width={aw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <rect x={12} y={76} width={bw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        {/* A's arrow drops into the top run from above; B's rises into the
            bottom run from below — each clear of the aisle between them. */}
        <Arrow x1={aMidX} y1={8} x2={aMidX} y2={27} stroke={tc} markerId={markerId} />
        <Label x={aMidX} y={16} fill={tc}>{lbl("A", dims?.A ?? 0)}</Label>
        <Arrow x1={bMidX} y1={112} x2={bMidX} y2={93} stroke={tc} markerId={markerId} />
        <Label x={bMidX} y={117} fill={tc}>{lbl("B", dims?.B ?? 0)}</Label>
      </>
    );
  }

  return (
    <svg viewBox="0 0 140 120" className="h-full w-full">
      {defs}
      {dims && <rect x={0} y={0} width={140} height={120} fill={`url(#grid-${id})`} />}
      {body}
    </svg>
  );
}
