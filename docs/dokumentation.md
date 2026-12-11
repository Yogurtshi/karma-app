# Karma-App – Dokumentation ÜK Modul 335

## Titelblatt

|              |                                                                          |
| ------------ | ------------------------------------------------------------------------ |
| Modul        | ÜK Modul 335 – Mobile-Applikation realisieren                            |
| Projekttitel | Karma – Karma-App                                                        |
| Datum        | 11. Dezember 2026                                                        |
| Name         | Yoshi Gyger                                                              |
| Repository   | [github.com/Yogurtshi/karma-app](https://github.com/Yogurtshi/karma-app) |

## Projektbeschreibung

Karma ist eine Ionic/Angular-App (PWA und Android), mit der man Personen in der Nähe + oder − Karma gibt und gewarnt wird, wenn jemand mit negativem Karma in der Nähe ist. Ausser den echten Profilen sind alle Personen Bots aus den Seed-Daten.

- **Idee:** Die App ist bewusst nicht ernst gemeint. Ich wollte etwas bauen, das ein wenig schockiert: Fremde in der Nähe bewerten und vor ihnen gewarnt werden. Im echten Leben wäre so eine App für niemanden sinnvoll, als Konzept war sie aber lustig umzusetzen.
- **Funktionen:** Karte mit Personen in der Nähe, Bewerten im Umkreis von 100 m, Warnung bei negativem Karma im eigenen Warnradius, Rangliste, Profil mit Warnradius und Dark Mode.
- **Technik:** Ionic 9, Angular 22, Capacitor 9, Supabase.
- **Geräteschnittstellen:** Geolocation, Verbindungsstatus, Benachrichtigungen, Offline-Speicher (Preferences), Sensoren (Schütteln + Kompass).

Das Login ist nur simuliert: Auf der Startseite wählt man eines der Testprofile aus, ohne Passwort. In einer echten App hätte jede Person genau ein eigenes Konto mit Anmeldung und könnte nicht zwischen mehreren Profilen wechseln. Die Profilauswahl dient nur dazu, die App in der Präsentation aus Sicht verschiedener Personen zeigen zu können.

## Sensitive Informationen

Die einzigen Zugangsdaten sind die Supabase-URL und der Publishable Key. Beide dürfen öffentlich sein.

| Information                   | Wo                      |
| ----------------------------- | ----------------------- |
| Supabase-URL                  | `.env`                  |
| Supabase Publishable Key      | `.env`                  |
| Secret Key / Service-Role-Key | wird nicht verwendet    |
| Keystore für die APK-Signatur | nur lokal               |
| Login-Daten                   | keine (Login simuliert) |

Die Supabase-URL und der Publishable Key stehen in `.env` und sind bewusst im Repository, damit die App nach dem Klonen ohne Einrichtung läuft. Der Publishable Key ist für den Einsatz in Apps vorgesehen und darf öffentlich sein. Die Daten schützen die RLS-Regeln in `supabase/schema.sql`.

## User Stories

Sieben User Stories, jede mit dem Screen, der sie umsetzt.

| Nr. | User Story                                                                                                                       | Screen                   |
| --- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| 1   | Als Nutzer möchte ich auf einer Karte sehen, welche Personen in meiner Nähe sind, um zu wissen, wen ich bewerten kann.           | Karte                    |
| 2   | Als Nutzer möchte ich einer Person + oder − Karma geben, um ihr Verhalten zu bewerten.                                           | Person                   |
| 3   | Als Nutzer möchte ich gewarnt werden, wenn eine Person mit viel negativem Karma in meiner Nähe ist, um ihr ausweichen zu können. | Karte (Benachrichtigung) |
| 4   | Als Nutzer möchte ich eine Rangliste mit dem höchsten und tiefsten Karma sehen, um mich mit anderen zu vergleichen.              | Rangliste                |
| 5   | Als Nutzer möchte ich meinen Warnradius in den Einstellungen festlegen, um selbst zu bestimmen, wann ich gewarnt werde.          | Neues Profil, Profil     |
| 6   | Als Nutzer möchte ich das Gerät schütteln, um die Personen in meiner Nähe neu zu laden.                                          | Karte                    |
| 7   | Als Nutzer möchte ich den Dark Mode manuell ein- und ausschalten, um die App bei Nacht angenehm zu nutzen.                       | Profil                   |

## Storyboard mit UI-Elementen

Die App hat sechs Screens: Profilauswahl und Neues Profil ohne Tab-Leiste, dann Karte, Rangliste und Profil als Tabs, und die Person-Seite.

![Navigation: Profil wählen, dann Tabs, dann Person](storyboard/navigation.png)

Von der Karte und der Rangliste führt ein Tipp auf eine Person zur Person-Seite. Im Profil führen «Profil wechseln» und «Profil löschen» zurück zur Profilauswahl.

| Screen        | UI-Elemente                                                                                                                                        |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Profilauswahl | Liste mit Avatar und Karma-Badge pro Profil, Knopf «New profile»                                                                                   |
| Neues Profil  | Avatar-Vorschau, Eingabefeld Name, Regler Warnradius, Knopf Save und Cancel                                                                        |
| Karte         | Karte (Leaflet) mit Gesichtern, Chip «nearby», Kompass, Knopf Reload und Standort, Warnkarte «Watch out», Tab-Leiste                               |
| Person        | Zurück-Knopf, Avatar, Karma-Badge, Liste Distanz und zuletzt gesehen, Knöpfe «Give +1» und «Give −1», Toast                                        |
| Rangliste     | Segment Best / Worst karma, Podest Platz 1–3, Liste, eigener Rang unten                                                                            |
| Profil        | Avatar und Name mit Stift, Statistik-Kacheln, Schalter Warnung, Regler Warnradius, Segment System / Day / Night, Dialog zum Umbenennen und Löschen |

### Wireframes und Umsetzung

Pro Screen zuerst das Wireframe aus Figma, daneben die fertige App.

**Profilauswahl**

![Profilauswahl: Wireframe und App](storyboard/01-profilauswahl.png)

Neu: Avatar pro Profil.

**Neues Profil / Profil bearbeiten**

![Neues Profil: Wireframes und App](storyboard/02-neues-profil.png)

Neu: Zurück-Pfeil, Avatar-Vorschau, Hinweistext zum Warnradius. Die Seite «Edit profile» gibt es nicht, umbenannt wird per Dialog im Profil.

**Karte (hell und dunkel)**

![Karte: Wireframe und App hell und dunkel](storyboard/03-karte.png)

Neu: Chip «nearby», Standort-Knopf, Kreis für den Bewertungsradius, Knopf «View» in der Warnung. Reload ist ein Symbol oben statt eines Knopfs.

Wireframe der Warnung als Android-Benachrichtigung:

![Wireframe Benachrichtigung](storyboard/wireframe-benachrichtigung.png)

**Person (bewertbar und zu weit entfernt)**

![Person: Wireframe und App](storyboard/04-person.png)

Neu: Liste mit Distanz und «zuletzt gesehen». Ist die Person weiter als 100 m entfernt, fehlen die Knöpfe und ein Hinweis erscheint.

**Rangliste**

![Rangliste: Wireframe und App](storyboard/05-rangliste.png)

Neu: Podest für Platz 1–3, eigener Rang fix unten.

**Profil (hell und dunkel)**

![Profil: Wireframes und App](storyboard/06-profil.png)

Neu: Stift zum Umbenennen, Statistik-Kacheln, Schalter für die Warnung. Dark Mode ist ein Segment System / Day / Night statt eines Schalters.

## Datenbank-Modell

Drei Tabellen in Supabase, alle verknüpft über `profiles.id`, dazu eine View für das Karma.

![ERD der Karma-App](erd.png)

| Tabelle                | Inhalt                                                    | Beziehung                         |
| ---------------------- | --------------------------------------------------------- | --------------------------------- |
| `profiles`             | Name, Bot ja/nein, Warnradius, Start-Karma                | –                                 |
| `locations`            | letzter Standort pro Profil                               | 1 : 1 zu `profiles`               |
| `ratings`              | Bewertung +1 oder −1 von einer Person an eine andere      | 2 × n : 1 zu `profiles` (von, an) |
| `profile_karma` (View) | Karma = `base_karma` + Summe aller erhaltenen Bewertungen | liest `profiles` und `ratings`    |

Regeln in der Datenbank:

- Eine Bewertung pro Paar, keine Selbstbewertung, Wert nur +1 oder −1.
- Wird ein Profil gelöscht, werden sein Standort und seine Bewertungen mitgelöscht (`on delete cascade`).
- RLS: Bots sind schreibgeschützt, über die API können keine Bots erstellt werden, `base_karma` ist nicht änderbar, Bots können nicht bewerten, Zeitstempel setzt der Server.

## Selbstdeklaration zur Nutzung von KI

In diesem Projekt habe ich drei KI-Werkzeuge eingesetzt. Alle Beiträge sind mit Datum und Dateien protokolliert.

| Werkzeug       | Wofür                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------- |
| Claude (Chat)  | Planung, Entwürfe für User Stories, Datenmodell und SQL-Skript, Gerüst der Dokumentation |
| Claude Code    | Anleitungen, Code-Reviews, Code, Tests, Fehlersuche                                      |
| Figma-KI-Agent | kleine Änderungen an den Wireframes                                                      |

### Was ich selbst gemacht habe

- Projektidee, User Stories (nach Entwurf überarbeitet), Wireframes, Design-Vorgaben (Farben, Schriften, Theme-Paket), Rangliste, Personen-Seite, Karte (Leaflet), Geolocation, Benachrichtigungen, Schütteln, Kompass.
- Logik von `SettingsService`, `profileGuard`, Routing und Tab-Bar, Profilauswahl, Profilformular und Profilseite, nach Schritt-für-Schritt-Anleitung von Claude Code. Claude Code hat den Code danach geprüft und Tests ergänzt.
- Supabase-Projekt, Ausführen des Schemas, Tests im Browser und im Android-Emulator, signierte APK erstellt.
- Alle Entscheidungen (z. B. Bewertungsradius 100 m, simuliertes Login, Schlüssel im Repository).

### Was die KI gemacht hat

- **Grundgerüst:** Services für Supabase, Profile, Bewertungen und Standorte, Interfaces, Skript für die `.env`-Konfiguration.
- **Wegen Zeitdruck auf meinen Wunsch komplett von Claude Code geschrieben:** Netzwerk/Offline, manueller Dark Mode, Farben und Einbau des Design-Pakets.
- **HTML-Templates** der Seiten, deren Logik ich geschrieben habe.
- **Tests:** Unit-Tests (Vitest) und End-to-End-Tests (Playwright, ein Test pro User Story).
- **Datenbank:** SQL-Skript mit RLS-Regeln und Seed-Daten, später verschärfte RLS-Regeln.
- **Dokumentation:** Hilfe bei der Dokumentation, Grundgerüst und Daten eingefügt.
- **Abschluss:** App-Icon und Splash, Android-Berechtigungen, Fehlersuche (Emulator, Kartenkacheln, Paketname), PWA-Manifest, README und Screenshots.

### Wie ich mit den Ergebnissen umgegangen bin

Jede Änderung hat Claude Code erklärt. Ich habe sie gelesen, getestet und selbst committet.
