const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Contact section spacing
html = html.replace('<div class="pt-12 grid md:grid-cols-3 gap-8 border-t border-border/60 mt-12 w-full max-w-5xl mx-auto">', 
                    '<div class="pt-20 grid md:grid-cols-3 gap-8 border-t border-border/60 mt-20 w-full max-w-5xl mx-auto">');

// 2. Locations section spacing
html = html.replace('<div class="text-center mb-12 lg:mb-16">\n          <h2 class="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">\n            <span class="text-primary" data-i18n="locations_title_1">Unsere</span>', 
                    '<div class="text-center mb-20 lg:mb-24">\n          <h2 class="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">\n            <span class="text-primary" data-i18n="locations_title_1">Unsere</span>');

fs.writeFileSync('index.html', html, 'utf8');
