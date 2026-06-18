const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

const startIdx = html.indexOf('<!-- Location 3 -->');
const endIdx = html.indexOf('<!-- FAQ Section -->');

if (startIdx !== -1 && endIdx !== -1) {
  let loc3 = html.substring(startIdx, endIdx);

  // 1. Change name Sursee -> Biel
  loc3 = loc3.replace('<h3 class="font-heading text-xl font-bold text-foreground">Sursee</h3>', '<h3 class="font-heading text-xl font-bold text-foreground">Biel</h3>');
  
  // 2. Change WhatsApp number
  loc3 = loc3.replace('href="https://wa.me/41419216666"', 'href="https://wa.me/41323223244"');
  
  // 3. Change Google Maps link
  loc3 = loc3.replace(/href="https:\/\/maps\.google\.com\/\?q=Sursee\+Centralstrasse"/, 'href="https://www.google.com/maps/place/Dr.+Westphal,+Avagena+Hausarztpraxis/@47.1358477,7.2337311,17z/data=!3m1!4b1!4m6!3m5!1s0x478e19000c13517f:0xde46c2ddec0350a1!8m2!3d47.1358477!4d7.2337311!16s%2Fg%2F11xcmq28w_?entry=tts&g_ep=EgoyMDI2MDYxMy4wIPu8ASoASAFQAw%3D%3D&skid=ac999025-f8db-4b62-9c40-fdf3231c2924"');

  // 4. Change the visual text address
  loc3 = loc3.replace('<span class="text-muted-foreground text-sm">Centralstrasse 8, 6210 Sursee</span>', '<span class="text-muted-foreground text-sm">Alpenstrasse 3, 2502 Biel, Suíça</span>');
  
  html = html.substring(0, startIdx) + loc3 + html.substring(endIdx);
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('Location 3 updated successfully.');
} else {
  console.error('Could not find Location 3 blocks.');
}
