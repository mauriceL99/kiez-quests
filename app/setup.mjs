// Baut die iOS-App: kopiert die Web-App nach www, legt das Xcode-Projekt an und richtet es ein.
// Aufruf im Ordner app/:  npm install && npm run setup
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('..');
const www = path.resolve('www');
const run = (c) => { console.log('› ' + c); execSync(c, { stdio: 'inherit' }); };

// 0) Bibliotheken + Schriften aus node_modules nach ../vendor (lokal statt CDN)
const nm = (p) => path.resolve('node_modules', p);
const vendor = path.join(root, 'vendor');
fs.mkdirSync(path.join(vendor, 'fonts'), { recursive: true });
fs.copyFileSync(nm('maplibre-gl/dist/maplibre-gl.js'), path.join(vendor, 'maplibre-gl.js'));
fs.copyFileSync(nm('maplibre-gl/dist/maplibre-gl.css'), path.join(vendor, 'maplibre-gl.css'));
fs.copyFileSync(nm('maplibre-gl/LICENSE.txt'), path.join(vendor, 'maplibre-LICENSE.txt'));
fs.copyFileSync(nm('@supabase/supabase-js/dist/umd/supabase.js'), path.join(vendor, 'supabase.js'));
const fontFiles = [['anton', 'anton-latin-400-normal'], ['anton', 'anton-latin-ext-400-normal'],
  ...[400, 500, 600, 700].flatMap((w) => [['barlow', `barlow-latin-${w}-normal`], ['barlow', `barlow-latin-ext-${w}-normal`]]),
  ...[600, 700].flatMap((w) => [['barlow-condensed', `barlow-condensed-latin-${w}-normal`], ['barlow-condensed', `barlow-condensed-latin-ext-${w}-normal`]])];
for (const [pkg, f] of fontFiles) fs.copyFileSync(nm(`@fontsource/${pkg}/files/${f}.woff2`), path.join(vendor, 'fonts', `${f}.woff2`));
try { fs.copyFileSync(nm('@fontsource/anton/LICENSE'), path.join(vendor, 'fonts', 'OFL-LICENSE.txt')); } catch {}
console.log('vendor/ aktualisiert');
if (process.argv.includes('--vendor-only')) process.exit(0);

// 1) Web-Dateien kopieren (ohne Service Worker, den braucht die native App nicht)
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });
for (const f of ['index.html', 'style.css', 'app.js', 'config.js', 'loader.js', 'manifest.webmanifest']) fs.copyFileSync(path.join(root, f), path.join(www, f));
for (const d of ['icons', 'vendor', 'legal']) fs.cpSync(path.join(root, d), path.join(www, d), { recursive: true });
let html = fs.readFileSync(path.join(www, 'index.html'), 'utf8');
html = html.replace('<script src="loader.js', '<script src="capacitor.js"></script>\n<script src="loader.js');
// In der App gibt es keinen CDN-Fallback: nur lokale Skripte erlauben
html = html.replace(" https://unpkg.com https://cdn.jsdelivr.net;", ";").replace(" https://unpkg.com;", ";");
fs.writeFileSync(path.join(www, 'index.html'), html);

// 2) iOS-Projekt anlegen (einmalig)
if (!fs.existsSync('ios')) run('npx cap add ios --packagemanager SPM');
run('npx cap sync ios');

// 3) Info.plist: Texte für Standort, Kamera, Fotos
const plist = 'ios/App/App/Info.plist';
const setKey = (k, v) => {
  try { execSync(`/usr/libexec/PlistBuddy -c "Delete :${k}" "${plist}"`, { stdio: 'ignore' }); } catch {}
  execSync(`/usr/libexec/PlistBuddy -c "Add :${k} string ${v}" "${plist}"`);
};
setKey('NSLocationWhenInUseUsageDescription', 'Kiez Quests zeigt dir, wie weit eine Quest entfernt ist und ob du am Ziel bist.');
setKey('NSCameraUsageDescription', 'Für Beweisfotos deiner erledigten Quests.');
setKey('NSPhotoLibraryUsageDescription', 'Um ein Beweisfoto aus deiner Mediathek zu wählen.');
setKey('CFBundleDisplayName', 'Kiez Quests');

// 4) AppDelegate: Push-Token an Capacitor weiterreichen
const ad = 'ios/App/App/AppDelegate.swift';
let src = fs.readFileSync(ad, 'utf8');
if (!src.includes('capacitorDidRegisterForRemoteNotifications')) {
  const add = `
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }
`;
  const i = src.lastIndexOf('}');
  src = src.slice(0, i) + add + src.slice(i);
  fs.writeFileSync(ad, src);
}

// 5) Push-Berechtigung (Entitlements) anlegen und im Projekt eintragen
const ent = 'ios/App/App/App.entitlements';
fs.writeFileSync(ent, `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>aps-environment</key><string>development</string></dict></plist>
`);
const pbx = 'ios/App/App.xcodeproj/project.pbxproj';
let p = fs.readFileSync(pbx, 'utf8');
if (!p.includes('CODE_SIGN_ENTITLEMENTS')) {
  p = p.replace(/(PRODUCT_BUNDLE_IDENTIFIER = [^;]+;)/g, '$1\n\t\t\t\tCODE_SIGN_ENTITLEMENTS = App/App.entitlements;');
  fs.writeFileSync(pbx, p);
}

// 6) App-Icon
const iconDir = 'ios/App/App/Assets.xcassets/AppIcon.appiconset';
const target = fs.readdirSync(iconDir).find((f) => f.endsWith('.png'));
if (target) fs.copyFileSync('icon-1024.png', path.join(iconDir, target));

console.log('\nFertig. Jetzt: npm run open  (öffnet Xcode)');
