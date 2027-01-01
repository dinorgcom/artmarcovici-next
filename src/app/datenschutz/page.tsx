import Link from "next/link";
import LegalPage, { Contact } from "@/components/LegalPage";

export const metadata = {
  title: "Datenschutzerklärung",
  description: "Datenschutz auf biest.com bei Seitenaufrufen, interaktiven Projekten, Recherchen und Kontaktanfragen.",
  alternates: { canonical: "/datenschutz" },
};

export default function Datenschutz() {
  return <LegalPage title="Datenschutzerklärung" sections={[
    {
      id: "verantwortlicher",
      title: "Verantwortlicher",
      content: <>
        <p>Michael Marcovici ist für die Verarbeitung personenbezogener Daten auf biest.com verantwortlich.</p>
        <Contact />
        <p>Sie können die Website ohne Benutzerkonto besuchen. Für Fragen zu Ihren Daten oder zu
          einem veröffentlichten Beitrag erreichen Sie mich unter den oben genannten Kontaktdaten.
          Weitere Angaben finden Sie im <Link href="/impressum">Impressum</Link>.</p>
      </>,
    },
    {
      id: "hosting",
      title: "Seitenaufruf und Hosting",
      content: <>
        <p>Beim Aufruf einer Seite übermittelt Ihr Browser die IP-Adresse, die angeforderte Adresse
          einschließlich Suchparametern, Browser- und Geräteangaben und gegebenenfalls die zuvor
          besuchte Seite. Der Hostinganbieter Vercel Inc. (USA) verarbeitet diese Daten zusammen
          mit Zeitpunkt und Status der Anfrage. Das gilt auch für Bilder, Videos, Karten und
          Datendateien, etwa bei „Orte jüdischen Lebens“.</p>
        <p>Die Verbindung benötigt Ihre IP-Adresse, damit die Inhalte Ihr Gerät erreichen.
          Technische Protokolle dienen dazu, Fehler zu finden und Angriffe abzuwehren.
          Rechtsgrundlage ist das berechtigte Interesse an einem sicheren und zuverlässigen
          Betrieb gemäß Art. 6 Abs. 1 lit. f DSGVO.</p>
        <p>Für die <a href="https://vercel.com/docs/logs/runtime">Laufzeitprotokolle</a> der
          Hauptseite sieht der Pro-Tarif standardmäßig einen Tag vor. Für die Aufklärung
          eines konkreten Vorfalls können relevante Einträge
          bis zum Abschluss der Untersuchung oder der Klärung von Ansprüchen erforderlich sein.
          Näheres erläutert <a href="https://vercel.com/legal/privacy-notice">Vercel zum Datenschutz</a>.</p>
      </>,
    },
    {
      id: "browser",
      title: "Speicherung im Browser",
      content: <>
        <p>Einige Projekte merken sich Ihre Auswahl auf Ihrem Gerät. Dazu gehören die Sprache
          der Dossiers, der Bauentwurf und die Darstellung im CADO Builder sowie Ansichtsoptionen
          und der Verlauf in Gapminder 3D. Dafür nutzen sie den lokalen Browserspeicher
          (Local Storage). Die Einträge bleiben bis zum Überschreiben oder Löschen erhalten.
          Kurzzeitige Hinweise im Sitzungsspeicher (Session Storage) verfallen mit der Sitzung.</p>
        <p>Sie können die Websitedaten für biest.com in den Browsereinstellungen löschen oder
          sperren. Dabei können auch gespeicherte Entwürfe verloren gehen. Die Speicherung dient
          der von Ihnen gewählten Funktion. Soweit dabei personenbezogene Daten verarbeitet
          werden, beruht dies auf dem Interesse, Ihre Einstellungen und Arbeiten für Sie zu
          erhalten (Art. 6 Abs. 1 lit. f DSGVO).</p>
      </>,
    },
    {
      id: "projekte",
      title: "Interaktive Projekte",
      content: <>
        <p><strong>Personenregister.</strong> Wenn Sie im Erfinderregister suchen, fragt der Browser
          mit Ihren Suchbegriffen, Filtern und gegebenenfalls einer Datensatznummer den Server ab.
          Die Suchanfrage kann in der Adresse, im Browserverlauf und in technischen Protokollen
          erscheinen. Geben Sie deshalb keine vertraulichen Angaben in die Suche ein.</p>
        <p><strong>Gapminder 3D.</strong> Spracheinstellungen und Zeitzone des Browsers helfen,
          lokal passende Länderporträts vorzuschlagen. Für die Nutzungsstatistik zählt Vercel Web
          Analytics Seitenaufrufe und den Beginn und Abschluss von Geschichten. Dabei können
          Herkunftsseite, Kampagnenangaben, Land und Gerätetyp einfließen. Die Statistik arbeitet
          ohne Analyse-Cookies. Laut <a href="https://vercel.com/docs/analytics/privacy-policy">Vercel</a> wird
          die aus Anfragedaten berechnete Sitzungskennung nach 24 Stunden verworfen.
          Die zusammengefassten Zahlen zeigen, welche Beiträge genutzt werden.</p>
        <p><strong>Democratic Chess.</strong> Für die Kommentare der Figuren kann der Server
          die Schachstellung, mögliche Züge und den Spielmodus an
          {" "}<a href="https://www.anthropic.com/legal/privacy">Anthropic</a> senden.
          Zur Vertonung erhält <a href="https://elevenlabs.io/privacy-policy">ElevenLabs</a> den
          Kommentartext und die gewählte Figurenstimme. Alternativ kann die Sprachausgabe Ihres
          Browsers zum Einsatz kommen. Eine Aufnahme Ihrer Stimme ist dafür nicht nötig.</p>
        <p>Diese Verarbeitung dient der Bereitstellung der jeweiligen Funktion und bei der
          Statistik der Verbesserung des Angebots (Art. 6 Abs. 1 lit. f DSGVO). Die Anfragen
          dienen der jeweiligen Suche oder Spielrunde. Für technische Protokolle gelten die
          Hinweise zum Hosting.</p>
      </>,
    },
    {
      id: "externe-inhalte",
      title: "Schriften und Bibliotheken",
      content: <>
        <p>Einzelne Projektseiten laden Schriftarten von
          {" "}<a href="https://policies.google.com/privacy?hl=de">Google Fonts</a>.
          Die Wiener Wettergrafiken laden die Grafikbibliothek D3 über
          {" "}<a href="https://www.jsdelivr.com/terms/privacy-policy">jsDelivr</a>.
          Der jeweilige Dienst erhält dabei die IP-Adresse, den Dateipfad, Browserangaben und
          je nach Browsereinstellung die Herkunftsseite. Diese Abrufe erfolgen beim Laden
          der betreffenden Seite, um Schriften und interaktive Grafiken darzustellen
          (Art. 6 Abs. 1 lit. f DSGVO). Die Anbieter erläutern die Aufbewahrung ihrer
          technischen Daten in den verlinkten Hinweisen.</p>
        <p>Wenn Sie einem externen Quellenlink folgen, gelten für den Besuch der Zielseite
          die Datenschutzinformationen des jeweiligen Anbieters.</p>
      </>,
    },
    {
      id: "kontakt",
      title: "E-Mail und Telefon",
      content: <>
        <p>Wenn Sie mich kontaktieren, verarbeite ich Ihre Kontaktdaten, Ihre Nachricht und
          etwaige Anhänge, um Ihr Anliegen zu bearbeiten. Das E-Mail-Postfach wird bei Google
          (Gmail) geführt. Für allgemeine Anfragen ist das berechtigte Interesse an der
          Beantwortung maßgeblich (Art. 6 Abs. 1 lit. f DSGVO), für Anfragen zu einem möglichen
          oder bestehenden Vertrag Art. 6 Abs. 1 lit. b DSGVO.</p>
        <p>Die Kontaktaufnahme ist freiwillig. Ohne Rückantwortadresse oder Telefonnummer kann
          ich Ihnen gegebenenfalls nicht antworten. Sobald die Korrespondenz für das Anliegen
          nicht mehr benötigt wird, wird sie gelöscht, sofern keine gesetzlichen
          Aufbewahrungspflichten (Art. 6 Abs. 1 lit. c DSGVO) oder die Geltendmachung oder
          Abwehr konkreter Ansprüche eine längere Aufbewahrung erfordern.</p>
      </>,
    },
    {
      id: "veroeffentlichungen",
      title: "Personen in Beiträgen",
      content: <>
        <p>Werke, Karten und Dossiers können Namen, Lebensdaten, Bilder, Tätigkeiten, Orte
          und Angaben zu Ereignissen enthalten. Quellen sind etwa Archive, Patentschriften,
          amtliche Veröffentlichungen, Medienberichte und die in den Projekten genannten
          Sammlungen. Veröffentlichte Angaben sind weltweit zugänglich und können von
          Suchmaschinen erfasst werden.</p>
        <p>Sie dienen der künstlerischen Darstellung und der nachvollziehbaren Dokumentation
          von Zeitgeschichte. Maßgeblich sind die Abwägung zwischen Informationsinteresse und
          Persönlichkeitsschutz (Art. 6 Abs. 1 lit. f DSGVO) sowie für künstlerische Arbeiten
          die besonderen Regeln des Art. 85 DSGVO und § 9 DSG, soweit anwendbar.
          Die Angaben bleiben Teil des Archivs, solange ihr dokumentarischer Zweck und die
          Abwägung der betroffenen Interessen dies rechtfertigen.</p>
        <p>Wenn Sie selbst betroffen sind, können Sie eine Prüfung, Berichtigung oder Entfernung
          anfordern. Bitte nennen Sie möglichst die Seite und den betreffenden Eintrag.</p>
      </>,
    },
    {
      id: "drittlaender",
      title: "Daten außerhalb des EWR",
      content: <>
        <p>Beim Einsatz der genannten Dienste können Daten auch außerhalb des Europäischen
          Wirtschaftsraums verarbeitet werden, insbesondere in den USA. Maßgeblich ist ein
          Angemessenheitsbeschluss der Europäischen Kommission, soweit er den Empfänger und
          die Verarbeitung erfasst. Andernfalls kommen geeignete Garantien wie die
          EU-Standardvertragsklauseln in Betracht.</p>
        <p>Einzelheiten finden Sie in den <a href="https://vercel.com/legal/dpa">Vertragsbedingungen
          zur Datenverarbeitung von Vercel</a> und bei
          {" "}<a href="https://policies.google.com/privacy/frameworks?hl=de">Google zu Datenübermittlungen</a>.
          Informationen über die im Einzelfall verwendeten Garantien und eine Kopie können Sie
          über die oben genannte Kontaktadresse anfordern.</p>
      </>,
    },
    {
      id: "rechte",
      title: "Ihre Rechte",
      content: <>
        <p>Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft,
          Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit.
          Eine erteilte Einwilligung können Sie jederzeit für die Zukunft widerrufen.
          Auf biest.com werden keine ausschließlich automatisierten Entscheidungen mit rechtlicher
          oder ähnlich erheblicher Wirkung über Sie getroffen.</p>
        <aside className="border-l-2 border-accent pl-5 text-white">
          <h3 className="mb-2 font-semibold">Widerspruch nach Art. 21 DSGVO</h3>
          <p>Wenn eine Verarbeitung auf berechtigten Interessen beruht, können Sie ihr aus
            Gründen Ihrer besonderen Situation jederzeit widersprechen. Schreiben Sie dazu an
            {" "}<a href="mailto:artmarcovici@gmail.com">artmarcovici@gmail.com</a>.</p>
        </aside>
        <p>Sie können sich bei einer Datenschutzaufsichtsbehörde beschweren, insbesondere an
          Ihrem Wohnort, Ihrem Arbeitsort oder am Ort des mutmaßlichen Verstoßes. In Österreich
          wenden Sie sich an die <a href="https://dsb.gv.at/eingabe-an-die-dsb/beschwerde">Österreichische Datenschutzbehörde</a>.</p>
      </>,
    },
  ]} />;
}
