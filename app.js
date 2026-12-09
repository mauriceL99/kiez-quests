'use strict';
{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem('kq_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('kq_'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('kq_'+k)}catch(e){}}};
const ic=(n,c='')=>`<svg class="ic ${c}"><use href="#i-${n}"/></svg>`;
const km=(a,b)=>{const R=6371,t=Math.PI/180,dl=(b.lat-a.lat)*t,dn=(b.lng-a.lng)*t;const h=Math.sin(dl/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());const PN=NATIVE?window.Capacitor.Plugins.PushNotifications:null;
const standalone=NATIVE||window.navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;

/* ---------- Sprache ---------- */
let lang=LS.get('lang',null)||((navigator.language||'de').toLowerCase().startsWith('de')?'de':'en');
const L={
de:{eStorage:'Fotospeicher eurer Crew ist voll. Alte Quests im Archiv ausblenden oder 90 Tage warten.',obJoin:'Beitreten',obCreate:'Neue Crew',obLink:'Gerät verbinden',linkCodeL:'Gerätecode (8 Zeichen)',linkHelp:'Auf deinem anderen Gerät: Profil → „Weiteres Gerät verbinden“. Der Code gilt 10 Minuten.',obLinkBtn:'Gerät verbinden',
 age16:'Ab 16 Jahren',privacy:'Datenschutz',terms:'Nutzungsbedingungen',imprint:'Impressum',linkLen:'Der Gerätecode hat 8 Zeichen.',eRate:'Zu viele Versuche. Bitte warte etwas.',eLink:'Gerätecode ungültig oder abgelaufen.',eLoc:'Ungültiger Ort.',
 linkT:'Gerät verbinden',linkSub:'Öffne Kiez Quests auf dem neuen Gerät, wähle „Gerät verbinden“ und gib diesen Code ein.',linkValid:'Gilt 10 Minuten, nur einmal.',
 rotated:'Neuer Einladungscode erstellt. Der alte gilt nicht mehr.',kicked:'Mitglied entfernt.',deleted:'Konto und Daten gelöscht.',delSure1:'Wirklich alles löschen?',delSure2:'Endgültig löschen',
 secT:'Geräte & Sicherheit',linkDevice:'Weiteres Gerät verbinden',rotateInvite:'Einladungscode erneuern',kick:'Entfernen',deleteAcc:'Konto & Daten löschen',legal:'Rechtliches',secNote:'Jedes Gerät hat einen eigenen geheimen Schlüssel. Niemand kann sich mit dem Einladungscode als du ausgeben.',owner:'Crew-Chef',
 tabShop:'Shop',single:'Einmalig',recurring:'Wiederkehrend',chain:'Story',daily:'Täglich',weekly:'Wöchentlich',streak:n=>'Serie '+n,stopRepeat:'Wiederholung stoppen',repeatStopped:'Wiederholung gestoppt.',repeatInfo:'Nach jeder Bestätigung kommt die nächste automatisch, mit neuer Frist. Pünktlich erledigt verlängert die Serie.',
 chainTitle:'Name der Story',chainTitlePh:'z. B. Überraschungs-Date',chainInfo:'Stationen werden nacheinander freigeschaltet. Erst wenn eine bestätigt ist, kommt die nächste.',station:n=>'Station '+n,addStation:'Station hinzufügen',stationAdded:'Station hinzugefügt. Jetzt die nächste.',chainMin:'Eine Story braucht mindestens 2 Stationen.',sendChain:'Story verschicken',chapter:(a,b)=>'Kapitel '+a+'/'+b,storyDone:'Story abgeschlossen',locked:'gesperrt',
 balance:'Dein Guthaben',spendable:'Herzen zum Ausgeben',offeredBy:n=>'Angebote von '+n,noOffers:n=>n+' hat noch nichts angeboten. Stups an!',yourOffers:'Deine Angebote',yourOffersSub:'Was bekommt dein Partner, wenn er Herzen ausgibt?',addOffer:'Angebot hinzufügen',offerTitle:'Was bietest du an?',offerPh:'z. B. Massage',cost:'Preis in Herzen',buy:c=>'Einlösen für '+c,notEnough:'Nicht genug Herzen.',redeemed:'Eingelöst! Dein Partner bekommt Bescheid.',
 toFulfil:'Einzulösen von dir',mineOpen:'Deine offenen Einlösungen',fulfil:'Erledigt',fulfilled:'Als erledigt markiert.',waiting:'wartet',doneLbl:'erledigt',history:'Verlauf',suggestions:'Vorschläge',offerSaved:'Angebot gespeichert.',
 sugg:[['Massage',15,'heart'],['Ich koche',10,'food'],['Frühstück ans Bett',12,'coffee'],['Filmabend deiner Wahl',8,'star'],['Einmal nicht abwaschen',6,'recycle'],['Date-Abend geplant',20,'gift']],
 loading:'Lade …',pickTap:'Tippe auf einen Laden oder Ort',pickHome:'Tippe auf dein Zuhause',cancel:'Abbrechen',myLoc:'Mein Standort',mapStyle:'Kartenstil wechseln',styleGame:'Spielkarten-Look',styleNormal:'Normale Karte',
 tabMine:'Für mich',tabSent:'Gesendet',tabNew:'+ Quest',tabMe:'Profil',yourQuests:'Deine Quests',sentByYou:'Von dir verschickt',
 emptyMineT:'Alles ruhig',emptyMine:'Keine offenen Quests. Genieß es, solange es hält.',emptySentT:'Noch keine Missionen',emptySent:'Tipp auf „+ Quest“ oder direkt auf ein Symbol auf der Karte.',
 st_open:'Neu',st_accepted:'Unterwegs',st_done:'Prüfen',st_confirmed:'Erfüllt',st_declined:'Abgelehnt',
 newQuest:'Neue Quest',accept:'Annehmen',decline:'Ablehnen',route:'Route',reportDone:'Erledigt melden',withdraw:'Zurückziehen',del:'Löschen',sure:'Wirklich?',redo:'Nachbessern',again:'Nochmal',sendAgain:'Nochmal senden',
 confirm:h=>'Bestätigen +'+h,waitConfirm:n=>`Beweis ist raus. Warte auf Bestätigung von ${n}.`,redoAsked:'Nachbessern verlangt',
 toSelf:'an dich selbst',from:n=>'von '+n,to:n=>'an '+n,appreciate:n=>n+' wird das zu schätzen wissen',rewardFor:n=>'Belohnung für '+n,testSelf:'Test-Quest an dich selbst',
 away:d=>d+' entfernt',fromBase:d=>d+' von deiner Basis',proofLoading:'Beweisfoto lädt …',noPhoto:'Kein Foto gefunden.',
 now:'gerade eben',minAgo:m=>'vor '+m+' Min',hAgo:h=>'vor '+h+' Std',dlOver:'Frist abgelaufen',dlMin:m=>'noch '+m+' Min',dlH:h=>'noch '+h+' Std',dlUntil:d=>'bis '+d,
 newSub:'Vorlage wählen, Laden suchen oder direkt auf ein Symbol auf der Karte tippen.',title:'Titel',message:'Nachricht',msgPh:'Was genau? Wie dringend?',place:'Ort',remove:'Entfernen',
 searchPh:'Laden oder Adresse, z. B. Rossmann',pickOnMap:'Auf der Karte wählen',reward:'Belohnung',urgency:'Dringlichkeit',deadline:'Frist',
 dlNone:'Keine',dl1h:'1 Stunde',dl3h:'3 Stunden',dlEve:'Heute 22 Uhr',dlTom:'Morgen Abend',recipient:'Empfänger',meTest:'Mich selbst (Test)',inviteFirst:'Lade zuerst deinen Partner ein (Profil → Einladen).',sendQuest:'Quest verschicken',
 nothingFound:'Nichts gefunden. Versuch es mit Straße oder Viertel.',searchDown:'Suche gerade nicht erreichbar.',nearby:'in der Nähe',
 needTitle:'Gib der Quest einen Titel.',sentSelf:'Test-Quest an dich selbst verschickt.',sentTo:n=>'Quest an '+n+' verschickt.',
 crew:'Crew',you:'Du',done1:'Quest erfüllt',doneN:'Quests erfüllt',toNext:(n,l)=>` · noch ${n} bis „${l}“`,poke:'Anstupsen',poked:n=>n+' wurde angestupst (falls Mitteilungen an sind).',
 invite:'Einladen',inviteTxt:'Schick diesen Link. Wer ihn öffnet, wählt seinen Namen und ist dabei.',inviteMore:'Neues Gerät oder neues Crew-Mitglied? ',shareInv:'Einladung teilen',copyCode:'Code kopieren',
 notif:'Mitteilungen',pushOn:'Mitteilungen sind an. Du bekommst Bescheid bei neuen Quests, Beweisen und Bestätigungen.',pushRenew:'Auf diesem Gerät erneuern',
 pushIOS:'Auf dem iPhone gehen Mitteilungen nur, wenn die App auf dem Home-Bildschirm liegt: in Safari auf Teilen tippen, dann „Zum Home-Bildschirm“. Danach von dort öffnen und hier „Mitteilungen aktivieren“ tippen.',
 pushDenied:'Mitteilungen sind blockiert. Schalte sie in den iPhone-Einstellungen → Mitteilungen → Kiez Quests wieder ein.',pushNo:'Dieser Browser kann keine Mitteilungen empfangen.',
 pushAsk:'Lass dich benachrichtigen, wenn eine Quest reinkommt oder ein Beweis eingereicht wird.',pushEnable:'Mitteilungen aktivieren',pushNotAllowed:'Mitteilungen wurden nicht erlaubt.',pushOk:'Mitteilungen sind an.',pushFail:'Mitteilungen gingen nicht: ',
 location:'Standort',shareLoc:'Live-Standort für die Crew sichtbar',shareLocNote:'Nur solange die App offen ist. Ausschalten löscht deinen letzten Standort sofort.',
 baseSet:'Deine Basis ist gesetzt. Ohne GPS wird die Entfernung ab dort berechnet.',baseUnset:'Setz dein Zuhause als Basis. Ohne GPS wird die Entfernung ab dort berechnet.',basePick:'Basis auf Karte wählen',baseHere:'Hier ist meine Basis',baseDone:'Basis gesetzt.',
 playerName:'Dein Spielername',save:'Speichern',saved:'Gespeichert.',nameMissing:'Name fehlt.',language:'Sprache',archive:'Archiv',archiveEmpty:'Erfüllte und abgelehnte Quests landen hier.',
 archDone:h=>'Erfüllt +'+h+' Herzen',archDeclined:'Abgelehnt',forYou:'für dich',forN:n=>'für '+n,logout:'Auf diesem Gerät abmelden',credits:'Karte © OpenStreetMap-Mitwirkende, OpenFreeMap. Suche: Photon by Komoot.',
 proofT:'Mission erledigt?',proofSub:(t,n)=>`${t}. Schick ${n} einen Beweis.`,yourself:'dir',photo:'Foto aufnehmen oder wählen',comment:'Kommentar (optional)',commentPh:'Ist erledigt.',sendProof:'Beweis abschicken',shrinking:'Bild wird verkleinert …',badImg:'Das Bild ging nicht. Versuch ein anderes.',
 proofSent:'Beweis verschickt.',selfDone:'Erledigt. Jetzt unter „Für mich“ bestätigen.',passed:'Mission erfüllt',confirmedT:'Mission bestätigt',heartsFor:(h,n)=>`+${h} für ${n}`,heartsPlus:(h,t)=>`+${h} Herzen · ${t}`,withdrawn:'Quest zurückgezogen.',
 bNew:n=>'Neue Quest von '+n,bOnWay:n=>n+' ist unterwegs',bAccepted:'Quest angenommen',bProof:'Beweis eingereicht',bTap:'Tippen zum Prüfen',bDeclined:n=>n+' hat abgelehnt',bRedo:'Nachbessern',bWants:n=>n+' will noch was',bArrived:'Ziel erreicht',bArrivedTxt:'Erledigen und Beweisfoto schicken',
 hero:'Schickt euch gegenseitig Missionen durch eure Stadt. Erledigen, Beweisfoto schicken, Herzen kassieren.',haveCode:'Du hast einen Einladungscode?',joinCrew:'Crew beitreten',or:'oder',newCrewName:'Neue Crew gründen: dein Spielername',yourColor:'Deine Farbe',createCrew:'Neue Crew gründen',
 whoT:'Wer bist du?',whoSub:'Schon dabei? Dann tipp auf deinen Namen.',iam:n=>'Ich bin '+n,orNew:'oder neu dazukommen:',letsGo:"Los geht's",otherCode:'Anderen Code eingeben',namePh:'z. B. Luise',namePh2:'z. B. Maurice',
 crewReady:'Crew steht',crewReadySub:'Schick deinem Partner die Einladung. Wer den Link öffnet, ist in eurer Crew.',copy:'Kopieren',copied:'Kopiert.',copyFail:'Kopieren ging nicht.',codeCopied:'Code kopiert.',invCopied:'Einladung kopiert.',
 homeTip:'Tipp für euch beide: In Safari auf Teilen → „Zum Home-Bildschirm“. Dann läuft Kiez Quests wie eine App, mit Mitteilungen. Beim ersten Öffnen dort „Gerät verbinden“ wählen und den Code aus Profil → „Weiteres Gerät verbinden“ eingeben.',toMap:'Weiter zur Karte',
 inviteMsg:(l)=>`Ich hab Quests für dich. Tritt meiner Crew bei Kiez Quests bei: ${l}`,whoName:'Wie heißt du?',codeLen:'Der Code hat 12 Zeichen.',welcomeBack:n=>'Willkommen zurück, '+n+'!',welcome:n=>'Willkommen in der Crew, '+n+'!',
 eCrew:'Diesen Code gibt es nicht. Prüf die Schreibweise.',ePlayer:'Dein Spieler wurde nicht gefunden. Melde dich neu an.',eAction:'Das geht gerade nicht mehr, der Stand hat sich geändert.',eFull:'Die Crew ist voll.',eImg:'Das Foto ist zu groß. Versuch ein anderes.',eOffline:'Keine Verbindung. Versuch es gleich nochmal.',eGeneric:'Hat nicht geklappt. Versuch es nochmal.',
 crewGone:'Crew nicht gefunden. Gib den Code neu ein.',connT:'Verbindung hakt',conn:'Die Daten kommen gerade nicht durch. Es wird weiter versucht.',
 geoNo:'Standort wird hier nicht unterstützt.',geoBlocked:'Standort ist blockiert. Erlaube ihn in den iPhone-Einstellungen.',
 quickQuest:'Schnell-Quest hier',ownQuest:'Eigene Quest hier',marked:'Markierter Ort',place_:'Ort',
 levels:['Neuling','Späti-Stammgast','Kiez-Profi','Kiez-Legende','Held:in der Stadt','Endgegner der Herzen'],
 tpl:{coffee:['Bring mir Kaffee','Iced Americano bitte. Ich bin so müde.'],food:['Essen holen','Einmal mit alles, bitte.'],bottle:['Späti-Run','Was zu trinken und was Süßes.'],shirt:['Reinigung abholen','Bitteeeee'],box:['Paket abholen','Liegt hier für mich bereit.'],home:['Möbel aufbauen','Die Wohnung richtet sich nicht von allein ein.'],flower:['Blumen besorgen','Überrasch mich.'],gift:['Ich will ein Geschenk','Jetzt SOFORT.'],bag:['Einkauf erledigen','Liste schicke ich dir gleich.'],recycle:['Pfand wegbringen','Die Tüten stehen im Flur.'],star:['Eigene Quest',''],bread:['Brötchen holen','Frühstück wäre ein Traum.'],letter:['Brief einwerfen','Liegt auf dem Tisch.'],drug:['Drogerie-Run','Ich schick dir die Liste.']},
 kinds:{cafe:'Café',restaurant:'Restaurant',fast_food:'Imbiss',bar:'Bar',pub:'Kneipe',beer:'Kneipe',supermarket:'Supermarkt',convenience:'Späti / Kiosk',bakery:'Bäckerei',pharmacy:'Apotheke',chemist:'Drogerie',clothes:'Kleidung',clothing_store:'Kleidung',dry_cleaning:'Reinigung',laundry:'Wäscherei',florist:'Blumenladen',kiosk:'Kiosk',post:'Post',post_office:'Post',post_box:'Briefkasten',parcel_locker:'Packstation',shop:'Laden',grocery:'Lebensmittel',beverages:'Getränke',alcohol_shop:'Getränke',hairdresser:'Friseur',ice_cream:'Eisdiele',park:'Park',furniture:'Möbel',hardware:'Baumarkt',doityourself:'Baumarkt',books:'Bücher',electronics:'Elektronik',station:'Bahnhof',railway:'Bahnhof',bus:'Bushaltestelle',bus_stop:'Bushaltestelle',tram_stop:'Tramhaltestelle',subway:'U-Bahn',halt:'Haltestelle',ferry_terminal:'Fähre',platform:'Bahnsteig',parking:'Parkplatz',bicycle_parking:'Fahrradparkplatz',fuel:'Tankstelle',atm:'Geldautomat',bank:'Bank',cinema:'Kino',theatre:'Theater',nightclub:'Club',biergarten:'Biergarten',department_store:'Kaufhaus',mall:'Einkaufszentrum',butcher:'Fleischerei',greengrocer:'Obst & Gemüse',deli:'Feinkost',shoes:'Schuhe',cosmetics:'Kosmetik',mobile_phone:'Handyladen',optician:'Optiker',gift:'Geschenke',toys:'Spielzeug',pet:'Tierbedarf',bicycle:'Fahrradladen',school:'Schule',kindergarten:'Kita',college:'Hochschule',hospital:'Krankenhaus',doctors:'Arztpraxis',dentist:'Zahnarzt',playground:'Spielplatz',place_of_worship:'Gotteshaus',town_hall:'Rathaus',library:'Bibliothek',museum:'Museum',attraction:'Sehenswürdigkeit',hotel:'Hotel',police:'Polizei',fire_station:'Feuerwehr',toilets:'Toilette',drinking_water:'Trinkbrunnen',primary:'Straße',secondary:'Straße',tertiary:'Straße',residential:'Straße',house:'Adresse'}},
en:{eStorage:'Your crew’s photo storage is full. Hide old quests in the archive or wait 90 days.',obJoin:'Join',obCreate:'New crew',obLink:'Link device',linkCodeL:'Device code (8 characters)',linkHelp:'On your other device: Profile → “Link another device”. The code is valid for 10 minutes.',obLinkBtn:'Link device',
 age16:'16+ only',privacy:'Privacy',terms:'Terms',imprint:'Imprint',linkLen:'The device code has 8 characters.',eRate:'Too many attempts. Please wait a bit.',eLink:'Device code invalid or expired.',eLoc:'Invalid location.',
 linkT:'Link device',linkSub:'Open Kiez Quests on the new device, choose “Link device” and enter this code.',linkValid:'Valid for 10 minutes, single use.',
 rotated:'New invite code created. The old one no longer works.',kicked:'Member removed.',deleted:'Account and data deleted.',delSure1:'Really delete everything?',delSure2:'Delete permanently',
 secT:'Devices & security',linkDevice:'Link another device',rotateInvite:'Renew invite code',kick:'Remove',deleteAcc:'Delete account & data',legal:'Legal',secNote:'Every device has its own secret key. Nobody can pose as you using the invite code.',owner:'Crew boss',
 tabShop:'Shop',single:'One-off',recurring:'Recurring',chain:'Story',daily:'Daily',weekly:'Weekly',streak:n=>'Streak '+n,stopRepeat:'Stop repeating',repeatStopped:'Repeat stopped.',repeatInfo:'After every confirmation the next one arrives automatically with a new deadline. On time keeps the streak going.',
 chainTitle:'Story name',chainTitlePh:'e.g. Surprise date',chainInfo:'Stations unlock one after another. The next one only appears once the previous one is confirmed.',station:n=>'Station '+n,addStation:'Add station',stationAdded:'Station added. Now the next one.',chainMin:'A story needs at least 2 stations.',sendChain:'Send story',chapter:(a,b)=>'Chapter '+a+'/'+b,storyDone:'Story complete',locked:'locked',
 balance:'Your balance',spendable:'hearts to spend',offeredBy:n=>'Offers from '+n,noOffers:n=>n+' hasn’t offered anything yet. Poke them!',yourOffers:'Your offers',yourOffersSub:'What does your partner get for spending hearts?',addOffer:'Add offer',offerTitle:'What do you offer?',offerPh:'e.g. Massage',cost:'Price in hearts',buy:c=>'Redeem for '+c,notEnough:'Not enough hearts.',redeemed:'Redeemed! Your partner has been notified.',
 toFulfil:'For you to deliver',mineOpen:'Your open redemptions',fulfil:'Done',fulfilled:'Marked as done.',waiting:'waiting',doneLbl:'done',history:'History',suggestions:'Suggestions',offerSaved:'Offer saved.',
 sugg:[['Massage',15,'heart'],['I cook dinner',10,'food'],['Breakfast in bed',12,'coffee'],['Movie night, your pick',8,'star'],['A night off dishes',6,'recycle'],['Date night, planned by me',20,'gift']],
 loading:'Loading …',pickTap:'Tap a shop or place',pickHome:'Tap your home',cancel:'Cancel',myLoc:'My location',mapStyle:'Change map style',styleGame:'Game map look',styleNormal:'Normal map',
 tabMine:'For me',tabSent:'Sent',tabNew:'+ Quest',tabMe:'Profile',yourQuests:'Your quests',sentByYou:'Sent by you',
 emptyMineT:'All quiet',emptyMine:'No open quests. Enjoy it while it lasts.',emptySentT:'No missions yet',emptySent:'Tap “+ Quest” or tap a symbol on the map.',
 st_open:'New',st_accepted:'On it',st_done:'Check',st_confirmed:'Passed',st_declined:'Declined',
 newQuest:'New quest',accept:'Accept',decline:'Decline',route:'Route',reportDone:'Report done',withdraw:'Withdraw',del:'Delete',sure:'Sure?',redo:'Redo',again:'Again',sendAgain:'Send again',
 confirm:h=>'Confirm +'+h,waitConfirm:n=>`Proof sent. Waiting for ${n} to confirm.`,redoAsked:'Redo requested',
 toSelf:'to yourself',from:n=>'from '+n,to:n=>'to '+n,appreciate:n=>n+' will appreciate this',rewardFor:n=>'Reward for '+n,testSelf:'Test quest to yourself',
 away:d=>d+' away',fromBase:d=>d+' from your base',proofLoading:'Loading proof photo …',noPhoto:'No photo found.',
 now:'just now',minAgo:m=>m+' min ago',hAgo:h=>h+' h ago',dlOver:'Deadline passed',dlMin:m=>m+' min left',dlH:h=>h+' h left',dlUntil:d=>'until '+d,
 newSub:'Pick a template, search a shop or tap a symbol on the map.',title:'Title',message:'Message',msgPh:'What exactly? How urgent?',place:'Place',remove:'Remove',
 searchPh:'Shop or address, e.g. Starbucks',pickOnMap:'Pick on map',reward:'Reward',urgency:'Urgency',deadline:'Deadline',
 dlNone:'None',dl1h:'1 hour',dl3h:'3 hours',dlEve:'Tonight 10 pm',dlTom:'Tomorrow night',recipient:'Recipient',meTest:'Myself (test)',inviteFirst:'Invite your partner first (Profile → Invite).',sendQuest:'Send quest',
 nothingFound:'Nothing found. Try a street or neighbourhood.',searchDown:'Search is unavailable right now.',nearby:'nearby',
 needTitle:'Give the quest a title.',sentSelf:'Test quest sent to yourself.',sentTo:n=>'Quest sent to '+n+'.',
 crew:'Crew',you:'You',done1:'quest passed',doneN:'quests passed',toNext:(n,l)=>` · ${n} to “${l}”`,poke:'Poke',poked:n=>n+' was poked (if notifications are on).',
 invite:'Invite',inviteTxt:'Send this link. Whoever opens it picks a name and joins.',inviteMore:'New device or new crew member? ',shareInv:'Share invite',copyCode:'Copy code',
 notif:'Notifications',pushOn:'Notifications are on. You’ll hear about new quests, proofs and confirmations.',pushRenew:'Renew on this device',
 pushIOS:'On iPhone, notifications only work when the app is on your Home Screen: in Safari tap Share, then “Add to Home Screen”. Open it from there and tap “Enable notifications” here.',
 pushDenied:'Notifications are blocked. Turn them back on in iPhone Settings → Notifications → Kiez Quests.',pushNo:'This browser can’t receive notifications.',
 pushAsk:'Get notified when a quest comes in or a proof is submitted.',pushEnable:'Enable notifications',pushNotAllowed:'Notifications weren’t allowed.',pushOk:'Notifications are on.',pushFail:'Notifications failed: ',
 location:'Location',shareLoc:'Show my live location to the crew',shareLocNote:'Only while the app is open. Turning it off deletes your last location right away.',
 baseSet:'Your base is set. Without GPS, distances are measured from there.',baseUnset:'Set your home as base. Without GPS, distances are measured from there.',basePick:'Pick base on map',baseHere:'My base is here',baseDone:'Base set.',
 playerName:'Your player name',save:'Save',saved:'Saved.',nameMissing:'Name missing.',language:'Language',archive:'Archive',archiveEmpty:'Passed and declined quests end up here.',
 archDone:h=>'Passed +'+h+' hearts',archDeclined:'Declined',forYou:'for you',forN:n=>'for '+n,logout:'Sign out on this device',credits:'Map © OpenStreetMap contributors, OpenFreeMap. Search: Photon by Komoot.',
 proofT:'Mission done?',proofSub:(t,n)=>`${t}. Send ${n} some proof.`,yourself:'yourself',photo:'Take or choose a photo',comment:'Comment (optional)',commentPh:'All done.',sendProof:'Send proof',shrinking:'Shrinking image …',badImg:'That image didn’t work. Try another one.',
 proofSent:'Proof sent.',selfDone:'Done. Now confirm it under “For me”.',passed:'Mission passed',confirmedT:'Mission confirmed',heartsFor:(h,n)=>`+${h} for ${n}`,heartsPlus:(h,t)=>`+${h} hearts · ${t}`,withdrawn:'Quest withdrawn.',
 bNew:n=>'New quest from '+n,bOnWay:n=>n+' is on it',bAccepted:'Quest accepted',bProof:'Proof submitted',bTap:'Tap to check',bDeclined:n=>n+' declined',bRedo:'Needs a redo',bWants:n=>n+' wants more',bArrived:'You’ve arrived',bArrivedTxt:'Finish it and send a proof photo',
 hero:'Send each other missions around your city. Get them done, send a proof photo, collect hearts.',haveCode:'Got an invite code?',joinCrew:'Join crew',or:'or',newCrewName:'Start a new crew: your player name',yourColor:'Your colour',createCrew:'Start new crew',
 whoT:'Who are you?',whoSub:'Already in? Tap your name.',iam:n=>'I’m '+n,orNew:'or join as someone new:',letsGo:'Let’s go',otherCode:'Enter another code',namePh:'e.g. Luise',namePh2:'e.g. Maurice',
 crewReady:'Crew is set',crewReadySub:'Send your partner the invite. Whoever opens the link joins your crew.',copy:'Copy',copied:'Copied.',copyFail:'Couldn’t copy.',codeCopied:'Code copied.',invCopied:'Invite copied.',
 homeTip:'Tip for both of you: in Safari tap Share → “Add to Home Screen”. Kiez Quests then runs like an app, with notifications. On first launch there choose “Link device” and enter the code from Profile → “Link another device”.',toMap:'Go to map',
 inviteMsg:(l)=>`I’ve got quests for you. Join my crew on Kiez Quests: ${l}`,whoName:'What’s your name?',codeLen:'The code has 12 characters.',welcomeBack:n=>'Welcome back, '+n+'!',welcome:n=>'Welcome to the crew, '+n+'!',
 eCrew:'That code doesn’t exist. Check the spelling.',ePlayer:'Your player wasn’t found. Please sign in again.',eAction:'That’s no longer possible, things have changed.',eFull:'The crew is full.',eImg:'That photo is too large. Try another one.',eOffline:'No connection. Try again in a moment.',eGeneric:'That didn’t work. Please try again.',
 crewGone:'Crew not found. Enter the code again.',connT:'Connection trouble',conn:'Data isn’t coming through right now. Still trying.',
 geoNo:'Location isn’t supported here.',geoBlocked:'Location is blocked. Allow it in your iPhone settings.',
 quickQuest:'Quick quest here',ownQuest:'Custom quest here',marked:'Marked place',place_:'Place',
 levels:['Rookie','Corner-shop regular','Street pro','Local legend','City hero','Final boss of hearts'],
 tpl:{coffee:['Bring me coffee','Iced americano please. I’m so sleepy.'],food:['Food run','Surprise me.'],bottle:['Corner-shop run','Something to drink and something sweet.'],shirt:['Pick up dry cleaning','Pleaseeeee'],box:['Pick up a parcel','It’s waiting for me here.'],home:['Build furniture','This apartment isn’t going to furnish itself.'],flower:['Get flowers','Surprise me.'],gift:['I want a gift','Right NOW.'],bag:['Do the groceries','I’ll send you the list.'],recycle:['Return the bottles','The bags are in the hallway.'],star:['Custom quest',''],bread:['Get fresh rolls','Breakfast would be a dream.'],letter:['Post a letter','It’s on the table.'],drug:['Drugstore run','I’ll send you the list.']},
 kinds:{cafe:'Café',restaurant:'Restaurant',fast_food:'Fast food',bar:'Bar',pub:'Pub',beer:'Pub',supermarket:'Supermarket',convenience:'Corner shop',bakery:'Bakery',pharmacy:'Pharmacy',chemist:'Drugstore',clothes:'Clothes',clothing_store:'Clothes',dry_cleaning:'Dry cleaning',laundry:'Laundry',florist:'Florist',kiosk:'Kiosk',post:'Post office',post_office:'Post office',post_box:'Post box',parcel_locker:'Parcel locker',shop:'Shop',grocery:'Grocery',beverages:'Drinks',alcohol_shop:'Drinks',hairdresser:'Hairdresser',ice_cream:'Ice cream',park:'Park',furniture:'Furniture',hardware:'Hardware',doityourself:'DIY store',books:'Books',electronics:'Electronics',station:'Station',railway:'Station',bus:'Bus stop',bus_stop:'Bus stop',tram_stop:'Tram stop',subway:'Subway',halt:'Stop',ferry_terminal:'Ferry',platform:'Platform',parking:'Parking',bicycle_parking:'Bike parking',fuel:'Petrol station',atm:'ATM',bank:'Bank',cinema:'Cinema',theatre:'Theatre',nightclub:'Club',biergarten:'Beer garden',department_store:'Department store',mall:'Mall',butcher:'Butcher',greengrocer:'Greengrocer',deli:'Deli',shoes:'Shoes',cosmetics:'Cosmetics',mobile_phone:'Phone shop',optician:'Optician',gift:'Gifts',toys:'Toys',pet:'Pet shop',bicycle:'Bike shop',school:'School',kindergarten:'Kindergarten',college:'College',hospital:'Hospital',doctors:'Doctor',dentist:'Dentist',playground:'Playground',place_of_worship:'Place of worship',town_hall:'Town hall',library:'Library',museum:'Museum',attraction:'Attraction',hotel:'Hotel',police:'Police',fire_station:'Fire station',toilets:'Toilets',drinking_water:'Drinking water',primary:'Street',secondary:'Street',tertiary:'Street',residential:'Street',house:'Address'}}};
const t=(k,...a)=>{const v=L[lang][k]??L.de[k]??k;return typeof v==='function'?v(...a):v};
const loc=()=>lang==='de'?'de-DE':'en-GB';
const fmtKm=d=>d<1?Math.round(d*100)*10+' m':d.toLocaleString(loc(),{maximumFractionDigits:1})+' km';
const kindDe=k=>L[lang].kinds[k]||(k?String(k).replace(/_/g,' '):t('place_'));

/* ---------- Konstanten ---------- */
const ICONS=['coffee','food','bottle','shirt','box','home','flower','gift','bag','recycle','star'];
const TPL=[['coffee','coffee',2],['food','food',2],['bottle','bottle',1],['shirt','shirt',2],['box','box',2],['home','home',4],['flower','flower',3],['gift','gift',3],['bag','bag',2],['recycle','recycle',1],['star','star',2]];
const QUICK={bread:['food',2],letter:['box',1],drug:['bag',2]};
const tplTitle=k=>L[lang].tpl[k][0],tplNote=k=>L[lang].tpl[k][1];
const COLORS=['#f5a3c7','#4fe3c1','#ffcf4a','#7fb8ff'];
const LEVELS=[0,8,20,40,75,120];
const DEFAULT_VIEW={lat:52.507,lng:13.405,z:13};

/* ---------- Zustand ---------- */
const sb=supabase.createClient(KQ.url,KQ.key,{auth:{persistSession:false,autoRefreshToken:false}});
let token=LS.get('token',null),code=null,me=LS.get('pid',null),chan=null,owner=null;
const S={players:{},quests:{},rewards:[],redemptions:[]};
let ready=false,tab=LS.get('tab','mine'),sel=null,pick=null,draft=null,busy=false,pos=null,lastLocSent=null,channel=null,loadSeq=0;
let firstLoad=!LS.get('init_'+me,false);
let notified=new Set(LS.get('notified',[]));const shown=new Set();const arrived=new Set();

const meP=()=>S.players[me]||null;
const nick=id=>S.players[id]?.nick||'?';
const color=id=>{const c=S.players[id]?.color;return COLORS.includes(c)?c:COLORS[0]};
const letter=id=>(nick(id).trim()[0]||'?').toUpperCase();
const others=()=>Object.values(S.players).filter(p=>p.id!==me);
const qs=()=>Object.values(S.quests);
const earned=id=>+S.players[id]?.earned||0;const balance=id=>earned(id)-(+S.players[id]?.spent||0);
const level=h=>{let i=0;LEVELS.forEach((l,j)=>{if(h>=l)i=j});return{i,name:t('levels')[i],next:LEVELS[i+1]??null,cur:LEVELS[i]}};
const safeIcon=k=>ICONS.includes(k)?k:'star';
const num=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v||0)));
const ts=v=>v?Date.parse(v):0;
const validPlace=p=>p&&isFinite(+p.lat)&&isFinite(+p.lng);
const fmtCode=c=>String(c||'').replace(/(.{4})(?=.)/g,'$1-');

/* ---------- Backend ---------- */
async function rpc(fn,args){const{data,error}=await sb.rpc(fn,args);if(error)throw error;return data}
function errMsg(e){const m=(e&&(e.message||e.details))||'';
 if(m.includes('crew_not_found'))return t('eCrew');if(m.includes('player_not_found'))return t('ePlayer');if(m.includes('action_not_allowed'))return t('eAction');
 if(m.includes('crew_full'))return t('eFull');if(m.includes('rate_limited'))return t('eRate');if(m.includes('link_invalid'))return t('eLink');if(m.includes('invalid_location'))return t('eLoc');if(m==='auth')return t('ePlayer');if(m.includes('not_enough'))return t('notEnough');if(m.includes('chain_steps'))return t('chainMin');if(m.includes('image_invalid'))return t('eImg');if(m.includes('storage_full'))return t('eStorage');if(!navigator.onLine)return t('eOffline');return t('eGeneric')}
async function act(fn){if(busy)return;busy=true;try{await fn()}catch(e){console.warn(e);toast(errMsg(e));if(String(e?.message).includes('action_not_allowed'))load()}finally{busy=false;render()}}
async function load(){if(!token)return;const seq=++loadSeq;
 try{const d=await rpc('kq_state',{p_token:token});if(seq!==loadSeq)return;
  if(d.me!==me){me=d.me;LS.set('pid',me);firstLoad=!LS.get('init_'+me,false)}code=d.code;owner=d.owner;if(d.chan!==chan){chan=d.chan;connect()}
  const P={};(d.players||[]).forEach(p=>P[p.id]=p);S.players=P;
  const Q={};(d.quests||[]).forEach(q=>Q[q.id]=q);S.quests=Q;S.rewards=d.rewards||[];S.redemptions=d.redemptions||[];
  ready=true;afterData()}
 catch(e){console.warn(e);const m=String(e?.message||'');if(m==='auth'||m.includes('crew_not_found')){logout(true);toast(t('crewGone'))}else if(!ready){$('#view').innerHTML=`<div class="empty"><b>${t('connT')}</b>${t('conn')}</div>`}}}
function sync(){load();try{channel&&channel.send({type:'broadcast',event:'sync',payload:{}})}catch(e){}}
function connect(){if(channel)try{sb.removeChannel(channel)}catch(e){}if(!chan)return;
 channel=sb.channel('kq-'+chan,{config:{broadcast:{self:false}}});channel.on('broadcast',{event:'sync'},()=>load()).subscribe()}

/* ---------- UI-Helfer ---------- */
let tt;function toast(m){const el=$('#toast');el.textContent=m;el.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('on'),3400)}
function openSheet(h,lock){$('#sheet').innerHTML=h;$('#sheetbg').classList.add('on');$('#sheetbg').dataset.lock=lock?'1':''}
function closeSheet(){$('#sheetbg').classList.remove('on')}
const sheetOpen=()=>$('#sheetbg').classList.contains('on');
function rel(x){const d=(Date.now()-x)/6e4;if(d<1)return t('now');if(d<60)return t('minAgo',Math.round(d));if(d<1440)return t('hAgo',Math.round(d/60));return new Date(x).toLocaleDateString(loc(),{day:'numeric',month:'short'})}
function dl(x){const m=(x-Date.now())/6e4;if(m<0)return[t('dlOver'),1];if(m<60)return[t('dlMin',Math.max(1,Math.round(m))),m<20];if(m<1440)return[t('dlH',Math.round(m/60)),0];return[t('dlUntil',new Date(x).toLocaleDateString(loc(),{weekday:'short',day:'numeric',month:'short'})),0]}
function route(p){if(!validPlace(p))return'';const n=p.name?'&q='+encodeURIComponent(p.name):'';return`https://maps.apple.com/?daddr=${+p.lat},${+p.lng}${n}&dirflg=w`}
function distTxt(q){const p=q.place;if(!validPlace(p))return'';if(pos)return t('away',fmtKm(km(pos,p)));const b=meP()?.base;if(validPlace(b))return t('fromBase',fmtKm(km(b,p)));return''}

/* ---------- Einklappbare Liste (Handy) ---------- */
const mobile=()=>innerWidth<900;
function setCol(c){if(!mobile())c=false;const a=$('#app');if(a.classList.contains('col')===c)return;a.classList.toggle('col',c);setTimeout(()=>map.resize(),320)}
$('#grab').onclick=()=>setCol(!$('#app').classList.contains('col'));
{let y0=null;const zone=$('#panelhead');zone.addEventListener('touchstart',e=>{y0=e.touches[0].clientY},{passive:true});
 zone.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;y0=null;if(dy>40)setCol(true);else if(dy<-40)setCol(false)},{passive:true})}

/* ---------- Karte ---------- */
let gta=LS.get('gta',true);let poiLayers=[];
const v0=LS.get('view',DEFAULT_VIEW);
const map=new maplibregl.Map({container:'map',style:KQ.style,center:[v0.lng,v0.lat],zoom:v0.z,attributionControl:{compact:true},pitchWithRotate:false,dragRotate:false});
map.touchZoomRotate.disableRotation();
map.on('moveend',()=>{const c=map.getCenter();LS.set('view',{lat:+c.lat.toFixed(5),lng:+c.lng.toFixed(5),z:+map.getZoom().toFixed(2)})});
map.on('dragstart',e=>{if(e.originalEvent)setCol(true)});
map.on('zoomstart',e=>{if(e.originalEvent)setCol(true)});
function findPoiLayers(){const st=map.getStyle();if(st)poiLayers=st.layers.filter(l=>l['source-layer']==='poi'&&l.type==='symbol').map(l=>l.id)}
function restyle(){const st=map.getStyle();if(!st)return;findPoiLayers();
 if(!gta)return;
 const set=(id,p,v)=>{try{map.setPaintProperty(id,p,v)}catch(e){}};
 for(const l of st.layers){const id=l.id,sl=l['source-layer']||'';
  if(l.type==='background')set(id,'background-color','#c6cef0');
  else if(l.type==='fill'){
   if(sl==='water'||/water/.test(id))set(id,'fill-color','#8fd0ee');
   else if(sl==='park'||/park|grass|wood|forest|scrub|wetland|cemetery|pitch|garden|meadow/.test(id))set(id,'fill-color','#8ccf8c');
   else if(sl==='building'||/building/.test(id)){set(id,'fill-color','#8d9bd6');set(id,'fill-outline-color','#7684c8')}
   else if(sl==='landuse'||sl==='landcover')set(id,'fill-color','#bcc6ee');
   else if(/aeroway/.test(id))set(id,'fill-color','#b3bde8')}
  else if(l.type==='fill-extrusion')set(id,'fill-extrusion-color','#8d9bd6');
  else if(l.type==='line'){
   if(sl==='waterway'||/water|river|canal|stream/.test(id))set(id,'line-color','#8fd0ee');
   else if(sl==='transportation'||/road|highway|street|bridge|tunnel|path|motorway|trunk|primary|secondary|tertiary|minor|service|link/.test(id)){
    if(/rail|transit/.test(id))set(id,'line-color','#5a63a8');else set(id,'line-color',/casing|outline/.test(id)?'#a7b2e6':'#f4f6ff')}
   else if(sl==='boundary')set(id,'line-color','#6b74b8')}
  else if(l.type==='symbol'&&(sl==='place'||sl==='transportation_name'||sl==='water_name')){set(id,'text-color','#232857');set(id,'text-halo-color','#d6dcf6')}
 }
 if(lang==='en')for(const l of st.layers){if(l.type==='symbol'&&l.layout&&l.layout['text-field']){try{map.setLayoutProperty(l.id,'text-field',['coalesce',['get','name:en'],['get','name_en'],['get','name']])}catch(e){}}}}
map.on('style.load',()=>{restyle();renderMarkers()});
map.on('styledata',()=>{if(!poiLayers.length)findPoiLayers()});
$('#styleBtn').onclick=()=>{gta=!gta;LS.set('gta',gta);map.setStyle(KQ.style,{diff:false});toast(gta?t('styleGame'):t('styleNormal'))};
map.on('mousemove',e=>{if(!poiLayers.length)return;const f=map.queryRenderedFeatures(e.point,{layers:poiLayers});map.getCanvas().style.cursor=pick?'crosshair':f.length?'pointer':''});
function poiAt(pt){if(!poiLayers.length)return null;const fs=map.queryRenderedFeatures([[pt.x-16,pt.y-16],[pt.x+16,pt.y+16]],{layers:poiLayers});if(!fs.length)return null;
 let best=null,bd=1e9;for(const f of fs){if(f.geometry.type!=='Point')continue;const p=map.project(f.geometry.coordinates),d=(p.x-pt.x)**2+(p.y-pt.y)**2;if(d<bd){bd=d;best=f}}return best}
function poiPlace(f){const [lng,lat]=f.geometry.coordinates,p=f.properties||{};const kind=p.subclass||p.class||'';const nm=(lang==='en'&&(p['name:en']||p.name_en))||p.name;return{name:nm||kindDe(kind),addr:'',lat:+lat.toFixed(6),lng:+lng.toFixed(6),kind}}
map.on('click',e=>{const f=poiAt(e.point);
 if(pick){const cb=pick.cb;stopPick();const place=f?poiPlace(f):{name:t('marked'),addr:'',lat:+e.lngLat.lat.toFixed(6),lng:+e.lngLat.lng.toFixed(6)};
  cb(place);reverse(place).then(()=>cb(place,true));return}
 if(f){poiPopup(poiPlace(f));return}
 if(sel){sel=null;render()}});
function quickFor(k){k=String(k||'');
 if(/cafe|coffee/.test(k))return['coffee'];if(/bakery/.test(k))return['bread','coffee'];
 if(/fast_food|restaurant|food|ice_cream|pizza/.test(k))return['food'];
 if(/supermarket|grocery|convenience|kiosk|alcohol|beverages|greengrocer|butcher|deli/.test(k))return['bag','bottle'];
 if(/post|parcel|letter/.test(k))return['box','letter'];if(/laundry|dry_clean/.test(k))return['shirt'];
 if(/florist|garden/.test(k))return['flower'];if(/pharmacy|chemist|drugstore|cosmetics/.test(k))return['drug'];
 if(/furniture|hardware|doityourself/.test(k))return['home'];if(/gift|toys|books|shoes|cloth|mall|department/.test(k))return['gift','bag'];
 if(/bar|pub|beer|biergarten|nightclub/.test(k))return['bottle'];return[]}
let popup=null;
function poiPopup(place){if(popup)popup.remove();
 const quick=quickFor(place.kind);const d=pos?t('away',fmtKm(km(pos,place))):'';
 const el=document.createElement('div');el.className='pp';
 el.innerHTML=`<b>${esc(place.name)}</b><small>${esc(kindDe(place.kind))}${d?' · '+esc(d):''}</small><small class="pa"></small>
 <div class="qk">${quick.map(k=>`<button class="pill" data-qk="${k}">${ic(QUICK[k]?QUICK[k][0]:k)}${esc(tplTitle(k))}</button>`).join('')}</div>
 <div class="acts" style="margin-top:8px"><button class="btn pri" data-qk="star">${ic('plus')}${t('ownQuest')}</button><a class="btn" href="${esc(route(place))}" target="_blank" rel="noopener">${ic('route')}${t('route')}</a></div>`;
 popup=new maplibregl.Popup({offset:14,maxWidth:'290px',focusAfterOpen:false}).setLngLat([place.lng,place.lat]).setDOMContent(el).addTo(map);
 reverse(place).then(()=>{const a=el.querySelector('.pa');if(a)a.textContent=place.addr});
 el.addEventListener('click',ev=>{const b=ev.target.closest('[data-qk]');if(!b)return;const k=b.dataset.qk;popup.remove();
  const icon=QUICK[k]?QUICK[k][0]:k,hearts=QUICK[k]?QUICK[k][1]:(TPL.find(x=>x[0]===k)||[,,2])[2];
  startNew({place,icon,title:k==='star'?'':tplTitle(k),note:tplNote(k),hearts});setCol(false);if(k==='star')setTimeout(()=>$('#ft')?.focus(),350)})}
async function reverse(place){try{const r=await fetch(`https://photon.komoot.io/reverse?lat=${place.lat}&lon=${place.lng}&lang=${lang}&limit=1`);const j=await r.json();const p=j.features?.[0]?.properties;if(!p)return;const st=[p.street,p.housenumber].filter(Boolean).join(' ');place.addr=[st,p.district||p.locality||p.city].filter(Boolean).join(', ');if(place.name===t('marked')&&(p.name||st))place.name=p.name||st}catch(e){}}

const markers=new Map();
function mkEl(cls,html){const el=document.createElement('div');el.className=cls;el.innerHTML=html;return el}
function setMarker(key,lnglat,make,update,anchor='bottom'){let m=markers.get(key);if(!m){const el=make();m=new maplibregl.Marker({element:el,anchor}).setLngLat(lnglat).addTo(map);markers.set(key,m)}else m.setLngLat(lnglat);update&&update(m.getElement());m._keep=true}
function pinColor(q){return q.status==='accepted'?'#4fe3c1':q.status==='done'?'#ffcf4a':'#ff5fa2'}
function renderMarkers(){markers.forEach(m=>m._keep=false);
 active().filter(q=>validPlace(q.place)).forEach(q=>setMarker('q'+q.id,[+q.place.lng,+q.place.lat],()=>{const el=mkEl('mk','<div class="b"></div><i class="d"></i>');el.addEventListener('click',ev=>{ev.stopPropagation();select(q.id,false)});return el},el=>{el.style.setProperty('--c',pinColor(q));el.classList.toggle('on',q.id===sel);const k=safeIcon(q.icon);if(el.dataset.k!==k){el.dataset.k=k;el.querySelector('.b').innerHTML=ic(k)}}));
 const b=meP()?.base;if(validPlace(b))setMarker('base',[b.lng,b.lat],()=>mkEl('basemk',ic('home')),null,'center');
 others().filter(p=>p.share_loc&&validPlace(p.loc)&&Date.now()-(+p.loc.at||0)<36e5).forEach(p=>setMarker('p'+p.id,[p.loc.lng,p.loc.lat],()=>mkEl('blip',''),el=>{el.style.background=color(p.id);el.textContent=letter(p.id);el.title=nick(p.id)+' · '+rel(+p.loc.at)},'center'));
 if(pos)setMarker('me',[pos.lng,pos.lat],()=>mkEl('me',''),null,'center');
 markers.forEach((m,k)=>{if(!m._keep){m.remove();markers.delete(k)}})}
function startPick(txt,cb){pick={cb};$('#picktxt').textContent=txt;$('#pick').classList.add('on');$('#mapcard').classList.remove('on');setCol(true)}
function stopPick(){pick=null;$('#pick').classList.remove('on');renderMapcard()}
$('#pickx').onclick=()=>{stopPick();setCol(false)};

/* ---------- Standort ---------- */
let watchId=null;
function startGeo(fly){if(!('geolocation' in navigator)){toast(t('geoNo'));return}
 if(watchId!==null){if(pos&&fly)map.flyTo({center:[pos.lng,pos.lat],zoom:Math.max(map.getZoom(),15)});return}
 watchId=navigator.geolocation.watchPosition(p=>{const first=!pos;pos={lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy};LS.set('geo',true);$('#locate').classList.add('on');
  if(first&&(fly||!LS.get('view',null)))map.flyTo({center:[pos.lng,pos.lat],zoom:15});renderMarkers();shareLoc();checkArrival();if(first&&ready)render()},
  e=>{watchId=null;$('#locate').classList.remove('on');if(e.code===1){LS.set('geo',false);toast(t('geoBlocked'))}},{enableHighAccuracy:true,maximumAge:15000,timeout:20000})}
$('#locate').onclick=()=>startGeo(true);
function shareLoc(){const p=meP();if(!p||!p.share_loc||!pos||!code)return;const now=Date.now();
 if(lastLocSent&&now-lastLocSent.t<60000&&km(lastLocSent,pos)<0.15)return;lastLocSent={...pos,t:now};
 rpc('kq_player_update',{p_token:token,p_patch:{loc:{lat:+pos.lat.toFixed(5),lng:+pos.lng.toFixed(5),at:now}}}).catch(()=>{})}
function checkArrival(){if(!pos)return;qs().filter(q=>q.to_id===me&&q.status==='accepted'&&validPlace(q.place)).forEach(q=>{if(!arrived.has(q.id)&&km(pos,q.place)<0.08){arrived.add(q.id);banner(t('bArrived'),q.title,t('bArrivedTxt'),q.id)}})}

/* ---------- Quests ---------- */
function active(){return qs().filter(q=>['open','accepted','done'].includes(q.status))}
const sortQ=(a,b)=>(b.urg||0)-(a.urg||0)||ts(b.created_at)-ts(a.created_at);
const ST=['open','accepted','done','confirmed','declined'];
function card(q,full){
 const from=q.from_id,toMe=q.to_id===me,self=q.from_id===q.to_id,st=ST.includes(q.status)?q.status:'open',id=esc(q.id);
 let m='';
 if(validPlace(q.place))m+=`<span>${ic('pin')}${esc(q.place.name||t('place_'))}${q.place.addr?' · '+esc(q.place.addr):''}</span>`;
 const dt=distTxt(q);if(dt)m+=`<span>${esc(dt)}</span>`;
 if(q.urg>0)m+=`<span class="stars">${'★'.repeat(num(q.urg,0,3))}</span>`;
 if(q.deadline&&['open','accepted'].includes(st)){const[x,l]=dl(ts(q.deadline));m+=`<span class="${l?'late':''}">${ic('clock')}${x}</span>`}
 if(q.chain_id)m+=`<span class="chip">${ic('chain')}${t('chapter',q.step,q.steps)}${q.chain_title?' · '+esc(q.chain_title):''}</span>`;
 if(q.repeat)m+=`<span class="chip">${ic('repeat')}${q.repeat==='daily'?t('daily'):t('weekly')}${q.streak?' · '+t('streak',q.streak):''}</span>`;
 m+=`<span class="chip ${st}">${t('st_'+st)}</span>`;
 m+=`<span>${toMe?(self?t('toSelf'):t('from',esc(nick(from)))):t('to',esc(nick(q.to_id)))} · ${rel(ts(q.created_at))}</span>`;
 if(q.redo&&st==='accepted')m+=`<span class="late">${t('redoAsked')}</span>`;
 let a='';
 if(full){const r=route(q.place);const rt=r&&['open','accepted'].includes(st)?`<a class="btn" href="${esc(r)}" target="_blank" rel="noopener">${ic('route')}${t('route')}</a>`:'';
  if(toMe&&st==='open')a=`<button class="btn pri" data-act="accept" data-id="${id}">${ic('check')}${t('accept')}</button><button class="btn" data-act="decline" data-id="${id}">${t('decline')}</button>${rt}`;
  else if(toMe&&st==='accepted')a=`<button class="btn pri" data-act="done" data-id="${id}">${ic('cam')}${t('reportDone')}</button>${rt}`;
  else if(toMe&&st==='done'&&!self)a=`<span class="note">${t('waitConfirm',esc(nick(from)))}</span>`;
  if(from===me&&st==='done')a=`<button class="btn ok" data-act="confirm" data-id="${id}">${ic('heart')}${t('confirm',num(q.hearts,1,5))}</button><button class="btn" data-act="redo" data-id="${id}">${t('redo')}</button>`;
  if(from===me&&!toMe&&['open','accepted'].includes(st))a+=`${rt}<button class="btn ghost" data-act="withdraw" data-id="${id}">${t('withdraw')}</button>`;
  if(self&&['open','accepted'].includes(st))a+=`<button class="btn ghost" data-act="withdraw" data-id="${id}">${t('del')}</button>`;
  if(from===me&&q.repeat&&['open','accepted'].includes(st))a+=`<button class="btn ghost" data-act="stoprepeat" data-id="${id}">${t('stopRepeat')}</button>`}
 const pr=full&&['done','confirmed'].includes(st)&&(q.has_proof||q.proof_note)?`<div class="proof" data-proof="${id}">${q.has_proof?`<span class="note">${t('proofLoading')}</span>`:''}${q.proof_note?`<div>„${esc(q.proof_note)}“</div>`:''}</div>`:'';
 const apT=from===me?(toMe?t('testSelf'):t('rewardFor',esc(nick(q.to_id)))):t('appreciate',esc(nick(from)));
 return`<article class="qc st-${st}${full&&q.id===sel?' sel':''}"${full?` id="qc-${id}"`:''} data-pick="${id}">${full&&st==='open'&&toMe?`<span class="tag">${t('newQuest')}</span>`:''}
 <div class="qh"><span class="lt" style="background:${color(from)}">${esc(letter(from))}</span><h3>${esc(q.title)}</h3>${ic(safeIcon(q.icon))}</div>
 <p class="ap">${ic('heart')}${apT} <b>+${num(q.hearts,1,5)}</b></p>
 ${q.note?`<p class="nt">${esc(q.note)}</p>`:''}
 ${full?`<div class="meta">${m}</div>`:''}${pr}${a?`<div class="acts">${a}</div>`:''}</article>`}
const proofCache={};
async function fillProofs(){for(const el of document.querySelectorAll('#view [data-proof]')){const id=el.dataset.proof;if(el.dataset.done)continue;el.dataset.done='1';if(!S.quests[id]?.has_proof)continue;
 try{const img=proofCache[id]||await rpc('kq_proof',{p_token:token,p_id:id});const sp=el.querySelector('.note');
  if(typeof img==='string'&&img.startsWith('data:image/')){proofCache[id]=img;const i=new Image();i.src=img;i.alt='Proof';sp?sp.replaceWith(i):el.prepend(i)}else if(sp)sp.textContent=t('noPhoto')}catch(e){}}}

/* ---------- Render ---------- */
function staticText(){document.documentElement.lang=lang;$('#picktxt').textContent=t('pickTap');$('#pickx').textContent=t('cancel');$('#locate').setAttribute('aria-label',t('myLoc'));$('#styleBtn').setAttribute('aria-label',t('mapStyle'))}
function render(){
 const p=meP(),h=p?earned(me):0,Lv=level(h);
 $('#hearts').textContent=p?balance(me):0;$('#lvl').textContent=p?Lv.name:'';
 const nOpen=qs().filter(q=>q.to_id===me&&q.status==='open').length,nCheck=qs().filter(q=>q.from_id===me&&q.to_id!==me&&q.status==='done').length;
 const nAll=nOpen+nCheck;document.title=(nAll?`(${nOpen+nCheck}) `:'')+'Kiez Quests';
 try{if(navigator.setAppBadge){nOpen+nCheck?navigator.setAppBadge(nOpen+nCheck):navigator.clearAppBadge()}}catch(e){}
 const nShop=S.redemptions.filter(x=>x.owner_id===me&&x.status==='pending').length;const T=[['mine',t('tabMine'),nOpen],['sent',t('tabSent'),nCheck],['new',t('tabNew'),0],['shop',t('tabShop'),nShop],['me',t('tabMe'),0]];
 $('#tabs').innerHTML=T.map(([k,l,n])=>`<button role="tab" class="${k==='new'?'new':''}" aria-selected="${tab===k}" data-tab="${k}">${l}${n?`<span class="cnt">${n}</span>`:''}</button>`).join('');
 renderMarkers();renderMapcard();
 if(!ready||!p)return;
 const v=$('#view');
 if(tab==='mine'){const l=qs().filter(q=>q.to_id===me&&['open','accepted','done'].includes(q.status)).sort(sortQ);
  v.innerHTML=`<h2 class="h2">${t('yourQuests')}</h2>`+(l.length?`<div class="list">${l.map(q=>card(q,1)).join('')}</div>`:`<div class="empty"><b>${t('emptyMineT')}</b>${t('emptyMine')}</div>`);
  l.forEach(q=>{if(q.status==='open')markSeen(q.id+':open')})}
 else if(tab==='sent'){const l=qs().filter(q=>q.from_id===me&&q.to_id!==me&&['open','accepted','done'].includes(q.status)).sort((a,b)=>(b.status==='done')-(a.status==='done')||sortQ(a,b));
  v.innerHTML=`<h2 class="h2">${t('sentByYou')}</h2>`+(l.length?`<div class="list">${l.map(q=>card(q,1)).join('')}</div>`:`<div class="empty"><b>${t('emptySentT')}</b>${t('emptySent')}</div>`)}
 else if(tab==='new')v.innerHTML=formHTML();
 else if(tab==='shop')v.innerHTML=shopHTML();
 else v.innerHTML=profileHTML();
 fillProofs()}
function renderMapcard(){const mc=$('#mapcard'),q=sel&&S.quests[sel];if(!q||!validPlace(q.place)||pick){mc.classList.remove('on');return}
 mc.innerHTML=`<button class="x" data-act="unsel" aria-label="${t('cancel')}">${ic('x')}</button>`+card(q,0);mc.classList.add('on')}
function select(id,fromList){const q=S.quests[id];if(!q)return;sel=id;
 const tb=q.to_id===me&&['open','accepted','done'].includes(q.status)?'mine':q.from_id===me&&['open','accepted','done'].includes(q.status)?'sent':tab;
 if(tb!==tab){tab=tb;LS.set('tab',tab)}
 render();
 if(validPlace(q.place)&&fromList)map.flyTo({center:[+q.place.lng,+q.place.lat],zoom:Math.max(map.getZoom(),15.5)});
 const el=document.getElementById('qc-'+id);if(el&&!fromList)el.scrollIntoView({behavior:'smooth',block:'nearest'})}

/* ---------- Neue Quest ---------- */
function newDraft(){const o=others();return{icon:'coffee',title:tplTitle('coffee'),note:tplNote('coffee'),hearts:2,urg:0,dlk:'',place:null,to:o[0]?.id||me,q:'',res:[],mode:'single',rep:'weekly',chain:[],ctitle:''}}
function startNew(over){const keep=draft&&draft.mode==='chain'?{mode:'chain',chain:draft.chain,ctitle:draft.ctitle,to:draft.to}:{};draft={...newDraft(),...keep,...(over||{})};tab='new';LS.set('tab',tab);sel=null;render();$('#panel').scrollTop=0}
function dlVal(k){const n=new Date();if(k==='1h')return Date.now()+36e5;if(k==='3h')return Date.now()+3*36e5;if(k==='eve'){const d=new Date(n);d.setHours(22,0,0,0);if(d<n)d.setDate(d.getDate()+1);return d.getTime()}if(k==='tom'){const d=new Date(n);d.setDate(d.getDate()+1);d.setHours(20,0,0,0);return d.getTime()}return null}
function resHTML(){return draft.res.length?`<div class="res">${draft.res.map((r,i)=>`<button data-res="${i}"><b>${esc(r.name)}</b><small>${esc([r.kind?kindDe(r.kind):'',r.addr].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>`:''}
function formHTML(){if(!draft)draft=newDraft();const d=draft,o=others();
 const rec=o.map(p=>`<button class="pill" data-to="${esc(p.id)}" aria-pressed="${d.to===p.id}">${esc(p.nick)}</button>`).join('')+`<button class="pill" data-to="${esc(me)}" aria-pressed="${d.to===me}">${t('meTest')}</button>`;
 const modes=[['single',t('single')],['repeat',t('recurring')],['chain',t('chain')]];
 const chainBox=d.mode==='chain'?`<div class="box" style="margin:0"><label for="fct">${t('chainTitle')}</label><input class="in" id="fct" data-f="ctitle" maxlength="40" placeholder="${esc(t('chainTitlePh'))}" value="${esc(d.ctitle)}"><p class="note">${t('chainInfo')}</p>${d.chain.map((c,i)=>`<div class="mini"><span class="lt" style="background:var(--card2);color:var(--ink)">${i+1}</span><div><b>${esc(c.title)}</b><small>${esc(c.place?c.place.name:'')}</small></div><button data-act="rmstation" data-i="${i}" aria-label="${t('remove')}">${ic('x')}</button></div>`).join('')}<p class="lab" style="margin:12px 0 0">${t('station',d.chain.length+1)}</p></div>`:'';
 const repBox=d.mode==='repeat'?`<div><div class="row">${[['daily',t('daily')],['weekly',t('weekly')]].map(([k,l])=>`<button class="pill" data-rep="${k}" aria-pressed="${d.rep===k}">${l}</button>`).join('')}</div><p class="note">${t('repeatInfo')}</p></div>`:'';
 return`<h2 class="h2">${t('newQuest')}</h2><p class="sub">${t('newSub')}</p>
 <div class="f">
 <div class="row seg">${modes.map(([k,l])=>`<button class="pill" data-mode="${k}" aria-pressed="${d.mode===k}">${l}</button>`).join('')}</div>${repBox}${chainBox}
 <div class="tpl">${TPL.map(([k])=>`<button data-tpl="${k}" aria-pressed="${d.icon===k}">${ic(k)}${esc(tplTitle(k))}</button>`).join('')}</div>
 <div><label for="ft">${t('title')}</label><input class="in" id="ft" data-f="title" maxlength="40" value="${esc(d.title)}"></div>
 <div><label for="fn">${t('message')}</label><textarea class="in" id="fn" data-f="note" maxlength="160" placeholder="${esc(t('msgPh'))}">${esc(d.note)}</textarea></div>
 <div><span class="lab">${t('place')}</span>
  ${d.place?`<div class="placebox">${ic('pin')}<div><b>${esc(d.place.name)}</b><small>${esc([d.place.kind?kindDe(d.place.kind):'',d.place.addr].filter(Boolean).join(' · '))}</small></div><button class="pill" data-act="clearplace">${t('remove')}</button></div>`:''}
  <div class="search" style="margin-top:8px">${ic('search')}<input class="in" id="fs" placeholder="${esc(t('searchPh'))}" value="${esc(d.q)}" autocomplete="off" enterkeyhint="search"></div>
  <div id="fres">${resHTML()}</div>
  <div class="acts" style="margin-top:8px"><button class="btn" data-act="pickplace">${ic('pin')}${t('pickOnMap')}</button>${pos?`<button class="btn" data-act="hereplace">${ic('loc')}${t('myLoc')}</button>`:''}</div></div>
 <div><span class="lab">${t('reward')}</span><div class="row hrow">${[1,2,3,4,5].map(i=>`<button data-h="${i}" class="${i<=d.hearts?'on':''}" aria-label="${i}">${ic('heart')}</button>`).join('')}</div></div>
 ${d.mode==='chain'?'':`<div><span class="lab">${t('urgency')}</span><div class="row srow">${[1,2,3].map(i=>`<button data-u="${i}" class="${i<=d.urg?'on':''}" aria-label="${i}">${ic('star')}</button>`).join('')}</div></div>
 <div><span class="lab">${t('deadline')}</span><div class="row">${[['',t('dlNone')],['1h',t('dl1h')],['3h',t('dl3h')],['eve',t('dlEve')],['tom',t('dlTom')]].map(([k,l])=>`<button class="pill" data-dl="${k}" aria-pressed="${d.dlk===k}">${l}</button>`).join('')}</div></div>`}
 <div><span class="lab">${t('recipient')}</span><div class="row">${rec}</div>${o.length?'':`<p class="note">${t('inviteFirst')}</p>`}</div>
 ${d.mode==='chain'?`<button class="btn" data-act="addstation">${ic('plus')}${t('addStation')}</button><button class="btn pri" data-act="send" style="min-height:52px;font-size:18px">${t('sendChain')} (${d.chain.length+(d.title.trim()?1:0)})</button>`:`<button class="btn pri" data-act="send" style="min-height:52px;font-size:18px">${t('sendQuest')}</button>`}
 </div>`}
let st_;function search(q){clearTimeout(st_);draft.q=q;if(q.trim().length<2){draft.res=[];$('#fres').innerHTML='';return}
 st_=setTimeout(async()=>{const c=pos||{lat:map.getCenter().lat,lng:map.getCenter().lng};
  const ql=q.toLowerCase(),seen=new Set(),near=[];
  try{for(const f of map.querySourceFeatures('openmaptiles',{sourceLayer:'poi'})){const n=f.properties&&f.properties.name;if(!n||!n.toLowerCase().includes(ql)||f.geometry.type!=='Point')continue;const [lng,lat]=f.geometry.coordinates;const key=n+lat.toFixed(4)+lng.toFixed(4);if(seen.has(key))continue;seen.add(key);near.push({name:n,addr:'',kind:f.properties.subclass||f.properties.class||'',lat:+lat.toFixed(6),lng:+lng.toFixed(6),d:km(c,{lat,lng})})}}catch(e){}
  near.sort((a,b)=>a.d-b.d);const nearRes=near.slice(0,4).map(x=>({...x,addr:t('away',fmtKm(x.d))}));
  try{const r=await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=${c.lat}&lon=${c.lng}&limit=7&lang=${lang}&location_bias_scale=0.5&zoom=14`);const j=await r.json();
   if(draft.q!==q)return;
   const web=(j.features||[]).map(f=>{const p=f.properties,[lng,lat]=f.geometry.coordinates,stt=[p.street,p.housenumber].filter(Boolean).join(' ');const d=km(c,{lat,lng});return{name:p.name||stt||p.district||p.city||t('place_'),addr:[p.name?stt:'',p.district||p.locality||p.city,d<50?fmtKm(d):''].filter(Boolean).join(', '),kind:p.osm_value&&p.osm_value!=='yes'?p.osm_value:'',lat:+lat.toFixed(6),lng:+lng.toFixed(6)}});
   draft.res=nearRes.concat(web).slice(0,9)}catch(e){draft.res=nearRes}
  const el=$('#fres');if(el)el.innerHTML=resHTML()||`<p class="note">${t('nothingFound')}</p>`},350)}
function stationFrom(d){return{title:d.title.trim().slice(0,40),note:d.note.trim().slice(0,160),icon:safeIcon(d.icon),hearts:num(d.hearts,1,5),place:d.place?cleanPlace(d.place):null}}
function cleanPlace(p){return{name:String(p.name).slice(0,80),addr:String(p.addr||'').slice(0,120),kind:String(p.kind||'').slice(0,40),lat:p.lat,lng:p.lng}}
function addStation(){const d=draft;if(!d.title.trim()){toast(t('needTitle'));return}d.chain.push(stationFrom(d));Object.assign(d,{icon:'star',title:'',note:'',place:null,q:'',res:[]});render();toast(t('stationAdded'));setTimeout(()=>$('#ft')?.focus(),50)}
function sendChain(){act(async()=>{const d=draft;const steps=d.chain.slice();if(d.title.trim())steps.push(stationFrom(d));if(steps.length<2){toast(t('chainMin'));return}
 const to=S.players[d.to]?d.to:me;await rpc('kq_chain_create',{p_token:token,p_to:to,p_title:d.ctitle.trim().slice(0,40),p_steps:steps});
 draft=null;tab=to===me?'mine':'sent';LS.set('tab',tab);sync();toast(to===me?t('sentSelf'):t('sentTo',nick(to)))})}
function sendQuest(){if(draft.mode==='chain')return sendChain();act(async()=>{const d=draft;const title=d.title.trim().slice(0,40);if(!title){toast(t('needTitle'));return}
 const to=S.players[d.to]?d.to:me;const dv=dlVal(d.dlk);
 const place=d.place?{name:String(d.place.name).slice(0,80),addr:String(d.place.addr||'').slice(0,120),kind:String(d.place.kind||'').slice(0,40),lat:d.place.lat,lng:d.place.lng}:null;
 const id=await rpc('kq_quest_create',{p_token:token,p_q:{to_id:to,title,note:d.note.trim().slice(0,160),icon:safeIcon(d.icon),hearts:num(d.hearts,1,5),urg:num(d.urg,0,3),deadline:dv?new Date(dv).toISOString():(d.mode==='repeat'?new Date(Date.now()+(d.rep==='daily'?864e5:6048e5)).toISOString():null),place,repeat:d.mode==='repeat'?d.rep:null}});
 draft=null;notified.add(id+':open');saveNotified();
 tab=to===me?'mine':'sent';LS.set('tab',tab);sel=place?id:null;sync();
 toast(to===me?t('sentSelf'):t('sentTo',nick(to)));
 if(place)map.flyTo({center:[place.lng,place.lat],zoom:Math.max(map.getZoom(),15)})})}

/* ---------- Shop ---------- */
let shopDraft={title:'',cost:10,icon:'heart'};
const SHOP_ICONS=['heart','coffee','food','gift','star','home','flower','recycle'];
function shopHTML(){const o=others(),bal=balance(me);
 const offers=o.map(p=>{const rs=S.rewards.filter(r=>r.owner_id===p.id);return`<h2 class="h2" style="margin-top:20px">${esc(t('offeredBy',p.nick))}</h2>`+(rs.length?`<div class="list">${rs.map(r=>`<div class="qc" style="border-top-color:${color(p.id)}"><div class="qh"><span class="lt" style="background:${color(p.id)}">${ic(SHOP_ICONS.includes(r.icon)?r.icon:'heart')}</span><h3>${esc(r.title)}</h3></div><div class="acts"><button class="btn ${bal>=r.cost?'pri':''}" data-buy="${esc(r.id)}" ${bal>=r.cost?'':'disabled'}>${ic('heart')}${t('buy',r.cost)}</button></div></div>`).join('')}</div>`:`<div class="empty">${esc(t('noOffers',p.nick))}</div>`)}).join('');
 const mine=S.rewards.filter(r=>r.owner_id===me);
 const toDo=S.redemptions.filter(x=>x.owner_id===me&&x.status==='pending'),myOpen=S.redemptions.filter(x=>x.buyer_id===me&&x.status==='pending');
 const hist=S.redemptions.filter(x=>x.status==='done').slice(0,15);
 const red=(x,btn)=>`<div class="mini"><span class="lt" style="background:${color(x.buyer_id)}">${esc(letter(x.buyer_id))}</span><div><b>${esc(x.title)}</b><small>${x.cost} ♥ · ${esc(nick(x.buyer_id))} · ${rel(ts(x.created_at))}${x.status==='done'?' · '+t('doneLbl'):''}</small></div>${btn?`<button data-act="fulfil" data-id="${esc(x.id)}">${t('fulfil')}</button>`:''}</div>`;
 return`<div class="pc" style="text-align:center"><p class="lab" style="margin:0">${t('balance')}</p><div class="big" style="justify-content:center;font-size:48px">${ic('heart')}${bal}</div><p>${t('spendable')}</p></div>
 ${toDo.length?`<div class="box"><span class="lab">${t('toFulfil')}</span>${toDo.map(x=>red(x,1)).join('')}</div>`:''}
 ${myOpen.length?`<div class="box"><span class="lab">${t('mineOpen')}</span>${myOpen.map(x=>red(x,0)).join('')}</div>`:''}
 ${offers}
 <h2 class="h2" style="margin-top:22px">${t('yourOffers')}</h2><p class="sub">${t('yourOffersSub')}</p>
 ${mine.length?`<div class="box" style="margin-top:0">${mine.map(r=>`<div class="mini"><span class="lt" style="background:${color(me)}">${ic(SHOP_ICONS.includes(r.icon)?r.icon:'heart')}</span><div><b>${esc(r.title)}</b><small>${r.cost} ♥</small></div><button data-act="deloffer" data-id="${esc(r.id)}">${t('del')}</button></div>`).join('')}</div>`:''}
 <div class="box f"><div><span class="lab">${t('suggestions')}</span><div class="row">${t('sugg').map((g,i)=>`<button class="pill" data-sugg="${i}">${esc(g[0])} · ${g[1]}</button>`).join('')}</div></div>
  <div><label for="oft">${t('offerTitle')}</label><input class="in" id="oft" maxlength="40" placeholder="${esc(t('offerPh'))}" value="${esc(shopDraft.title)}"></div>
  <div><label for="ofc">${t('cost')}</label><input class="in" id="ofc" type="number" inputmode="numeric" min="1" max="200" value="${shopDraft.cost}"></div>
  <div class="row">${SHOP_ICONS.map(k=>`<button class="pill" data-sicon="${k}" aria-pressed="${shopDraft.icon===k}" aria-label="${k}">${ic(k)}</button>`).join('')}</div>
  <button class="btn pri" data-act="saveoffer">${ic('plus')}${t('addOffer')}</button></div>
 ${hist.length?`<h2 class="h2" style="margin-top:22px">${t('history')}</h2><div class="box" style="margin-top:0">${hist.map(x=>red(x,0)).join('')}</div>`:''}`}

/* ---------- Profil ---------- */
function inviteLink(){return(NATIVE?(KQ.web||'https://mauricel99.github.io/kiez-quests/'):location.origin+location.pathname)+'#join='+code}
function pushState(){if(NATIVE)return LS.get('npush','default');if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return isIOS&&!standalone?'ios-browser':'unsupported';return Notification.permission}
function profileHTML(){const p=meP();const all=[p,...others()];
 const pcs=all.map(x=>{const h=earned(x.id),Lv=level(h),pct=Lv.next?Math.round((h-Lv.cur)/(Lv.next-Lv.cur)*100):100;const done=qs().filter(q=>q.to_id===x.id&&q.status==='confirmed').length;
  return`<div class="pc"><span class="lt" style="background:${color(x.id)}">${esc(letter(x.id))}</span><h4>${esc(x.nick)}</h4><p>${x.id===me?t('you')+' · ':''}${x.id===owner?t('owner')+' · ':''}${Lv.name}</p><div class="big">${ic('heart')}${h}</div><div class="bar"><i style="width:${pct}%"></i></div><p>${done} ${done===1?t('done1'):t('doneN')}${Lv.next?t('toNext',Lv.next-h,t('levels')[Lv.i+1]):''}</p>${x.id!==me?`<div class="acts"><button class="btn" data-act="poke" data-id="${esc(x.id)}">${ic('bell')}${t('poke')}</button>${owner===me?`<button class="btn ghost" data-act="kick" data-id="${esc(x.id)}">${t('kick')}</button>`:''}</div>`:''}</div>`}).join('');
 const ps=pushState();
 const pushBox=ps==='granted'?`<p>${t('pushOn')}</p><div class="acts"><button class="btn" data-act="push">${t('pushRenew')}</button></div>`
  :ps==='ios-browser'?`<p>${t('pushIOS')}</p>`:ps==='denied'?`<p>${t('pushDenied')}</p>`:ps==='unsupported'?`<p>${t('pushNo')}</p>`
  :`<p>${t('pushAsk')}</p><div class="acts"><button class="btn pri" data-act="push">${ic('bell')}${t('pushEnable')}</button></div>`;
 const arch=qs().filter(q=>['confirmed','declined'].includes(q.status)&&(q.from_id===me||q.to_id===me)).sort((a,b)=>ts(b.confirmed_at||b.declined_at||b.created_at)-ts(a.confirmed_at||a.declined_at||a.created_at)).slice(0,40);
 return`<h2 class="h2">${t('crew')}</h2><div class="players">${pcs}</div>
 <div class="box"><span class="lab">${t('invite')}</span><p>${others().length?t('inviteMore'):''}${t('inviteTxt')}</p><div class="code">${esc(fmtCode(code))}</div><div class="acts"><button class="btn pri" data-act="share">${t('shareInv')}</button><button class="btn" data-act="copycode">${t('copyCode')}</button></div></div>
 <div class="box"><span class="lab">${t('notif')}</span>${pushBox}</div>
 <div class="box"><span class="lab">${t('location')}</span>
  <div class="tog"><span>${t('shareLoc')}</span><input type="checkbox" id="shareloc" ${p.share_loc?'checked':''} aria-label="${esc(t('shareLoc'))}"></div>
  <p class="note" style="margin:0">${t('shareLocNote')}</p>
  <p>${validPlace(p.base)?t('baseSet'):t('baseUnset')}</p>
  <div class="acts"><button class="btn" data-act="pickbase">${ic('home')}${t('basePick')}</button>${pos?`<button class="btn" data-act="herebase">${ic('loc')}${t('baseHere')}</button>`:''}</div></div>
 <div class="box"><span class="lab">${t('language')}</span><div class="row"><button class="pill" data-lang="de" aria-pressed="${lang==='de'}">Deutsch</button><button class="pill" data-lang="en" aria-pressed="${lang==='en'}">English</button></div></div>
 <div class="box"><label for="nn">${t('playerName')}</label><input class="in" id="nn" maxlength="16" value="${esc(p.nick)}"><div class="sw" style="margin-top:10px">${COLORS.map(c=>`<button data-col="${c}" style="background:${c}" aria-label="color" aria-pressed="${color(me)===c}"></button>`).join('')}</div><div class="acts"><button class="btn" data-act="savenick">${t('save')}</button></div></div>
 <h2 class="h2" style="margin-top:22px">${t('archive')}</h2>
 ${arch.length?`<div class="box" style="margin-top:0">${arch.map(q=>`<div class="mini"><span class="lt" style="background:${color(q.from_id)}">${esc(letter(q.from_id))}</span><div><b>${esc(q.title)}</b><small>${q.status==='confirmed'?t('archDone',num(q.hearts,1,5)):t('archDeclined')} · ${q.to_id===me?t('forYou'):t('forN',esc(nick(q.to_id)))}</small></div>${q.from_id===me?`<button data-act="again" data-id="${esc(q.id)}">${t('again')}</button>`:''}<button data-act="remove" data-id="${esc(q.id)}" aria-label="${t('del')}">${ic('x')}</button></div>`).join('')}</div>`:`<div class="empty">${t('archiveEmpty')}</div>`}
 <div class="box"><span class="lab">${t('secT')}</span><p class="note" style="margin:0 0 8px">${t('secNote')}</p><div class="acts"><button class="btn" data-act="linkdev">${t('linkDevice')}</button>${owner===me?`<button class="btn" data-act="rotate">${t('rotateInvite')}</button>`:''}</div>
  <div class="acts"><button class="btn ghost" data-act="logout">${t('logout')}</button><button class="btn ghost" data-act="delme" style="color:var(--red)">${t('deleteAcc')}</button></div></div>
 <div class="box"><span class="lab">${t('legal')}</span><div class="row"><a class="pill" style="display:inline-flex;align-items:center;text-decoration:none" href="legal/datenschutz.html" target="_blank" rel="noopener">${t('privacy')}</a><a class="pill" style="display:inline-flex;align-items:center;text-decoration:none" href="legal/nutzungsbedingungen.html" target="_blank" rel="noopener">${t('terms')}</a><a class="pill" style="display:inline-flex;align-items:center;text-decoration:none" href="legal/impressum.html" target="_blank" rel="noopener">${t('imprint')}</a></div></div>
 <p class="note">${t('credits')}</p>`}
async function enablePush(){if(NATIVE){try{let pm=await PN.checkPermissions();if(pm.receive!=='granted')pm=await PN.requestPermissions();if(pm.receive!=='granted'){LS.set('npush','denied');toast(t('pushNotAllowed'));render();return}await PN.register()}catch(e){toast(t('pushFail')+(e.message||e))}return}
 try{
 const perm=await Notification.requestPermission();if(perm!=='granted'){toast(t('pushNotAllowed'));return}
 const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(KQ.vapid)});
 await rpc('kq_push_save',{p_token:token,p_sub:sub.toJSON()});toast(t('pushOk'));render()}catch(e){console.warn(e);toast(t('pushFail')+(e.message||e))}}
function b64(s){const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))}
function syncLang(){const p=meP();if(p&&p.lang!==lang&&token)rpc('kq_player_update',{p_token:token,p_patch:{lang}}).then(()=>{p.lang=lang}).catch(()=>{})}

/* ---------- Beweis ---------- */
let proofImg='';
function proofSheet(id){const q=S.quests[id];proofImg='';
 openSheet(`<h2 class="h2">${t('proofT')}</h2><p class="sub" style="margin-top:0">${t('proofSub',esc(q.title),q.from_id===me?t('yourself'):esc(nick(q.from_id)))}</p>
 <div class="f"><label class="drop" id="drop"><span>${ic('cam')}<br>${t('photo')}</span><input type="file" accept="image/*" id="pfile"></label>
 <div><label for="pnote">${t('comment')}</label><input class="in" id="pnote" maxlength="120" placeholder="${esc(t('commentPh'))}"></div>
 <button class="btn pri" data-act="sendproof" data-id="${esc(id)}" style="min-height:52px">${t('sendProof')}</button><button class="btn ghost" data-act="close">${t('cancel')}</button></div>`)}
async function compress(file){let src;try{src=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){const url=URL.createObjectURL(file);src=new Image();await new Promise((r,j)=>{src.onload=r;src.onerror=j;src.src=url})}
 const W=src.width||src.naturalWidth,H=src.height||src.naturalHeight;let max=1000,q=.72,out='';
 for(let i=0;i<7;i++){const s=Math.min(1,max/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.round(W*s);c.height=Math.round(H*s);c.getContext('2d').drawImage(src,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',q);if(out.length<140000)break;max*=.8;q=Math.max(.45,q-.06)}
 return out.length<158000?out:''}

/* ---------- Feier & Banner ---------- */
function celebrate(title,sub){const o=$('#over');o.innerHTML=`<div><h2>${esc(title)}</h2><p>${sub}</p></div>`;o.classList.add('on');clearTimeout(o._t);o._t=setTimeout(()=>o.classList.remove('on'),3800)}
$('#over').onclick=()=>$('#over').classList.remove('on');
function chime(){try{const C=window.AudioContext||window.webkitAudioContext;const c=new C();[523,659,784,1046].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,c.currentTime+i*.11);g.gain.exponentialRampToValueAtTime(.18,c.currentTime+i*.11+.02);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+i*.11+.35);o.connect(g).connect(c.destination);o.start(c.currentTime+i*.11);o.stop(c.currentTime+i*.11+.4)})}catch(e){}}
const bq=[];let bOn=false;
function banner(small,title,txt,id){bq.push({small,title,txt,id});if(!bOn)nextBanner()}
function nextBanner(){const b=bq.shift(),el=$('#banner');if(!b){bOn=false;el.classList.remove('on');return}bOn=true;el.innerHTML=`<small>${esc(b.small)}</small><strong>${esc(b.title)}</strong>${b.txt?`<p>${esc(b.txt)}</p>`:''}`;el.dataset.id=b.id||'';el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(nextBanner,4500)}
$('#banner').onclick=()=>{const id=$('#banner').dataset.id;nextBanner();if(id){setCol(false);select(id,true)}};
function markSeen(k){if(notified.has(k))return;notified.add(k);saveNotified()}
function saveNotified(){LS.set('notified',[...notified].slice(-500))}
function notify(){const list=qs();
 if(firstLoad){list.forEach(q=>{if(!(q.to_id===me&&q.status==='open'))notified.add(q.id+':'+q.status)});firstLoad=false;LS.set('init_'+me,true);saveNotified()}
 list.forEach(q=>{const k=q.id+':'+q.status;if(notified.has(k)||shown.has(k)||q.from_id===q.to_id)return;shown.add(k);
  if(q.to_id===me&&q.status==='open'){banner(t('bNew',nick(q.from_id)),q.title,q.note,q.id);return}
  if(q.from_id===me&&q.status==='accepted')banner(t('bOnWay',nick(q.to_id)),t('bAccepted'),q.title,q.id);
  else if(q.from_id===me&&q.status==='done')banner(t('bProof'),q.title,t('bTap'),q.id);
  else if(q.from_id===me&&q.status==='declined')banner(t('bDeclined',nick(q.to_id)),q.title,'',q.id);
  else if(q.to_id===me&&q.status==='confirmed')celebrate(t('passed'),`${ic('heart')} ${esc(t('heartsPlus',num(q.hearts,1,5),q.title))}`);
  else if(q.to_id===me&&q.status==='accepted'&&q.redo)banner(t('bRedo'),q.title,t('bWants',nick(q.from_id)),q.id);
  else return;
  notified.add(k)});saveNotified()}
function afterData(){if(!S.players[me]){render();return}syncLang();notify();render();checkArrival();
 const qid=new URLSearchParams(location.search).get('q');if(qid&&S.quests[qid]){history.replaceState(null,'',location.pathname);setCol(false);select(qid,true)}}

/* ---------- Onboarding ---------- */
function colorRow(s){return`<div class="sw" id="jc">${COLORS.map((c,i)=>`<button type="button" data-jc="${c}" style="background:${c}" aria-label="color ${i+1}" aria-pressed="${c===s}"></button>`).join('')}</div>`}
function bindColors(){$('#jc').onclick=e=>{const b=e.target.closest('[data-jc]');if(!b)return;$('#jc').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))}}
const pickedColor=()=>$('#jc [aria-pressed=true]')?.dataset.jc||COLORS[0];
const langRow=()=>`<div class="row" style="justify-content:center"><button class="pill" data-lang="de" aria-pressed="${lang==='de'}">Deutsch</button><button class="pill" data-lang="en" aria-pressed="${lang==='en'}">English</button></div>`;
let obMode='join';
function startSheet(prefill){const m=obMode;
 openSheet(`<div class="hero"><b>K</b></div><h2 class="h2" style="text-align:center">Kiez Quests</h2><p class="sub" style="text-align:center;margin-top:0">${t('hero')}</p>${langRow()}
 <div class="row seg" style="margin-top:14px">${[['join',t('obJoin')],['create',t('obCreate')],['link',t('obLink')]].map(([k,l])=>`<button class="pill" data-ob="${k}" aria-pressed="${m===k}">${l}</button>`).join('')}</div>
 <div class="f" style="margin-top:14px">
 ${m!=='create'?`<div><label for="jcode">${m==='link'?t('linkCodeL'):t('haveCode')}</label><input class="in" id="jcode" placeholder="${m==='link'?'XXXX-XXXX':'XXXX-XXXX-XXXX'}" autocapitalize="characters" autocomplete="off" value="${esc(prefill||'')}"></div>`:''}
 ${m==='link'?`<p class="note">${t('linkHelp')}</p>`:`<div><label for="jn">${t('playerName')}</label><input class="in" id="jn" maxlength="16" placeholder="${esc(m==='create'?t('namePh2'):t('namePh'))}"></div>
 <div><span class="lab">${t('yourColor')}</span>${colorRow(m==='create'?COLORS[1]:COLORS[0])}</div>`}
 <button class="btn pri" data-act="ob" style="min-height:52px;font-size:18px">${m==='join'?t('joinCrew'):m==='create'?t('createCrew'):t('obLinkBtn')}</button>
 <p class="note" style="text-align:center">${t('age16')} · <a href="legal/datenschutz.html" target="_blank" rel="noopener">${t('privacy')}</a> · <a href="legal/nutzungsbedingungen.html" target="_blank" rel="noopener">${t('terms')}</a> · <a href="legal/impressum.html" target="_blank" rel="noopener">${t('imprint')}</a></p></div>`,1);if($('#jc'))bindColors()}
async function onboard(){const m=obMode,c=($('#jcode')?.value||'').replace(/[^A-Za-z0-9]/g,'').toUpperCase(),n=($('#jn')?.value||'').trim();
 if(m!=='link'&&!n){toast(t('whoName'));$('#jn').focus();return}
 if(m==='join'&&c.length!==12){toast(t('codeLen'));return}
 if(m==='link'&&c.length!==8){toast(t('linkLen'));return}
 act(async()=>{const r=m==='create'?await rpc('kq_create_crew',{p_nick:n,p_color:pickedColor(),p_lang:lang}):m==='join'?await rpc('kq_join',{p_code:c,p_nick:n,p_color:pickedColor(),p_lang:lang}):await rpc('kq_link_claim',{p_code:c});
  if(!r||r.error){toast(errMsg({message:r?.error||''}));return}
  setSession(r.token,r.player_id);closeSheet();await load();sync();
  if(m==='create')inviteSheet();else toast(m==='join'?t('welcome',n):t('welcomeBack',nick(me)));
  if(!pos&&LS.get('geo',null)!==false)startGeo(false)})}
function inviteSheet(){const txt=t('inviteMsg',inviteLink())+` (Code ${fmtCode(code)})`;
 openSheet(`<h2 class="h2">${t('crewReady')}</h2><p class="sub" style="margin-top:0">${t('crewReadySub')}</p>
 <div class="box" style="margin-top:0"><div class="code">${esc(fmtCode(code))}</div><p id="invtxt" style="word-break:break-all">${esc(txt)}</p></div>
 <div class="acts"><button class="btn pri" data-act="share">${t('shareInv')}</button><button class="btn" data-act="copyinv">${t('copy')}</button></div>
 ${NATIVE?'':`<p class="note">${t('homeTip')}</p>`}
 <div class="acts"><button class="btn ghost" data-act="close">${t('toMap')}</button></div>`)}
function linkSheet(c){openSheet(`<h2 class="h2">${t('linkT')}</h2><p class="sub" style="margin-top:0">${t('linkSub')}</p><div class="box" style="margin-top:0;text-align:center"><div class="code">${esc(fmtCode(c))}</div><p class="note">${t('linkValid')}</p></div><div class="acts"><button class="btn ghost" data-act="close">${t('toMap')}</button></div>`)}
function setSession(tk,p){token=tk;me=p;LS.set('token',tk);LS.set('pid',p);LS.del('code');firstLoad=!LS.get('init_'+p,false)}
function logout(local){if(!local&&token)rpc('kq_logout',{p_token:token}).catch(()=>{});LS.del('token');LS.del('pid');LS.del('code');token=null;code=null;me=null;chan=null;ready=false;if(channel)try{sb.removeChannel(channel)}catch(e){}channel=null;S.players={};S.quests={};S.rewards=[];S.redemptions=[];render();$('#view').innerHTML='';startSheet()}
function setLang(l){if(l===lang)return;lang=l;LS.set('lang',l);staticText();syncLang();map.setStyle(KQ.style,{diff:false});
 if(sheetOpen()&&!token)startSheet($('#jcode')?.value||'');
 draft=null;render()}

/* ---------- Events ---------- */
document.addEventListener('click',e=>{
 const tg=e.target.closest('button,[data-pick]');if(!tg||tg.closest('.maplibregl-popup'))return;
 const d=tg.dataset;
 if(d.tab){tab=d.tab;LS.set('tab',tab);sel=null;if(tab==='new'&&!draft)draft=newDraft();setCol(false);render();$('#panel').scrollTop=0;return}
 if(d.lang){setLang(d.lang);return}
 if(d.ob){obMode=d.ob;startSheet($('#jcode')?.value||'');return}
 if(d.mode){if(d.mode==='chain'&&draft.mode!=='chain'&&!draft.chain.length)Object.assign(draft,{icon:'star',title:'',note:''});draft.mode=d.mode;render();return}
 if(d.rep){draft.rep=d.rep;render();return}
 if(d.buy){act(async()=>{await rpc('kq_redeem',{p_token:token,p_reward:d.buy});chime();toast(t('redeemed'));sync()});return}
 if(d.sugg!==undefined){const g=t('sugg')[+d.sugg];shopDraft={title:g[0],cost:g[1],icon:g[2]};render();return}
 if(d.sicon){shopDraft.icon=d.sicon;render();return}
 if(d.tpl){draft.icon=d.tpl;draft.title=d.tpl==='star'?'':tplTitle(d.tpl);draft.note=tplNote(d.tpl);draft.hearts=(TPL.find(r=>r[0]===d.tpl)||[,,2])[2];render();if(d.tpl==='star')$('#ft')?.focus();return}
 if(d.res){const r=draft.res[+d.res];draft.place=r;draft.res=[];draft.q='';render();map.flyTo({center:[r.lng,r.lat],zoom:16});return}
 if(d.h){draft.hearts=+d.h;render();return}
 if(d.u){draft.urg=draft.urg===+d.u?0:+d.u;render();return}
 if(d.dl!==undefined&&tg.classList.contains('pill')){draft.dlk=d.dl;render();return}
 if(d.to){draft.to=d.to;render();return}
 if(d.col){act(async()=>{await rpc('kq_player_update',{p_token:token,p_patch:{color:d.col}});sync()});return}
 const id=d.id,q=id&&S.quests[id];
 switch(d.act){
  case'close':closeSheet();return;
  case'unsel':sel=null;render();return;
  case'share':{const txt=t('inviteMsg',inviteLink());if(navigator.share){navigator.share({title:'Kiez Quests',text:txt}).catch(()=>{})}else{navigator.clipboard.writeText(txt).then(()=>toast(t('invCopied')),()=>toast(t('copyFail')))}return}
  case'copyinv':navigator.clipboard.writeText($('#invtxt').textContent).then(()=>toast(t('copied')),()=>toast(t('copyFail')));return;
  case'copycode':navigator.clipboard.writeText(fmtCode(code)).then(()=>toast(t('codeCopied')),()=>{});return;
  case'ob':onboard();return;
  case'logout':logout();return;
  case'linkdev':act(async()=>{const r=await rpc('kq_link_create',{p_token:token});linkSheet(r.code)});return;
  case'rotate':if(tg.dataset.sure){act(async()=>{code=await rpc('kq_invite_rotate',{p_token:token});toast(t('rotated'));await load()})}else{tg.dataset.sure='1';tg.textContent=t('sure')}return;
  case'kick':if(tg.dataset.sure){act(async()=>{await rpc('kq_kick',{p_token:token,p_player:id});sync();toast(t('kicked'))})}else{tg.dataset.sure='1';tg.textContent=t('sure')}return;
  case'delme':if(tg.dataset.sure==='2'){act(async()=>{await rpc('kq_delete_me',{p_token:token});logout(true);toast(t('deleted'))})}else{tg.dataset.sure=tg.dataset.sure?'2':'1';tg.textContent=tg.dataset.sure==='2'?t('delSure2'):t('delSure1')}return;
  case'pickplace':startPick(t('pickTap'),(place,upd)=>{if(!draft)return;draft.place=place;if(tab==='new')render();if(!upd)setCol(false)});return;
  case'hereplace':if(pos){draft.place={name:t('myLoc'),addr:'',lat:+pos.lat.toFixed(6),lng:+pos.lng.toFixed(6)};reverse(draft.place).then(()=>render());render()}return;
  case'clearplace':draft.place=null;render();return;
  case'pickbase':startPick(t('pickHome'),(place,upd)=>{if(!upd)act(async()=>{await rpc('kq_player_update',{p_token:token,p_patch:{base:{lat:place.lat,lng:place.lng}}});await load();setCol(false);toast(t('baseDone'))})});return;
  case'herebase':act(async()=>{await rpc('kq_player_update',{p_token:token,p_patch:{base:{lat:+pos.lat.toFixed(5),lng:+pos.lng.toFixed(5)}}});await load();toast(t('baseDone'))});return;
  case'savenick':{const n=$('#nn').value.trim().slice(0,16);if(!n){toast(t('nameMissing'));return}act(async()=>{await rpc('kq_player_update',{p_token:token,p_patch:{nick:n}});sync();toast(t('saved'))});return}
  case'push':enablePush();return;
  case'poke':act(async()=>{await rpc('kq_poke',{p_token:token,p_target:id});toast(t('poked',nick(id)))});return;
  case'send':sendQuest();return;
  case'addstation':addStation();return;
  case'rmstation':draft.chain.splice(+d.i,1);render();return;
  case'stoprepeat':act(async()=>{await rpc('kq_quest_act',{p_token:token,p_id:id,p_action:'stoprepeat'});sync();toast(t('repeatStopped'))});return;
  case'saveoffer':{const ti=($('#oft').value||'').trim(),c=num($('#ofc').value,1,200);if(!ti){toast(t('needTitle'));return}act(async()=>{await rpc('kq_reward_save',{p_token:token,p_title:ti,p_cost:c,p_icon:safeIcon(shopDraft.icon)});shopDraft={title:'',cost:10,icon:'heart'};sync();toast(t('offerSaved'))});return}
  case'deloffer':if(tg.dataset.sure){act(async()=>{await rpc('kq_reward_delete',{p_token:token,p_id:id});sync()})}else{tg.dataset.sure='1';tg.textContent=t('sure')}return;
  case'fulfil':act(async()=>{await rpc('kq_redemption_done',{p_token:token,p_id:id});toast(t('fulfilled'));sync()});return;
  case'accept':act(async()=>{await rpc('kq_quest_act',{p_token:token,p_id:id,p_action:'accept'});sync();if(validPlace(q.place)&&!pos)startGeo(false)});return;
  case'decline':act(async()=>{await rpc('kq_quest_act',{p_token:token,p_id:id,p_action:'decline'});sync()});return;
  case'done':proofSheet(id);return;
  case'sendproof':{const note=$('#pnote').value.trim().slice(0,120);act(async()=>{await rpc('kq_quest_act',{p_token:token,p_id:id,p_action:'done',p_note:note,p_img:proofImg||null});closeSheet();sync();toast(q.from_id===me?t('selfDone'):t('proofSent'))});return}
  case'confirm':act(async()=>{await rpc('kq_quest_act',{p_token:token,p_id:id,p_action:'confirm'});notified.add(id+':confirmed');saveNotified();sel=null;chime();celebrate(q.chain_id&&q.step===q.steps?t('storyDone'):q.to_id===me?t('passed'):t('confirmedT'),`${ic('heart')} ${esc(t('heartsFor',num(q.hearts,1,5),nick(q.to_id)))}`);sync()});return;
  case'redo':act(async()=>{await rpc('kq_quest_act',{p_token:token,p_id:id,p_action:'redo'});sync()});return;
  case'withdraw':if(tg.dataset.sure){act(async()=>{await rpc('kq_quest_act',{p_token:token,p_id:id,p_action:'withdraw'});sel=null;sync();toast(t('withdrawn'))})}else{tg.dataset.sure='1';tg.textContent=t('sure')}return;
  case'remove':if(tg.dataset.sure){act(async()=>{await rpc('kq_quest_act',{p_token:token,p_id:id,p_action:'remove'});sync()})}else{tg.dataset.sure='1';tg.textContent=t('del')+'?'}return;
  case'again':startNew({icon:safeIcon(q.icon),title:q.title,note:q.note||'',hearts:num(q.hearts,1,5),urg:num(q.urg,0,3),place:validPlace(q.place)?q.place:null,to:q.to_id});return;
 }
 if(d.pick&&!e.target.closest('a,button')){if(tg.closest('#mapcard')){setCol(false);select(d.pick,false)}else select(d.pick,true)}});
document.addEventListener('input',e=>{if(e.target.id==='oft')shopDraft.title=e.target.value;if(e.target.id==='ofc')shopDraft.cost=e.target.value;const f=e.target.dataset.f;if(f&&draft)draft[f]=e.target.value;if(e.target.id==='fs'&&draft)search(e.target.value)});
document.addEventListener('change',async e=>{
 if(e.target.id==='shareloc'){const on=e.target.checked;act(async()=>{await rpc('kq_player_update',{p_token:token,p_patch:{share_loc:on}});if(on){lastLocSent=null;startGeo(false)}await load();if(on)shareLoc();sync()});return}
 if(e.target.id!=='pfile')return;const f=e.target.files[0];if(!f)return;const dp=$('#drop');const sp=dp.querySelector('span');if(sp)sp.textContent=t('shrinking');
 try{proofImg=await compress(f);if(!proofImg)throw 0;dp.innerHTML=`<img alt="" src="${proofImg}"><input type="file" accept="image/*" id="pfile">`}catch(_){proofImg='';dp.innerHTML=`<span>${t('badImg')}</span><input type="file" accept="image/*" id="pfile">`}});
$('#sheetbg').addEventListener('click',e=>{if(e.target.id==='sheetbg'&&!e.currentTarget.dataset.lock)closeSheet()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&token)load()});
window.addEventListener('online',()=>token&&load());
window.addEventListener('resize',()=>{if(!mobile())$('#app').classList.remove('col')});
setInterval(()=>{if(!document.hidden&&token)load()},45000);
setInterval(()=>{if(ready&&!sheetOpen()&&['mine','sent'].includes(tab)&&qs().some(q=>q.deadline))render()},30000);
if(NATIVE){
 PN.addListener('registration',async tk=>{try{await rpc('kq_push_save',{p_token:token,p_sub:{endpoint:'apns:'+tk.value,type:'apns'}});if(LS.get('npush','')!=='granted'){LS.set('npush','granted');toast(t('pushOk'))}render()}catch(e){console.warn(e)}});
 PN.addListener('registrationError',e=>toast(t('pushFail')+(e.error||'')));
 PN.addListener('pushNotificationReceived',()=>load());
 PN.addListener('pushNotificationActionPerformed',a=>{const id=a?.notification?.data?.quest;load().then(()=>{if(id){setCol(false);select(id,true)}})});
 PN.checkPermissions().then(pm=>{if(pm.receive==='granted'){LS.set('npush','granted');const go=()=>{if(token)PN.register();else setTimeout(go,3000)};go()}}).catch(()=>{});
}else if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(e=>console.warn(e));
 navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='kq-sync')load();if(e.data?.type==='kq-open'){const u=new URL(e.data.url);const id=u.searchParams.get('q');load().then(()=>{if(id){setCol(false);select(id,true)}})}})}

/* ---------- Start ---------- */
(function boot(){
 staticText();
 const m=location.hash.match(/join=([A-Za-z0-9-]+)/);
 let pre='';if(m){pre=m[1].replace(/-/g,'').toUpperCase();history.replaceState(null,'',location.pathname+location.search)}
 render();
 const legacyCode=LS.get('code',null);
 if(!token&&legacyCode&&me){rpc('kq_legacy_claim',{p_code:legacyCode,p_player:me}).then(r=>{if(r&&r.token){setSession(r.token,r.player_id);load()}else{LS.del('code');startSheet(pre)}}).catch(()=>startSheet(pre));return}
 if(!token){if(pre)obMode='join';startSheet(pre);return}
 load();
 if(LS.get('geo',null)===true)startGeo(false);
})();
}
