type ContactMapProps = {
  title: string;
  caption: string;
  openMapsLabel: string;
};

/** Box Build Company — resolved from maps.app.goo.gl/DtCxPsygbf9etyFYA */
const MAP_LAT = 24.7491055;
const MAP_LNG = 46.6783655;
const EMBED_SRC = `https://www.google.com/maps?q=${MAP_LAT},${MAP_LNG}&ll=${MAP_LAT},${MAP_LNG}&z=16&output=embed`;
const OPEN_MAPS_HREF = "https://maps.app.goo.gl/DtCxPsygbf9etyFYA";

export function ContactMap({ title, caption, openMapsLabel }: ContactMapProps) {
  return (
    <div className="mt-10 overflow-hidden rounded-sm border border-border bg-white">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border px-5 py-4 md:px-6">
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-brand">
            {title}
          </p>
          <p className="mt-1 text-sm text-charcoal-400">{caption}</p>
        </div>
        <a
          href={OPEN_MAPS_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold uppercase tracking-wider text-brand transition hover:text-brand-600"
        >
          {openMapsLabel}
        </a>
      </div>
      <div className="relative aspect-[16/10] w-full bg-surface md:aspect-[21/9]">
        <iframe
          title={title}
          src={EMBED_SRC}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </div>
  );
}
