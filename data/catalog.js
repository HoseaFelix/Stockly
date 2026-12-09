// Edit this file to maintain Stockly's market and supermarket catalogue.
// Keep checkoutPrice empty until a product has a confirmed selling price.
export const marketCategories = [
  "Vegetables", "Fruits", "Grains & staples", "Tubers", "Proteins", "Spices & condiments", "Oils", "Drinks & dairy", "Household",
];

const blankPrice = () => ({ min: null, max: null });
const unsplash = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=720&q=82`;

export const marketGoods = [
  { id: "market-tomatoes", name: "Fresh tomatoes", category: "Vegetables", unit: "per basket", description: "Ripe tomatoes from local market sellers.", image: unsplash("photo-1546094096-0df4bcaaa337"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-peppers", name: "Fresh peppers", category: "Vegetables", unit: "per measure", description: "Red and green peppers for everyday cooking.", image: unsplash("photo-1563565375-f3fdfdbefa83"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-onions", name: "Red onions", category: "Vegetables", unit: "per measure", description: "A kitchen staple, sourced fresh.", image: unsplash("photo-1508747703725-719777637510"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-okra", name: "Okra", category: "Vegetables", unit: "per measure", description: "Fresh okra for soups and stews.", image: unsplash("photo-1518977676601-b53f82aba655"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-spinach", name: "Ugu leaves", category: "Vegetables", unit: "per bunch", description: "Leafy greens selected from the market.", image: unsplash("photo-1576045057995-568f588f82fb"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-carrots", name: "Carrots", category: "Vegetables", unit: "per measure", description: "Fresh carrots for cooking or snacking.", image: unsplash("photo-1445282768818-728615cc910a"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-bananas", name: "Bananas", category: "Fruits", unit: "per bunch", description: "Ripe, naturally sweet bananas.", image: unsplash("photo-1571771894821-ce9b6c11b08e"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-oranges", name: "Oranges", category: "Fruits", unit: "per measure", description: "Juicy seasonal oranges.", image: unsplash("photo-1547514701-42782101795e"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-avocado", name: "Avocado pear", category: "Fruits", unit: "each", description: "Creamy avocado pear, selected fresh.", image: unsplash("photo-1523049673857-eb18f1d7b578"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-yam", name: "White yam", category: "Tubers", unit: "per tuber", description: "Market-fresh yam for pounded yam or porridge.", image: unsplash("photo-1596097635121-14b63b7a0c19"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-garri", name: "White garri", category: "Grains & staples", unit: "per measure", description: "A familiar pantry staple, cleanly packed.", image: unsplash("photo-1586201375761-83865001e31c"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-beans", name: "Honey beans", category: "Grains & staples", unit: "per measure", description: "Locally sourced beans for soups and stews.", image: unsplash("photo-1515543904379-3d757afe72e4"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-rice", name: "Local rice", category: "Grains & staples", unit: "per measure", description: "Quality local rice for your everyday meals.", image: unsplash("photo-1586201375761-83865001e31c"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-plantain", name: "Plantain", category: "Tubers", unit: "per bunch", description: "Choose ripe or unripe plantain.", image: unsplash("photo-1603833665858-e61d17a86224"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-egusi", name: "Egusi", category: "Spices & condiments", unit: "per measure", description: "Cleaned melon seeds, ready for your soup pot.", image: unsplash("photo-1596040033229-a9821ebd058d"), priceRange: blankPrice(), checkoutPrice: null },
  { id: "market-palm-oil", name: "Red palm oil", category: "Oils", unit: "per bottle", description: "Rich red palm oil for local dishes.", image: unsplash("photo-1474979266404-7eaacbcd87c5"), priceRange: blankPrice(), checkoutPrice: null },
];

// Each store owns a goods array. Add banner paths under /public or use a URL.
export const stores = [
  {
    id: "btq",
    slug: "btq",
    name: "BTQ Supermarket",
    area: "Osogbo",
    tagline: "Everyday essentials, all in one place.",
    banner: unsplash("photo-1604719312566-8912e9c8a213"),
    accent: "green",
    goods: [
      { id: "btq-rice", name: "Golden Penny rice", category: "Grains & staples", unit: "5 kg bag", description: "A pantry favourite for the whole family.", image: unsplash("photo-1586201375761-83865001e31c"), priceRange: blankPrice(), checkoutPrice: null },
      { id: "btq-oil", name: "Vegetable oil", category: "Oils", unit: "1 litre", description: "Cooking oil for everyday meals.", image: unsplash("photo-1474979266404-7eaacbcd87c5"), priceRange: blankPrice(), checkoutPrice: null },
      { id: "btq-eggs", name: "Fresh eggs", category: "Proteins", unit: "crate", description: "A versatile fridge essential.", image: unsplash("photo-1518569656558-1f25e69d93d7"), priceRange: blankPrice(), checkoutPrice: null },
      { id: "btq-milk", name: "Full cream milk", category: "Drinks & dairy", unit: "tin", description: "Creamy milk for tea, cereal and baking.", image: unsplash("photo-1550583724-b2692b85b150"), priceRange: blankPrice(), checkoutPrice: null },
      { id: "btq-yoghurt-plain", name: "Plain yoghurt", category: "Drinks & dairy", unit: "500 ml tub", description: "Smooth plain yoghurt, chilled and ready to enjoy.", image: unsplash("photo-1488477181946-6428a0291777"), priceRange: blankPrice(), checkoutPrice: null },
      { id: "btq-yoghurt-strawberry", name: "Strawberry yoghurt", category: "Drinks & dairy", unit: "500 ml tub", description: "Creamy strawberry-flavoured yoghurt.", image: unsplash("photo-1488477181946-6428a0291777"), priceRange: blankPrice(), checkoutPrice: null },
      { id: "btq-noodles", name: "Instant noodles", category: "Grains & staples", unit: "pack", description: "A quick meal for busy days.", image: unsplash("photo-1569718212165-3a8278d5f624"), priceRange: blankPrice(), checkoutPrice: null },
    ],
  },
  {
    id: "lead-mall",
    slug: "lead-mall",
    name: "Lead Mall",
    area: "Osogbo",
    tagline: "Fresh picks and familiar brands.",
    banner: unsplash("photo-1542838132-92c53300491e"),
    accent: "orange",
    goods: [
      { id: "lead-spaghetti", name: "Spaghetti", category: "Grains & staples", unit: "500 g pack", description: "A cupboard staple for easy meals.", image: unsplash("photo-1551462147-ff29053bfc14"), priceRange: blankPrice(), checkoutPrice: null },
      { id: "lead-cereal", name: "Breakfast cereal", category: "Grains & staples", unit: "box", description: "A crunchy start to the morning.", image: unsplash("photo-1521483451569-e33803c0330c"), priceRange: blankPrice(), checkoutPrice: null },
      { id: "lead-bread", name: "Sliced bread", category: "Grains & staples", unit: "loaf", description: "Soft bread for breakfast and snacks.", image: unsplash("photo-1509440159596-0249088772ff"), priceRange: blankPrice(), checkoutPrice: null },
      { id: "lead-juice", name: "Fruit juice", category: "Drinks & dairy", unit: "1 litre carton", description: "A chilled drink for the family table.", image: unsplash("photo-1600271886742-f049cd451bba"), priceRange: blankPrice(), checkoutPrice: null },
      { id: "lead-yoghurt-drink", name: "Drinking yoghurt", category: "Drinks & dairy", unit: "500 ml bottle", description: "A chilled yoghurt drink for a quick snack.", image: unsplash("photo-1488477181946-6428a0291777"), priceRange: blankPrice(), checkoutPrice: null },
      { id: "lead-yoghurt-vanilla", name: "Vanilla yoghurt", category: "Drinks & dairy", unit: "450 g tub", description: "Creamy vanilla yoghurt for breakfast or dessert.", image: unsplash("photo-1488477181946-6428a0291777"), priceRange: blankPrice(), checkoutPrice: null },
      { id: "lead-detergent", name: "Laundry detergent", category: "Household", unit: "pack", description: "A practical household essential.", image: unsplash("photo-1585421514738-01798e348b17"), priceRange: blankPrice(), checkoutPrice: null },
    ],
  },
];

export const deliveryFee = null; // Set a number in NGN before enabling checkout.

export function getAllStoreGoods() {
  return stores.flatMap((store) => store.goods.map((good) => ({ ...good, storeId: store.id, storeName: store.name, source: "store" })));
}

export function findGood(id) {
  const market = marketGoods.find((good) => good.id === id);
  if (market) return { ...market, source: "market", storeName: "Local market" };
  for (const store of stores) {
    const good = store.goods.find((item) => item.id === id);
    if (good) return { ...good, source: "store", storeId: store.id, storeName: store.name };
  }
  return null;
}
