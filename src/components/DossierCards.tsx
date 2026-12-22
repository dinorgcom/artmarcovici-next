import Image from "next/image";
import cover from "./KulturatlasCover.module.css";
import type { ReactNode } from "react";

// Datendossiers auf der Startseite. Die Karten werden nach `updated` sortiert (neuestes oben)
// und zeigen das Datum an; das jüngste Update ist rot markiert. Bei jeder inhaltlichen Aktualisierung eines Dossiers hier das Datum setzen.
type Dossier = {
  href: string;
  updated: string; // ISO-Datum der letzten inhaltlichen Aktualisierung
  kicker: string;
  title: ReactNode;
  body: ReactNode;
  cta: string;
  wide?: boolean;
  background: ReactNode;
};

const portraits = [
  { src: "b776d32a9c4c3500.jpg", alt: "Goldmaske des Tutanchamun", place: "Ägypten", date: "um 1323 v. Chr." },
  { src: "e68e345da474a936.webp", alt: "Kopf des Buddha", place: "China", date: "550–590" },
  { src: "580233719c34b79a.jpg", alt: "Leonardo da Vincis Mona Lisa", place: "Florenz", date: "1503–1519" },
];

function KulturatlasCover() {
  return (
    <div className={cover.portraits}>
      {portraits.map(({ src, alt, place, date }) => (
        <figure key={src} className={cover.panel}>
          <div className={cover.crop}>
            <Image src={`/kulturatlas/bilder/${src}`} alt={alt} fill loading="eager" unoptimized />
          </div>
          <figcaption className={cover.caption}>
            <span>{place}</span>
            {date}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

const dossiers: Dossier[] = [
  {
    href: "/kulturatlas",
    updated: "2026-12-22",
    kicker: "Weltkarte · 20.000 v. Chr. bis 2000",
    title: "KULTURATLAS",
    body: <>Was entstand zur selben Zeit in Ägypten, China oder Peru? Wähle ein Jahr auf der Weltkarte. Der Atlas zeigt alle 24.339 Werke oder nur die Spitzenleistungen ihrer Zeit.</>,
    cta: "Atlas öffnen",
    wide: true,
    background: <KulturatlasCover />,
  },
  {
    href: "/erfinder/weltkarte?quelle=publikationen&jahr=2024#frauenanteil",
    updated: "2026-12-22",
    kicker: "Erfinderatlas · Jahresvergleich 1960–2025",
    title: <>FRAUENANTEIL BEI PATENTEN</>,
    body: <>Wie verändert sich die Schätzung, wenn auch mehrdeutige Vornamen einfließen? Vergleiche beide Verfahren am Beispiel des chinesischen Patentamts.</>,
    cta: "Jahresvergleich öffnen",
    wide: true,
    background: <><Image src="/erfinder/orte/frauenanteil.svg" alt="" fill className="object-cover object-right opacity-95 transition-transform duration-700 group-hover:scale-105" unoptimized /><div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/35 md:to-transparent" /></>,
  },
  {
    href: "/erfinder/weltkarte",
    updated: "2026-12-21",
    kicker: "Interaktiver Atlas · 1416–2025",
    title: <>WELTKARTE DER ERFINDER</>,
    body: <>Wo konzentrierte sich die Erfindertätigkeit? Zieh den Zeitregler durch sechs Jahrhunderte und vergleiche Orte, Fachgebiete und Familiennamen.</>,
    cta: "Weltkarte öffnen",
    wide: true,
    background: <><Image src="/erfinder/atlas-home.jpg" alt="" fill className="object-cover object-center opacity-75 transition-transform duration-700 group-hover:scale-105" unoptimized /><div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/5" /></>,
  },
  {
    href: "/paris",
    updated: "2026-11-12",
    kicker: "Climate dossier · 2015–2026",
    title: <>PARIS — <span className="text-gray-300">WHAT REMAINS OF THE PLEDGE?</span></>,
    body: <>Original climate pledges, observed emissions and real economic growth across 198 country and party entries. Compare targets and outcomes, examine the economic context, and follow the sources. English · Deutsch.</>,
    cta: "Examine the pledges",
    wide: true,
    background: <><Image src="/paris/cover.png" alt="Paris climate dossier: national pledges, emissions and the economy" fill className="object-cover object-center opacity-70 transition-transform duration-700 group-hover:scale-105" unoptimized /><div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/10" /></>,
  },
  {
    href: "/gaza/",
    updated: "2026-12-19",
    kicker: "Data installation · 2023–2026",
    title: (
      <>
        GAZA — <span className="text-gray-300">MAKE UP YOUR MIND</span>
      </>
    ),
    body: (
      <>
        The health ministry&apos;s casualty list — 74,794 names — not just shown but
        stress-tested: what each new release adds and removes, an age pyramid, the
        combatant deduction from competing sources, week-by-week press narratives, and a
        calculator for{" "}
        <span className="text-white">your own</span> estimate of the civilian toll.
        English · العربية · עברית · Deutsch.
      </>
    ),
    cta: "Examine the numbers",
    background: (
      <>
        <Image
          src="/images/gaza-card.jpg"
          alt="Red-tinted Sentinel-2 satellite view of the Gaza Strip coastline"
          fill
          className="object-cover object-center opacity-80 transition-transform duration-700 group-hover:scale-105"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
      </>
    ),
  },
  {
    href: "/frankreich-bildung/",
    updated: "2026-10-03",
    kicker: "Data dossier · France 1980–2026",
    title: (
      <>
        MORE MONEY PER CHILD — <span className="text-gray-300">LESS LEARNING?</span>
      </>
    ),
    body: (
      <>
        As French pupils blockade their lycées over &quot;cuts&quot;: spending per pupil since
        1980, inflation-adjusted, set against PISA, TIMSS, PIRLS and four decades of
        identical national tests. English · Deutsch.
      </>
    ),
    cta: "Open the dossier",
    wide: true,
    background: (
      <>
        <Image
          src="/images/frankreich-schule-card.jpg"
          alt="French primary school classroom in 1912, about thirty pupils, the word Calcul on the blackboard"
          fill
          className="object-cover object-[65%_45%] opacity-70 transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 1280px) 100vw, 1280px"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/10" />
      </>
    ),
  },
  {
    href: "/femizide/",
    updated: "2026-10-04",
    kicker: "Case database · Austria 2019–2026",
    title: "FEMIZIDE IN ÖSTERREICH",
    body: (
      <>
        203 documented femicide cases — victims, perpetrators, motives, trials, sources —
        searchable and filterable, with year-by-year statistics, an interactive map of the
        nine Bundesländer, a population-adjusted comparison, and a 56-year historical view
        back to 1970. English · Deutsch.
      </>
    ),
    cta: "Open the database",
    background: (
      <>
        <Image
          src="/images/femizide-card.jpg"
          alt="Vertical color stripes, one per year, with a gold long-term trend line"
          fill
          className="object-cover object-center opacity-80 transition-transform duration-700 group-hover:scale-105"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
      </>
    ),
  },
  {
    href: "/js/",
    updated: "2026-10-05",
    kicker: "Data & sources · Judea & Samaria 2023–2026",
    title: (
      <>
        KILLED IN JUDEA AND SAMARIA — <span className="text-gray-300">ATTACK OR SELF-DEFENCE?</span>
      </>
    ),
    body: (
      <>
        Every killing between Israeli civilians and Palestinians since 7 October 2023, case
        by case: attacker stopped, attack alleged, confrontation or raid — with both
        sides&apos; accounts, prosecution data and a comparison of Israeli, Palestinian and
        UN sources. English · Deutsch.
      </>
    ),
    cta: "Open the research",
    wide: true,
    background: (
      <div className="absolute inset-0 overflow-hidden bg-[#11110f]">
        <div className="absolute -right-12 -top-24 h-96 w-96 rounded-full border border-accent/30 transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute right-24 -top-10 h-[130%] w-24 rotate-[14deg] bg-accent/70 transition-transform duration-700 group-hover:rotate-[18deg]" />
        <div className="absolute right-52 top-16 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />
      </div>
    ),
  },
  {
    href: "/mortality/",
    updated: "2026-10-04",
    kicker: "Interactive data project · Austria 1970–2026",
    title: "WORAN ÖSTERREICH STIRBT",
    body: (
      <>
        Fifty-six years of official mortality data, made explorable by cause of death,
        sex and age. Compare trends, standardized rates and estimated years of life
        lost — plus a separate week-by-week view of mortality and weather. English · Deutsch.
      </>
    ),
    cta: "Explore the data",
    background: (
      <>
        <Image
          src="/images/sarkophag-leopold.jpg"
          alt="Sarcophagus of Emperor Leopold I"
          fill
          className="object-cover object-center opacity-65 saturate-50 transition-transform duration-700 group-hover:scale-105"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/20" />
      </>
    ),
  },
  {
    href: "/wien-sonne-temperatur",
    updated: "2026-10-14",
    kicker: "Interactive data project · Vienna 1880–2026",
    title: "146 YEARS OF SUN & TEMPERATURE",
    body: (
      <>
        Daily observations from Vienna&apos;s Hohe Warte, transformed into a long view of
        sunshine, maximum temperatures and their changing ratio — with weekly detail for
        2025 and 2026 and atmospheric CO₂ measurements from 1959 onward. English · Deutsch.
      </>
    ),
    cta: "Explore the climate data",
    wide: true,
    background: (
      <>
        <Image
          src="/images/vienna-weather-tornado.jpg"
          alt="Wasserhose über dem Bodensee unter dunklen Gewitterwolken"
          fill
          className="object-cover object-[58%_48%] opacity-75 saturate-75 transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 1280px) 100vw, 1280px"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
      </>
    ),
  },
];

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export default function DossierCards() {
  // Neuestes zuerst; bei gleichem Datum bleibt die Reihenfolge oben erhalten (stabile Sortierung)
  const sorted = [...dossiers].sort((a, b) => b.updated.localeCompare(a.updated));
  const latest = sorted[0]?.updated;

  return (
    <>
      {sorted.map((d) => {
        const fresh = d.updated === latest;
        return (
          <section key={d.href} className="max-w-7xl mx-auto px-4 pt-6">
            <a
              href={d.href}
              className={`art-card group relative block overflow-hidden rounded-lg border border-accent/30 hover:border-accent transition-colors duration-300 bg-black ${d.href === "/kulturatlas" ? cover.card : ""}`}
            >
              <div className="absolute inset-0">{d.background}</div>
              <div className={`relative px-8 py-12 md:px-14 md:py-16 ${d.wide ? "max-w-2xl" : "max-w-xl"} ${d.href === "/kulturatlas" ? cover.copy : ""}`}>
                <p className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs uppercase tracking-[0.3em]">
                  <span className="text-accent">{d.kicker}</span>
                  <time
                    dateTime={d.updated}
                    className={`inline-flex items-center gap-2 border px-2.5 py-1 text-[10px] tracking-[0.22em] ${
                      fresh ? "border-red-500/70 text-white" : "border-white/25 text-gray-300"
                    }`}
                  >
                    {fresh && <span className="h-1.5 w-1.5 bg-red-500" aria-hidden="true" />}
                    Updated {formatDate(d.updated)}
                  </time>
                </p>
                <h2 className="font-serif text-3xl md:text-5xl tracking-wide mb-4">{d.title}</h2>
                <p className={`text-gray-300 mb-8 leading-relaxed ${d.wide ? "max-w-xl" : ""}`}>{d.body}</p>
                <span className="inline-block px-8 py-3 border border-accent text-accent group-hover:bg-accent group-hover:text-black transition-all duration-300 tracking-widest text-sm uppercase">
                  {d.cta}
                </span>
              </div>
            </a>
          </section>
        );
      })}
    </>
  );
}
