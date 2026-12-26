var PRODUCTS_SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTantvexY3XBmgnHGKGDDIi_k45T-nP1QAMETZdh1y8IUtOIJUWwrr_61bRtiE5f_x_62IR8dk4T5Me/pub?gid=0&single=true&output=csv";

var REVIEWS_SHEET_URL = "";

var PRODUCTS = [
  { name: "iPhone 15 Pro Max 256 Go", icon: "📱", image: "", price: 1150000, old: 1290000, promo: true, tag: "Best-seller",
    desc: "Châssis en titane, puce A17 Pro et téléobjectif 5x. Écran 6,7 pouces ProMotion, batterie longue durée." },
  { name: "Samsung Galaxy S24 Ultra 512 Go", icon: "📱", image: "", price: 1095000,
    desc: "Écran 6,8 pouces Dynamic AMOLED, S Pen intégré et zoom optique 5x. Idéal pour la photo et le travail." },
  { name: "MacBook Air M3 13\" 8/256 Go", icon: "💻", image: "", price: 1245000, tag: "Nouveau",
    desc: "Puce Apple M3, 18 heures d'autonomie, silencieux et ultra léger. Parfait pour les étudiants et les créatifs." },
  { name: "HP Pavilion 15 Core i5 12e gén.", icon: "💻", image: "", price: 599000, old: 655000, promo: true,
    desc: "16 Go de RAM, SSD 512 Go, écran 15,6 pouces Full HD. Le compagnon fiable pour le bureau et les études." },
  { name: "Casque Sony WH-1000XM5", icon: "🎧", image: "", price: 279000, tag: "Coup de cœur",
    desc: "Réduction de bruit de référence, 30 heures d'autonomie et appels très clairs. Confort toute la journée." },
  { name: "TV Samsung QLED 55\" 4K", icon: "📺", image: "", price: 695000, old: 749000, promo: true,
    desc: "Dalle QLED 4K, 120 Hz et Smart TV Tizen. Un rendu lumineux et net pour le sport comme pour les films." }
];

var REVIEWS = [];