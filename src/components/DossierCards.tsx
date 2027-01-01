import Image from "next/image";
import type { ReactNode } from "react";
import jsCases from "../../public/js/data/cases.json";

// Angeheftete Dossiers zuerst, in der Reihenfolge dieser Liste, danach nach Aktualität. Rot markiert ist das jüngste Update.
type Dossier = {
  href: string;
  pinned?: boolean;
  updated: string; // ISO-Datum der letzten inhaltlichen Aktualisierung
  kicker: string;
  title: ReactNode;
  subtitle?: string;
  body: ReactNode;
  cta: string;
  wide?: boolean;
  background: ReactNode;
};

function WorkStudyGraphic() {
  // Berufsmodell, Schub ab 2029. Die Jahreswerte beziehen sich auf dieselbe Ausgangsbasis.
  const declines = [15637, 28378, 66856, 96464, 117610];
  const initial = 1111548;
  return (
    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black via-[#081d1c] to-[#133d39]">
      <svg
        viewBox="0 0 500 308"
        className="absolute inset-y-0 -right-20 h-full w-[115%] opacity-15 transition-transform duration-700 motion-safe:group-hover:scale-105 md:right-0 md:w-2/3 lg:right-[4%] lg:w-[42%] lg:opacity-100"
      >
        <defs>
          <pattern id="work-study-dots" width="7" height="7" patternUnits="userSpaceOnUse">
            <circle cx="3.5" cy="3.5" r="2.6" fill="white" />
          </pattern>
          <mask id="work-study-grid">
            <rect width="500" height="308" fill="url(#work-study-dots)" />
          </mask>
        </defs>
        <g className="hidden lg:block" fill="#c6ddd7" fontSize="16">
          <text x="250" y="24" textAnchor="middle">Personalbedarf · jährliche Änderung in % der Ausgangsbasis</text>
          <path d="M0 70H500" stroke="#a2c6bd" />
        </g>
        {declines.map((loss, i) => {
          const height = Math.round(196 * loss / Math.max(...declines));
          const pct = (100 * loss / initial).toFixed(1).replace(".", ",");
          return (
            <g key={loss} transform={`translate(${i * 100} 0)`} fill={i === 4 ? "#ffbe92" : "#89cdbd"}>
              <rect x="15" y="70" width="70" height={height} mask="url(#work-study-grid)" />
              <g className="hidden lg:block" textAnchor="middle" fontSize="18">
                <text x="50" y="57" fill="#f8f6ef">{2027 + i}</text>
                <text x="50" y={height + 96}>−{pct} %</text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const dossiers: Dossier[] = [
  {
    href: "/dornbach",
    pinned: true,
    updated: "2026-12-25",
    kicker: "Interaktiver Rundgang · Wien 1898",
    title: "DORNBACH 1898",
    body: <>Spaziere durch Dornbach und Neuwaldegg, wie es im Sommer 1898 ausgesehen haben könnte: von der Schwarzenbergallee bis zur Wattgasse, vorbei an Villen, Gasthäusern, der Pferdetramway und den Menschen von damals.</>,
    cta: "Rundgang starten",
    wide: true,
    background: <><Image src="/images/dornbach-1898-card.jpg" alt="Dornbacher Straße 1898 mit Fiakern, Spaziergängern und dem Gasthaus zur güldenen Waldschnepfe" fill className="object-cover object-center opacity-85 transition-transform duration-700 group-hover:scale-105" unoptimized /><div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/5" /></>,
  },
  {
    href: "/juedisches-leben",
    pinned: true,
    updated: "2027-01-01",
    kicker: "Interaktive Weltkarte · 1000 v. Chr. bis heute",
    title: "ORTE JÜDISCHEN LEBENS",
    body: <>Mehr als 8.300 Orte auf einer Karte: Gemeinden leuchten auf, wandern weiter und verschwinden. Mit Lebenswegen, Bauwerken, alten Büchern und den Quellen zu jedem Ort.</>,
    cta: "Karte öffnen",
    wide: true,
    background: <><Image src="/images/juedisches-leben-card.jpg" alt="Karte von Europa und dem Mittelmeer um 1930, jüdische Gemeinden als Lichter" fill className="object-cover object-center opacity-85 transition-transform duration-700 group-hover:scale-105" unoptimized /><div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/5" /></>,
  },
  {
    href: "/arbeit-nach-der-arbeit",
    updated: "2026-12-28",
    kicker: "KI-Szenario · 2027–2031",
    title: <>ARBEIT NACH <br />DER ARBEIT</>,
    body: <>Wo könnten durch KI in Wien Stellen wegfallen, wo neue entstehen? Vergleiche 519 Berufe und rechne das Szenario mit deinen eigenen Annahmen durch.</>,
    cta: "Studie öffnen",
    background: <WorkStudyGraphic />,
  },
  {
    href: "/kulturatlas",
    updated: "2026-12-22",
    kicker: "20.000 v. Chr. bis 2000",
    title: "KULTURATLAS",
    subtitle: "Gibt es nur eine Zivilisation?",
    body: <>Entdecke auf der Weltkarte, was zur selben Zeit in Ägypten, China oder Peru entstand. Wähle zwischen allen 24.339 Werken und den Spitzenleistungen jeder Epoche.</>,
    cta: "Atlas öffnen",
    wide: true,
    background: (
      <>
        <div className="absolute inset-y-0 right-0 w-full md:w-[78%]">
          <Image
            src="/kulturatlas/bilder/c4302c7798fa078e.jpg"
            alt="Mykerinos-Pyramide und kleinere Pyramiden in Gizeh"
            fill
            unoptimized
            loading="eager"
            className="scale-105 object-cover object-[62%_29%] opacity-90 blur-[2px] sepia-[.23] transition-transform duration-700 motion-safe:group-hover:scale-110"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/45 lg:from-25% lg:via-black/70 lg:via-45% lg:to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />
      </>
    ),
  },
  {
    href: "/erfinder/weltkarte",
    updated: "2026-12-22",
    kicker: "Interaktiver Atlas · 1416–2025",
    title: <>WELTKARTE DER ERFINDER</>,
    body: <>Wo wurde wann erfunden? Erkunde sechs Jahrhunderte Patentgeschichte nach Ort, Fachgebiet und Familiennamen. Die Datenbank zeigt auch den geschätzten Frauenanteil im Zeitverlauf.</>,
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
    updated: "2026-12-31",
    kicker: "Case database · Austria 2019–2026",
    title: "FEMIZIDE IN ÖSTERREICH",
    body: (
      <>
        206 archive entries on suspected femicides, including later findings and court decisions,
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
    updated: jsCases.updated,
    kicker: "Data & sources · Judea & Samaria 2023–2026",
    title: (
      <>
        KILLED IN JUDEA AND SAMARIA — <span className="text-gray-300">ATTACK OR SELF-DEFENCE?</span>
      </>
    ),
    body: (
      <>
        Israeli and Palestinian deaths in the West Bank since 7 October 2023. Each entry
        separates who fired from the actions of the person killed. Compare accounts from
        Israeli, Palestinian and UN sources. English · Deutsch.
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
  const latest = dossiers.reduce((date, d) => d.updated > date ? d.updated : date, "");
  const sorted = [...dossiers].sort((a, b) =>
    Number(!!b.pinned) - Number(!!a.pinned) || (a.pinned ? 0 : b.updated.localeCompare(a.updated))
  );

  return (
    <>
      {sorted.map((d) => {
        const fresh = d.updated === latest;
        return (
          <section key={d.href} className="max-w-7xl mx-auto px-4 pt-6">
            <a
              href={d.href}
              className="art-card group relative block overflow-hidden rounded-lg border border-accent/30 hover:border-accent transition-colors duration-300 bg-black"
            >
              <div className="absolute inset-0">{d.background}</div>
              <div className={`relative px-8 py-12 md:px-14 md:py-16 ${d.wide ? "max-w-2xl" : "max-w-xl"}`}>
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
                {d.subtitle && (
                  <p className="-mt-2 mb-5 font-serif text-xl leading-snug text-balance italic text-amber-100 md:text-2xl">
                    {d.subtitle}
                  </p>
                )}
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
