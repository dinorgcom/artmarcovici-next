import Link from "next/link";
import LegalPage, { Contact } from "@/components/LegalPage";

export const metadata = {
  title: "Impressum",
  description: "Anbieter, Medieninhaber, Kontakt und redaktionelle Ausrichtung von biest.com.",
  alternates: { canonical: "/impressum" },
};

export default function Impressum() {
  return <LegalPage title="Impressum" sections={[
    {
      id: "kontakt",
      title: "Anbieter und Medieninhaber",
      content: <>
        <Contact />
        <p>Angaben gemäß § 5 E-Commerce-Gesetz und Offenlegung gemäß § 25 Mediengesetz.</p>
      </>,
    },
    {
      id: "ausrichtung",
      title: "Tätigkeit und Blattlinie",
      content: <>
        <p>Michael Marcovici schafft und präsentiert zeitgenössische Kunst, darunter Malerei, Mosaike,
          Skulpturen und digitale Installationen.</p>
        <p>Auf biest.com stehen seine Werke neben Gastbeiträgen, Karten und Datendossiers.
          Die Website verbindet Kunst und Recherche. Sie macht historische Entwicklungen und
          aktuelle gesellschaftliche Fragen anhand von Quellen, Bildern und interaktiven
          Darstellungen nachvollziehbar und lädt zur eigenen Urteilsbildung ein.</p>
      </>,
    },
    {
      id: "beitraege",
      title: "Beiträge und Quellen",
      content: <>
        <p>Die interaktive Karte <a href="/juedisches-leben">Orte jüdischen Lebens</a> stammt
          von Nadine Damblon. Weitere Mitwirkende, Quellen und Lizenzhinweise sind bei den
          jeweiligen Arbeiten aufgeführt.</p>
        <p>Für Hinweise zu einem Beitrag oder einer Quellenangabe senden Sie bitte den Link
          zur betreffenden Seite an <a href="mailto:artmarcovici@gmail.com">artmarcovici@gmail.com</a>.</p>
        <p>Wie diese Website Daten verarbeitet, erfahren Sie in der <Link href="/datenschutz">Datenschutzerklärung</Link>.</p>
      </>,
    },
  ]} />;
}
