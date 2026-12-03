import type { AppDocument } from '../lib/schema';
import { SCHEMA_VERSION } from '../lib/schema';
import { base64ToBytes } from '../lib/files';
import { SAMPLE_CERTIFICATE_PDF, SAMPLE_PHOTO_PNG, SAMPLE_SIGNATURE_PNG } from './assets.generated';

const png = (name: string, b64: string) => ({
  name,
  type: 'image/png' as const,
  blob: new Blob([base64ToBytes(b64)], { type: 'image/png' }),
});

/** Fictional sample application. Contains no real person's data. */
export function sampleDocument(): AppDocument {
  return {
    schemaVersion: SCHEMA_VERSION,
    design: 'classic',
    person: {
      name: 'Max Mustermann',
      street: 'Musterstraße 1',
      zipCity: '12345 Musterstadt',
      phone: '0123/4567890',
      email: 'max.mustermann@example.com',
      photo: png('foto.png', SAMPLE_PHOTO_PNG),
      signature: png('unterschrift.png', SAMPLE_SIGNATURE_PNG),
    },
    position: 'Bewerbung als Teamleitung Muster-Abteilung',
    place: 'Musterstadt',
    date: '01.12.2026',
    cover: { enabled: true, attachmentsList: ['Anschreiben', 'Lebenslauf', 'Zeugnisse'] },
    letter: {
      recipient: ['Musterfirma GmbH', 'z.H. Erika Beispiel', 'Personalabteilung', 'Beispielweg 5', '54321 Beispielstadt'],
      subject: '',
      salutation: 'Sehr geehrte Frau Beispiel,',
      paragraphs: [
        'mit großem Interesse habe ich Ihre Ausschreibung für die Teamleitung der Muster-Abteilung gelesen. Da ich die Abteilung seit Jahren kenne und regelmäßig organisatorische Aufgaben vertretungsweise übernehme, bewerbe ich mich hiermit um diese Position.',
        'In meiner bisherigen Tätigkeit habe ich gelernt, auch bei hohem Arbeitsaufkommen den Überblick zu behalten, besonnene Entscheidungen zu treffen und Abläufe zuverlässig zu koordinieren.',
        'Mein Führungsverständnis verbindet Klarheit, Verlässlichkeit und persönliche Nahbarkeit. Klare Rahmenbedingungen geben Orientierung, eine offene und wertschätzende Zusammenarbeit schafft Vertrauen.',
        'Über die Einladung zu einem persönlichen Gespräch freue ich mich sehr.',
      ],
      closing: 'Mit freundlichen Grüßen',
    },
    cv: {
      sidebar: [
        { label: 'Allgemeine Daten', value: 'verheiratet, 2 Kinder' },
        { label: 'Geburtsdatum', value: '01.01.1990 in Musterstadt' },
        { label: 'Adresse', value: 'Musterstraße 1\n12345 Musterstadt' },
        { label: 'Telefon', value: '0123/4567890' },
        { label: 'E-Mail', value: 'max.mustermann@example.com' },
      ],
      profile:
        'Zuverlässigkeit, Offenheit und Teamgeist sind für mich wichtige Werte.\n\nIch bringe eigene Ideen strukturiert ein und ergreife gerne die Initiative.',
      sections: [
        {
          kind: 'timeline',
          title: 'Berufserfahrung',
          icon: 'briefcase',
          entries: [
            {
              date: 'seit 05/2016',
              place: 'Musterstadt',
              organization: 'Musterfirma GmbH Muster-Abteilung',
              role: 'Fachkraft Muster-Abteilung',
              bullets: ['Planung und Durchführung von Musterprozessen', 'Einarbeitung neuer Mitarbeitender', 'Qualitätssicherung', 'Organisations- und Verwaltungsarbeiten'],
            },
            {
              date: '09/2013 - 04/2016',
              place: 'Beispielstadt',
              organization: 'Beispiel AG',
              role: 'Sachbearbeitung',
              bullets: ['Kundenbetreuung', 'Datenerfassung/-schutz', 'Dokumentation'],
            },
          ],
        },
        {
          kind: 'timeline',
          title: 'Ausbildung',
          icon: 'graduation',
          entries: [
            { date: '09/2019 - 10/2019', place: 'Musterakademie', organization: 'Praxisanleitung', role: '', bullets: [] },
            {
              date: '10/2010 - 09/2013',
              place: 'Musterstadt',
              organization: 'Musterschule Musterstadt',
              role: 'Ausbildung zum Muster-Fachmann',
              bullets: ['Doppelqualifizierung (Berufsausbildung + Fachhochschulreife)'],
            },
          ],
        },
        {
          kind: 'keyvalue',
          title: 'Fort- & Weiterbildungen',
          icon: 'notes',
          rows: [{ label: 'Jährlich', value: 'Erste-Hilfe-Refresher' }],
        },
        {
          kind: 'keyvalue',
          title: 'Kenntnisse und Interessen',
          icon: 'notes',
          rows: [
            { label: 'Fremdsprachen', value: 'Englisch' },
            { label: 'IT-Kenntnisse', value: 'MS-Office (gut)\nMuster-Software (sehr gut)' },
            { label: 'Hobbys', value: 'Wandern, Lesen' },
          ],
        },
      ],
    },
    attachments: [
      {
        name: 'Musterzeugnis.pdf',
        type: 'application/pdf',
        blob: new Blob([base64ToBytes(SAMPLE_CERTIFICATE_PDF)], { type: 'application/pdf' }),
      },
    ],
  };
}
