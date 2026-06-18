const fs = require('fs');

// 1. Process index.html
let html = fs.readFileSync('index.html', 'utf8');

// Replace WhatsApp number
html = html.replace(/https:\/\/wa\.me\/41000000000/g, 'https://wa.me/41419216666');

// Replace phone number
html = html.replace(/\+41 41 000 00 00/g, '+41 41 921 66 66');

// Replace streetAddress in schema
html = html.replace(/"streetAddress":\s*"Musterstrasse 12"/g, '"streetAddress": "Postmatte 4"');

// Replace Geuensee written address in cards and footer
html = html.replace(/<span class="text-muted-foreground text-sm">Musterstrasse 12, 6232 Geuensee<\/span>/g, '<span class="text-muted-foreground text-sm">Postmatte 4, 6232 Geuensee, Suíça - Geuensee</span>');
html = html.replace(/<span class="text-sm text-white\/70">Musterstrasse 12, 6232 Geuensee<\/span>/g, '<span class="text-sm text-white/70">Postmatte 4, 6232 Geuensee, Suíça - Geuensee</span>');

// Remove attendance hours (Regex to match the flex container and its contents)
// The hours block looks like: <div class="flex items-start gap-3">\s*<svg.*?>.*?<\/svg>\s*<span class="text-muted-foreground text-sm">(Mo–Fr|Mo–Do).*?<\/span>\s*<\/div>
html = html.replace(/<div class="flex items-start gap-3">\s*<svg[^>]*><circle cx="12" cy="12" r="10"\/><polyline points="12 6 12 12 16 14"\/><\/svg>\s*<span class="text-muted-foreground text-sm">.*?<\/span>\s*<\/div>/g, '');

// Replace Geuensee map link
html = html.replace(/href="https:\/\/maps\.google\.com\/\?q=Geuensee\+Luzern"/g, 'href="https://maps.google.com/?q=Postmatte+4,+6232+Geuensee,+Su%C3%AD%C3%A7a+-+Geuensee"');

fs.writeFileSync('index.html', html, 'utf8');

// 2. Process build-languages.js
let buildJs = fs.readFileSync('build-languages.js', 'utf8');
buildJs = buildJs.replace(/'streetAddress':\s*'Musterstrasse 12'/g, "'streetAddress': 'Postmatte 4'");
buildJs = buildJs.replace(/\+41 41 000 00 00/g, '+41 41 921 66 66');
fs.writeFileSync('build-languages.js', buildJs, 'utf8');
