/* ==========================================================================
   Avegena — Chat Widget (IA conversacional)
   F4: comportamento + resposta MOCK (demo). A integração real com o backend
   (Railway/OpenRouter) entra na F5 — ver bloco marcado "MOCK".
   Vanilla JS, sem dependências. Reusa o objeto global `translations` (i18n.js).
   ========================================================================== */
(function () {
  "use strict";

  // ---- Configuração ------------------------------------------------------
  // Em localhost usa o backend local (:3000); em produção, a URL pública (Railway).
  var BACKEND_URL =
    location.hostname === "localhost" || location.hostname === "127.0.0.1"
      ? "http://localhost:3000"
      : "https://AVEGENA-BACKEND.up.railway.app"; // TODO(deploy): trocar pela URL real do Railway
  var USE_MOCK = false;

  var STORAGE_KEY = "avgChatHistory";
  var SESSION_KEY = "avgChatSession";

  function init() {
    var root = document.getElementById("avg-chat");
    if (!root) return;
    var launcher = document.getElementById("avg-chat-launcher");
    var panel = document.getElementById("avg-chat-panel");
    var closeBtn = document.getElementById("avg-chat-close");
    var messagesEl = document.getElementById("avg-chat-messages");
    var form = document.getElementById("avg-chat-form");
    var input = document.getElementById("avg-chat-input");
    var sendBtn = document.getElementById("avg-chat-send");
    var welcomeEl = document.getElementById("avg-chat-welcome");
    var titleEl = document.getElementById("avg-chat-title");
    var statusEl = panel ? panel.querySelector(".avg-chat-status") : null;
    if (!launcher || !panel || !messagesEl || !form || !input) return;

    // ---- i18n helper ----
    function langKey() {
      var raw = (document.documentElement.lang || "de").toLowerCase();
      if (typeof translations === "undefined") return raw;
      if (translations[raw]) return raw;
      var base = raw.split("-")[0];
      return translations[base] ? base : "de";
    }
    function t(key, fallback) {
      try {
        var lk = langKey();
        if (typeof translations !== "undefined" && translations[lk] && translations[lk][key] != null) {
          return translations[lk][key];
        }
      } catch (e) {}
      return fallback || "";
    }

    // Sincroniza os textos do widget com o idioma atual da página.
    // (welcome, placeholder, título, status e aria) — cobre tanto o carregamento
    // quanto a troca de idioma em tempo real do site.
    function applyLang() {
      if (titleEl) titleEl.textContent = t("chat_title", titleEl.textContent);
      if (statusEl) statusEl.textContent = t("chat_status", statusEl.textContent);
      if (welcomeEl) welcomeEl.textContent = t("chat_welcome", welcomeEl.textContent);
      if (input) input.placeholder = t("chat_input_placeholder", input.placeholder);
      if (launcher) launcher.setAttribute("aria-label", t("chat_title", "Chat"));
      if (sendBtn) sendBtn.setAttribute("aria-label", t("chat_send", "Send"));
    }
    applyLang();
    // O site troca de idioma alterando <html lang="..."> (script.js). Observamos
    // esse atributo para re-traduzir o widget junto, sem precisar recarregar.
    try {
      new MutationObserver(applyLang).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["lang"]
      });
    } catch (e) {}

    // ---- abrir / fechar ----
    function openPanel() {
      panel.classList.add("is-open");
      launcher.classList.add("is-hidden");
      setTimeout(function () { input.focus(); }, 250);
    }
    function closePanel() {
      panel.classList.remove("is-open");
      launcher.classList.remove("is-hidden");
    }
    launcher.addEventListener("click", openPanel);
    closeBtn.addEventListener("click", closePanel);

    // ---- render ----
    function scrollDown() { messagesEl.scrollTop = messagesEl.scrollHeight; }
    function escapeHtml(s) {
      return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    // Markdown mínimo e seguro (escapa HTML antes): **negrito**, *itálico*, quebras de linha.
    function mdToHtml(text) {
      var s = escapeHtml(text);
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
      s = s.replace(/\n/g, "<br>");
      return s;
    }
    function addBubble(text, role) {
      var div = document.createElement("div");
      var isUser = role === "user";
      div.className = "avg-chat-msg avg-chat-msg--" + (isUser ? "user" : "bot");
      if (isUser) { div.textContent = text; }
      else { div.innerHTML = mdToHtml(text); }
      messagesEl.appendChild(div);
      scrollDown();
      return div;
    }
    function showTyping() {
      var el = document.createElement("div");
      el.className = "avg-chat-typing";
      el.id = "avg-chat-typing";
      el.innerHTML = "<span></span><span></span><span></span>";
      messagesEl.appendChild(el);
      scrollDown();
    }
    function hideTyping() {
      var el = document.getElementById("avg-chat-typing");
      if (el) el.parentNode.removeChild(el);
    }

    // ---- histórico (sessionStorage); o welcome estático NÃO entra aqui ----
    var history = [];
    function save() {
      try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(history)); } catch (e) {}
    }
    function restore() {
      try {
        var raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          arr.forEach(function (m) {
            if (m.role === "user") {
              addBubble(m.content, "user");
            } else {
              splitMessages(m.content).forEach(function (p) { addBubble(p, "bot"); });
            }
          });
          history = arr;
        }
      } catch (e) {}
    }
    function sessionId() {
      var id = "";
      try { id = sessionStorage.getItem(SESSION_KEY) || ""; } catch (e) {}
      if (!id) {
        id = "s-" + Math.random().toString(36).slice(2) + "-" + Date.now();
        try { sessionStorage.setItem(SESSION_KEY, id); } catch (e) {}
      }
      return id;
    }

    // ---- envio ----
    var busy = false;

    // Quebra a resposta do bot em mensagens separadas (delimitador "---").
    // Separa em balões: remove linhas só com "---" e corta nas linhas em branco.
    function splitMessages(text) {
      return String(text)
        .replace(/\r\n/g, "\n")
        .replace(/^[ \t]*-{3,}[ \t]*$/gm, "")
        .split(/\n{2,}/)
        .map(function (s) { return s.trim(); })
        .filter(Boolean);
    }

    // Renderiza cada mensagem como um balão, com "digitando" e pausa entre elas.
    function renderBotSequential(parts, done) {
      var i = 0;
      (function step() {
        if (i >= parts.length) { if (done) done(); return; }
        showTyping();
        var part = parts[i];
        // tempo de "digitação" proporcional ao tamanho (0,9s a 2,0s) — dá fluidez
        var typingMs = Math.max(900, Math.min(2000, 600 + part.length * 14));
        setTimeout(function () {
          hideTyping();
          addBubble(part, "bot");
          i++;
          setTimeout(step, 550); // pausa entre as mensagens
        }, typingMs);
      })();
    }

    function finishTurn() {
      busy = false;
      if (sendBtn) sendBtn.disabled = false;
      input.focus();
    }

    // ---- botões rápidos Sim/Não ----
    function clearQuickReplies() {
      var q = document.getElementById("avg-chat-quick");
      if (q && q.parentNode) q.parentNode.removeChild(q);
    }
    function renderQuickReplies() {
      clearQuickReplies();
      var wrap = document.createElement("div");
      wrap.className = "avg-chat-quick";
      wrap.id = "avg-chat-quick";
      [["chat_yes", "Sim"], ["chat_no", "Não"]].forEach(function (pair) {
        var label = t(pair[0], pair[1]);
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "avg-chat-quick-btn";
        btn.textContent = label;
        btn.addEventListener("click", function () { send(label); });
        wrap.appendChild(btn);
      });
      messagesEl.appendChild(wrap);
      scrollDown();
    }

    function send(text) {
      text = (text || "").trim();
      if (!text || busy) return;
      clearQuickReplies();
      addBubble(text, "user");
      history.push({ role: "user", content: text });
      save();
      input.value = "";
      autoGrow();
      busy = true;
      if (sendBtn) sendBtn.disabled = true;
      showTyping();

      getReply(text).then(function (res) {
        hideTyping();
        var reply = res.reply;
        history.push({ role: "assistant", content: reply });
        save();
        var parts = splitMessages(reply);
        if (!parts.length) parts = [reply];
        renderBotSequential(parts, function () {
          if (res.offerYesNo) renderQuickReplies();
          finishTurn();
        });
      }).catch(function () {
        hideTyping();
        addBubble(t("chat_error", "Sorry, please try again."), "bot");
        finishTurn();
      });
    }

    // ---- obtém a resposta ----
    function getReply(text) {
      // ===================== MOCK (F4) — substituído na F5 =================
      if (USE_MOCK || !BACKEND_URL) {
        return new Promise(function (resolve) {
          setTimeout(function () {
            resolve({ reply: "✅ (demo) Recebi: \"" + text + "\".", offerYesNo: false });
          }, 700);
        });
      }
      // ===================== Integração real (F5) ==========================
      return fetch(BACKEND_URL + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionId(),
          messages: history,
          pageLang: document.documentElement.lang || "de"
        })
      }).then(function (r) {
        if (!r.ok) throw new Error("backend " + r.status);
        return r.json();
      }).then(function (data) {
        var reply = (data && data.reply) || "";
        if (data && data.lead && data.lead.submitted && !reply) reply = t("chat_lead_thanks", "");
        return { reply: reply || t("chat_error", ""), offerYesNo: !!(data && data.offerYesNo) };
      });
    }

    // ---- input: Enter envia, Shift+Enter quebra linha, auto-grow ----
    function autoGrow() {
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 96) + "px";
    }
    input.addEventListener("input", autoGrow);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        send(input.value);
      }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      send(input.value);
    });

    restore();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
