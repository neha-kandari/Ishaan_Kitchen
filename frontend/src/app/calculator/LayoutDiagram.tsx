/** SVG floor-plan illustration for a layout shape — straight / parallel /
 * l-shape / u-shape, with 2 or 3 labeled sides (A, B, C). Stands in for the
 * PDF's "enclose images of each shape" request — a drawn diagram fits this
 * site's visual language better than stock photography, and can show the
 * actual entered measurements to scale. Every wall is measured with a
 * proper dimension line — a double-headed arrow spanning the wall's full
 * length, offset just clear of it, with the label riding alongside — the
 * same convention architectural drawings use, rather than a short arrow
 * pointing at a label from a distance. */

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
  rotate,
  fill,
  children,
}: {
  x: number;
  y: number;
  anchor?: "start" | "middle" | "end";
  rotate?: boolean;
  fill: string;
  children: React.ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      transform={rotate ? `rotate(-90 ${x} ${y})` : undefined}
      className="font-sans"
      style={{ fontSize: 9, fontWeight: 600, letterSpacing: 0.3, fill }}
    >
      {children}
    </text>
  );
}

/** A dimension line: a straight double-headed arrow, offset just clear of
 * the wall it measures, spanning the wall's exact length — arrowheads
 * point outward at both ends, the same convention a measured drawing uses. */
function DimLine({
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
      markerStart={`url(#${markerId})`}
      markerEnd={`url(#${markerId})`}
    />
  );
}

/** Horizontal dimension line spanning [x1, x2] at a fixed y, with its label
 * centered beneath (or above, for `labelAbove`) it. */
function HDim({
  x1,
  x2,
  y,
  label,
  stroke,
  markerId,
  labelAbove,
}: {
  x1: number;
  x2: number;
  y: number;
  label: React.ReactNode;
  stroke: string;
  markerId: string;
  labelAbove?: boolean;
}) {
  const midX = (x1 + x2) / 2;
  return (
    <>
      <DimLine x1={x1} y1={y} x2={x2} y2={y} stroke={stroke} markerId={markerId} />
      <Label x={midX} y={labelAbove ? y - 6 : y + 12} fill={stroke}>
        {label}
      </Label>
    </>
  );
}

/** Vertical dimension line spanning [y1, y2] at a fixed x, with its label
 * beside it (to the right, or left for `labelLeft`). */
function VDim({
  x,
  y1,
  y2,
  label,
  stroke,
  markerId,
  labelLeft,
}: {
  x: number;
  y1: number;
  y2: number;
  label: React.ReactNode;
  stroke: string;
  markerId: string;
  labelLeft?: boolean;
}) {
  const midY = (y1 + y2) / 2;
  return (
    <>
      <DimLine x1={x} y1={y1} x2={x} y2={y2} stroke={stroke} markerId={markerId} />
      <Label x={labelLeft ? x - 4 : x + 4} y={midY + 3} anchor={labelLeft ? "end" : "start"} fill={stroke}>
        {label}
      </Label>
    </>
  );
}

/** Same as VDim, but with the label rotated to read alongside the line
 * instead of sitting beside it. Used where two of these might otherwise
 * sit close enough to collide (the u-shape's two arms) — a rotated label
 * only needs its own font-height of clearance, not its full text length,
 * so it stays clear of its neighbor no matter how close the arms are. */
function VDimOutside({
  lineX,
  labelX,
  y1,
  y2,
  label,
  stroke,
  markerId,
}: {
  lineX: number;
  labelX: number;
  y1: number;
  y2: number;
  label: React.ReactNode;
  stroke: string;
  markerId: string;
}) {
  const midY = (y1 + y2) / 2;
  return (
    <>
      <DimLine x1={lineX} y1={y1} x2={lineX} y2={y2} stroke={stroke} markerId={markerId} />
      <Label x={labelX} y={midY} rotate fill={stroke}>
        {label}
      </Label>
    </>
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
    body = (
      <>
        <rect x={12} y={44} width={aw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <HDim x1={12} x2={12 + aw} y={78} label={lbl("A", dims?.A ?? 0)} stroke={tc} markerId={markerId} />
      </>
    );
  } else if (id === "l-shape") {
    // A (the top run) is the wall that owns the corner, so its dimension
    // line spans its full drawn length, corner included. B (the leg
    // dropping down from A's left end) shares that same corner cell, so its
    // line starts just below it (y=20+thickness, not 20) — the corner is
    // measured exactly once, by A, never by both.
    const aw = dims ? lenPx(dims.A, 60, 100) : 100;
    const bh = dims ? lenPx(dims.B, 50, 86) : 86;
    body = (
      <>
        <rect x={12} y={20} width={aw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <rect x={12} y={20} width={thickness} height={bh} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <HDim x1={12} x2={12 + aw} y={11} label={lbl("A", dims?.A ?? 0)} stroke={tc} markerId={markerId} labelAbove />
        <VDim x={40} y1={20 + thickness} y2={20 + bh} label={lbl("B", dims?.B ?? 0)} stroke={tc} markerId={markerId} />
      </>
    );
  } else if (id === "u-shape") {
    // Left margin wider than other shapes' (28 vs 12) to leave room for A's
    // rotated label outside the left arm; B's pixel range is capped a bit
    // below the other shapes' (86 vs the usual ~108) so B's arm can never
    // push its own outside label past the right edge of the canvas. The
    // 10px gap between each dimension line and its label (not the ~6px
    // first tried) is load-bearing — anything tighter and the rotated
    // text's own width overlapped the line (confirmed visually).
    //
    // C (the back run) owns both corner cells, so its line spans the full
    // base, corner to corner. A and B (the two side arms) share those same
    // cells with C, so each of their lines stops right at the corner
    // (20+ah-thickness / 20+ah-thickness) instead of running into it — every
    // cell is measured by exactly one wall, never two.
    const leftX = 28;
    const cw = dims ? lenPx(dims.C, 60, 86) : 86;
    const ah = dims ? lenPx(dims.A, 40, 80) : 80;
    const bh = dims ? lenPx(dims.B, 40, 80) : 80;
    const rightX = leftX + cw - thickness;
    const cornerY = 20 + ah - thickness;
    body = (
      <>
        <rect x={leftX} y={20} width={thickness} height={ah} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <rect x={leftX} y={cornerY} width={cw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <rect x={rightX} y={20 + ah - bh} width={thickness} height={bh} fill={fill} stroke={stroke} strokeWidth={1.5} />
        {/* A and B's dimension lines sit just outside their own arm, each
            with a rotated label — the cavity between the arms can get too
            narrow for two full side-by-side labels (confirmed: they
            overlapped there), but a rotated label only needs font-height
            of clearance, not its text length, so these never collide no
            matter how close the arms are. */}
        <VDimOutside
          lineX={leftX - 8}
          labelX={leftX - 18}
          y1={20}
          y2={cornerY}
          label={lbl("A", dims?.A ?? 0)}
          stroke={tc}
          markerId={markerId}
        />
        <VDimOutside
          lineX={rightX + thickness + 8}
          labelX={rightX + thickness + 18}
          y1={20 + ah - bh}
          y2={cornerY}
          label={lbl("B", dims?.B ?? 0)}
          stroke={tc}
          markerId={markerId}
        />
        {/* Fixed position, not derived from ah/baseBottom — keeps this
            clear of the canvas edge even when A's length pushes the base
            bar's own bottom edge close to it. */}
        <HDim x1={leftX} x2={leftX + cw} y={108} label={lbl("C", dims?.C ?? 0)} stroke={tc} markerId={markerId} />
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
        <HDim x1={12} x2={12 + aw} y={16} label={lbl("A", dims?.A ?? 0)} stroke={tc} markerId={markerId} labelAbove />
        <HDim x1={12} x2={12 + bw} y={104} label={lbl("B", dims?.B ?? 0)} stroke={tc} markerId={markerId} />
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
