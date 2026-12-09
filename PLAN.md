# Kiez Quests – Sicherheits- & Skalierungs-Vertrag (Code Guardian)

## Ziel
Öffentlich veröffentlichbare App (Web + iOS), weltweit nutzbar, viele Crews gleichzeitig.
Keine Crew kann Daten einer anderen Crew lesen oder ändern. Kein Mitglied kann sich als ein anderes ausgeben.
Keine Geheimnisse (Passwörter, private Schlüssel, Service-Keys) im Repository oder im ausgelieferten Code.

## Bedrohungsmodell
| Angreifer | Ziel | Gegenmaßnahme |
|---|---|---|
| Fremder ohne Code | Crew-Daten lesen | Alle Daten nur über RPCs mit 256-Bit-Gerätetoken; Tabellen für `anon` komplett gesperrt (RLS ohne Policies + REVOKE) |
| Fremder | Einladungscodes erraten | 12 Zeichen (~59 Bit) + Ratenlimit pro IP auf Join/Link; Code rotierbar |
| Crew-Mitglied | Als Partner handeln (eigene Quest bestätigen, Shop für anderen einlösen) | Akteur wird serverseitig aus dem Token bestimmt, nie aus Client-Parametern |
| Crew-Mitglied | Andere Crews angreifen | Jede Abfrage ist auf die Crew des Tokens beschränkt |
| Beliebiger Client | Speicher/Kosten in die Höhe treiben | Größenlimits für alle Felder, Ratenlimits pro Spieler/Crew/IP, Bild ≤ 400 KB, Mengenlimits |
| Beliebiger Client | Push-Funktion als Proxy missbrauchen (SSRF) | Push-Endpunkte nur von bekannten Push-Diensten (Apple, Google, Mozilla, Microsoft) bzw. APNs-Hex-Token |
| Webseite/Inhalte | XSS über Namen, Titel, Orte | Alles wird escaped; Content-Security-Policy; keine fremden Skripte zur Laufzeit |
| Netzwerk | Mitlesen | Nur HTTPS |
| Verlorenes Gerät | Zugriff behalten | Konto auf anderem Gerät löschen / Crew verlassen; Tokens nur gehasht in der DB |

## Muss-Kriterien (prüfbar)
1. Keine alte RPC-Signatur mit `p_code`/`p_actor` existiert mehr.
2. `anon` kann keine Tabelle direkt lesen/schreiben.
3. Ein Token aus Crew A kann keine ID aus Crew B lesen oder ändern.
4. Spieler B kann keine Aktion ausführen, die nur Spieler A zusteht (bestätigen, Angebot löschen, Einlösung abhaken).
5. Join-/Link-Versuche sind pro IP begrenzt.
6. Ungültige Koordinaten, übergroße Texte, fremde Push-URLs werden abgelehnt.
7. Repo enthält keine privaten Schlüssel; VAPID-Private-Key und APNs-Key nur serverseitig.
8. Keine Laufzeit-Abhängigkeit von Google Fonts/CDNs (Bibliotheken und Schriften liegen im Repo).
9. Lasttest: viele Crews parallel ohne Fehler; `kq_state` bleibt bei großer DB schnell (Indizes).
10. Rechtstexte (Impressum, Datenschutz, Nutzungsbedingungen) in DE/EN erreichbar; Konto-Löschung in der App.

## Bekannte Grenzen
- Kartenkacheln (OpenFreeMap) und Ortssuche (Photon/Komoot) sind kostenlose Community-Dienste. Bei echtem Massenbetrieb: eigener Tile-Server oder bezahlter Anbieter (z. B. MapTiler, Stadia) und eigene Photon-Instanz.
- Supabase Free-Tarif: 500 MB DB, begrenzte Verbindungen. Für eine große Nutzerzahl ist der Pro-Tarif nötig; Beweisfotos sollten dann in Supabase Storage statt in der DB liegen.
