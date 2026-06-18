const fs = require('fs');

// 1. Fix index.html by restoring data-lang buttons
let html = fs.readFileSync('index.html', 'utf8');

// A function to restore based on label
function restoreLangBtns(content, className) {
  const labels = {
    'DE': 'de',
    'FR': 'fr',
    'IT': 'it',
    'EN': 'en',
    'PT': 'pt-br'
  };
  
  for (const [label, langKey] of Object.entries(labels)) {
    // Regex to match the <a> tag for this specific label and class
    const r = new RegExp(`<a href="[^"]*" class="([^"]*${className}[^"]*)"[^>]*>${label}<\\/a>`, 'g');
    content = content.replace(r, (match, classes) => {
      // Remove the active classes if any, to reset to template state
      let cleanClasses = classes;
      if (className === 'footer-lang-btn') {
        cleanClasses = 'footer-lang-btn px-3 py-1.5 text-sm rounded-md transition-colors bg-white/10 text-white/70 hover:bg-white/20';
      } else if (className === 'mobile-lang-btn') {
        cleanClasses = 'mobile-lang-btn px-3 py-1.5 text-sm rounded-md transition-colors bg-white/10 border border-border/50 text-muted-foreground hover:bg-secondary hover:text-foreground';
      } else {
        cleanClasses = 'flex w-full items-center px-4 py-2 text-sm text-left text-muted-foreground hover:bg-secondary';
      }
      return `<button class="${cleanClasses}" data-lang="${langKey}">${label}</button>`;
    });
  }
  return content;
}

html = restoreLangBtns(html, 'footer-lang-btn');
html = restoreLangBtns(html, 'mobile-lang-btn');
html = restoreLangBtns(html, 'flex w-full'); // desktop dropdown

fs.writeFileSync('index.html', html, 'utf8');


// 2. Fix build-languages.js
let buildJs = fs.readFileSync('build-languages.js', 'utf8');

// Update the regexes to match both <button> and <a>
buildJs = buildJs.replace(/const dropdownButtonRegex = \/<button class="flex w-full items-center px-4 py-2\[\^>\]\*data-lang="\(\[\^"\]\+\)"\[\^>\]\*>([\s\S]*?)<\\\/button>\/g;/,
  'const dropdownButtonRegex = /<(?:button|a)[^>]*class="flex w-full items-center px-4 py-2[^>]*data-lang="([^"]+)"[^>]*>([\\s\\S]*?)<\\/(?:button|a)>/g;');

buildJs = buildJs.replace(/const mobileButtonRegex = \/<button class="mobile-lang-btn\[\^>\]\*data-lang="\(\[\^"\]\+\)"\[\^>\]\*>([\s\S]*?)<\\\/button>\/g;/,
  'const mobileButtonRegex = /<(?:button|a)[^>]*class="mobile-lang-btn[^>]*data-lang="([^"]+)"[^>]*>([\\s\\S]*?)<\\/(?:button|a)>/g;');

buildJs = buildJs.replace(/const footerButtonRegex = \/<button class="footer-lang-btn\[\^>\]\*data-lang="\(\[\^"\]\+\)"\[\^>\]\*>([\s\S]*?)<\\\/button>\/g;/,
  'const footerButtonRegex = /<(?:button|a)[^>]*class="footer-lang-btn[^>]*data-lang="([^"]+)"[^>]*>([\\s\\S]*?)<\\/(?:button|a)>/g;');

// Add data-lang to the output <a> tags and append index.html to targetUrl
// Desktop
buildJs = buildJs.replace(/const targetUrl = cfg\.path \? `\.\.\/\$\{targetCfg\.path \? targetCfg\.path \+ '\/' : ''\}` : \(targetCfg\.path \? `\$\{targetCfg\.path\}\/` : '\.\/'\);/g,
  "const targetUrl = cfg.path ? `../${targetCfg.path ? targetCfg.path + '/index.html' : 'index.html'}` : (targetCfg.path ? `${targetCfg.path}/index.html` : 'index.html');");

buildJs = buildJs.replace(/return `<a href="\$\{targetUrl\}" class="\$\{classes\}" role="menuitem">\$\{labelText\}<\/a>`;/,
  'return `<a href="${targetUrl}" data-lang="${targetLang}" class="${classes}" role="menuitem">${labelText}</a>`;');

buildJs = buildJs.replace(/return `<a href="\$\{targetUrl\}" class="\$\{classes\}">\$\{labelText\}<\/a>`;/g,
  'return `<a href="${targetUrl}" data-lang="${targetLang}" class="${classes}">${labelText}</a>`;');

buildJs = buildJs.replace(/return `<a href="\$\{targetUrl\}" class="\$\{classes\}" \$\{isActive \? 'aria-current="page"' : ''\}>\$\{labelText\}<\/a>`;/,
  'return `<a href="${targetUrl}" data-lang="${targetLang}" class="${classes}" ${isActive ? \'aria-current="page"\' : \'\'}>${labelText}</a>`;');

fs.writeFileSync('build-languages.js', buildJs, 'utf8');
console.log('Fixed routing script successfully.');
