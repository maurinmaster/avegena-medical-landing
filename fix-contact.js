const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Remove floating mobile whatsapp button
html = html.replace(/<!-- Mobile WhatsApp Button -->[\s\S]*?<\/a>/, '');

// 2. Remove desktop header whatsapp button
html = html.replace(/<a href="https:\/\/wa\.me\/41419216666"[^>]*h-10 px-4 py-2 gap-2">[\s\S]*?<\/a>/, '');

// 3. Remove mobile drawer whatsapp button
html = html.replace(/<a href="https:\/\/wa\.me\/41419216666"[^>]*h-12 px-4 py-2 gap-2 w-full">[\s\S]*?<\/a>/, '');

// 4. Update Footer contact
const footerRegex = /<address class="not-italic text-sm text-white\/70">[\s\S]*?<\/address>/;
const newFooter = `<address class="not-italic text-sm text-white/70 space-y-2">
              <a href="mailto:geuensee@avegenamedical.ch" class="block hover:text-white transition-colors break-all">geuensee@avegenamedical.ch</a>
              <a href="mailto:spreitenbach@avegenamedical.ch" class="block hover:text-white transition-colors break-all">spreitenbach@avegenamedical.ch</a>
              <a href="mailto:biel@avegenamedical.ch" class="block hover:text-white transition-colors break-all">biel@avegenamedical.ch</a>
            </address>`;
html = html.replace(footerRegex, newFooter);

// 5. Update main Contact Section
const contactStart = html.indexOf('<!-- Contact Section -->');
const footerStart = html.indexOf('<!-- Footer -->');

if (contactStart !== -1 && footerStart !== -1) {
  let contactSec = html.substring(contactStart, footerStart);

  const newContactContent = `
        <div class="pt-12 grid md:grid-cols-3 gap-8 border-t border-border/60 mt-12 w-full max-w-5xl mx-auto">
          <!-- Geuensee -->
          <div class="bg-secondary/30 p-6 rounded-xl border border-border flex flex-col items-center sm:items-start text-center sm:text-left transition-all hover:border-accent/30 hover:shadow-md">
            <h3 class="font-heading text-xl font-bold text-primary mb-4">Geuensee</h3>
            <div class="space-y-4 w-full">
              <div>
                <span class="font-semibold text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">E-Mail</span>
                <a href="mailto:geuensee@avegenamedical.ch" class="text-sm font-medium text-accent hover:underline break-all">geuensee@avegenamedical.ch</a>
              </div>
              <div>
                <span class="font-semibold text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Telefon</span>
                <p class="text-base font-bold text-primary">+41 41 921 66 66</p>
              </div>
              <a href="https://wa.me/41419216666" target="_blank" rel="noopener noreferrer" class="inline-flex w-full items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background bg-[#25D366] hover:bg-[#20bd5a] text-white h-10 px-4 gap-2 mt-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
          <!-- Spreitenbach -->
          <div class="bg-secondary/30 p-6 rounded-xl border border-border flex flex-col items-center sm:items-start text-center sm:text-left transition-all hover:border-accent/30 hover:shadow-md">
            <h3 class="font-heading text-xl font-bold text-primary mb-4">Spreitenbach</h3>
            <div class="space-y-4 w-full">
              <div>
                <span class="font-semibold text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">E-Mail</span>
                <a href="mailto:spreitenbach@avegenamedical.ch" class="text-sm font-medium text-accent hover:underline break-all">spreitenbach@avegenamedical.ch</a>
              </div>
              <div>
                <span class="font-semibold text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Telefon</span>
                <p class="text-base font-bold text-primary">+41 56 401 20 00</p>
              </div>
              <a href="https://wa.me/41564012000" target="_blank" rel="noopener noreferrer" class="inline-flex w-full items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background bg-[#25D366] hover:bg-[#20bd5a] text-white h-10 px-4 gap-2 mt-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
          <!-- Biel -->
          <div class="bg-secondary/30 p-6 rounded-xl border border-border flex flex-col items-center sm:items-start text-center sm:text-left transition-all hover:border-accent/30 hover:shadow-md">
            <h3 class="font-heading text-xl font-bold text-primary mb-4">Biel</h3>
            <div class="space-y-4 w-full">
              <div>
                <span class="font-semibold text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">E-Mail</span>
                <a href="mailto:biel@avegenamedical.ch" class="text-sm font-medium text-accent hover:underline break-all">biel@avegenamedical.ch</a>
              </div>
              <div>
                <span class="font-semibold text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Telefon</span>
                <p class="text-base font-bold text-primary">+41 32 322 32 44</p>
              </div>
              <a href="https://wa.me/41323223244" target="_blank" rel="noopener noreferrer" class="inline-flex w-full items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background bg-[#25D366] hover:bg-[#20bd5a] text-white h-10 px-4 gap-2 mt-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
`;

  contactSec = contactSec.replace(/<div class="pt-4 flex justify-center">[\s\S]*?<\/section>/, newContactContent + '\n      </div>\n    </section>');
  contactSec = contactSec.replace('max-w-[800px]', 'max-w-[1200px]');
  
  html = html.substring(0, contactStart) + contactSec + html.substring(footerStart);
} else {
  console.error("Could not find contact section");
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Update complete');
