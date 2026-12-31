const WORDS: { text: string; muted?: boolean }[] = [
  { text: "Ishaan" },
  { text: "Kitchen" },
  { text: "—" },
  { text: "the" },
  { text: "most" },
  { text: "advanced" },
  { text: "kitchen," },
  { text: "engineered" },
  { text: "with" },
  { text: "precision" },
  { text: "stone," },
  { text: "and" },
  { text: "the", muted: true },
  { text: "most", muted: true },
  { text: "stunning.", muted: true },
];

export default function AdvancedStatement() {
  return (
    <section className="bg-cream px-5 py-12 md:px-14 md:py-16">
      <div className="mx-auto max-w-[1280px]">
        <h2 className="flex flex-wrap gap-x-[0.3em] gap-y-1 font-serif text-[21px] font-normal leading-[1.32] md:text-[clamp(2rem,4.6vw,3.6rem)] md:leading-[1.25]">
          {WORDS.map((w, i) => (
            <span
              key={i}
              className="inline-block"
              style={{ color: w.muted ? "rgba(30,14,6,0.62)" : "#1E0E06" }}
            >
              {w.text}
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
