/* =====================================================================
   CODE DU SITE : normalement, vous n'avez pas besoin de modifier ce fichier
   ===================================================================== */
(function () {
  var WA = "221776887373";   // numéro WhatsApp (sans le +)

  /* ---------- Petits outils ---------- */
  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
  function wa(text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); }
  function fcfa(n) { return new Intl.NumberFormat("fr-FR").format(n).replace(/ /g, " ") + " FCFA"; }

  /* ---------- Lecture d'un tableau Google Sheets (CSV) ---------- */
  // Transforme le texte CSV en lignes et colonnes (gère les guillemets et les virgules dans le texte)
  function parseCSV(text) {
    var rows = [], row = [], cell = "", q = false, i, c;
    text = text.replace(/^﻿/, "");
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  // Rend un titre de colonne comparable : « Ancien prix » devient « ancienprix »
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "");
  }
  // Télécharge le tableau et renvoie une liste d'objets (un par ligne)
  function loadSheet(url) {
    return fetch(url, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    }).then(function (t) {
      var rows = parseCSV(t);
      if (rows.length < 2) return [];
      var head = rows[0].map(norm);
      return rows.slice(1).filter(function (r) {
        return r.some(function (c) { return c.trim() !== ""; });
      }).map(function (r) {
        var o = {};
        head.forEach(function (h, i) { o[h] = (r[i] || "").trim(); });
        return o;
      });
    });
  }
  // Prend la première colonne trouvée parmi plusieurs noms possibles
  function pick(o, names) {
    for (var i = 0; i < names.length; i++) if (o[names[i]]) return o[names[i]];
    return "";
  }
  function toNumber(s) { var n = parseInt(String(s).replace(/[^\d]/g, ""), 10); return isNaN(n) ? 0 : n; }
  function isYes(s) { return /^(oui|yes|vrai|true|1|x)$/i.test(String(s).trim()); }

  // Une photo peut être : un lien Google Drive, une adresse https://..., ou un nom de fichier
  function imageUrl(v) {
    if (!v) return "";
    if (/drive\.google\.com|docs\.google\.com/.test(v)) {
      var m = v.match(/\/d\/([\w-]+)/) || v.match(/[?&]id=([\w-]+)/);
      if (m) return "https://drive.google.com/thumbnail?id=" + m[1] + "&sz=w1000";
    }
    return v;
  }
  // Icône de secours quand il n'y a pas de photo
  function iconFor(cat) {
    var c = norm(cat);
    if (/smart|phone|telephone|mobile/.test(c)) return "📱";
    if (/ordi|pc|laptop|macbook/.test(c)) return "💻";
    if (/audio|casque|ecout|son/.test(c)) return "🎧";
    if (/tv|image|ecran|tele/.test(c)) return "📺";
    if (/gam|jeu|console/.test(c)) return "🎮";
    if (/access/.test(c)) return "🔌";
    return "📦";
  }
  // Une ligne du tableau devient un produit du site
  function rowToProduct(o) {
    var name = pick(o, ["nom", "produit", "name", "titre"]);
    if (!name) return null;
    if (/^(non|no|0|faux|false)$/i.test(pick(o, ["actif", "visible", "afficher"]))) return null;
    var cat = pick(o, ["categorie", "category", "rayon"]);
    return {
      name: name,
      price: toNumber(pick(o, ["prix", "price", "prixfcfa"])),
      old: toNumber(pick(o, ["ancienprix", "prixbarre", "old", "prixavant"])),
      desc: pick(o, ["description", "desc", "details"]),
      tag: pick(o, ["etiquette", "tag", "badge"]),
      promo: isYes(pick(o, ["promo", "promotion"])),
      image: imageUrl(pick(o, ["image", "photo", "lienphoto", "img"])),
      icon: iconFor(cat)
    };
  }

  /* ---------- Boutons WhatsApp ---------- */
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = wa(a.getAttribute("data-wa"));
    a.target = "_blank"; a.rel = "noopener";
  });

  /* ---------- Produits ---------- */
  var grid = document.getElementById("products");
  function renderProducts(list) {
    grid.innerHTML = "";
    if (!list.length) { grid.innerHTML = '<p class="loading">Les produits arrivent bientôt.</p>'; return; }
    list.forEach(function (p) {
      var el = document.createElement("article");
      el.className = "pcard";
      var img = p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : "";
      var priceHtml = p.price ? "<b>" + fcfa(p.price) + "</b>" : "<b>Prix sur demande</b>";
      if (p.price && p.old) priceHtml += "<s>" + fcfa(p.old) + "</s>";
      var msg = "Bonjour Multimédia Distribution, je souhaite commander : " + p.name +
        (p.price ? " (" + fcfa(p.price) + ")" : "") + ". Merci de me confirmer la disponibilité.";
      el.innerHTML =
        '<div class="pimg"><div class="ph" aria-hidden="true">' + (p.icon || "📦") + "</div>" + img +
        (p.tag ? '<span class="tag">' + esc(p.tag) + "</span>" : "") +
        (p.promo ? '<span class="promo">Promo</span>' : "") + "</div>" +
        '<div class="pbody"><h3>' + esc(p.name) + "</h3><p>" + esc(p.desc || "") + "</p>" +
        '<div class="price">' + priceHtml + "</div>" +
        '<a class="btn btn-orange btn-block" target="_blank" rel="noopener" href="' + wa(msg) + '">' +
        '<svg class="ic"><use href="#i-chat"/></svg>Commander</a></div>';
      grid.appendChild(el);
    });
  }
  if (window.PRODUCTS_SHEET_URL) {
    grid.innerHTML = '<p class="loading">Chargement du catalogue…</p>';
    loadSheet(window.PRODUCTS_SHEET_URL).then(function (rows) {
      var list = rows.map(rowToProduct).filter(Boolean);
      renderProducts(list.length ? list : PRODUCTS);   // tableau vide : on garde la liste de products.js
    }).catch(function () { renderProducts(PRODUCTS); }); // tableau inaccessible : idem
  } else {
    renderProducts(PRODUCTS);
  }

  /* ---------- Avis ---------- */
  var rv = document.getElementById("reviews");
  function renderReviews(list) {
    rv.innerHTML = "";
    if (!list.length) {
      rv.style.display = "block";
      rv.innerHTML = '<p class="no-reviews">Les avis de nos clients seront affichés ici. Vous avez acheté chez nous ? <a target="_blank" rel="noopener" href="' +
        wa("Bonjour Multimédia Distribution, je souhaite laisser un avis.") + '">Donnez votre avis sur WhatsApp</a>.</p>';
      return;
    }
    rv.style.display = "";
    list.forEach(function (r) {
      var s = "";
      for (var i = 0; i < 5; i++) s += '<svg class="ic ' + (i < r.stars ? "" : "off") + '"><use href="#i-star"/></svg>';
      var ini = r.name.split(" ").map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
      var d = document.createElement("article");
      d.className = "review";
      d.innerHTML = '<div class="stars" aria-label="' + r.stars + ' sur 5">' + s + "</div><q>" + esc(r.text) + "</q>" +
        '<div class="who"><span class="av">' + esc(ini) + "</span><div><b>" + esc(r.name) + "</b><small>" + esc(r.place || "") + "</small></div></div>";
      rv.appendChild(d);
    });
  }
  if (window.REVIEWS_SHEET_URL) {
    loadSheet(window.REVIEWS_SHEET_URL).then(function (rows) {
      var list = rows.map(function (o) {
        var text = pick(o, ["avis", "texte", "commentaire", "text"]);
        if (!text) return null;
        var stars = parseInt(pick(o, ["etoiles", "note", "stars"]), 10);
        return { stars: Math.min(5, Math.max(1, isNaN(stars) ? 5 : stars)), text: text,
                 name: pick(o, ["nom", "name"]) || "Client", place: pick(o, ["lieu", "quartier", "ville", "place"]) };
      }).filter(Boolean);
      renderReviews(list.length ? list : REVIEWS);
    }).catch(function () { renderReviews(REVIEWS); });
  } else {
    renderReviews(REVIEWS);
  }

  /* ---------- Menu mobile ---------- */
  var btn = document.querySelector(".menu-btn"), nav = document.getElementById("nav");
  btn.addEventListener("click", function () { var o = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", o); });
  nav.addEventListener("click", function () { nav.classList.remove("open"); btn.setAttribute("aria-expanded", false); });

  /* ---------- Menu : lien actif selon la section visible + apparition au scroll ---------- */
  var links = {}; nav.querySelectorAll("a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && links[e.target.id]) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("active"); });
          links[e.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });

    var rev = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-visible"); rev.unobserve(e.target); } });
    }, { threshold: 0.1 });
    document.querySelectorAll("main .section, .cta-final").forEach(function (s) { s.classList.add("reveal"); rev.observe(s); });
  }

  /* ---------- Fenêtres (politique de confidentialité, conditions générales) ---------- */
  document.querySelectorAll("[data-open]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var d = document.getElementById(a.getAttribute("data-open"));
      if (d && d.showModal) d.showModal();
    });
  });
  document.querySelectorAll("dialog").forEach(function (d) {
    d.addEventListener("click", function (e) { if (e.target === d || e.target.hasAttribute("data-close")) d.close(); });
  });

  /* ---------- Cookies + mesure d'audience (chargée seulement après accord) ---------- */
  var banner = document.getElementById("cookie-banner");
  function get() { try { return localStorage.getItem("cookie-consent"); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem("cookie-consent", v); } catch (e) {} }
  function loadAnalytics() {
    var s = document.createElement("script");
    s.defer = true; s.src = "https://plausible.io/js/script.js";
    s.setAttribute("data-domain", "example.com");   // à remplacer par votre vrai nom de domaine
    document.head.appendChild(s);
  }
  if (!get()) banner.hidden = false; else if (get() === "yes") loadAnalytics();
  document.getElementById("cookie-accept").onclick = function () { set("yes"); banner.hidden = true; loadAnalytics(); };
  document.getElementById("cookie-refuse").onclick = function () { set("no"); banner.hidden = true; };
  document.getElementById("cookie-settings").onclick = function () { banner.hidden = false; };
})();