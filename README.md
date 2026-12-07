# Rumjagt – Stav Rigtigt

Et rumskydespil til iPad, hvor drenge (og piger) i 3. klasse lærer at lave **rigtige endelser** på dansk.
En sætning mangler en endelse, og meteorerne bærer forskellige endelser. Skyd den rigtige.

![Ikon](assets/icon-1024.png)

## Sådan virker spillet
- **7 planeter (baner):** Nutid (-r/-er), Flertal (-e/-er/-r), Bestemt form (-en/-et/-n/-t), Datid (-ede/-te), Har + ord (-et/-t), Tillægsord (ingen/-t/-e) og til sidst **Rum-bossen**, der blander det hele.
- Hver bane starter med en **mission-briefing** med huskeregel og eksempler.
- **Tryk** på en meteor for at skyde. Træk i raketten for at flytte den.
- Rigtigt skud: eksplosion, point og combo (op til x5). Sætningen læses højt med dansk stemme.
- Forkert skud, eller den rigtige meteor slipper forbi: Du mister et hjerte, og spillet stopper og forklarer **hvorfor** (fx "legte" → "legede"). Opgaven kommer igen lidt senere, så barnet øver den igen.
- 1–3 stjerner pr. bane, rang fra *Kadet* til *Rum-mester*. Fremskridt gemmes på enheden.
- Ingen reklamer, intet login, ingen dataindsamling og ingen internetforbindelse krævet.

## Prøv i browseren
```bash
npx serve www
```
Åbn adressen i Safari/Chrome. Med tastatur: piletaster flytter, mellemrum skyder.

## Tilføj eller ret opgaver
Alt indhold ligger i [`www/content.js`](www/content.js). En opgave skrives sådan:
```js
["I går ", "leg", "ede", " vi tagfat."]   // før, stamme, rigtig endelse, efter
```
Kør `npm run check` for at tjekke, at alle opgaver er gyldige.

## Byg til iPad og udgiv
Se [docs/UDGIVELSE.md](docs/UDGIVELSE.md).

## Teknik
- Spillet: HTML5 Canvas + JavaScript i `www/` (ingen afhængigheder).
- iOS-app: [Capacitor](https://capacitorjs.com) i `ios/` (Swift Package Manager, kun iPad).
