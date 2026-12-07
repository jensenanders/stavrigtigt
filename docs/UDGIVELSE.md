# Udgiv Rumjagt på App Store (iPad)

## Det skal du bruge
- En Mac med nyeste **Xcode** (fra Mac App Store).
- **Node.js 24 LTS** eller nyere (https://nodejs.org).
- Din Apple Developer-konto.

## 1. Hent og byg projektet
```bash
git clone https://github.com/jensenanders/stavrigtigt.git
cd stavrigtigt
npm install          # skal køres først – Xcode-projektet bruger filer fra node_modules
npx cap sync ios     # kopierer spillet (www/) ind i iOS-appen
npx cap open ios     # åbner Xcode
```
Kør `npx cap sync ios` igen, hver gang du har ændret noget i `www/`.

## 2. Opsæt i Xcode
1. Vælg projektet **App** → target **App** → fanen **Signing & Capabilities**.
2. Sæt **Team** til din udviklerkonto, og lad "Automatically manage signing" være slået til.
3. **Bundle Identifier** er `dk.stavrigtigt.rumjagt`. Skift den, hvis du vil (fx `dk.ditnavn.rumjagt`). Den skal være unik.
4. Under **General** er "Supported Destinations" sat til kun iPad.
5. Sæt en iPad i med kabel, vælg den øverst, og tryk ▶︎ for at prøve spillet på en rigtig iPad.

## 3. Opret appen i App Store Connect
Gå til https://appstoreconnect.apple.com → **Apps** → **+** → **Ny app**:
- Platform: iOS · Navn: fx *Rumjagt – Stav Rigtigt* · Primært sprog: Dansk
- Bundle ID: den samme som i Xcode · SKU: fx `rumjagt001`

Udfyld derefter:
- **Kategori:** Uddannelse (sekundær: Spil).
- **Kids-kategori:** Slå *Made for Kids* til og vælg aldersgruppen **9–11 år** (3. klasse).
- **Aldersgrænse:** Besvar spørgeskemaet. Der er ingen vold mod personer, kun meteorer, så det giver 4+.
- **App-privatliv:** Vælg "Vi indsamler ikke data fra denne app".
- **Privatlivspolitik-URL:** Kræves. Brug teksten i [PRIVATLIVSPOLITIK.md](PRIVATLIVSPOLITIK.md), og læg den på en offentlig side (fx GitHub Pages i et offentligt repo, Google Sites eller din egen hjemmeside).
- **Skærmbilleder:** Til iPad 13" (2064 × 2752 eller 2752 × 2064). Tag dem i Simulatoren (iPad Pro 13") med ⌘S.
- **Beskrivelse:** Se forslaget nedenfor.

## 4. Upload
1. I Xcode: vælg **Any iOS Device (arm64)** som mål.
2. **Product → Archive**.
3. Når Organizer åbner: **Distribute App → App Store Connect → Upload**.
4. Efter 10–30 minutter dukker buildet op i App Store Connect under **TestFlight**. Test det gerne der først.
5. Vælg buildet under din app-version, og tryk **Send til gennemgang**.

Ved nye versioner hæves **Version** og **Build** under General i Xcode, før du arkiverer.

## Krav for børneapps (Kids Category) – allerede opfyldt
- Ingen reklamer, ingen tredjeparts-analyse og ingen sporing.
- Ingen køb i appen og ingen links ud af appen (derfor kræves ingen "forældre-lås").
- Virker uden internet. Fremskridt gemmes kun lokalt på iPad'en.

## Forslag til App Store-tekst
**Undertitel:** Skyd de rigtige endelser

**Beskrivelse:**
> Bliv rumpilot og red galaksen med dansk grammatik.
> I Rumjagt mangler der en endelse i sætningen, og du skal skyde meteoren med den rigtige. Er det "legede" eller "legte"? "Huset" eller "husen"?
>
> • 7 planeter med nutid, flertal, bestemt form, datid, "har"-ord og tillægsord
> • Rum-bossen til sidst, hvor alt blandes
> • Huskeregler før hver bane og forklaringer, når man skyder forkert
> • Sætningerne læses op med dansk stemme
> • Stjerner, combo og rang fra Kadet til Rum-mester
> • Ingen reklamer, ingen køb, ingen dataindsamling
>
> Lavet til elever i 3. klasse.

**Søgeord:** dansk,stavning,grammatik,endelser,skole,3. klasse,læsning,rumspil,læring,børn
