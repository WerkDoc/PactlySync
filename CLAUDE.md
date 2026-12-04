# PactlySync – Projekt- & Architektur-Richtlinien

## Projektziel
**PactlySync** ist eine moderne, datenschutzfreundliche PWA zur Verwaltung von Abonnements, Verträgen und Kündigungsfristen (Privacy-First: 100 % lokale Datenhaltung ohne Bank-Login, optionaler Export/Import).

## Tech-Stack
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS + Lucide Icons (`lucide-react`)
- **Datenbank (Local-First):** IndexedDB via `dexie` + `dexie-react-hooks`
- **PDF-Generierung (Kündigungen):** `jspdf` (clientseitig, offline-fähig)
- **PWA:** `vite-plugin-pwa` (Manifest + Service Worker)

## Strikte Ordnerstruktur (Modular & Übersichtlich)
Halte Dateien klein (< 250 Zeilen) und trenne Logik strikt von UI-Komponenten:

```text
src/
├── components/          # Wiederverwendbare UI-Bausteine (Buttons, Modals, Badges, BottomNav)
├── features/
│   ├── dashboard/       # KPI-Karten (Monats-/Jahreskosten), Fristen-Radar, Kategorien-Chart
│   ├── contracts/       # Vertragsliste, Filter/Suche, Detailansicht, Add/Edit-Formular
│   ├── cancellation/    # 1-Klick-Kündigungs-Generator (PDF) & .ics Kalender-Export
│   └── settings/        # JSON-Backup Export/Import, Währung, Benachrichtigungs-Vorlauf
├── db/                  # Dexie.js Schema & Datenbank-Helper
├── lib/                 # Reine Berechnungslogik (Monatskosten-Normalisierung, Fristen-Rechner)
└── types/               # TypeScript Interfaces & Enums

„Erstelle außerdem eine .github/workflows/deploy.yml für das automatische Deployment auf GitHub Pages und setze in der vite.config.ts den base-Pfad auf '/PactlySync/'.”
