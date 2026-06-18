const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

const regex = /<!-- Column 3 - Contact -->[\s\S]*?<!-- Column 4 - Language Switcher Footer -->/;

const newStr = `<!-- Column 3 - Contact -->
        <div>
          <h3 data-i18n="footer_contact" class="font-semibold text-white mb-4">Kontakt</h3>
          <ul class="space-y-4">
            <li>
              <span data-i18n="contact_phone" class="text-xs text-white/50 block mb-1">Telefon</span>
              <ul class="space-y-1">
                <li class="text-sm text-white/70">+41 41 921 66 66 - Geuensee</li>
                <li class="text-sm text-white/70">+41 56 401 20 00 - Spreitenbach</li>
                <li class="text-sm text-white/70">+41 32 322 32 44 - Biel</li>
              </ul>
            </li>
            <li>
              <span data-i18n="contact_email" class="text-xs text-white/50 block mb-1">E-Mail</span>
              <a href="mailto:drwestphal@avegenamedical.ch" class="text-sm text-white/70 hover:text-white transition-colors">drwestphal@avegenamedical.ch</a>
            </li>
          </ul>
        </div>

        <!-- Column 4 - Language Switcher Footer -->`;

if (regex.test(html)) {
  html = html.replace(regex, newStr);
  fs.writeFileSync('index.html', html, 'utf8');
  console.log("Footer updated successfully via regex.");
} else {
  console.error("Regex not matched.");
}
