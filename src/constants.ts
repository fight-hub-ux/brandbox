
export interface ProductSize {
  id: string;
  label: string;
  dieline?: string;
  fits: string;
  uses: string;
  basePrice: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  sizes: ProductSize[];
  materials: string[];
  previewImg: string;
  description: string;
  minOrder?: number;
  leadTime?: string;
  expressLeadTime?: string;
  customQuantities?: number[];
  colors?: { name: string; hex: string }[];
}

export const PRODUCTS: Product[] = [
  {
    id: 'takeaway-box',
    name: 'Branded Takeaway Box',
    category: 'Packaging',
    description: 'Premium corrugated cardboard takeaway boxes. Custom printed for your brand. Durable and heat-retaining.',
    previewImg: '/branded_takeaway_box.jpeg',
    materials: ['Recycled Corrugated Cardboard', 'Food-safe Kraft Board'],
    minOrder: 5000,
    leadTime: '39 Working Days',
    customQuantities: [5000, 10000, 20000, 50000],
    sizes: [
      { id: 'small', label: 'Small (145x85x60mm)', fits: '580ml volume', uses: 'Sides, kids meals', basePrice: 0.296 },
      { id: 'medium', label: 'Medium (175x105x70mm)', fits: '1290ml volume', uses: 'Standard meals, pasta', basePrice: 0.3176 },
      { id: 'large', label: 'Large (220x120x80mm)', fits: '2110ml volume', uses: 'Large meals, platters', basePrice: 0.3528 },
    ]
  },
  {
    id: 'burger-box',
    name: 'Printed Burger Box',
    category: 'Packaging',
    description: 'High-quality corrugated or solid board burger boxes. Custom printed to showcase your brand.',
    previewImg: '/burger_box.jpeg',
    materials: ['Food-safe white board', 'Brown kraft board', 'Heavyweight solid board'],
    minOrder: 5000,
    leadTime: '39 Working Days',
    customQuantities: [5000, 10000, 20000, 50000],
    sizes: [
      { id: 'small', label: 'Small Clamshell', fits: 'Sliders, kid\'s burgers (~105x105x70mm)', uses: 'Children\'s meals, small sides', basePrice: 0.18 },
      { id: 'standard', label: 'Standard Burger Box', fits: 'Regular burgers (~120x120x80mm)', uses: 'Main menu burgers', basePrice: 0.22 },
      { id: 'large', label: 'Large Burger Box', fits: 'Big stack / gourmet burgers (~150x150x90mm)', uses: 'Premium burger meals', basePrice: 0.28 },
    ]
  },
  {
    id: 'tray-sleeve',
    name: 'Takeaway Tray Sleeve',
    category: 'Packaging',
    description: 'Custom-fit card sleeves for open-top takeaway trays. Perfect for branding standard eco-trays.',
    previewImg: '/takeaway_tray_sleeve_new.jpeg',
    materials: ['Recycled silk board', 'Brown kraft board', 'Food-safe white board'],
    minOrder: 1000,
    leadTime: '14-19 Working Days',
    expressLeadTime: '9-12 Working Days',
    sizes: [
      { id: 'small', label: 'Small tray', dieline: '330 x 110mm', fits: '500-650ml rectangular trays (~170x120x45mm)', uses: 'Loaded fries, rice bowls, salads', basePrice: 0.35 },
      { id: 'medium', label: 'Medium tray', dieline: '370 x 125mm', fits: '750-1000ml takeaway trays (~200x140x50mm)', uses: 'Main meal boxes, pasta, poke bowls', basePrice: 0.40 },
      { id: 'large', label: 'Large tray', dieline: '410 x 140mm', fits: '1000-1300ml family trays (~230x160x55mm)', uses: 'Sharing platters, breakfast trays', basePrice: 0.45 },
    ]
  },
  {
    id: 'pizza-box',
    name: 'Printed Pizza Box',
    category: 'Packaging',
    description: 'High-quality digital or flexo printed pizza boxes. E-Flute corrugated board for maximum strength.',
    previewImg: '/premium_pizza_box.jpeg',
    materials: ['Brown / Kraft E-Flute', 'White E-Flute'],
    leadTime: '5-9 Working Days',
    expressLeadTime: '5 Working Days',
    sizes: [
      { id: '9-inch', label: '9" Standard', dieline: '229x229x38mm', fits: 'Personal pizza', uses: 'Standard takeaway', basePrice: 0.32 },
      { id: '12-inch', label: '12" Large', dieline: '305x305x38mm', fits: 'Group pizza', uses: 'Large takeaway', basePrice: 0.45 },
      { id: '20.5-inch', label: '20.5" XL', dieline: '520x520x50mm', fits: 'Party size', uses: 'Catering, family size', basePrice: 1.306 },
    ]
  },
  {
    id: 'paper-bag',
    name: 'Printed Paper Bag',
    category: 'Packaging',
    description: 'Customised tape or twist handle carrier bags. Strong, sustainable, and fully branded.',
    previewImg: '/printed_paper_bag.jpeg',
    materials: ['Brown Kraft Paper', 'White Kraft Paper'],
    leadTime: '5-9 Working Days',
    expressLeadTime: '5 Working Days',
    sizes: [
      { id: 'small', label: 'Small Bag', dieline: '218x120x270mm', fits: 'Standard lunch', uses: 'Sandwiches, sides', basePrice: 0.12 },
      { id: 'medium', label: 'Medium Bag', dieline: '254x140x295mm', fits: 'Burger combo', uses: 'Fast food orders', basePrice: 0.14 },
      { id: 'large', label: 'Large Bag', dieline: '305x127x406mm', fits: 'Extensive meal', uses: 'Large takeaways', basePrice: 0.35 },
    ]
  },
  {
    id: 'paper-cups',
    name: 'Branded Paper Cups',
    category: 'Packaging',
    description: 'Single or double wall paper cups with all-over custom colour printing.',
    previewImg: '/reusable_coffee_cup.jpeg',
    materials: ['Single Wall Matt', 'Double Wall Matt', 'Double Wall Glossy', 'Bio Recyclable'],
    minOrder: 1000,
    leadTime: '14-19 Working Days',
    expressLeadTime: '9-12 Working Days',
    customQuantities: [1000, 2000, 3000, 5000, 10000],
    sizes: [
      { id: '4oz', label: '4oz Espresso', fits: '118ml capacity', uses: 'Espresso, sampling', basePrice: 0.253 },
      { id: '8oz', label: '8oz Medium', fits: '237ml capacity', uses: 'Standard coffee', basePrice: 0.288 },
      { id: '12oz', label: '12oz Large', fits: '355ml capacity', uses: 'Large coffee, tea', basePrice: 0.293 },
      { id: '16oz', label: '16oz XL', fits: '473ml capacity', uses: 'XL coffee, speciality drinks', basePrice: 0.347 },
    ]
  },
  {
    id: 'plastic-cups',
    name: 'Printed Plastic Cups',
    category: 'Packaging',
    description: 'Crystal clear PET plastic cups. Recyclable and perfect for cold beverages, milkshakes and smoothies.',
    previewImg: '/printed_plastic_bag.jpeg',
    materials: ['Clear PET plastic'],
    minOrder: 1000,
    leadTime: '32 Working Days',
    expressLeadTime: '16 Working Days',
    customQuantities: [1000, 2000, 3000, 5000, 10000],
    sizes: [
      { id: '9oz', label: '9oz / 250ml', fits: 'Small smoothies', uses: 'Juice, water', basePrice: 0.303 },
      { id: '12oz', label: '12oz / 350ml', fits: 'Standard drink', uses: 'Iced coffee, soda', basePrice: 0.307 },
      { id: '16oz', label: '16oz / 450ml', fits: 'Large smoothies', uses: 'Milkshakes, bubble tea', basePrice: 0.314 },
      { id: '20oz', label: '20oz / 500ml', fits: 'Pint size', uses: 'Beer, large shakes', basePrice: 0.318 },
    ]
  },
  {
    id: 'salad-bowls',
    name: 'Branded Paper Bowls',
    category: 'Packaging',
    description: 'Leak-proof paper bowls for salads, poke, and hot grain bowls. Lids available.',
    previewImg: '/branded_paper_bowls.jpeg',
    materials: ['PE-coated white paper'],
    minOrder: 2100,
    leadTime: '39 Working Days',
    customQuantities: [2100, 4200, 10500, 21000],
    sizes: [
      { id: 'small', label: 'Small (500ml)', dieline: '115x63mm', fits: '18oz capacity', uses: 'Side salads, breakfast', basePrice: 0.4038 },
      { id: 'medium', label: 'Medium (750ml)', dieline: '149.5x60mm', fits: '26oz capacity', uses: 'Standard lunch bowls', basePrice: 0.4129 },
      { id: 'large', label: 'Large (1000ml)', dieline: '149.5x78.5mm', fits: '32oz capacity', uses: 'Big salads, family sides', basePrice: 0.4219 },
    ]
  },
  {
    id: 'greaseproof',
    name: 'Greaseproof Branded Wrap',
    category: 'Packaging',
    description: 'Premium grease-resistant paper with repetitive patterns. Ideal for lining or wrapping burger boxes.',
    previewImg: '/greaseproof_branded_wrap2.jpeg',
    materials: ['Standard White', 'Kraft Brown', 'Light Coloured White'],
    minOrder: 1000,
    leadTime: '14-19 Working Days',
    expressLeadTime: '9-12 Working Days',
    customQuantities: [1000, 2000, 3000, 5000, 10000],
    sizes: [
      { id: '250x335', label: '250 x 335mm', fits: 'Small burgers, fries', uses: 'Tray liners, basket wrap', basePrice: 0.0910 },
      { id: '500x335', label: '500 x 335mm', fits: 'Large subs, platters', uses: 'Large wrap, platter liners', basePrice: 0.1820 },
    ]
  },
  {
    id: 'coffee-sleeve',
    name: 'Coffee Cup Sleeve',
    category: 'Packaging',
    description: 'Branded sleeves for takeaway hot drink cups.',
    previewImg: '/coffee_cup_sleeve.jpeg',
    materials: ['Recycled silk board', 'Brown kraft board', 'Food-safe white board'],
    leadTime: '14-19 Working Days',
    expressLeadTime: '9-12 Working Days',
    sizes: [
      { id: '8oz', label: '8oz cup', dieline: '210 x 58mm', fits: 'Standard 8oz cups', uses: 'Espresso, small teas', basePrice: 0.25 },
      { id: '12oz', label: '12oz cup', dieline: '245 x 65mm', fits: 'Standard 12oz cups', uses: 'Regular coffees', basePrice: 0.29 },
      { id: '16oz', label: '16oz cup', dieline: '270 x 70mm', fits: 'Standard 16oz cups', uses: 'Large hot drinks', basePrice: 0.32 },
    ]
  },
  {
    id: 'coaster',
    name: 'Custom Coasters',
    category: 'Promotional',
    description: 'Absorbent pulpboard coasters for bars and restaurants. Protect your surfaces with style.',
    previewImg: '/coaster2.jpeg',
    materials: ['Standard 1.2mm Pulpboard', 'Premium 2mm Kraft Board'],
    leadTime: '14-19 Working Days',
    expressLeadTime: '9-12 Working Days',
    sizes: [
      { id: '94mm-round', label: '94mm Round', fits: 'Standard glassware', uses: 'Bars, Pubs, Events', basePrice: 0.15 },
      { id: '94mm-square', label: '94mm Square (Rounded)', fits: 'Standard glassware', uses: 'Modern bars, Restaurants', basePrice: 0.15 },
    ]
  },
  {
    id: 'flyer',
    name: 'Branded Flyers',
    category: 'Promotional',
    description: 'High-quality flyers to promote your menu and special offers.',
    previewImg: '/leaflet.jpeg',
    materials: ['150gsm Silk', '170gsm Gloss', '250gsm Silk'],
    leadTime: '5-9 Working Days',
    expressLeadTime: '5 Working Days',
    sizes: [
      { id: 'a6', label: 'A6 Flyer', fits: 'Bag inserts', uses: 'Promos, discounts', basePrice: 0.04 },
      { id: 'a5', label: 'A5 Flyer', fits: 'Door-to-door', uses: 'Menu highlights', basePrice: 0.06 },
      { id: 'dl', label: 'DL Flyer', fits: 'Leaflet racks', uses: 'Product lists', basePrice: 0.05 },
    ]
  },
  {
    id: 'napkins',
    name: 'Branded Napkins',
    category: 'Packaging',
    description: 'Soft, absorbent napkins with custom edge-to-edge printing.',
    previewImg: '/branded_napkins.jpeg',
    materials: ['2-ply virgin tissue', 'Recycled tissue'],
    leadTime: '14-19 Working Days',
    expressLeadTime: '9-12 Working Days',
    sizes: [
      { id: 'cocktail', label: 'Cocktail (25cm)', fits: 'Drinks/small bites', uses: 'Bars, events', basePrice: 0.03 },
      { id: 'lunch', label: 'Lunch (33cm)', fits: 'Standard meals', uses: 'Quick service, cafes', basePrice: 0.05 },
      { id: 'dinner', label: 'Dinner (40cm)', fits: 'Main courses', uses: 'Restaurants', basePrice: 0.08 },
    ]
  },
  {
    id: 't-shirt',
    name: 'Premium T-Shirt',
    category: 'Merchandise',
    description: 'Organic cotton t-shirts with high-quality screen print or embroidery.',
    previewImg: '/premium_tshirt_model.jpeg',
    materials: ['100% Organic Cotton', 'Polycotton blend'],
    leadTime: '11-14 Working Days',
    expressLeadTime: '7-9 Working Days',
    colors: [
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Black', hex: '#000000' },
      { name: 'Navy', hex: '#000080' },
      { name: 'Grey', hex: '#808080' },
      { name: 'Royal Blue', hex: '#4169E1' },
      { name: 'Red', hex: '#FF0000' },
      { name: 'Forest Green', hex: '#014421' },
    ],
    sizes: [
      { id: 's', label: 'Small', fits: '34/36"', uses: 'Staff uniform', basePrice: 8.50 },
      { id: 'm', label: 'Medium', fits: '38/40"', uses: 'Staff uniform', basePrice: 8.50 },
      { id: 'l', label: 'Large', fits: '42/44"', uses: 'Staff uniform', basePrice: 8.50 },
      { id: 'xl', label: 'XL', fits: '46/48"', uses: 'Staff uniform', basePrice: 9.50 },
      { id: 'xxl', label: 'XXL', fits: '50/52"', uses: 'Staff uniform', basePrice: 9.50 },
      { id: '3xl', label: '3XL', fits: '54/56"', uses: 'Staff uniform', basePrice: 10.50 },
    ]
  },
  {
    id: 'hoodie',
    name: 'Heavyweight Hoodie',
    category: 'Merchandise',
    description: 'Warm and durable hoodies for staff or resale.',
    previewImg: '/heavyweight_hoodie_new.jpeg',
    materials: ['320gsm Fleece-back Cotton'],
    leadTime: '11-14 Working Days',
    expressLeadTime: '7-9 Working Days',
    colors: [
      { name: 'Black', hex: '#000000' },
      { name: 'Navy', hex: '#000080' },
      { name: 'Grey Melange', hex: '#BEBEBE' },
      { name: 'Charcoal', hex: '#36454F' },
      { name: 'Forest Green', hex: '#014421' },
    ],
    sizes: [
      { id: 's', label: 'Small', fits: '36"', uses: 'Uniform/Merch', basePrice: 18.00 },
      { id: 'm', label: 'Medium', fits: '40"', uses: 'Uniform/Merch', basePrice: 18.00 },
      { id: 'l', label: 'Large', fits: '44"', uses: 'Uniform/Merch', basePrice: 18.00 },
      { id: 'xl', label: 'XL', fits: '48"', uses: 'Uniform/Merch', basePrice: 20.00 },
      { id: 'xxl', label: 'XXL', fits: '52/54"', uses: 'Uniform/Merch', basePrice: 20.00 },
      { id: '3xl', label: '3XL', fits: '56"', uses: 'Uniform/Merch', basePrice: 22.00 },
    ]
  },
  {
    id: 'packaging-stickers',
    name: 'Packaging Stickers',
    category: 'Packaging',
    description: 'Cheap and cheerful with a thousand uses. Boost your brand visibility with our premium custom branded solutions.',
    previewImg: '/packaging_stickers_new.jpeg',
    materials: ['White Gloss Paper', 'Clear Vinyl', 'Recycled Kraft Paper'],
    minOrder: 1000,
    leadTime: '5-9 Working Days',
    expressLeadTime: '5 Working Days',
    customQuantities: [1000, 2500, 5000, 10000, 25000],
    sizes: [
      { id: '37mm-round', label: '37mm Round', fits: 'Standard closure', uses: 'Bag seals, box finish', basePrice: 0.05 },
      { id: '50mm-round', label: '50mm Round', fits: 'Premium closure', uses: 'Branding, giveaways', basePrice: 0.07 },
      { id: '45mm-square', label: '45mm Square', fits: 'Large surface', uses: 'Box labels, envelopes', basePrice: 0.06 },
    ]
  }
];

export const QUANTITIES = [100, 250, 500, 1000, 2500, 5000];
export const MERCH_POS_QUANTITIES = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 25, 30, 35, 40, 45, 50
];

export const FINISHES = [
  { id: 'full', label: 'Full Colour', priceMod: 1 },
  { id: 'black', label: 'Black only', priceMod: 0.8 },
  { id: 'two', label: 'Two colour', priceMod: 0.9 },
  { id: 'unprinted', label: 'Unprinted', priceMod: 0.2 },
];

export const TURNAROUNDS = [
  { id: 'standard', label: 'Standard', priceMod: 1 },
  { id: 'express', label: 'Express', priceMod: 1.25 },
];

export function calculatePrice(base: number, qty: number, finishMod: number, turnaroundMod: number) {
  // Qty discounts / multipliers
  let qtyMod = 1;
  
  if (qty >= 5000) qtyMod = 0.5;
  else if (qty >= 2500) qtyMod = 0.6;
  else if (qty >= 1000) qtyMod = 0.7;
  else if (qty >= 500) qtyMod = 0.8;
  else if (qty >= 250) qtyMod = 0.9;
  else if (qty >= 100) qtyMod = 1;
  else if (qty >= 50) qtyMod = 1.5;
  else if (qty >= 25) qtyMod = 2;
  else if (qty >= 10) qtyMod = 3;
  else qtyMod = 5; // Very low quantities have high unit cost due to setup

  const subtotal = base * qtyMod * qty;
  const total = base * qtyMod * finishMod * turnaroundMod * qty;
  const unit = total / qty;

  return {
    unit,
    total,
    subtotal,
    finishPrice: (subtotal * finishMod) - subtotal,
    turnaroundPrice: (subtotal * finishMod * turnaroundMod) - (subtotal * finishMod)
  };
}
