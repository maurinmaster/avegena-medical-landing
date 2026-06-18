const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

const startIdx = html.indexOf('<!-- Location 2 -->');
const endIdx = html.indexOf('<!-- Location 3 -->');

if (startIdx !== -1 && endIdx !== -1) {
  let loc2 = html.substring(startIdx, endIdx);

  // 1. Change name Luzern Zentrum -> Spreitenbach
  loc2 = loc2.replace('<h3 class="font-heading text-xl font-bold text-foreground">Luzern Zentrum</h3>', '<h3 class="font-heading text-xl font-bold text-foreground">Spreitenbach</h3>');
  
  // 2. Change WhatsApp number
  loc2 = loc2.replace('href="https://wa.me/41419216666"', 'href="https://wa.me/41564012000"');
  
  // 3. Change Google Maps link
  loc2 = loc2.replace(/href="https:\/\/maps\.google\.com\/\?q=Luzern\+Bahnhofstrasse"/, 'href="https://www.google.com/maps/place/Boostock+Praxis/@47.4193792,8.3647631,17z/data=!3m1!4b1!4m6!3m5!1s0x47900de6a9f4720d:0x7e61d7b65f8c558d!8m2!3d47.4193792!4d8.3647631!16s%2Fg%2F11fmz8vk3c?entry=ttu&g_ep=EgoyMDI2MDYxMy4wIKXMDSoASAFQAw%3D%3D"');

  // 4. Also update the visual text address just in case, since Luzern is no longer correct
  loc2 = loc2.replace('<span class="text-muted-foreground text-sm">Bahnhofstrasse 45, 6003 Luzern</span>', '<span class="text-muted-foreground text-sm">Boostock Praxis, Spreitenbach</span>');
  
  html = html.substring(0, startIdx) + loc2 + html.substring(endIdx);
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('Location 2 updated successfully.');
} else {
  console.error('Could not find Location 2 blocks.');
}
