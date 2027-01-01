/* ORI · Sushi Bar · Omakase — menu + settings.
   Everything a non-coder needs to change lives in this file. */
window.ORI = {
  /* WhatsApp number for orders and reservations, digits only with country code
     (example: "96170123456"). Leave EMPTY for demo mode: WhatsApp still opens with the
     message written, but with no recipient, so nothing reaches ORI. */
  whatsapp: "",
  currency: "$",
  address: "Abdel Wahab Street, Achrafieh, Beirut",
  phone: "+961 70 174 764",
  instagram: "oribeirut",

  /* n = menu number, p = price, d = description, tag = small badge.
     film = this category has a chapter in the film at the top of the site.
            scene  = the folder of frames in frames/ (see README, "The film")
            title  = the big chapter title, line = the sentence under it
            item   = the position (starting at 0) of the dish the chapter offers to add
            order  = optional: where the chapter sits in the film (lower is earlier).
                     Chapters without it follow the order of the menu. */
  menu: [
    { id: "starters", film: { scene: "starters", title: "The Crunch", line: "Light batter, straight from the fryer.", item: 2 }, name: "Starters", items: [
      { n: "001", name: "Yuzu Edamame", p: 5, d: "Soy beans, salt, yuzu" },
      { n: "002", name: "Veggie Tempura", unit: "4 pcs", p: 7, d: "Sweet potato, carrots, asparagus, broccoli, pumpkin" },
      { n: "003", name: "Shrimp Tempura", unit: "6 pcs", p: 13 },
      { n: "004", name: "Teppanyaki Vegetables", p: 6 },
      { n: "005", name: "Shrimp Dynamite", p: 11 }
    ]},
    { id: "soups", name: "Soups", items: [
      { n: "006", name: "Miso Soup", p: 9, d: "Miso, spring onion, crab meat, tofu, wakame" },
      { n: "007", name: "Tom Yum", p: 11, d: "Thai lemongrass stock, shrimps, cherry tomatoes, mushrooms, coriander" },
      { n: "008", name: "Hamachi Soup", p: 12, d: "Hamachi, dried kombu, bonito flakes, onion, hon dashi" }
    ]},
    { id: "carpaccio", film: { scene: "carpaccio", title: "The Cut", line: "Sliced thin, dressed at the last second.", item: 0 }, name: "Carpaccio", items: [
      { n: "009", name: "Carpaccio Hamashi", p: 18 },
      { n: "010", name: "Carpaccio Akami", p: 17 },
      { n: "011", name: "Carpaccio Salmon", p: 17 },
      { n: "012", name: "Carpaccio Scallops", p: 18 }
    ]},
    { id: "salads", name: "Salads", items: [
      { n: "013", name: "Sunomono Salad", p: 9, d: "Thinly sliced cucumbers in a sweet and sour vinegar dressing" },
      { n: "014", name: "Smoked Salmon Salad", p: 18, d: "Kale, greens, salmon, avocado, edamame, smoked salmon, lemon dressing" },
      { n: "015", name: "Crab Salad", unit: "fresh crab", p: 20 },
      { n: "016", name: "Crunchy Salmon Salad", p: 21 },
      { n: "017", name: "Crunchy Tuna Salad", p: 20 }
    ]},
    { id: "bowls", film: { scene: "donburi", title: "The Bowl", line: "Tuna, caviar and a golden yolk over warm rice.", item: 7, order: 0 }, name: "Poke Bowl & Donburi", short: "Bowls", items: [
      { n: "018", name: "The Emperor's Salmon Bowl", p: 22, d: "Salmon, avocado, shitake mushroom, sweet corn, edamame, furikake, rice" },
      { n: "019", name: "The Sunburst Tuna Bowl", p: 20, d: "Tuna, mango, cucumber, edamame, avocado, rice" },
      { n: "", name: "Otoro Donburi", p: 40 },
      { n: "", name: "Chutoro Donburi", p: 37 },
      { n: "", name: "Akami Donburi", p: 28 },
      { n: "", name: "Salmon Donburi", p: 30 },
      { n: "", name: "Hamachi Donburi", p: 30 },
      { n: "", name: "Chef Choice Donburi", p: 40 }
    ]},
    { id: "speciality", film: { scene: "wagyu", title: "The Flame", line: "Japanese wagyu, finished with fire.", item: 0 }, name: "Speciality", items: [
      { n: "020", name: "Wagyu MB 9+ · Wafu Sauce", p: 43, d: "Japanese wagyu. Served with a zesty wafu dressing and your choice of seasoned rice or crispy baby potatoes." },
      { n: "021", name: "Black Cod Fish", p: 35, d: "Served with your choice of side dish: white rice, vegetable rice or grilled vegetables" },
      { n: "022", name: "Honey-Glazed Salmon", p: 23, d: "Pan-seared Scottish salmon fillet with a sweet and savory honey-soy glaze, served with seasoned jasmine rice and shitake mushrooms" },
      { n: "023", name: "Lemon-Garlic Sautéed Shrimp", p: 15, d: "Tender sautéed shrimp in a zesty garlic-butter glaze over fluffy jasmine rice" },
      { n: "023", name: "Magret de Canard · Foie Gras", p: 27, d: "Torched, with yuzu, orange and wine sauce", tag: "New" }
    ]},
    { id: "ceviche", film: { scene: "ceviche", title: "The Citrus", line: "Seabass cured in lime and orange, made to order.", item: 0 }, name: "Ceviche", items: [
      { n: "024", name: "Seabass Ceviche", p: 30, d: "Fresh onion, ginger, lime, fresh orange, lemon, coriander, salt" },
      { n: "025", name: "Salmon Ceviche", p: 22 },
      { n: "026", name: "Chu Toro Tartar", p: 30 },
      { n: "027", name: "Scallop Ceviche", p: 23 },
      { n: "028", name: "Fresh Crab", p: 22 }
    ]},
    { id: "sashimi", film: { scene: "sashimi", title: "The Knife", line: "Nothing but the fish, served on ice.", item: 0 }, name: "Sashimi", unit: "4 pcs", items: [
      { n: "029", name: "Tuna", p: 8 },
      { n: "030", name: "Hamashi", p: 9 },
      { n: "031", name: "Chu Toro", p: 17 },
      { n: "032", name: "O Toro", p: 20 },
      { n: "033", name: "Salmon", p: 11 },
      { n: "034", name: "Red Snapper", p: 21 },
      { n: "035", name: "Sashimi Mix", unit: "35 pieces", p: 100, d: "A 35 piece selection of fine sashimi served in an iced bowl" }
    ]},
    { id: "nigiri", film: { scene: "nigiri", title: "The Touch", line: "Pressed by hand, finished with a flame.", item: 2 }, name: "Nigiri", unit: "2 pcs", items: [
      { n: "036", name: "Chu Toro", p: 13 },
      { n: "037", name: "O Toro", p: 15.5 },
      { n: "038", name: "Salmon", p: 8 },
      { n: "039", name: "Akami Tuna", p: 7 },
      { n: "040", name: "Hamachi", p: 8, d: "Torched on preference with secret recipe glazing" },
      { n: "041", name: "Wagyu", p: 15 },
      { n: "042", name: "Uni", p: 32 }
    ]},
    { id: "hosomaki", name: "Hosomaki", unit: "3 pcs", items: [
      { n: "043", name: "Salmon Hoso", p: 6 },
      { n: "044", name: "Tuna Hoso", p: 4 },
      { n: "045", name: "Avocado Hoso", p: 3 },
      { n: "046", name: "Mango Hoso", p: 3 },
      { n: "047", name: "Crab Hoso", p: 6 },
      { n: "048", name: "Eel Hoso", p: 6 }
    ]},
    { id: "uramaki", film: { scene: "rolls", title: "The Rolls", line: "Glazed, torched, gone in two bites.", item: 5 }, name: "Uramaki", unit: "4 pcs", items: [
      { n: "049", name: "Salmon Avocado", p: 8, d: "Salmon, avocado, salmon wrap, spicy sauce" },
      { n: "050", name: "Akami Philadelphia", p: 9, d: "Salmon, avocado, Philadelphia inside, akami wrap, black tobiko on top" },
      { n: "051", name: "Spicy Mango Crunch", p: 8, d: "Tuna, mango, avocado, crispy wrap, spicy tuna topping" },
      { n: "052", name: "Tempura Avocado à l'O Toro", p: 15, d: "Tempura avocado, torched o toro wrap, a brush of smoked soy sauce on top" },
      { n: "053", name: "Scallop Avocado", p: 11.5, d: "Spicy scallop, avocado, crispy wrap, spicy scallop topping, orange tobiko on top" },
      { n: "054", name: "Flamed Salmon", p: 10, d: "Marinated salmon, avocado, flamed salmon wrap, spicy sauce" },
      { n: "055", name: "Spicy O Toro", p: 19, d: "O toro, avocado, o toro wrap, wasabi on top" },
      { n: "056", name: "Fresh Crab", p: 10, d: "Fresh crab, carrot, salmon, avocado wrap, spicy salmon topping" },
      { n: "057", name: "Black Forest", p: 8.5, d: "Spicy salmon, avocado, black tobiko wrap" },
      { n: "058", name: "California Sesame", p: 8, d: "Avocado, fresh king crab legs, cucumber, sesame" },
      { n: "059", name: "Crispy Tempura", p: 7, d: "Shrimp tempura, avocado, avocado wrap, teriyaki sauce" },
      { n: "060", name: "Eel Avocado", p: 8, d: "Eel, shrimp tempura, avocado, eel wrap, teriyaki sauce" },
      { n: "061", name: "Hamachi Jalapeno", p: 10, d: "Hamachi, cucumber, avocado, sriracha, yuzu, sesame, hamachi and jalapeno on top" },
      { n: "062", name: "Black Crab", p: 8, d: "Black rice, cucumber, Philly cheese, avocado, fresh crab, mango and avocado wrap" },
      { n: "063", name: "Leopardo Maki", p: 10, d: "Black rice, scallops, tuna, avocado, Philly cheese, kizami wasabi, wrapped in salmon, tuna, white fish and avocado" }
    ]},
    { id: "gunkan", film: { scene: "gunkan", title: "The Pearls", line: "Ikura, uni and otoro, wrapped in crisp nori.", item: 0 }, name: "Gunkan", unit: "1 pc", items: [
      { n: "064", name: "Ikura Gunkan", p: 15 },
      { n: "065", name: "Uni Gunkan", p: 19, d: "Uni, lemon segment, caviar on top" },
      { n: "066", name: "Otoro Gunkan", p: 20, d: "Otoro, kizami wasabi, sesame seeds, spring onion, uni and caviar on top" }
    ]},
    { id: "ricepaper", name: "Rice Paper", unit: "3 pcs", items: [
      { n: "067", name: "Salmon Rice Paper", p: 9, d: "Rice paper, salmon, white fish, mango, avocado" },
      { n: "068", name: "Crab", p: 8, d: "Rice paper, fresh crab, cucumber, carrot, avocado" },
      { n: "069", name: "Shrimp", p: 7, d: "Rice paper, shrimp, carrot, cucumber, avocado, black sesame" },
      { n: "070", name: "Tuna Special", p: 9, d: "Rice paper, avocado, tuna, shrimp, orange tobiko" }
    ]},
    { id: "norice", name: "No Rice", unit: "4 pcs", items: [
      { n: "071", name: "Zen Bite", p: 9, d: "Fresh crab, mango, tuna, wrapped with nori" },
      { n: "072", name: "Salmon Avocado", p: 9, d: "Salmon, avocado, wrapped with nori" },
      { n: "073", name: "Salmon / Tuna", p: 11, d: "Salmon, tuna, avocado, wrapped with nori" }
    ]},
    { id: "handroll", film: { scene: "handroll", title: "By Hand", line: "Crisp nori, warm rice. Eat it right away.", item: 1 }, name: "Handroll · Temaki", short: "Handroll", unit: "1 pc", items: [
      { n: "074", name: "Spicy Salmon Hand Roll", p: 11, d: "Nori, rice, salmon" },
      { n: "075", name: "O Toro Hand Roll", p: 18, d: "Nori, rice, o toro" },
      { n: "076", name: "Spicy Scallops", p: 11, d: "Nori, rice, ebiko, crispy, light mayo" },
      { n: "077", name: "Truffle Uni Bomb", p: 18, d: "Nori, rice, uni, truffle oil, crispy fried shallots, togarashi" },
      { n: "078", name: "Unagi Hand Roll", p: 12, d: "Nori, rice, fresh eel" },
      { n: "079", name: "King Crab", p: 11, d: "Nori, rice, fresh crab legs, wasabi tobiko, sweet soy glaze" },
      { n: "080", name: "Umami Shrimp Hand Roll", p: 9, d: "Nori, rice, shrimp" },
      { n: "081", name: "Hamachi Hand Roll", p: 11, d: "Nori, rice, hamachi" },
      { n: "082", name: "Red Snapper", p: 15, d: "Nori, rice, dry aged red snapper" }
    ]}
  ],

  /* Omakase is reserved, not ordered. */
  omakase: [
    { name: "Omakase Free Style", courses: "15 courses", p: 175,
      d: "A conversation between you and the chef. No two menus are the same: total creative freedom, ultra-premium ingredients and the prized cuts of the day's catch." },
    { name: "The Full Culinary Journey", courses: "15 courses", p: 120,
      d: "The season's finest fish, tradition balanced with ORI's signature touch: starters, soup, sashimi, carpaccio, warm kitchen specialties, then nigiri, gunkan and handrolls." },
    { name: "Express Omakase", courses: "8 courses", p: 85,
      d: "Not a shortcut. More of an introduction." },
    { name: "HandRoll Your Weekend", courses: "Saturdays · 1 pm to 3 pm", p: 60,
      d: "Handrolls and white wine à gogo." }
  ]
};
