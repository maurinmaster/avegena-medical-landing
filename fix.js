const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');
// Fix the garbled text
html = html.replace(/Postmatte 4, 6232 Geuensee, Su.+a - Geuensee/g, 'Postmatte 4, 6232 Geuensee, Suíça - Geuensee');
fs.writeFileSync('index.html', html, 'utf8');
