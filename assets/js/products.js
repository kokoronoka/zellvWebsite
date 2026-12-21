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
   sgd          – (inside options) price in Singapore dollars for the /sg/ shop. An option without
                  "sgd" is not sold there; a product with none shows "Enquire for price" instead.
   regional     – plainer text (tagline, summary, description, highlights) used on /sg/ and /my/ in
                  place of the text above, while the stronger claims are under review
   regNo        – product registration number by region, e.g. { my: 'MAL…' }. Shown as a small label
                  on that region's site only
   hiddenIn     – regional sites that don't show this product, e.g. ['sg']
   enquiryOnly  – no price or cart; visitors are asked to enquire on WhatsApp
   enquiryNote  – optional text shown instead of a price for enquiryOnly products (default: "By consultation")
   zh           – Chinese (Simplified) text for the /zh/ pages: tagline, summary, description,
                  highlights, badge, enquiryNote and option labels (options: { optionId: '中文' }).
                  Anything missing falls back to the English text.
   ========================================================================== */
window.ZV_SHOP = {
  currency: 'USD',
  currencySymbol: '$',

  // PayPal: replace 'sb' (sandbox/test mode) with your live PayPal Client ID before launch.
  paypalClientId: 'sb',

  // Regional shops. Singapore sells in SGD, using the "sgd" prices below; Malaysia takes enquiries
  // only (no cart). Anything set here replaces the matching setting in ZV_SHOP for that region.
  regions: {
    sg: { currency: 'SGD', priceKey: 'sgd' },
    my: { enquiryOnly: true },
  },

  // Shipping. freeDelivery: true = every order ships free and prices show "Free delivery".
  // To charge shipping instead, set freeDelivery: false and use flatFee / freeOver.
  shipping: {
    freeDelivery: true,
    flatFee: 0,               // e.g. 15 for a $15 flat fee
    freeOver: null,           // e.g. 500 for free shipping on orders of $500 or more
    note: 'Shipping details will be confirmed by our team after your order.',
    noteZh: '下单后，我们的团队将与您确认配送详情。',
  },

  categories: [
    { id: 'detoxification', label: 'Detoxification', zh: '排毒净化', href: '/products/detoxification.html' },
    { id: 'rejuvenation', label: 'Rejuvenation', zh: '焕活', href: '/products/rejuvenation.html' },
    { id: 'anti-ageing', label: 'Anti-Ageing', zh: '抗衰老', href: '/products/anti-ageing.html' },
    { id: 'beauty', label: 'Beauty', zh: '美容护肤', href: '/products/beauty.html' },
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
    regNo: { my: 'MAL26016063NCR' }, // registered as "Zell-V Placenta Plus Gold Softgels"
    url: '/products/platinum-plus-3.html',
    image: '/assets/images/products/pp3-box.webp',
    options: [
      { id: 'single', label: 'Single Box (30 softgels)', price: 410, sgd: 490.50, image: '/assets/images/products/pp3-box.webp' },
      { id: 'travel-pack', label: 'Travel Pack (10 softgels)', price: 179.85 },
      { id: '45-softgels', label: 'Limited Edition 45 Softgels Pack', price: 410, image: '/assets/images/products/pp3-45-pack.webp' },
      { id: '6-free-1', label: '6 Free 1 Exclusive Set', price: 2460, image: '/assets/images/products/pp3-6free1.webp' },
    ],
    zh: {
      tagline: '每日活力之源。',
      summary: '三重萃取羊胎盘，融合印加果籽油、葡萄籽油与番茄红素，每日一粒软胶囊。',
      description: '羊胎盘经三重萃取工艺浓缩，融合印加果籽油、葡萄籽油与番茄红素。每日一粒软胶囊，帮助维持日常活力。',
      highlights: [
        '三重萃取羊胎盘，浓缩比例 120:1',
        '含印加果籽油、葡萄籽油与番茄红素',
        '富含 Omega 3、6 与 9',
        '每日一粒植物性软胶囊',
      ],
      options: { single: '单盒装（30 粒软胶囊）', 'travel-pack': '旅行装（10 粒软胶囊）', '45-softgels': '限量版 45 粒软胶囊装', '6-free-1': '买 6 送 1 尊享套装' },
    },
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
    regional: {
      tagline: 'Sheep placenta with grape seed oil',
      summary: '600mg of active material from 30,000mg of fresh sheep placenta, with grape seed oil and shark liver oil.',
      description: 'A daily sheep placenta supplement: 600mg of active material from 30,000mg of fresh placenta, with grape seed oil and shark liver oil. One to two capsules a day, as part of a balanced diet and healthy lifestyle.',
    },
    url: '/products/platinum-plus.html',
    image: '/assets/images/products/pp-box.webp',
    options: [
      { id: 'single', label: 'Single Box', price: 380, sgd: 427.90, image: '/assets/images/products/pp-box.webp' },
      { id: '6-free-1', label: '6 Free 1 Set', price: 2280, sgd: 2567.40, image: '/assets/images/products/pp-6free1.webp' },
    ],
    zh: {
      tagline: '为细胞注入活力',
      summary: '蕴含 30,000mg 新鲜胎盘萃取，减少细胞退化，帮助肌肤细胞更好地修复。',
      description: '这款青春焕活口服保健品蕴含 30,000mg 新鲜胎盘萃取，减少细胞退化，促使肌肤细胞更好地修复。每日一粒胶囊，修复细胞，焕发身体活力，肌肤明显更柔嫩、更有光彩。',
      highlights: [
        '600mg 活性成分，取自 30,000mg 新鲜羊胎盘',
        '含葡萄籽油与鲨鱼肝油',
        '先进胶囊包覆技术，充分吸收',
        '每日 1–2 粒胶囊',
      ],
      options: { single: '单盒装', '6-free-1': '买 6 送 1 套装' },
    },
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
    regional: {
      tagline: 'Four ingredients in one capsule',
      summary: 'A 500mg extract of NMN, resveratrol, Memophenol® and astaxanthin in every capsule.',
      description: 'ZÉLL-V NMN combines four ingredients in one capsule: NMN, resveratrol, Memophenol® and astaxanthin. Take it as part of a balanced diet and healthy lifestyle.',
      highlights: [
        '500mg four-ingredient extract in every capsule',
        'With NMN and resveratrol',
        'With Memophenol® and astaxanthin',
      ],
    },
    url: '/products/nmn.html',
    image: '/assets/images/products/nmn-box.webp',
    options: [{ id: 'single', label: 'Single Box', price: 555, sgd: 641.80 }],
    zh: {
      tagline: '重设年龄，永远 25 岁',
      summary: 'NMN、白藜芦醇、Memophenol 与虾青素，以精准的四重抗衰老方案，从根源对抗衰老。',
      description: 'ZÉLL-V NMN 以 NMN、白藜芦醇、Memophenol® 与虾青素的精准配方研制，通过促进 DNA 修复，减少端粒损伤、炎症与自由基损伤，逆转衰老，同时增强认知与器官功能，助您活出最佳人生。',
      highlights: [
        '每粒胶囊含 500mg 四种成分萃取物',
        '支持 DNA 修复，减少端粒损伤',
        '强效抗氧化与抗炎保护',
        '增强认知与器官功能',
      ],
      options: { single: '单盒装' },
    },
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
    regNo: { my: 'MAL26116262N' }, // registered as "Zell-V NMN Plus Capsule"
    url: '/products/nmn-plus.html',
    image: '/assets/images/products/nmn-plus.webp',
    badge: 'New',
    options: [{ id: 'single', label: 'Single Bottle (60 capsules)', price: 950, sgd: 1046.40 }],
    zh: {
      tagline: '瑞士长寿科学',
      summary: '完整的瑞士制造长寿配方：Longevir® NMN、反式白藜芦醇、Sharp-PS® Green 与 AstaReal® 虾青素。',
      description: '如果年龄增长不代表放慢脚步呢？ZÉLL-V NMN Plus 在瑞士研制与生产，将四种优质注册商标成分融合于一个协同配方中，帮助恢复 NAD⁺ 水平，保护细胞免受氧化压力，由内而外支持健康老化。',
      highlights: [
        '在瑞士 SwissMedic 认可的工厂制造',
        'Longevir® NMN，纯度逾 99%，帮助恢复 NAD⁺ 水平',
        '含反式白藜芦醇、Sharp-PS® Green 与 AstaReal® 虾青素',
        '60 粒胶囊，以 Miron® 紫光玻璃瓶盛装，足够一个月每日服用',
      ],
      badge: '新品',
      options: { single: '单瓶装（60 粒胶囊）' },
    },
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
    hiddenIn: ['sg'],
    options: [],
    zh: {
      tagline: '全面焕活肌肤',
      summary: '干细胞再生疗法，焕活健康、美丽与青春。需预约咨询。',
      description: 'ZÉLL-V 干细胞再生疗法以先进的干细胞技术焕活健康、美丽与青春，促进肌肤焕新、活力与整体健康。',
      highlights: [
        '干细胞再生疗法',
        'S.P.A. 全面肌肤系统疗法的核心',
        '焕新肌肤，展现年轻光彩',
        '需预约咨询',
      ],
    },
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
    regNo: { my: 'MAL25056118NCR' }, // registered as "Zell-V Phytogreen"
    url: '/products/phytogreen.html',
    image: '/assets/images/products/phytogreen-box.webp',
    options: [
      { id: 'single', label: 'Single Box (30 softgels)', price: 230, sgd: 294.30 },
      { id: 'travel-pack', label: 'Travel Pack (10 softgels)', price: 107.91 },
    ],
    zh: {
      tagline: '细胞营养，经研究精炼',
      summary: '植物性保健品，每日一粒软胶囊含 350mg 美国农业部（USDA）有机认证 AFA 淡水微藻萃取物。',
      description: '要让身体保持活力、强韧与年轻，细胞需要真正能吸收的全食物营养。每日一粒软胶囊，为您打好基础。',
      highlights: [
        '每粒软胶囊含 350mg 美国农业部（USDA）有机认证 AFA 萃取物',
        '采自美国俄勒冈州上克拉马斯湖富含矿物质的水域',
        '与瑞士、德国及新西兰科学家共同研发',
        '每日一粒植物性软胶囊',
      ],
      options: { single: '单盒装（30 粒软胶囊）', 'travel-pack': '旅行装（10 粒软胶囊）' },
    },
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
      { id: 'serum', label: 'PhytoCell Serum 30ml', price: 170, sgd: 173.20, image: '/assets/images/products/serum.webp' },
      { id: 'serum-cream-set', label: 'PhytoCell Serum 30ml + Wonder Cream 30ml Set', price: 300, sgd: 305.60, image: '/assets/images/products/serum-cream-set.webp' },
    ],
    zh: {
      tagline: '细致皱纹的青春活化精华',
      summary: '抗老精华，含植物来源外泌体、仿生肽技术与多重玻尿酸保湿复合物。',
      description: 'ZÉLL-V PLUS PhytoCell 精华是一款多维度抗老精华，针对的不只是干燥问题。其先进配方结合植物来源外泌体、CADD 设计的仿生肽技术、棕榈酰三肽-5 与多重玻尿酸保湿复合物，帮助淡化表情纹的外观，改善紧致度与弹性，恢复饱满、透亮的肤色。',
      highlights: [
        'Exo³ 复合物，取自人参、番茄与马齿苋，支持肌肤焕新与强韧',
        'NeuroLift CADD 设计的仿生肽技术，帮助抚平表情纹、改善紧致度',
        '棕榈酰三肽-5，支持肌肤自然生成胶原蛋白',
        '多重玻尿酸保湿复合物，层层补水，肌肤看起来更饱满',
        '轻盈质地，快速吸收，早晚皆可使用',
        '搭配 Wonder Cream，日间焕新与防护更完整',
      ],
      options: { serum: 'PhytoCell 精华 30ml', 'serum-cream-set': 'PhytoCell 精华 30ml + Wonder Cream 30ml 套装' },
    },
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
    zh: {
      tagline: '抗老护肤防护 SPF 50',
      summary: '三合一日间护肤方案：SPF 50 PA+++ 防晒、环境防护与随肤色调节的完美妆效。',
      description: 'ZÉLL-V GREEN Wonder Cream 是一款三合一日间护肤方案，结合 SPF 50 PA+++ 防晒、环境防护与随肤色调节的完美妆效。轻盈防水配方自然融入肌肤，荷荷巴籽油帮助全天保持滋润舒适。',
      highlights: [
        'SPF 50 PA+++ 广谱防护，抵御 UVA 与 UVB',
        'BlueShield 复合物，帮助减少与蓝光照射相关的氧化压力',
        'Infra-fense，帮助肌肤抵御红外线与环境热压力',
        '随肤色调节的色素，肤色看起来更均匀，淡化瑕疵外观',
        '荷荷巴籽油滋养肌肤屏障，避免干燥紧绷',
        '防水轻盈配方，自然光泽妆效',
      ],
      options: { single: 'Wonder Cream 30ml' },
    },
  },
];
