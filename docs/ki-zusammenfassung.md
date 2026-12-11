# Zusammenfassung KI-Nutzung – Entwurf für die Selbstdeklaration

## Eingesetzte Werkzeuge

- **Claude (Chat):** Planung, Entwürfe für User Stories, Datenmodell und SQL-Skript, Struktur der Dokumentation.
- **Claude Code (im Projekt):** Anleitungen, Code-Reviews, Code, Tests, Fehlersuche.
- **Figma-KI-Agent:** kleine Änderungen an den Wireframes; die Inhalte habe ich selbst festgelegt.

## Was ich selbst gemacht habe

- Projektidee, User Stories (nach Entwurf überarbeitet), Wireframes, Design-Vorgaben (Farben, Schriften, Theme-Paket), Rangliste, Personen-Seite, Karte (Leaflet), Geolocation, Benachrichtigungen, Schütteln, Kompass.
- Logik von `SettingsService`, `profileGuard`, Routing und Tab-Bar, Profilauswahl, Profilformular und Profilseite, nach Schritt-für-Schritt-Anleitung von Claude Code; Claude Code hat den Code danach geprüft und Tests ergänzt.
- Supabase-Projekt, Ausführen des Schemas, Tests im Browser und im Android-Emulator, signierte APK erstellt.
- Alle Entscheidungen (z. B. Bewertungsradius 100 m, simuliertes Login, Schlüssel im Repository).

## Was die KI gemacht hat

- **Grundgerüst:** Services für Supabase, Profile, Bewertungen und Standorte, Interfaces, Skript für die `.env`-Konfiguration.
- **Wegen Zeitdruck auf meinen Wunsch komplett von Claude Code geschrieben:** Netzwerk/Offline, manueller Dark Mode, Farben und Einbau des Design-Pakets.
- **HTML-Templates** der Seiten, deren Logik ich geschrieben habe.
- **Tests:** Unit-Tests (Vitest) und End-to-End-Tests (Playwright, ein Test pro User Story).
- **Datenbank:** SQL-Skript mit RLS-Regeln und Seed-Daten, später verschärfte RLS-Regeln.
- **Dokumentation:** Hilfe bei der Dokumentation, Grundgerüst und Daten eingefügt.
- **Abschluss:** App-Icon und Splash, Android-Berechtigungen, Fehlersuche (Emulator, Kartenkacheln, Paketname), PWA-Manifest, README und Screenshots.

## Wie ich mit den Ergebnissen umgegangen bin

- Jede Änderung hat Claude Code erklärt; ich habe sie gelesen, getestet und selbst committet.
