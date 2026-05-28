document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 1. LANGUAGE TRANSLATION (i18n) SYSTEM
  // ==========================================
  const langMenuBtn = document.getElementById("lang-menu-btn");
  const langMenuDropdown = document.getElementById("lang-menu-dropdown");

  // Toggle Desktop Language Dropdown
  if (langMenuBtn && langMenuDropdown) {
    langMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      langMenuDropdown.classList.toggle("hidden");
    });

    document.addEventListener("click", () => {
      langMenuDropdown.classList.add("hidden");
    });
  }

  // Update active state in selectors across the page
  const updateActiveLangSelectors = (langCode) => {
    // 1. Update Desktop Header button label
    const btnLabel = document.querySelector("#lang-menu-btn span");
    if (btnLabel) {
      btnLabel.textContent = langCode === "pt-br" ? "PT" : langCode.toUpperCase();
    }

    // 2. Update Desktop Dropdown active checks
    document.querySelectorAll("#lang-menu-dropdown button").forEach((btn) => {
      const itemLang = btn.getAttribute("data-lang");
      if (itemLang === langCode) {
        btn.classList.add("text-foreground", "font-semibold");
        btn.classList.remove("text-muted-foreground");
      } else {
        btn.classList.remove("text-foreground", "font-semibold");
        btn.classList.add("text-muted-foreground");
      }
    });

    // 3. Update Mobile Drawer buttons
    document.querySelectorAll(".mobile-lang-btn").forEach((btn) => {
      const itemLang = btn.getAttribute("data-lang");
      if (itemLang === langCode) {
        btn.className = "mobile-lang-btn px-3 py-1.5 text-sm rounded-md transition-colors bg-white border border-border text-foreground font-semibold";
      } else {
        btn.className = "mobile-lang-btn px-3 py-1.5 text-sm rounded-md transition-colors bg-white/10 border border-border/50 text-muted-foreground hover:bg-secondary hover:text-foreground";
      }
    });

    // 4. Update Footer buttons
    document.querySelectorAll(".footer-lang-btn").forEach((btn) => {
      const itemLang = btn.getAttribute("data-lang");
      if (itemLang === langCode) {
        btn.className = "footer-lang-btn px-3 py-1.5 text-sm rounded-md transition-colors bg-white text-foreground font-semibold";
      } else {
        btn.className = "footer-lang-btn px-3 py-1.5 text-sm rounded-md transition-colors bg-white/10 text-white/70 hover:bg-white/20";
      }
    });
  };

  // Set selected language and translate DOM
  const setLanguage = (langCode) => {
    if (typeof translations === "undefined" || !translations[langCode]) return;
    
    localStorage.setItem("preferredLanguage", langCode);
    document.documentElement.lang = langCode === "pt-br" ? "pt-BR" : langCode;

    // Translate standard text/HTML
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.getAttribute("data-i18n");
      if (translations[langCode][key] !== undefined) {
        element.textContent = translations[langCode][key];
      }
    });

    // Translate placeholders
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      const key = element.getAttribute("data-i18n-placeholder");
      if (translations[langCode][key] !== undefined) {
        element.placeholder = translations[langCode][key];
      }
    });

    updateActiveLangSelectors(langCode);
  };

  // Bind click event listeners to all selectors
  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const chosenLang = btn.getAttribute("data-lang");
      setLanguage(chosenLang);
    });
  });

  // Initialize Language (Check localStorage or default to German - original language)
  const getInitialLanguage = () => {
    const saved = localStorage.getItem("preferredLanguage");
    if (saved && translations[saved]) return saved;
    return "de";
  };

  // Trigger initial translation
  const initialLang = getInitialLanguage();
  setLanguage(initialLang);


  // ==========================================
  // 2. STICKY HEADER SCROLL EFFECT
  // ==========================================
  const header = document.querySelector("header");

  const handleScroll = () => {
    if (window.scrollY > 10) {
      header.classList.add(
        "bg-white/95",
        "backdrop-blur-sm",
        "shadow-sm",
        "border-b",
        "border-border"
      );
      header.classList.remove("bg-white");
    } else {
      header.classList.remove(
        "bg-white/95",
        "backdrop-blur-sm",
        "shadow-sm",
        "border-b",
        "border-border"
      );
      header.classList.add("bg-white");
    }
  };

  window.addEventListener("scroll", handleScroll);
  handleScroll();


  // ==========================================
  // 3. MOBILE MENU DRAWER (SLIDE-OVER)
  // ==========================================
  const mobileMenu = document.querySelector(".mobile-menu");
  const mobileMenuBackdrop = document.querySelector(".mobile-menu-backdrop");
  const mobileMenuTrigger = document.querySelector(".mobile-menu-trigger");
  const mobileMenuClose = document.querySelector(".mobile-menu-close");
  const mobileMenuLinks = document.querySelectorAll(".mobile-menu nav a");

  const openMobileMenu = () => {
    mobileMenu.classList.remove("translate-x-full", "pointer-events-none");
    mobileMenu.classList.add("pointer-events-auto");
    mobileMenuBackdrop.classList.remove("opacity-0", "pointer-events-none");
    mobileMenuBackdrop.classList.add("opacity-100", "pointer-events-auto");
    document.body.style.overflow = "hidden";
  };

  const closeMobileMenu = () => {
    mobileMenu.classList.add("translate-x-full", "pointer-events-none");
    mobileMenu.classList.remove("pointer-events-auto");
    mobileMenuBackdrop.classList.add("opacity-0", "pointer-events-none");
    mobileMenuBackdrop.classList.remove("opacity-100", "pointer-events-auto");
    document.body.style.overflow = "";
  };

  if (mobileMenuTrigger) mobileMenuTrigger.addEventListener("click", openMobileMenu);
  if (mobileMenuClose) mobileMenuClose.addEventListener("click", closeMobileMenu);
  if (mobileMenuBackdrop) mobileMenuBackdrop.addEventListener("click", closeMobileMenu);

  mobileMenuLinks.forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });


  // ==========================================
  // 4. FAQ ACCORDION (SMOOTH HEIGHT SLIDE)
  // ==========================================
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    const content = item.querySelector(".faq-content");
    const icon = item.querySelector(".faq-icon");

    trigger.addEventListener("click", () => {
      const isOpen = item.getAttribute("data-state") === "open";

      // Close all other open items
      faqItems.forEach((otherItem) => {
        if (otherItem !== item && otherItem.getAttribute("data-state") === "open") {
          otherItem.setAttribute("data-state", "closed");
          otherItem.classList.remove("shadow-sm");
          const otherContent = otherItem.querySelector(".faq-content");
          const otherIcon = otherItem.querySelector(".faq-icon");
          otherContent.style.maxHeight = "0px";
          if (otherIcon) otherIcon.style.transform = "rotate(0deg)";
        }
      });

      if (isOpen) {
        item.setAttribute("data-state", "closed");
        item.classList.remove("shadow-sm");
        content.style.maxHeight = "0px";
        if (icon) icon.style.transform = "rotate(0deg)";
      } else {
        item.setAttribute("data-state", "open");
        item.classList.add("shadow-sm");
        content.style.maxHeight = content.scrollHeight + "px";
        if (icon) icon.style.transform = "rotate(45deg)";
      }
    });
  });


});
