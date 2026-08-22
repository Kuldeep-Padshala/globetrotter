const fs = require('fs');
let code = fs.readFileSync('f2/src/components/M3_budget.jsx', 'utf8');
code = code.replace(
  /<option value="Alex">Alex<\/option>[\s\S]*?<option value="Sarah">Sarah<\/option>/g,
  '{currentTravelers.map((t) => (<option key={t.name} value={t.name}>{t.name}</option>))}'
);
fs.writeFileSync('f2/src/components/M3_budget.jsx', code);
console.log('done');
