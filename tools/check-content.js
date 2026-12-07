// Tjekker at alt indhold er gyldigt: node tools/check-content.js
const fs = require("fs");
eval(fs.readFileSync(__dirname + "/../www/content.js", "utf8") + ";global.LEVELS=LEVELS;");
let errors = 0, n = 0;
for (const L of LEVELS) {
  if (!L.items) continue;
  for (const it of L.items) {
    n++;
    if (it.length < 4) { console.log("For få felter:", it); errors++; }
    if (!L.options.includes(it[2])) { console.log("Svar ikke i valgmuligheder:", L.id, it); errors++; }
  }
}
console.log(`${n} opgaver, ${errors} fejl`);
process.exit(errors ? 1 : 0);
