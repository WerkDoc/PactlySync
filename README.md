# PactlySync

![PactlySync](docs/banner.jpg)

**Abo- & Vertrags-Wächter** – eine datenschutzfreundliche PWA zur Verwaltung von Abonnements, Verträgen und Kündigungsfristen.
Alle Daten bleiben zu 100 % lokal im Browser (IndexedDB). Kein Konto, kein Bank-Login, kein Server.

## Features (Milestone 1)

- **Dashboard:** Monatliche Fixkosten, jährliche Gesamtkosten, aktive Verträge, Fristen-Radar und Kostenverteilung nach Kategorie
- **Verträge:** Echtzeit-Suche, Kategorie-Filter, Sortierung (Nächste Frist / Höchste Kosten / Name), Anlegen & Bearbeiten mit Schnellvorlagen
- **Fristen-Engine:** Normierung aller Zahlungsintervalle, spätestes Kündigungsdatum inkl. Gesetz für faire Verbraucherverträge, Ampel-Status
- **Kündigungs-Tools:** Kündigungsschreiben als PDF (DIN-5008-Layout) und `.ics`-Kalendertermin mit Erinnerung
- **Backup:** JSON-Export/-Import, Export aller Fristen als Kalender
- **Dark & Light Mode**, installierbar als PWA, offline-fähig

## Entwicklung

```bash
npm install
npm run dev        # Entwicklungsserver
npm test           # Unit-Tests (Vitest)
npm run build      # Typecheck + Produktions-Build
```

## Deployment

Jeder Push auf `main` baut die App und veröffentlicht sie über `.github/workflows/deploy.yml` auf GitHub Pages
(`base: '/PactlySync/'`). Einmalig in den Repo-Einstellungen unter **Settings → Pages → Source** „GitHub Actions“ auswählen.

> Hinweis: Die Fristberechnung ist eine Orientierungshilfe und ersetzt keine Rechtsberatung.
