# Kiez Quests als iPhone-App

## 1. Projekt bauen (einmalig, ca. 3 Minuten)
```bash
git clone https://github.com/mauriceL99/kiez-quests.git
cd kiez-quests/app
npm install
npm run setup
npm run open
```
Xcode öffnet sich.

## 2. In Xcode
1. Links **App** anklicken → Tab **Signing & Capabilities**
2. **Team**: dein Apple-Entwicklerkonto wählen (Bundle ID `com.mauricel99.kiezquests` bleibt)
3. Prüfen, dass **Push Notifications** in der Liste steht (sonst `+ Capability` → Push Notifications)
4. iPhone per Kabel anschließen, oben als Ziel wählen, **▶︎ Run**

## 3. Push-Schlüssel (einmalig, damit Mitteilungen ankommen)
1. developer.apple.com → Certificates, IDs & Profiles → **Keys** → **+**
2. Name „Kiez Quests Push“, Häkchen bei **Apple Push Notifications service (APNs)** → Continue → Register
3. `.p8`-Datei herunterladen, **Key ID** und oben rechts deine **Team ID** notieren
4. In Supabase (Projekt Kiez-Quests) → Edge Functions → **Secrets** anlegen:
   - `APNS_KEY` = kompletter Inhalt der .p8-Datei
   - `APNS_KEY_ID` = Key ID
   - `APNS_TEAM_ID` = Team ID
   - `APNS_BUNDLE_ID` = `com.mauricel99.kiezquests`

## 4. TestFlight für euch beide
1. appstoreconnect.apple.com → Apps → **+** → Neue App, Bundle ID `com.mauricel99.kiezquests`
2. In Xcode: Ziel **Any iOS Device** → Menü **Product → Archive** → **Distribute App** → App Store Connect → Upload
3. In App Store Connect → TestFlight → **Interne Tester**: dich und Luise (Apple-ID-E-Mail) hinzufügen
4. Beide installieren die App über die TestFlight-App

## Updates
Nach Änderungen an der Web-App: `git pull && npm run sync`, dann in Xcode neu bauen bzw. archivieren.
