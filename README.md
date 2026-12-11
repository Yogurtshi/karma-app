# Karma

Ionic/Angular-Hybrid-App (PWA und Android) mit Supabase – Projektarbeit ÜK Modul 335, Yoshi Gyger.

Nutzerinnen und Nutzer geben Personen in der Nähe **+ oder − Karma** und werden gewarnt, wenn jemand mit schlechtem Karma in der Nähe ist. Ausser den echten Profilen sind alle Personen Bots (Seed-Daten).

## Voraussetzungen

| Werkzeug | Version |
|---|---|
| Node.js | 22, 24 oder 26 (getestet mit 26) |
| Ionic CLI | 7 (`npm install -g @ionic/cli`) |
| Android Studio | mit Android SDK 37 und JDK 21 (nur für Android) |
| Supabase | kostenloses Konto auf [supabase.com](https://supabase.com) |

## 1. Projekt einrichten

```bash
git clone https://github.com/Yogurtshi/karma-app.git
cd karma-app
npm install
```

Die Datei `.env` mit der URL und dem **Publishable Key** der Projekt-Datenbank ist bewusst im Repository, damit die App ohne weitere Einrichtung läuft. Der Publishable Key ist für den Einsatz in der App gedacht und öffentlich; geschützt werden die Daten durch die RLS-Regeln in `supabase/schema.sql`. Ein Secret Key ist nicht im Repository.

Vor jedem Start, Build und Test erzeugt `scripts/set-env.mjs` aus `.env` automatisch `src/environments/supabase.config.ts` (nicht im Git).

## 2. Eigene Supabase-Datenbank (optional)

Nur nötig, wenn nicht die Projekt-Datenbank verwendet werden soll:

1. Auf supabase.com ein neues Projekt erstellen.
2. Im Dashboard **SQL Editor** öffnen, den ganzen Inhalt von [`supabase/schema.sql`](supabase/schema.sql) einfügen und ausführen.
   Das Skript erstellt die Tabellen `profiles`, `locations`, `ratings`, die View `profile_karma`, die RLS-Regeln und die Seed-Daten (10 Bots und das Profil «Bawan»).
3. Unter **Project Settings → API** die **Project URL** und den **Publishable Key** in `.env` eintragen (Vorlage: `.env.example`).

## 3. Im Browser starten

```bash
ionic serve
```

Die App läuft auf http://localhost:8100. Der Standort muss im Browser erlaubt werden.
Die Bots stehen rund um das Walzwerk Münchenstein (47.5088, 7.6167). Um sie in Reichweite zu haben, in den Chrome DevTools unter **Sensors → Location** diese Koordinaten setzen.

## 4. Tests

```bash
npm run test:unit   # Unit-Tests (Vitest)
npm run test:e2e    # End-to-End-Tests (Playwright, startet den Dev-Server selbst)
```

Vor dem ersten E2E-Lauf einmal `npx playwright install chromium` ausführen.

## 5. Android

```bash
ionic build
ionic cap sync android
ionic cap open android
```

In Android Studio:

- **Testen:** Emulator wählen und **Run** klicken. Den Standort im Emulator unter **Extended Controls → Location** auf die Koordinaten oben setzen.
- **APK erstellen:** **Build → Generate Signed App Bundle / APK → APK**, eigenen Keystore wählen oder erstellen, Variante **release**. Die APK liegt danach in `android/app/release/app-release.apk`.

Nach jeder Änderung am Web-Code oder an Plugins wieder `ionic build` und `ionic cap sync android` ausführen.

## 6. PWA

```bash
ionic build
python -m http.server 8100 -d www
```

http://localhost:8100 in Chrome öffnen und über das Installations-Symbol in der Adressleiste installieren (Installation geht nur über `localhost` oder HTTPS).

## Projektstruktur

| Ordner | Inhalt |
|---|---|
| `src/app/pages/` | Seiten: Login, Profil-Formular, Person, Tabs (Karte, Rangliste, Profil) |
| `src/app/services/` | Supabase, Profile, Bewertungen, Standort, Benachrichtigungen, Sensoren, Einstellungen, Theme |
| `src/app/models/` | TypeScript-Interfaces der Datenbank-Tabellen |
| `src/theme/` | Farben und Dark Mode |
| `supabase/schema.sql` | Datenbank-Schema, RLS und Seed-Daten |
| `android/` | Capacitor-Android-Projekt |
| `docs/` | Dokumentation |
