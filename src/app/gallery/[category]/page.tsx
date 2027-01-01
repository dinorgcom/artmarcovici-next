import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import siteData from "@/data/siteData.json";
import { projectItems } from "@/data/projects";
import { dataItems } from "@/data/dataProjects";

type NavItem = {
  slug: string;
  title: string;
  image_count: number;
  href?: string;
  image?: string;
  meta?: string;
};

type NavCategory = {
  label: string;
  items: NavItem[];
};

const navigation = siteData.navigation as Record<string, NavCategory>;
const pages = siteData.pages as Record<string, { title: string; images: string[]; description: string }>;

const categoryMap: Record<string, string> = {
  artworks: "artworks",
  mosaic: "mosaic",
  cado: "cado",
  more: "other",
};

function getNav(category: string): NavCategory | null {
  if (category === "projects") {
    return { label: "Projects", items: projectItems };
  }
  if (category === "data") {
    return { label: "Data", items: dataItems };
  }
  if (category === "artworks") {
    const artworks = navigation.artworks;
    return {
      ...artworks,
      items: [
        { slug: "mosaic", title: "Mosaic", href: "/gallery/mosaic", image_count: navigation.mosaic.items.length, meta: "Mosaic collections" },
        ...artworks.items,
      ],
    };
  }
  const navKey = categoryMap[category];
  return navKey ? navigation[navKey] ?? null : null;
}

const intros: Record<string, string> = {
  data: "Statistical dossiers on current affairs — official figures, case databases and sources, made explorable. Every dossier in English and German.",
};

export function generateStaticParams() {
  return [...Object.keys(categoryMap), "projects", "data"].map((category) => ({ category }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const nav = getNav(category);
  if (!nav) return {};
  const covers: Record<string, [string, string]> = {
    projects: ["Art projects and interactive installations by Michael Marcovici.", "/og/og-chess.jpg"],
    data: ["Interactive studies on climate, history, society and culture.", "/og/og-erfinder.jpg"],
    cado: ["Explore CADO building elements, sets and sculptural works.", "/images/cado-bricks-1/01.jpg"],
    artworks: ["Paintings, prints, mosaics and mixed media by Michael Marcovici.", "/images/big-bang/01.jpg"],
    mosaic: ["Explore Michael Marcovici’s mosaic series.", "/images/mosaic/01.jpg"],
  };
  const [description, image] = covers[category] ?? ["Art and projects by Michael Marcovici.", "/og/og-biest.jpg"];
  return {
    title: nav.label,
    description,
    openGraph: {
      title: nav.label, description, url: `/gallery/${category}`, siteName: "BIEST.COM",
      images: [{ url: image, alt: nav.label }],
    },
  };
}

export default async function GalleryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const nav = getNav(category);
  if (!nav) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-12">
        <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-4">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <span className="text-white">{nav.label}</span>
        </nav>
        <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl tracking-wide">
          {nav.label}
        </h1>
        {intros[category] && (
          <p className="text-gray-400 mt-4 max-w-2xl leading-relaxed">{intros[category]}</p>
        )}
        <p className="text-gray-500 mt-2">
          {nav.items.length} {category === "data" ? "dossiers" : "collections"}
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {nav.items.map((item) => {
          const page = pages[item.slug];
          const thumbnail = item.image ?? page?.images?.[0];

          return (
            <Link
              key={item.slug}
              href={item.href ?? `/work/${item.slug}`}
              className="art-card group relative aspect-[4/3] bg-surface rounded-lg overflow-hidden"
            >
              {thumbnail ? (
                <Image
                  src={thumbnail}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  unoptimized
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-700 text-lg font-serif">
                  {item.title}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="font-serif text-xl text-white tracking-wide">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  {item.meta ?? `${item.image_count} works`}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
