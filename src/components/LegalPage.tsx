import Link from "next/link";
import type { ReactNode } from "react";

export function Contact() {
  return (
    <address className="not-italic">
      <strong className="text-white">Michael Marcovici</strong><br />
      Stiegengasse 11<br />
      1060 Wien, Österreich<br />
      <a href="mailto:artmarcovici@gmail.com">artmarcovici@gmail.com</a><br />
      <a href="tel:+4369915852848">+43 6991 5852848</a>
    </address>
  );
}

type Section = { id: string; title: string; content: ReactNode };

export default function LegalPage({ title, sections }: { title: string; sections: Section[] }) {
  return (
    <article lang="de-AT" className="mx-auto max-w-5xl scroll-mt-16 px-5 py-12 md:px-10 md:py-20">
      <header className="border-b border-white/20 pb-8">
        <Link href="/" className="text-xs uppercase tracking-[0.18em] text-accent hover:underline">
          ← biest.com
        </Link>
        <h1 className="mt-5 font-serif text-[clamp(1.6rem,6.6vw,3.8rem)] leading-tight [overflow-wrap:anywhere]">
          {title}
        </h1>
        <p className="mt-4 text-sm text-gray-400">Stand vom <time dateTime="2027-01-01">1. Jänner 2027</time></p>
      </header>
      <div className="mt-8 grid gap-10 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-16">
        <nav aria-label="Inhalt" className="self-start md:sticky md:top-24">
          <ul className="space-y-2 text-sm leading-6 text-gray-300">
            {sections.map(({ id, title }) => (
              <li key={id}><a href={`#${id}`} className="hover:text-accent hover:underline">{title}</a></li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 space-y-10 leading-7 text-gray-300 [overflow-wrap:anywhere] [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-white">
          {sections.map(({ id, title, content }) => (
            <section key={id} id={id} className="scroll-mt-24 space-y-4">
              <h2 className="font-serif text-2xl leading-snug text-white">{title}</h2>
              {content}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
