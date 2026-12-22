/* Rastreio do site My Broker: cada visita e clique vai para o painel (hubmybroker.com.br/painel).
   Guarda de onde a pessoa veio (utm_source, utm_medium, utm_campaign ou o site que mandou) durante a visita.
   Quem é da equipe (abriu o painel neste navegador) não entra nos números. */
(function () {
  var API = "https://www.gpsdoincorporador.com.br/api/evento";
  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function set(store, k, v) { try { window[store].setItem(k, v); } catch (e) {} }
  if (get("localStorage", "mb_equipe")) return;

  /* Pixel do Meta (conta de anúncios My Broker): visita, interesse na Academia, clique em comprar, WhatsApp e formulário.
     Com ele os patrocinados aprendem quem realmente compra e conversa. */
  var PIXEL = "1246014229756406";
  !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0;
    t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", PIXEL);
  /* 2º pixel: [ACADEMIA_DE_VENDAS], da conta de anúncios Academia de Vendas (perfis @academiadevendasmb e @mybrokerimobiliaria).
     Com dois "init", cada evento abaixo vai para os dois pixels. */
  fbq("init", "540424827625639");
  fbq("track", "PageView");
  if (/\/academia\//.test(location.pathname)) fbq("track", "ViewContent", {content_name: "Academia de Vendas 27", content_category: "evento"});
  else if (/franquia/.test(location.pathname)) fbq("track", "ViewContent", {content_name: "Franquia My Broker", content_category: "franquia"});
  function px(ev, dados) { try { fbq("track", ev, dados || {}); } catch (e) {} }

  var id = get("localStorage", "mb_v");
  if (!id) {
    id = "";
    for (var i = 0; i < 20; i++) id += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)];
    set("localStorage", "mb_v", id);
  }

  var q = new URLSearchParams(location.search);
  var origem = get("sessionStorage", "mb_o"), meio = get("sessionStorage", "mb_m") || "", campanha = get("sessionStorage", "mb_c") || "";
  /* o anúncio exato (utm_content={{ad.name}} no link do Meta), guardado na visita até a compra */
  if (q.get("utm_content")) set("sessionStorage", "mb_a", q.get("utm_content").slice(0, 80));
  var anuncio = get("sessionStorage", "mb_a") || "";
  if (!origem || q.get("utm_source")) {
    var src = (q.get("utm_source") || "").toLowerCase(), med = (q.get("utm_medium") || "").toLowerCase();
    var ref = ""; try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (e) {}
    var pago = /paid|cpc|ads?|patrocinado/.test(med);
    if (src) {
      origem = /youtube|^yt$/.test(src) ? "youtube"
        : /instagram|^ig$/.test(src) ? (pago ? "anuncio" : "instagram")
        : /facebook|^fb$|meta/.test(src) ? (pago ? "anuncio" : "facebook")
        : /google/.test(src) ? "google" : /whats|^wa$/.test(src) ? "whatsapp"
        : /^(an|msg|th|audience_network|messenger|threads)$/.test(src) && pago ? "anuncio" : "outro";
    } else if (q.get("fbclid")) origem = "anuncio";
    else if (q.get("gclid")) origem = "google";
    else if (/youtube|youtu\.be/.test(ref)) origem = "youtube";
    else if (/instagram/.test(ref)) origem = "instagram";
    else if (/facebook|fb\.com/.test(ref)) origem = "facebook";
    else if (/google\./.test(ref)) origem = "google";
    else if (/whatsapp|wa\.me/.test(ref)) origem = "whatsapp";
    else if (ref && !/hubmybroker/.test(ref)) origem = "outro";
    else origem = origem || "direto";
    meio = med || (src ? "" : ref && !/hubmybroker/.test(ref) ? "link" : meio);
    /* onde o anúncio apareceu (fb, ig, an = Audience Network, msg, th): fica no meio, ex. "paid_an" */
    if (src && pago) meio = (med + "_" + src).slice(0, 40);
    campanha = q.get("utm_campaign") || (src ? "" : campanha);
    set("sessionStorage", "mb_o", origem); set("sessionStorage", "mb_m", meio); set("sessionStorage", "mb_c", campanha);
  }

  function envia(tipo) {
    var body = JSON.stringify({site: "mybroker", tipo: tipo, visitante: id, origem: origem, meio: meio, campanha: campanha, anuncio: anuncio,
      pagina: location.pathname.replace(/^.*?(\/academia\/|\/jp-summit\/|\/[^\/]*$)/, "$1") || "/"});
    try { fetch(API, {method: "POST", mode: "no-cors", keepalive: true, body: body}); } catch (e) {}
  }
  envia("visita");

  document.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("a,[data-buy]") : null;
    if (!el) return;
    var buy = el.getAttribute("data-buy");
    if (buy && el.href && /hotmart\.com/.test(el.href)) {
      /* leva o anúncio (ou a campanha) para a venda no Hotmart, no campo src */
      try { var u = new URL(el.href); u.searchParams.set("sck", "site"); var s = anuncio || campanha || origem || ""; if (s) u.searchParams.set("src", s.slice(0, 60)); el.href = u.toString(); } catch (er) {}
    }
    if (buy && el.href && /baladapp\.com/.test(el.href)) {
      /* leva o anúncio (ou a campanha) para a venda no BaladApp, nas UTMs */
      try { var ub = new URL(el.href); ub.searchParams.set("utm_source", origem || "hubmybroker"); ub.searchParams.set("utm_medium", meio || "site"); var sb = anuncio || campanha || ""; if (sb) ub.searchParams.set("utm_content", sb.slice(0, 60)); el.href = ub.toString(); } catch (er) {}
    }
    if (buy) { px("InitiateCheckout", {content_name: (/^JP-/.test(buy) ? "Academia de Vendas João Pessoa - " + buy.slice(3) : "Academia de Vendas 27 - " + buy), currency: "BRL"}); return envia("comprar_" + buy.toLowerCase().replace("-", "_")); }
    var href = el.getAttribute("href") || "";
    if (/wa\.me|whatsapp\.com/.test(href) && !el.hasAttribute("data-sem-ref")) {
      /* a origem da visita vai no fim da mensagem, "(ref: anuncio · nome_do_anuncio)": o CRM grava e mostra na ficha do lead */
      try {
        var u2 = new URL(el.href), t = u2.searchParams.get("text") || "";
        var det = (anuncio || campanha || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9_.-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 50);
        var ref = "(ref: " + (origem || "direto") + (det ? " · " + det : "") + ")";
        if (!/\(ref:/.test(t)) { u2.searchParams.set("text", (t ? t + " " : "") + ref); el.href = u2.toString(); }
      } catch (er) {}
    }
    if (/wa\.me|whatsapp\.com/.test(href)) { px("Contact", {content_name: /academia/.test(location.pathname) ? "Academia" : /franquia/.test(location.pathname) ? "Franquia" : "Site"}); envia("whatsapp"); }
    else if (/mybroker-portal|portal/.test(href) && /^https?:/.test(href)) envia("portal");
  }, true);
  /* páginas com formulário em etapas (Imersão) avisam os próprios eventos: abriu, enviou */
  window.mbRastreio = function (tipo, pixel, dados) { if (pixel) px(pixel, dados); envia(tipo); };
  document.addEventListener("submit", function (e) {
    if (e.target && e.target.hasAttribute && e.target.hasAttribute("data-rastreio")) return;
    var p = location.pathname;
    px("Lead", {content_name: /franquia/.test(p) ? "Franquia" : /corretor/.test(p) ? "Corretor" : "Contato"});
    envia(/franquia/.test(p) ? "form_franquia" : /corretor/.test(p) ? "form_corretor" : "whatsapp");
  }, true);
})();
