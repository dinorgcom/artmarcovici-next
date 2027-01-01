// This interactive map is maintained separately. Only its entry document needs
// the BIEST.COM share card. All other paths pass through to the static project.
const source = "https://juedisches-leben.vercel.app/juedisches-leben";
const title = "Orte jüdischen Lebens";
const description = "Eine interaktive Weltkarte jüdischer Gemeinden von 1000 v. Chr. bis heute. Entdecke mehr als 8.300 Orte, Lebenswege, Bauwerke und historische Quellen.";
const image = "https://biest.com/og/og-juedisches-leben.jpg";
const alt = "Jüdische Gemeinden in Europa und am Mittelmeer um 1930";
const card = `
<link rel="canonical" href="https://biest.com/juedisches-leben">
<meta property="og:url" content="https://biest.com/juedisches-leben">
<meta property="og:site_name" content="BIEST.COM">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_AT">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${alt}">`;

export async function GET() {
  const upstream = await fetch(source, { next: { revalidate: 300 } });
  if (!upstream.ok) return new Response(null, { status: upstream.status });
  const html = await upstream.text();
  return new Response(
    html.includes("og:title") ? html : html.replace("</title>", "</title>" + card),
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=3600",
      },
    },
  );
}
