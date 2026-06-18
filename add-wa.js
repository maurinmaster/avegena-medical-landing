const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const waBtn = `
                <a href="https://wa.me/41419216666" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center rounded-md text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-[#25D366] hover:bg-[#20bd5a] text-white h-8 px-3 gap-1.5 mt-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
                  <span>WhatsApp</span>
                </a>`;

// Find all route plan links
const mapRegex = /(<a href="https:\/\/maps\.google\.com\/\?q=[^"]+"[^>]*>[\s\S]*?<span data-i18n="route_plan">Route planen<\/span>[\s\S]*?<\/svg>\s*<\/a>)/g;

html = html.replace(mapRegex, (match) => {
  return '<div class="flex items-center justify-between border-t border-border/50 pt-4 mt-2">\n              ' + match.replace('mt-4 ', '') + waBtn.replace(' mt-4', '') + '\n              </div>';
});

fs.writeFileSync('index.html', html, 'utf8');
