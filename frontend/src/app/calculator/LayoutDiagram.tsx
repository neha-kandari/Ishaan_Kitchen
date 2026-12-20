"use client";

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

function DimLabel({ x, y, children, vertical = false }: { x: number; y: number; children: React.ReactNode; vertical?: boolean }) {
  return (
    <text
      x={x}
      y={y}
      transform={vertical ? `rotate(-90 ${x} ${y})` : undefined}
      textAnchor="middle"
      className="font-sans"
      style={{ fontSize: 9, fill: "currentColor", letterSpacing: 0.5 }}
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
  const dim = (v: number) => (dims ? `${v} ft` : "");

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
        {dims && <DimLabel x={12 + aw / 2} y={44}>{dim(dims.A)}</DimLabel>}
        <text x={12 + aw / 2} y={82} textAnchor="middle" style={{ fontSize: 9, fill: tc }}>A</text>
      </>
    );
  } else if (id === "l-shape") {
    const aw = dims ? lenPx(dims.A, 60, 100) : 100;
    const bh = dims ? lenPx(dims.B, 50, 86) : 86;
    body = (
      <>
        <rect x={12} y={20} width={aw} height={thickness} fill={fill} stroke={stroke} strokeWidth={1.5} />
        <rect x={12} y={20} width={thickness} height={bh} fill={fill} stroke={stroke} strokeWidth={1.5} />
        {dims && <DimLabel x={12 + aw / 2} y={12}>{dim(dims.A)}</DimLabel>}
        {dims && <DimLabel x={4} y={20 + bh / 2} vertical>{dim(dims.B)}</DimLabel>}
        <text x={12 + aw / 2} y={38} textAnchor="middle" style={{ fontSize: 9, fill: tc }}>A</text>
        <text x={24} y={20 + bh / 2} style={{ fontSize: 9, fill: tc }}>B</text>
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
        {dims && <DimLabel x={4} y={20 + ah / 2} vertical>{dim(dims.A)}</DimLabel>}
        {dims && <DimLabel x={12 + bw / 2} y={20 + ah + 14}>{dim(dims.B)}</DimLabel>}
        {dims && <DimLabel x={rightX + thickness + 10} y={20 + ah - ch / 2} vertical>{dim(dims.C)}</DimLabel>}
        <text x={24} y={20 + ah / 2} style={{ fontSize: 9, fill: tc }}>A</text>
        <text x={12 + bw / 2} y={20 + ah - 6} textAnchor="middle" style={{ fontSize: 9, fill: tc }}>B</text>
        <text x={rightX - 8} y={20 + ah - ch / 2} style={{ fontSize: 9, fill: tc }}>C</text>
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
        {dims && <DimLabel x={12 + aw / 2} y={20}>{dim(dims.A)}</DimLabel>}
        {dims && <DimLabel x={12 + bw / 2} y={106}>{dim(dims.B)}</DimLabel>}
        <text x={12 + aw / 2} y={48} textAnchor="middle" style={{ fontSize: 9, fill: tc }}>A</text>
        <text x={12 + bw / 2} y={92} textAnchor="middle" style={{ fontSize: 9, fill: tc }}>B</text>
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
