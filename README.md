# Kiez Quests

Side-Quest-App für zwei: Missionen auf der Berlin-Karte verschicken, erledigen, Beweisfoto, Herzen.

- Frontend: statische PWA (MapLibre + OpenFreeMap, Photon-Suche), gehostet auf GitHub Pages
- Backend: Supabase (RPC-Funktionen, Edge Function `kq-push` für Web Push)

Karte © OpenStreetMap-Mitwirkende.

## Sicherheit
- Jedes Gerät bekommt einen zufälligen 256-Bit-Schlüssel; in der Datenbank liegt nur dessen SHA-256-Hash.
- Alle Datenzugriffe laufen über geprüfte Datenbankfunktionen; Tabellen sind für Clients gesperrt.
- Ratenlimits gegen Code-Raten und Spam, Größenlimits für alle Felder, Push nur an bekannte Push-Dienste.
- Im Repo liegen keine privaten Schlüssel. Der Supabase-Anon-Key in `config.js` ist öffentlich vorgesehen.
- Details: `PLAN.md` (Bedrohungsmodell) und `supabase/migrations/`.
