/**
 * Sorath Dining — Data Store (JSON + Embedded Seed + localStorage Overlay)
 * Ensures 100% rendering even via file:// or offline, and powers live editing in admin.html.
 */
(function (window) {
  'use strict';

  var STORAGE_KEYS = {
    menu: 'sorath_pitch_menu_v1',
    memos: 'sorath_pitch_memos_v1',
    blog: 'sorath_pitch_blog_v1'
  };

  /* Embedded seed data (mirrors data/menu.json, data/blog.json, data/memos.json) */
  var SEED_MENU = {
    restaurant: 'Sorath Dining — Airport Circle, Vadodara',
    updatedAt: '2026-12-20',
    currency: 'INR',
    priceTier: '₹200–400 per person',
    items: [
      {
        id: 'kth-01',
        name: 'Sorath Royal Kathiyawadi Thali',
        cuisine: 'Kathiyawadi',
        category: 'Thali & Combos',
        price: 290,
        description: 'Our signature heritage platter: two hand-patted bajra rotla with cow ghee, sev tameta, smoky ringna no olo, lasan chutney, kadhi-khichdi, masala papad, jaggery, and chilled kulhad chaas.',
        dietary: ['Signature', 'Bestseller', 'Vegetarian'],
        spiceLevel: 2,
        prepTime: '12 mins',
        image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1000&q=80',
        featured: true
      },
      {
        id: 'kth-02',
        name: 'Sev Tameta Nu Shaak',
        cuisine: 'Kathiyawadi',
        category: 'Heritage Curries',
        price: 175,
        description: 'Tangy vine-ripened tomato gravy slow-simmered with roasted cumin, garlic tempering, and a touch of jaggery, crowned with crisp golden Ratlami sev right before serving.',
        dietary: ['Bestseller', 'Jain Available', 'Gluten-Free'],
        spiceLevel: 2,
        prepTime: '10 mins',
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1000&q=80',
        featured: true
      },
      {
        id: 'kth-03',
        name: 'Smoky Ringna No Olo',
        cuisine: 'Kathiyawadi',
        category: 'Heritage Curries',
        price: 195,
        description: 'Whole purple brinjal roasted over open embers until silky, mashed with fresh green garlic, green chilies, spring onions, and farm-fresh peanut oil.',
        dietary: ['Signature', 'Gluten-Free', 'Spicy', 'Vegan'],
        spiceLevel: 3,
        prepTime: '15 mins',
        image: 'https://images.unsplash.com/photo-1545093149-618ce3bcf49d?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'kth-04',
        name: 'Bajra No Rotlo & Desi Ghee',
        cuisine: 'Kathiyawadi',
        category: 'Breads & Rotla',
        price: 55,
        description: 'Thick pearl-millet flatbread patted by hand on order and charred lightly on an earthen tawa, brushed generously with aromatic warm desi ghee.',
        dietary: ['Signature', 'Gluten-Free', 'Jain Available'],
        spiceLevel: 0,
        prepTime: '8 mins',
        image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'kth-05',
        name: 'Lasaniya Batata',
        cuisine: 'Kathiyawadi',
        category: 'Heritage Curries',
        price: 180,
        description: 'Baby potatoes tossed in a vibrant stone-ground red garlic chutney tempered with mustard seeds, asafoetida, and crushed coriander.',
        dietary: ['Spicy', 'Gluten-Free', 'Vegan'],
        spiceLevel: 3,
        prepTime: '14 mins',
        image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'kth-06',
        name: 'Kathiyawadi Dhokli Nu Shaak',
        cuisine: 'Kathiyawadi',
        category: 'Heritage Curries',
        price: 190,
        description: 'Spiced gram-flour dumplings simmered gently in a velvety buttermilk-turmeric gravy with curry leaves and subtle clove warmth.',
        dietary: ['Jain Available', 'Gluten-Free'],
        spiceLevel: 1,
        prepTime: '16 mins',
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'kth-07',
        name: 'Vaghareli Khichdi & Kadhi',
        cuisine: 'Kathiyawadi',
        category: 'Rice & Khichdi',
        price: 210,
        description: 'Comforting moong-rice khichdi tempered with ghee, whole red chilies, peas, and peanuts, paired with soothing sweet-tangy Gujarati kadhi.',
        dietary: ['Bestseller', 'Jain Available', 'Gluten-Free'],
        spiceLevel: 1,
        prepTime: '15 mins',
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'kth-08',
        name: 'Bharela Ringan (Stuffed Brinjal)',
        cuisine: 'Kathiyawadi',
        category: 'Heritage Curries',
        price: 205,
        description: 'Tender small brinjals stuffed with roasted peanut, sesame, coconut, and jaggery masala, braised slowly in earthen-style spiced oil.',
        dietary: ['Signature', 'Jain Available', 'Gluten-Free'],
        spiceLevel: 2,
        prepTime: '18 mins',
        image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'pun-01',
        name: 'Sorath Smoky Paneer Tikka',
        cuisine: 'Punjabi',
        category: 'Tandoor Starters',
        price: 260,
        description: 'Fresh malai paneer cubes marinated overnight in hung curd, Kashmiri chili, and roasted ajwain, blistered in our clay tandoor with bell peppers.',
        dietary: ['Bestseller', 'Jain Available', 'Gluten-Free'],
        spiceLevel: 2,
        prepTime: '16 mins',
        image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=1000&q=80',
        featured: true
      },
      {
        id: 'pun-02',
        name: 'Velvet Dal Makhani',
        cuisine: 'Punjabi',
        category: 'North Indian Mains',
        price: 230,
        description: 'Whole black urad lentils slow-cooked overnight with ripe tomatoes, white butter, and a delicate ribbon of fresh cream.',
        dietary: ['Signature', 'Bestseller', 'Jain Available', 'Gluten-Free'],
        spiceLevel: 1,
        prepTime: '10 mins',
        image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'pun-03',
        name: 'Paneer Butter Masala',
        cuisine: 'Punjabi',
        category: 'North Indian Mains',
        price: 255,
        description: 'Soft cottage cheese simmered in a rich cashew-tomato makhani gravy scented with toasted kasuri methi and mild cardamom.',
        dietary: ['Jain Available', 'Gluten-Free'],
        spiceLevel: 1,
        prepTime: '14 mins',
        image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'pun-04',
        name: 'Subz Angara Handi',
        cuisine: 'Punjabi',
        category: 'North Indian Mains',
        price: 240,
        description: 'Garden vegetables in a bold roasted-onion gravy kissed with live charcoal smoke (dhungar) for unforgettable aroma.',
        dietary: ['Spicy', 'Signature'],
        spiceLevel: 3,
        prepTime: '18 mins',
        image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'pun-05',
        name: 'Garlic Butter Naan',
        cuisine: 'Punjabi',
        category: 'Breads & Rotla',
        price: 65,
        description: 'Blistered tandoor-baked leavened flatbread glazed with cultured butter, finely minced roasted garlic, and fresh coriander.',
        dietary: ['Bestseller'],
        spiceLevel: 0,
        prepTime: '6 mins',
        image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'pun-06',
        name: 'Royal Jeera Rice',
        cuisine: 'Punjabi',
        category: 'Rice & Khichdi',
        price: 150,
        description: 'Aged long-grain basmati tossed with crackling cumin seeds, bay leaf, and pure ghee for an airy, aromatic finish.',
        dietary: ['Jain Available', 'Gluten-Free'],
        spiceLevel: 0,
        prepTime: '10 mins',
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'chi-01',
        name: 'Crispy Veg Manchurian Dry',
        cuisine: 'Indo-Chinese',
        category: 'Wok Starters',
        price: 195,
        description: 'Golden crisp vegetable dumplings glazed in savory soy-ginger-garlic reduction with spring onions and toasted chilies.',
        dietary: ['Bestseller', 'Spicy', 'Vegan'],
        spiceLevel: 2,
        prepTime: '14 mins',
        image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1000&q=80',
        featured: true
      },
      {
        id: 'chi-02',
        name: 'Wok-Tossed Hakka Noodles',
        cuisine: 'Indo-Chinese',
        category: 'Noodles & Fried Rice',
        price: 190,
        description: 'Smoky street-style noodles tossed over high flame with julienned bell peppers, cabbage, carrots, and cracked white pepper.',
        dietary: ['Jain Available', 'Vegan'],
        spiceLevel: 1,
        prepTime: '12 mins',
        image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'chi-03',
        name: 'Garden Crispy Spring Rolls',
        cuisine: 'Indo-Chinese',
        category: 'Wok Starters',
        price: 185,
        description: 'Paper-thin crackling rolls stuffed with spiced glass noodles and crunchy vegetables, served with house sweet-chili dip.',
        dietary: ['Vegan'],
        spiceLevel: 1,
        prepTime: '12 mins',
        image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'chi-04',
        name: 'Schezwan Burnt Garlic Rice',
        cuisine: 'Indo-Chinese',
        category: 'Noodles & Fried Rice',
        price: 210,
        description: 'Fragrant wok-seared rice layered with crunchy golden garlic, house red chili paste, and vibrant Asian greens.',
        dietary: ['Spicy', 'Gluten-Free', 'Vegan'],
        spiceLevel: 3,
        prepTime: '12 mins',
        image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'bev-01',
        name: 'Kulhad Kesar Elaichi Lassi',
        cuisine: 'Beverages & Desserts',
        category: 'Coolers & Sweets',
        price: 95,
        description: 'Thick stone-churned sweet yogurt infused with Kashmiri saffron strands, green cardamom, pistachio slivers, and dried rose petals.',
        dietary: ['Signature', 'Jain Available', 'Gluten-Free'],
        spiceLevel: 0,
        prepTime: '5 mins',
        image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=80',
        featured: true
      },
      {
        id: 'bev-02',
        name: 'Roasted Jeera Masala Chaas',
        cuisine: 'Beverages & Desserts',
        category: 'Coolers & Sweets',
        price: 45,
        description: 'Light, cooling earthen-cup buttermilk whisked with toasted cumin powder, black salt, fresh mint, and a hint of ginger.',
        dietary: ['Bestseller', 'Jain Available', 'Gluten-Free'],
        spiceLevel: 0,
        prepTime: '3 mins',
        image: 'https://images.unsplash.com/photo-1545093149-618ce3bcf49d?auto=format&fit=crop&w=1000&q=80',
        featured: false
      },
      {
        id: 'bev-03',
        name: 'Warm Gulab Jamun Trio',
        cuisine: 'Beverages & Desserts',
        category: 'Coolers & Sweets',
        price: 110,
        description: 'Melt-in-the-mouth khoya dumplings soaked in warm cardamom-saffron syrup, finished with crushed almonds.',
        dietary: ['Jain Available'],
        spiceLevel: 0,
        prepTime: '5 mins',
        image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=80',
        featured: false
      }
    ]
  };

  var SEED_BLOG = {
    posts: [
      {
        id: 'story-01',
        title: 'From Shree Sorath Kathiyawadi to Sorath Dining: Why We Renovated Every Corner',
        subtitle: "Keeping our grandmothers' spice ratios intact while giving Airport Circle families a calmer, warmer room to gather.",
        category: 'Heritage & Design',
        author: 'Sorath Kitchen Team',
        date: 'December 08, 2026',
        readTime: '4 min read',
        image: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
        tags: ['Renovation', 'Airport Circle', 'Vadodara'],
        excerpt: 'Walk past Milan Party Plot today and you will still catch the aroma of roasted bajra and cumin — only now it drifts beneath warm brass diamond lattices and softer evening light.',
        quote: 'Renovation should never erase memory. It should frame the flavours people already drive across town for.',
        paragraphs: [
          'For years, families along New VIP Road knew us simply as Shree Sorath Kathiyawadi — a reliable stop for hot sev tameta, fresh rotla, and generous buttermilk after late-evening drives or wedding functions near Milan Party Plot. The food earned loyalty; the room, however, belonged to an earlier chapter.',
          'When we planned our transformation into Sorath Dining, we gave ourselves one firm rule: do not touch the core Kathiyawadi tadka. Our cooks still pound garlic chutney fresh before both shifts, still hand-pat every bajra rotlo to order, and still serve the same balanced sweet-tart Gujarati kadhi.',
          'What changed is how the evening feels around your table. Harsh tube lights gave way to glowing amber geometric diamond sconces inspired by traditional Kathiyawadi latticework. Hard laminate seating became plush espresso booths. And outside, a breezy evening patio now welcomes families who love dining under string lights just minutes from Vadodara Airport.',
          "Whether you arrive straight off a 7 PM flight or bring grandparents for Sunday lunch, Sorath Dining bridges nostalgic warmth with the calm, multi-cuisine hospitality today's Vadodara expects — all while keeping our honest ₹200–400 per person comfort pricing."
        ]
      },
      {
        id: 'story-02',
        title: 'The Art of the Real Bajra Rotlo: Three Quiet Details Most Kitchens Skip',
        subtitle: 'Inside our morning prep along New VIP Road, where millet flour, warm water, and patience decide the entire meal.',
        category: 'Kitchen Notes',
        author: 'Chef Rameshbhai Solanki',
        date: 'November 24, 2026',
        readTime: '3 min read',
        image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
        tags: ['Kathiyawadi', 'Recipes', 'Tradition'],
        excerpt: 'Anyone can grill a flatbread. Getting the edge to crack gently while the centre stays pillowy and eager for desi ghee takes rhythm passed down across generations.',
        quote: 'If you listen closely to the tawa, a good rotlo tells you the exact second to turn it.',
        paragraphs: [
          'Pearl millet (bajra) carries no gluten, which means there are zero shortcuts. If the flour is milled too old, it turns bitter. If the dough sits too long, it loses its tender puff. At Sorath Dining, we rest fresh small batches of stone-milled flour for each split-shift service — 11:00 AM lunch and 7:00 PM dinner.',
          'Second comes the palm press. Unlike wheat rotis rolled flat with a belan, our rotlos are slapped softly between dampened palms so tiny air pockets remain inside. That uneven, hand-sculpted rim catches the flame and develops a gentle smoky crunch.',
          'Finally, the ghee must hit the rotlo while it is still singing hot. Paired with tangy sev tameta or ember-roasted ringna no olo and a side of sharp lasan chutney, it explains why travellers landing in Vadodara often ask to stop at Airport Circle before even heading home.'
        ]
      },
      {
        id: 'story-03',
        title: 'Evenings Under the Lights: Why Families Love Our Outdoor Patio Near Airport Circle',
        subtitle: 'Split-shift dining at 7 PM brings cool breezes, sizzling tandoor platters, and space for multi-generational celebrations.',
        category: 'Vadodara Guide',
        author: 'Meera Patel',
        date: 'November 10, 2026',
        readTime: '3 min read',
        image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80',
        tags: ['Outdoor Seating', 'Family Dining', 'New VIP Road'],
        excerpt: 'From kids craving crispy Veg Manchurian to elders asking for khichdi-kadhi, our open-air courtyard was designed so nobody at the table has to compromise.',
        quote: 'The best family restaurants settle the debate before the menu is even opened.',
        paragraphs: [
          'Every Vadodara family knows the Sunday dinner dilemma: the grandparents want comforting Kathiyawadi thalis, the cousins want smoky paneer tikka and butter naan, and the youngest members vote immediately for Indo-Chinese Hakka noodles and Manchurian.',
          'Our multi-cuisine kitchen — served across both the renovated AC indoor hall and our lantern-lit outdoor evening courtyard — solves that gently. One kitchen pass, unified timing, and Jain-friendly preparations across favourites so the entire table eats together while dishes are still piping hot.',
          'Because we sit right by Airport Circle and Milan Party Plot on New VIP Road, parking is straightforward and guests coming from Karelibaug, Harni, or Waghodia Chokdi find us an effortless midpoint. Remember: our dinner shift opens sharply at 7:00 PM and runs until 11:00 PM every day.'
        ]
      }
    ]
  };

  var SEED_MEMOS = {
    updatedAt: '2026-12-20',
    memos: [
      {
        id: 'memo-01',
        type: 'Hours Clarification',
        title: 'Unified Split-Shift Hours (Updated vs. Older 2 PM Google Listings)',
        body: 'We welcome guests daily on a unified split-shift schedule: Lunch 11:00 AM – 3:00 PM and Dinner 7:00 PM – 11:00 PM. If you see an older 2:00 PM closing time on third-party maps or Google cache, please ignore it — our kitchen takes lunch orders smoothly until 2:45 PM.',
        author: 'Management · Airport Circle',
        date: 'Dec 18, 2026',
        pinned: true,
        badge: 'Important Notice'
      },
      {
        id: 'memo-02',
        type: 'Announcement',
        title: 'Outdoor Evening Patio Now Open Every Night From 7:00 PM',
        body: "Vadodara's cooler evenings are here! Enjoy open-air dining beneath our warm Edison lights and geometric brass lanterns alongside our fully renovated air-conditioned indoor hall. Early arrivals between 7:00 PM and 8:00 PM get the quickest patio table seating for groups of 4–10.",
        author: 'Sorath Team',
        date: 'Dec 14, 2026',
        pinned: true,
        badge: 'Seating Update'
      },
      {
        id: 'memo-03',
        type: 'Branch & Group Note',
        title: 'Planning a Post-Function Dinner Near Milan Party Plot or Waghodia Chokdi?',
        body: 'For birthday tables, airport pickup dinners, or family gatherings of 12+ guests, call us on 095585 26363 at least 3 hours ahead so we can hold adjoining tables and customize Jain or low-spice platters. You can also visit our sister branch at Waghodia Chokdi, Vadodara.',
        author: 'Hospitality Desk',
        date: 'Dec 09, 2026',
        pinned: false,
        badge: 'Group Dining'
      },
      {
        id: 'memo-04',
        type: 'Guest Memory',
        title: '“Stopped straight from the airport — felt like a warm family welcome.”',
        body: 'We used to eat here when it was Shree Sorath Kathiyawadi years ago. Seeing the renovated brass-and-terracotta interiors while still tasting that exact sev tameta, fresh bajra rotlo, and thick kulhad chaas made our whole family smile. Kids loved the crispy Manchurian too!',
        author: 'Hardik & Kinjal Desai · Harni Road',
        date: 'Dec 04, 2026',
        pinned: false,
        badge: 'Guest Memory'
      },
      {
        id: 'memo-05',
        type: 'Guest Memory',
        title: '“Our go-to spot near Airport Circle for honest ₹200–400 family meals.”',
        body: 'Easy to reach from New VIP Road, calm lighting inside, and genuinely attentive staff who remembered our Jain request for paneer tikka and dal makhani. The outdoor seating at 8 PM has become a monthly family ritual for us.',
        author: 'Bhavin Shah · Karelibaug',
        date: 'Nov 28, 2026',
        pinned: false,
        badge: 'Guest Memory'
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function readStorage(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      if (window.SorathError) {
        window.SorathError.showToast('Browser storage is full or disabled. Changes remain active until refresh.', 'warning');
      }
      return false;
    }
  }

  async function loadResource(type) {
    var key = STORAGE_KEYS[type];
    var cached = readStorage(key);
    if (cached) {
      return cached;
    }

    var url = 'data/' + type + '.json';
    var seed = type === 'menu' ? SEED_MENU : type === 'memos' ? SEED_MEMOS : SEED_BLOG;
    var data;

    if (window.SorathError && typeof window.SorathError.safeFetchJson === 'function') {
      data = await window.SorathError.safeFetchJson(url, clone(seed));
    } else {
      try {
        var res = await fetch(url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        data = await res.json();
      } catch (e) {
        data = clone(seed);
      }
    }
    return data;
  }

  function saveMenu(menuData) {
    menuData.updatedAt = new Date().toISOString().slice(0, 10);
    return writeStorage(STORAGE_KEYS.menu, menuData);
  }

  function saveMemos(memosData) {
    memosData.updatedAt = new Date().toISOString().slice(0, 10);
    return writeStorage(STORAGE_KEYS.memos, memosData);
  }

  function hasLocalOverride(type) {
    return readStorage(STORAGE_KEYS[type]) !== null;
  }

  function resetResource(type) {
    try {
      window.localStorage.removeItem(STORAGE_KEYS[type]);
    } catch (e) {
      // ignore
    }
    return type === 'menu' ? clone(SEED_MENU) : type === 'memos' ? clone(SEED_MEMOS) : clone(SEED_BLOG);
  }

  function exportJson(type, data) {
    var filename = type + '.json';
    var payload = JSON.stringify(data, null, 2);
    var blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    if (window.SorathError) {
      window.SorathError.showToast('Exported ' + filename + ' successfully.', 'success');
    }
  }

  function formatINR(amount) {
    var n = Number(amount) || 0;
    return '₹' + n.toLocaleString('en-IN');
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  window.SorathStore = {
    getMenu: function () { return loadResource('menu'); },
    getBlog: function () { return loadResource('blog'); },
    getMemos: function () { return loadResource('memos'); },
    saveMenu: saveMenu,
    saveMemos: saveMemos,
    hasLocalOverride: hasLocalOverride,
    resetResource: resetResource,
    exportJson: exportJson,
    formatINR: formatINR,
    escapeHtml: escapeHtml,
    seeds: {
      menu: SEED_MENU,
      blog: SEED_BLOG,
      memos: SEED_MEMOS
    }
  };
})(window);
