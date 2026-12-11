/* ==========================================================================
   ZÉLL-V PRODUCT CATALOGUE — the single place to edit products and prices.
   Listing pages, product pages, the cart and PayPal checkout all read from here.

   To change a price: edit "price" below (numbers only, no $ sign).
   To add a product:  copy one block, give it a new unique "id", then create
                      its page in /products/ (copy an existing product page).
   Image paths start with "/" (they are adjusted automatically for any hosting folder).

   Text fields:
     summary     – short text on product cards (All Products, "You may also like")
     description – full description on the category pages (Detoxification, Rejuvenation…)
     highlights  – key points listed under the description on the category pages
   photo: true  – the image is a photograph, so it fills its frame instead of sitting on white
   enquiryOnly  – no price or cart; visitors are asked to enquire on WhatsApp
   enquiryNote  – optional text shown instead of a price for enquiryOnly products (default: "By consultation")
   ========================================================================== */
window.ZV_SHOP = {
  currency: 'USD',
  currencySymbol: '$',

  // PayPal: replace 'sb' (sandbox/test mode) with your live PayPal Client ID before launch.
  paypalClientId: 'sb',

  // Shipping. freeDelivery: true = every order ships free and prices show "Free delivery".
  // To charge shipping instead, set freeDelivery: false and use flatFee / freeOver.
  shipping: {
    freeDelivery: true,
    flatFee: 0,               // e.g. 15 for a $15 flat fee
    freeOver: null,           // e.g. 500 for free shipping on orders of $500 or more
    note: 'Shipping details will be confirmed by our team after your order.',
  },

  categories: [
    { id: 'detoxification', label: 'Detoxification', href: '/products/detoxification.html' },
    { id: 'rejuvenation', label: 'Rejuvenation', href: '/products/rejuvenation.html' },
    { id: 'anti-ageing', label: 'Anti-Ageing', href: '/products/anti-ageing.html' },
    { id: 'beauty', label: 'Beauty', href: '/products/beauty.html' },
  ],
};

window.ZV_PRODUCTS = [
  {
    id: 'platinum-plus-3',
    name: 'ZÉLL-V Platinum Plus 3 Sheep Placenta',
    shortName: 'ZÉLL-V Platinum Plus 3',
    category: 'rejuvenation',
    tagline: 'Everyday vitality.',
    summary: 'Triple-extraction sheep placenta with sacha inchi seed oil, grape seed oil and lycopene, in one softgel a day.',
    description: 'Sheep placenta, concentrated through a triple-extraction process, blended with sacha inchi seed oil, grape seed oil and lycopene. One softgel a day to help support everyday vitality.',
    highlights: [
      'Triple-extraction sheep placenta at a 120:1 ratio',
      'With sacha inchi seed oil, grape seed oil and lycopene',
      'Source of omega 3, 6 and 9',
      'One vegetable-based softgel daily',
    ],
    url: '/products/platinum-plus-3.html',
    image: '/assets/images/products/pp3-box.webp',
    options: [
      { id: 'single', label: 'Single Box (30 softgels)', price: 410, image: '/assets/images/products/pp3-box.webp' },
      { id: 'travel-pack', label: 'Travel Pack (10 softgels)', price: 179.85 },
      { id: '45-softgels', label: 'Limited Edition 45 Softgels Pack', price: 410, image: '/assets/images/products/pp3-45-pack.webp' },
      { id: '6-free-1', label: '6 Free 1 Exclusive Set', price: 2460, image: '/assets/images/products/pp3-6free1.webp' },
    ],
  },
  {
    id: 'platinum-plus',
    name: 'ZÉLL-V Platinum Plus Sheep Placenta',
    shortName: 'ZÉLL-V Platinum Plus',
    category: 'rejuvenation',
    tagline: 'Reinforcing vitality to the cells',
    summary: 'Powered by 30,000mg of fresh placenta extraction to reduce cell degeneration and help your skin cells repair better.',
    description: 'Powered by 30,000mg of fresh placenta extraction, this youth-enhancing oral supplement reduces cell degeneration and triggers your skin cells to repair better. With every daily capsule, cells are repaired for a re-energised body, and skin is visibly more supple and vibrant.',
    highlights: [
      '600mg of active material from 30,000mg of fresh sheep placenta',
      'With grape seed oil and shark liver oil',
      'Advanced Encapsulation for full absorption',
      '1–2 capsules daily',
    ],
    url: '/products/platinum-plus.html',
    image: '/assets/images/products/pp-box.webp',
    options: [
      { id: 'single', label: 'Single Box', price: 380, image: '/assets/images/products/pp-box.webp' },
      { id: '6-free-1', label: '6 Free 1 Set', price: 2280, image: '/assets/images/products/pp-6free1.webp' },
    ],
  },
  {
    id: 'nmn',
    name: 'ZÉLL-V NMN',
    shortName: 'ZÉLL-V NMN',
    category: 'anti-ageing',
    tagline: 'Reset your age, always 25',
    summary: 'NMN, resveratrol, memophenol and astaxanthin in a precise 4-pronged anti-ageing approach that targets ageing at its core.',
    description: 'Developed from a precise formulation of NMN, resveratrol, Memophenol® and astaxanthin, ZÉLL-V NMN reverses ageing by promoting DNA repair and reducing telomere damage, inflammation and free radical damage, as well as enhancing cognitive and organ functions for the best life possible.',
    highlights: [
      '500mg four-ingredient extract in every capsule',
      'Supports DNA repair and reduces telomere damage',
      'Powerful antioxidant and anti-inflammatory protection',
      'Enhances cognitive and organ functions',
    ],
    url: '/products/nmn.html',
    image: '/assets/images/products/nmn-box.webp',
    options: [{ id: 'single', label: 'Single Box', price: 555 }],
  },
  {
    id: 'nmn-plus',
    name: 'ZÉLL-V NMN Plus',
    shortName: 'ZÉLL-V NMN Plus',
    category: 'anti-ageing',
    tagline: 'Swiss longevity science',
    summary: 'A complete Swiss-made longevity formula: Longevir® NMN, Trans-Resveratrol, Sharp-PS® Green and AstaReal® astaxanthin.',
    description: 'What if growing older didn’t mean slowing down? Formulated and manufactured in Switzerland, ZÉLL-V NMN Plus combines four premium, trademarked ingredients in one synergistic formula to restore NAD⁺, defend cells against oxidative stress and support healthy ageing from within.',
    highlights: [
      'Made in Switzerland in a SwissMedic-approved facility',
      'Longevir® NMN, over 99% pure, to restore NAD⁺ levels',
      'With Trans-Resveratrol, Sharp-PS® Green and AstaReal® astaxanthin',
      '60 capsules in Miron® violet glass, a full month of daily use',
    ],
    url: '/products/nmn-plus.html',
    image: '/assets/images/products/nmn-plus.webp',
    badge: 'New',
    options: [{ id: 'single', label: 'Single Bottle (60 capsules)', price: 950 }],
  },
  {
    id: 'therapy',
    name: 'ZÉLL-V Therapy',
    shortName: 'ZÉLL-V Therapy',
    category: 'anti-ageing',
    tagline: 'Total skin revitalisation',
    summary: 'Stem cell regeneration therapy that revitalises health, beauty and youth. Available by consultation.',
    description: 'ZÉLL-V stem cell regeneration therapy revitalises health, beauty and youth with advanced stem cell technology, promoting skin rejuvenation, vitality and holistic well-being.',
    highlights: [
      'Stem cell regeneration therapy',
      'At the core of S.P.A. Total Skin System Therapy',
      'Renews skin for a youthful, vibrant appearance',
      'Available by consultation',
    ],
    url: '/products/therapy.html',
    image: '/assets/images/products/therapy-box.webp',
    photo: true,
    enquiryOnly: true,
    options: [],
  },
  {
    id: 'phytogreen',
    name: 'ZÉLL-V Phytogreen',
    shortName: 'ZÉLL-V Phytogreen',
    category: 'detoxification',
    tagline: 'Cellular nutrition, refined through research',
    summary: 'A plant-based health supplement with 350mg of USDA Organic-certified AFA freshwater microalga extract in one daily softgel.',
    description: 'To keep your body energised, resilient, and youthful, your cells need whole-food nourishment they can actually absorb. A single daily softgel provides your foundation.',
    highlights: [
      '350mg of USDA Organic-certified AFA extract in every softgel',
      'Harvested from the mineral-rich waters of Upper Klamath Lake in Oregon',
      'Developed with scientists from Switzerland, Germany and New Zealand',
      'One plant-based softgel a day',
    ],
    url: '/products/phytogreen.html',
    image: '/assets/images/products/phytogreen-box.webp',
    options: [
      { id: 'single', label: 'Single Box (30 softgels)', price: 230 },
      { id: 'travel-pack', label: 'Travel Pack (10 softgels)', price: 107.91 },
    ],
  },
  {
    id: 'phytocell-serum',
    name: 'ZÉLL-V PLUS PhytoCell Serum 30ml',
    shortName: 'ZÉLL-V PLUS PhytoCell Serum',
    category: 'beauty',
    tagline: 'Wrinkle refining youth activator',
    summary: 'An age-defying serum with plant-derived exosomes, biomimetic peptide technology and a multi-HA hydration complex.',
    description: 'ZÉLL-V PLUS PhytoCell Serum is a multi-dimensional age-defying serum created to target more than dryness alone. Its advanced formula combines plant-derived exosomes, CADD-designed biomimetic peptide technology, Palmitoyl Tripeptide-5 and a multi-HA hydration complex to help soften the appearance of expression lines, improve firmness and elasticity, and restore a plumper, more luminous complexion.',
    highlights: [
      'Exo³ Complex from ginseng, tomato and portulaca to support skin renewal and resilience',
      'NeuroLift CADD-designed biomimetic peptide technology to help smooth expression lines and improve firmness',
      'Palmitoyl Tripeptide-5 to support the skin’s natural collagen production',
      'Multi-HA hydration complex for layered hydration and a plumper appearance',
      'Lightweight, fast-absorbing texture suitable for morning and evening use',
      'Pair with Wonder Cream for complete daytime renewal and protection',
    ],
    url: '/products/phytocell-serum.html',
    image: '/assets/images/products/serum.webp',
    options: [
      { id: 'serum', label: 'PhytoCell Serum 30ml', price: 170, image: '/assets/images/products/serum.webp' },
      { id: 'serum-cream-set', label: 'PhytoCell Serum 30ml + Wonder Cream 30ml Set', price: 300, image: '/assets/images/products/serum-cream-set.webp' },
    ],
  },
  {
    id: 'wonder-cream',
    name: 'ZÉLL-V GREEN Wonder Cream 30ml',
    shortName: 'ZÉLL-V GREEN Wonder Cream',
    category: 'beauty',
    tagline: 'Age Defying Skin Guard SPF 50',
    summary: 'A 3-in-1 daytime skincare solution with SPF 50 PA+++ sun protection, environmental defence and colour-adapting skin perfection.',
    description: 'ZÉLL-V GREEN Wonder Cream is a 3-in-1 daytime skincare solution that combines SPF 50 PA+++ sun protection, environmental defence and colour-adapting skin perfection. Its lightweight, water-resistant formula blends naturally with the skin while jojoba seed oil helps maintain moisture and comfort throughout the day.',
    highlights: [
      'SPF 50 PA+++ broad-spectrum protection against UVA and UVB rays',
      'BlueShield Complex to help reduce oxidative stress associated with blue-light exposure',
      'Infra-fense to help defend the skin against infrared and environmental heat stress',
      'Colour-adapting pigments to visibly even skin tone and soften the appearance of imperfections',
      'Jojoba seed oil to nourish the skin barrier and prevent a dry, tight feeling',
      'Water-resistant, lightweight formula with a naturally radiant finish',
    ],
    url: '/products/wonder-cream.html',
    image: '/assets/images/products/wonder-cream.webp',
    options: [{ id: 'single', label: 'Wonder Cream 30ml', price: 130 }],
  },
];
