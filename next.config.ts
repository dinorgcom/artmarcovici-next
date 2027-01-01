import type { NextConfig } from "next";

// biest.com/gapminder is served by its own Vercel project (repo
// dinorgcom/gapminder-3d, root directory `app`; see docs/DEPLOY.md there).
// The origin must be that project's production domain.
const GAPMINDER_ORIGIN = "https://gapminder-3d.vercel.app";

// biest.com/juedisches-leben is served by its own Vercel project
// ("juedisches-leben", static files under /juedisches-leben).
const JUEDISCHES_LEBEN_ORIGIN = "https://juedisches-leben.vercel.app";

const nextConfig: NextConfig = {
  // Keep this standalone site isolated when checked out inside another project.
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  async headers() {
    return [
      {
        source: "/arbeit-nach-der-arbeit/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        // Unlisted working draft: reachable by address, linked nowhere.
        source: "/hind-rajab/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        source: "/wien-sonne-temperatur",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/juedisches-leben/index.html", destination: "/juedisches-leben", permanent: false },
      // Westjordanland-Dossier heißt seit 10/2026 „Judäa und Samaria“ unter /js
      { source: "/westbank", destination: "/js", permanent: true },
      { source: "/westbank/:path*", destination: "/js/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return {
      // beforeFiles: wins over any leftover static copy in public/gapminder.
      // The proxied response keeps the origin's Cache-Control headers.
      beforeFiles: [
        {
          source: "/innovationsatlas",
          destination: "/innovationsatlas/index.html",
        },
        {
          source: "/innovationsatlas/en",
          destination: "/innovationsatlas/en/index.html",
        },
        {
          source: "/kulturatlas/en",
          destination: "/kulturatlas/en/index.html",
        },
        {
          source: "/kulturatlas",
          destination: "/kulturatlas/index.html",
        },
        {
          source: "/erfinder/konzentration",
          destination: "/erfinder/konzentration.html",
        },
        {
          source: "/erfinder/zeitreise",
          destination: "/erfinder/zeitreise.html",
        },
        {
          source: "/erfinder/weltkarte",
          destination: "/erfinder/weltkarte.html",
        },
        {
          source: "/erfinder/ki-register",
          destination: "/erfinder/ki-register.html",
        },
        {
          source: "/erfinder/fruehregister",
          destination: "/erfinder/fruehregister.html",
        },
        {
          source: "/erfinder/namensatlas",
          destination: "/erfinder/namensatlas.html",
        },
        {
          source: "/erfinder/vornamen",
          destination: "/erfinder/vornamen.html",
        },
        {
          // Vercel Web Analytics of the gapminder project (cookie-free visit
          // and story counts): its script and endpoint live at the origin's
          // root /_vercel/insights, so this rule must come before the generic
          // /gapminder/:path* proxy below.
          source: "/gapminder/_vercel/insights/:path*",
          destination: `${GAPMINDER_ORIGIN}/_vercel/insights/:path*`,
        },
        {
          source: "/gapminder",
          destination: `${GAPMINDER_ORIGIN}/gapminder`,
        },
        {
          source: "/gapminder/:path*",
          destination: `${GAPMINDER_ORIGIN}/gapminder/:path*`,
        },
        // The root HTML receives its sharing metadata in app/juedisches-leben/route.ts.
        {
          source: "/juedisches-leben/:path+",
          destination: `${JUEDISCHES_LEBEN_ORIGIN}/juedisches-leben/:path+`,
        },
      ],
      afterFiles: [
        // Mirror the production routes for local previews and direct links.
        { source: "/gaza", destination: "/gaza/index.html" },
        { source: "/femizide", destination: "/femizide/index.html" },
        { source: "/dornbach", destination: "https://dornbach-1898-rundgang.vercel.app/dornbach/" },
        { source: "/dornbach/:path+", destination: "https://dornbach-1898-rundgang.vercel.app/dornbach/:path+" },
        {
          source: "/hind-rajab",
          destination: "/hind-rajab/index.html",
        },
        {
          source: "/arbeit-nach-der-arbeit",
          destination: "/arbeit-nach-der-arbeit/index.html",
        },
        {
          source: "/erfinder/niederlande-1947",
          destination: "/erfinder/niederlande-1947.html",
        },
        {
          source: "/erfinder/berufsvergleich",
          destination: "/erfinder/berufsvergleich.html",
        },
        {
          source: "/erfinder/namensvergleich",
          destination: "/erfinder/namensvergleich.html",
        },
        {
          source: "/erfinder/herkunft",
          destination: "/erfinder/laenderverlauf.html",
        },
        {
          source: "/erfinder/jahresnamen",
          destination: "/erfinder/jahresnamen.html",
        },
        {
          source: "/erfinder/bestand",
          destination: "/erfinder/bestand.html",
        },
        {
          source: "/erfinder/personen",
          destination: "/erfinder/personen.html",
        },
        {
          source: "/erfinder/patentregister",
          destination: "/erfinder/patentregister.html",
        },
        {
          source: "/erfinder/patentregister-1960",
          destination: "/erfinder/patentregister-1960.html",
        },
        {
          source: "/erfinder/patentregister-1940",
          destination: "/erfinder/patentregister-1940.html",
        },
        {
          source: "/erfinder/patentregister-1920",
          destination: "/erfinder/patentregister-1920.html",
        },
        {
          source: "/erfinder/patentregister-1900",
          destination: "/erfinder/patentregister-1900.html",
        },
        {
          source: "/erfinder/index.html",
          destination: "/erfinder/chronik.html",
        },
        {
          source: "/erfinder/chronik",
          destination: "/erfinder/chronik.html",
        },
        {
          // Preserve links with filters from the original catalogue.
          source: "/erfinder",
          missing: ["query", "from", "to", "collection", "evidence", "country", "order"].map(
            (key) => ({ type: "query" as const, key })
          ),
          destination: "/erfinder/weltkarte.html",
        },
        {
          source: "/erfinder",
          destination: "/erfinder/chronik.html",
        },
        {
          source: "/paris",
          destination: "/paris/index.html",
        },
        {
          // CADO Builder: eigenständige 3D-App, gebaut im CADO-Projekt (npm run build:site)
          source: "/cado-builder",
          destination: "/cado-builder/index.html",
        },
        {
          source: "/mortality",
          destination: "/mortality/index.html",
        },
        {
          source: "/frankreich-bildung",
          destination: "/frankreich-bildung/index.html",
        },
        {
          source: "/js",
          destination: "/js/index.html",
        },
        {
          source: "/wien-sonne-temperatur",
          destination: "/wien-sonne-temperatur/index.html",
        },
      ],
    };
  },
  // The audiobooks (~400 MB) are served statically from public/ — never
  // bundle them into serverless functions (Vercel's 250 MB limit).
  // Chapter pages check for the MP3s with fs at build time (SSG), so the
  // exclusion does not affect rendering.
  outputFileTracingExcludes: {
    "*": ["./public/book/audio/**", "./public/book/audio-de/**"],
  },
  outputFileTracingIncludes: {
    "/api/erfinder/personen": ["./data/erfinder/personenregister.sqlite.gz"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
