import imageMap from "../cloudinary-images.json" with { type: "json" };

// Edit this file to maintain Stockly's market and supermarket catalogue.
// Keep checkoutPrice empty until a product has a confirmed selling price.
export const marketCategories = [
  "Noodles", "Pasta", "Spices", "Snacks", "Candy", "Beverages", "Sachet beverages", "Cereal", "Seasoning cubes", "Processed food", "Sanitary",
];

const blankPrice = () => ({ min: null, max: null });
const resolveImage = (src) => imageMap[src] || src;
const unsplash = (id) => resolveImage(`https://images.unsplash.com/${id}?auto=format&fit=crop&w=720&q=82`);

const image = (file) => resolveImage(`/Stockly images/${file}`);
const variant = (id, label, price, file) => ({ id, label, price, image: image(file) });
const makeGood = (id, name, category, variants, description = "Quality goods, freshly stocked for your everyday needs.") => ({
  id, name, category, description, unit: variants[0].label, image: variants[0].image, variants,
  priceRange: { min: Math.min(...variants.map((item) => item.price)), max: Math.max(...variants.map((item) => item.price)) },
  checkoutPrice: variants[0].price,
});

export const marketGoods = [
  makeGood("indomie-oriental", "Indomie oriental fried noodles", "Noodles", [variant("pc", "1 pc", 300, "IndomieOrientalFriedNoodles.png"), variant("carton", "carton", 9600, "IndomieOrientalFriedNoodles.png")]),
  makeGood("indomie-onion-chicken", "Indomie onion chicken flavor", "Noodles", [variant("pc", "1 pc", 400, "indomieOnionChicken.png"), variant("carton", "carton", 10500, "indomieOnionChicken.png")]),
  makeGood("indomie-chicken", "Indomie chicken flavor", "Noodles", [variant("pc", "1 pc", 300, "IndomiChickenFlavor.png"), variant("super-pack", "super pack", 400, "IndomieChickenFlavorSuperPack.png"), variant("carton", "carton", 9600, "IndomiChickenFlavor.png"), variant("super-pack-carton", "super pack carton", 14800, "IndomieChickenFlavorSuperPack.png")]),
  makeGood("golden-penny-noodles", "Golden Penny instant noodles chicken flavor", "Noodles", [variant("pc", "1 pc", 250, "GoldenPennyInstantNoodlesChickenFlavor.png"), variant("carton", "carton", 7500, "GoldenPennyInstantNoodlesChickenFlavor.png")]),
  makeGood("golden-penny-spaghetti", "Golden Penny pasta spaghetti", "Pasta", [variant("pc", "1 pc", 1000, "GoldenPennyPastaSpaghetti.png"), variant("pack", "pack", 18600, "GoldenPennyPastaSpaghetti.png")]),
  makeGood("golden-penny-macaroni", "Golden Penny macaroni", "Pasta", [variant("200g", "200 g", 500, "goldenpennymacaroni200g.png"), variant("200g-pack", "200 g pack (20 pc)", 9000, "goldenpennymacaroni200g.png"), variant("500g", "500 g", 900, "goldenpennymacaroni500g.png"), variant("500g-pack", "500 g pack (10 pc)", 18000, "goldenpennymacaroni500g.png")]),
  makeGood("dangote-spaghetti", "Dangote pasta spaghetti slim", "Pasta", [variant("pc", "1 pc", 600, "DangotePastaSpaghettiSlim.png"), variant("pack", "pack", 12500, "DangotePastaSpaghettiSlim.png")]),
  makeGood("crown-spaghetti", "Crown premium spaghetti slim", "Pasta", [variant("pc", "1 pc", 900, "crownPremiumSpaghettiSlim.png"), variant("pack", "pack", 18000, "crownPremiumSpaghettiSlim.png")]),
  makeGood("mamas-pride-spaghetti", "MAMA's pride spaghetti slim", "Pasta", [variant("pc", "1 pc", 800, "MamaPrideSpaghettiSlim.png"), variant("pack", "pack", 15000, "MamaPrideSpaghettiSlim.png")]),
  makeGood("honeywell-spaghetti", "Honeywell spaghetti slim", "Pasta", [variant("pc", "1 pc", 800, "honeywellspaghettislim.png")]),
  makeGood("good-earth-hot-pepper", "Good Earth hot pepper powder", "Spices", [variant("pc", "1 pc", 100, "goodEarthHotPeppePowder.png"), variant("row", "row (10 pc)", 500, "goodEarthHotPeppePowder.png"), variant("carton", "carton", 6000, "goodEarthHotPeppePowder.png")]),
  makeGood("good-earth-atarodo", "Good Earth Atarodo pepper powder", "Spices", [variant("pc", "1 pc", 100, "GoodEarthAtarodo.png"), variant("row", "row (10 pc)", 550, "GoodEarthAtarodo.png")]),
  makeGood("gino-red-pepper", "Gino red hot pepper powder", "Spices", [variant("pc", "1 pc", 100, "GinoRedHotPepperPowder.png"), variant("row", "row (10 pc)", 500, "GinoRedHotPepperPowder.png")]),
  makeGood("gino-thyme", "Gino dried thyme", "Spices", [variant("pc", "1 pc", 100, "GinoDriedThyme.png"), variant("row", "row (10 pc)", 550, "GinoDriedThyme.png")]),
  makeGood("kelita-oat", "Kelita oat chocolate milk", "Snacks", [variant("pack", "pack", 4300, "KelitaOatChocolateMIlk.png")]),
  makeGood("kelita-candy", "Kelita milk candy", "Snacks", [variant("pack", "pack", 4000, "KelitaMilkCandy.png")]),
  makeGood("tayas-cash", "Tayas cash", "Snacks", [variant("pack", "pack", 3500, "tayascash.png")]),
  makeGood("tayas-cocorun", "Tayas cocoRun", "Snacks", [variant("pack", "pack", 3500, "tayascocrun.png")]),
  makeGood("tayas-snack", "Tayas snack", "Snacks", [variant("pack", "pack", 3500, "tayassnack.png")]),
  makeGood("parago-milk", "Parago milk", "Candy", [variant("pack", "pack", 3000, "paragomilk.png")]),
  makeGood("parago-chocolate", "Parago chocolate", "Candy", [variant("pack", "pack", 3000, "paragoChocolate.png")]),
  makeGood("parago-strawberry", "Parago strawberry", "Candy", [variant("pack", "pack", 3000, "paragoStrawberry.png")]),
  makeGood("kopiko-coffee", "Kopiko coffee candy", "Candy", [variant("pack", "pack", 1700, "kopikocoffeecandy.png")]),
  makeGood("sweetco-strawberry", "Sweetco strawberry splash", "Candy", [variant("pack", "pack", 600, "sweetcostrawberrysplash.png")]),
  makeGood("sweetco-milkose", "Sweetco milkose", "Candy", [variant("pack", "pack", 600, "sweetcomilkose.png")]),
  makeGood("vital-caramel", "Vital caramel toffee", "Candy", [variant("pack", "pack", 700, "vitalcaramelToffe.png")]),
  makeGood("alpenliebe", "Alpenliebe", "Candy", [variant("pack", "pack", 800, "alpenliebe.png")]),
  makeGood("cadbury-butter-mint", "Cadbury butter mint", "Candy", [variant("pack", "pack", 900, "cadburybuttermint.png")]),
  makeGood("tomtom-menthol", "Tomtom strong menthol", "Candy", [variant("pack", "pack", 1000, "tomtomstronmenthol.png")]),
  makeGood("tomtom-lime", "Tomtom fresh lime", "Candy", [variant("pack", "pack", 1000, "tomtomfreshlime.png")]),
  makeGood("bournvita-refill", "Bournvita food drink", "Beverages", [variant("380g", "380 g refill pack", 3500, "BournVitaFooddring380g.png")]),
  makeGood("milo-refill", "Milo", "Beverages", [variant("400g", "400 g refill", 3500, "MiloRefill400g.png")]),
  makeGood("kremela-refill", "Kremela non-dairy creamer", "Beverages", [variant("250g", "250 g refill pack", 1600, "KremelaNon-dairyCreamer.png")]),
  makeGood("peak-refill", "Peak full cream milk", "Beverages", [variant("350g", "350 g refill pack", 4500, "peakfullcreamrefillpack350g.png")]),
  makeGood("checkers-custard-refill", "Checkers milk custard 3-in-1", "Beverages", [variant("700g", "700 g refill pack", 3000, "checkers3-in-1milkcustard.png")]),
  makeGood("checkers-powder", "Checkers custard powder vanilla flavor", "Beverages", [variant("400g", "400 g", 800, "checkersCustardpowdervanilla400g.png"), variant("1kg", "1 kg", 2000, "checkersCustardpowdervanilla1kg.png")]),
  makeGood("dano-refill", "Dano cool cow milk", "Beverages", [variant("320g", "320 g refill pack", 3100, "danoCoolcowMikrefill320g.png")]),
  makeGood("cowbell-refill", "Cowbell milk", "Beverages", [variant("320g", "320 g refill pack", 2900, "cowbellmilkrefill320g.png")]),
  makeGood("three-crown-refill", "Three crown milk", "Beverages", [variant("320g", "320 g refill pack", 2900, "threecrownmilkrefill320g.png")]),
  makeGood("checkers-custard-can", "Checkers milk custard 3-in-1 can", "Beverages", [variant("400g", "400 g", 2800, "checkersmilkcustard3-in-1can400g.png"), variant("1kg", "1 kg", 5500, "checkersmillkcustard3-in-1can1kg.png"), variant("1.5kg", "1.5 kg", 6500, "checkersmillkcustard3-in-1can1.5kg.png")]),
  makeGood("checkers-powder-can", "Checkers custard powder vanilla flavor can", "Beverages", [variant("400g", "400 g", 1500, "checkersCustardPowdervanillacan400g.png"), variant("2kg", "2 kg", 5500, "checkerscustardpowdervanillacan2kg.png")]),
  makeGood("peak-can", "Peak milk full cream can", "Beverages", [variant("400g", "400 g", 5500, "peakmilkfullcreamcan400g.png")]),
  makeGood("cadbury-bournvita-can", "Cadbury Bournvita can", "Beverages", [variant("800g", "800 g", 9500, "cadburybournvitacan800g.png")]),
  makeGood("three-crown-can", "Three crowns small can", "Beverages", [variant("pc", "1 pc", 800, "threecrownssmallcan.png"), variant("pack", "pack", 16200, "threecrownssmallcan.png")]),
  makeGood("peak-small-can", "Peak milk small can", "Beverages", [variant("pc", "1 pc", 800, "peakmilksmallcan.png"), variant("pack", "pack", 16200, "peakmilksmallcan.png")]),
  makeGood("milo-3-in-1", "Milo 3-in-1", "Sachet beverages", [variant("pc", "1 pc", 350, "milo3-in-1.png"), variant("row", "row (10 pc)", 3000, "milo3-in-1.png")]),
  makeGood("milo-sachet", "Milo", "Sachet beverages", [variant("pc", "1 pc", 200, "milopc.png"), variant("row", "row (10 pc)", 1750, "milopc.png")]),
  makeGood("kremela-sachet", "Kremela non-dairy creamer", "Sachet beverages", [variant("pc", "1 pc", 100, "kremelanondairycreamer.png"), variant("row", "row (10 pc)", 900, "kremelanondairycreamer.png")]),
  makeGood("dano-sachet", "Dano cool cow milk", "Sachet beverages", [variant("pc", "1 pc", 150, "danocoolcowmilk.png"), variant("row", "row (10 pc)", 1350, "danocoolcowmilk.png")]),
  makeGood("cowbell-sachet", "Cowbell milk", "Sachet beverages", [variant("pc", "1 pc", 200, "cowbellmilk.png"), variant("row", "row (10 pc)", 1200, "cowbellmilk.png")]),
  makeGood("cowbell-chocolate", "Cowbell chocolate", "Sachet beverages", [variant("pc", "1 pc", 200, "cowbellchocolatepc.png"), variant("row", "row (10 pc)", 1500, "cowbellchocolatepc.png")]),
  makeGood("dano-chocolate", "Dano chocolate", "Sachet beverages", [variant("pc", "1 pc", 200, "danochocolate.png"), variant("row", "row (10 pc)", 1300, "danochocolate.png")]),
  makeGood("cadbury-hot-chocolate", "Cadbury hot chocolate 3-in-1", "Sachet beverages", [variant("pc", "1 pc", 400, "cadburyhotchocolate3-in-1.png"), variant("row", "row (11 pc)", 3500, "cadburyhotchocolate3-in-1.png")]),
  makeGood("hollandia-milk", "Hollandia milk", "Sachet beverages", [variant("pc", "1 pc (50 g)", 250, "holladiamilk50g.png"), variant("row", "row (8 pc)", 1800, "holladiamilk50g.png")]),
  makeGood("checkers-custard-pc", "Checkers 3-in-1 milk custard", "Sachet beverages", [variant("pc", "1 pc", 250, "checkers3-in-1milkcustardpc.png"), variant("row", "row (10 pc)", 2100, "checkers3-in-1milkcustardpc.png")]),
  makeGood("checkers-powder-pc", "Checkers custard powder vanilla flavor", "Sachet beverages", [variant("pc", "1 pc", 200, "checkerscustardpowderpc.png"), variant("row", "row (10 pc)", 1200, "checkerscustardpowderpc.png")]),
  makeGood("cerelac-pc", "Cerelac instant cereal with milk", "Sachet beverages", [variant("pc", "1 pc", 400, "cerelacInstantcerealmilkpc.png"), variant("row", "row (10 pc)", 4000, "cerelacInstantcerealmilkpc.png")]),
  makeGood("golden-morn-reload", "Golden morn reload pack", "Cereal", [variant("pc", "1 pc", 250, "goldenmournreload.png"), variant("row", "row (10 pc)", 2200, "goldenmournreload.png")]),
  makeGood("golden-morn-3-in-1", "Golden morn 3-in-1", "Cereal", [variant("pc", "1 pc (45 g)", 400, "goldenmourn3-in-145g.png"), variant("pack", "pack", 3400, "goldenmourn3-in-145g.png")]),
  makeGood("golden-morn", "Golden morn", "Cereal", [variant("300g", "300 g", 1800, "goldenMourn300g.png"), variant("650g", "650 g", 3400, "goldenMourn650g.png"), variant("900g", "900 g", 4800, "goldenMourn900g.png")]),
  makeGood("kivo-vanilla", "Kivo 3-in-1 garri mix vanilla flavor", "Cereal", [variant("pc", "1 pc", 350, "kivo3-in-1GarriMixVanila.png"), variant("row", "row (10 pc)", 3000, "kivo3-in-1GarriMixVanila.png")]),
  makeGood("kivo-strawberry", "Kivo 4-in-1 garri mix strawberry flavor", "Cereal", [variant("pc", "1 pc", 350, "kivo4-in01garrimix.png"), variant("row", "row (10 pc)", 3000, "kivo4-in01garrimix.png")]),
  makeGood("nasco-cornflakes", "Nasco cornflakes", "Cereal", [variant("pc", "1 pc", 250, "nascocornflake.png"), variant("row", "row (8 pc)", 1400, "nascocornflake.png")]),
  makeGood("nasco-koko", "Nasco Koko crunchy", "Cereal", [variant("pc", "1 pc", 250, "nascokokocrunchy.png"), variant("row", "row (10 pc)", 1300, "nascokokocrunchy.png")]),
  makeGood("nasco-frosted", "Nasco frosted cereal", "Cereal", [variant("pc", "1 pc", 200, "nascofrostedcereal.png"), variant("row", "row (8 pc)", 1300, "nascofrostedcereal.png")]),
  makeGood("kellog-coco-pops", "Kellog's coco pops", "Cereal", [variant("pc", "1 pc", 250, "kellogcocopops.png"), variant("row", "row (8 pc)", 1400, "kellogcocopops.png")]),
  makeGood("munch-it-cheesy", "Munch it cheesy stix", "Cereal", [variant("pc", "1 pc", 200, "munchitcheesystix.png"), variant("row", "row (12 pc)", 1900, "munchitcheesystix.png")]),
  makeGood("munch-it-creamy", "Munch it creamy crunch", "Cereal", [variant("pc", "1 pc", 200, "munchitcreamycrunch.png"), variant("row", "row (12 pc)", 1900, "munchitcreamycrunch.png")]),
  makeGood("munch-it-sweet", "Munch it sweet surprise", "Cereal", [variant("pc", "1 pc", 200, "munchitsweetsurprise.png"), variant("row", "row (12 pc)", 1900, "munchitsweetsurprise.png")]),
  makeGood("terra-100", "Terra chicken flavor 100 cubes", "Seasoning cubes", [variant("pc", "1 pc", 1600, "terrachickenflavor100c.png")]),
  makeGood("terra-20", "Terra chicken flavor 20 cubes", "Seasoning cubes", [variant("pc", "1 pc", 300, "Terrachickenflavor20C.png"), variant("row", "row (10 pc)", 3000, "Terrachickenflavor20C.png")]),
  makeGood("chicken-20", "Chicken flavor 20 cubes", "Seasoning cubes", [variant("pc", "1 pc", 350, "chickenflavor20c.png")]),
  makeGood("chicken-25", "Chicken flavor 25 cubes", "Seasoning cubes", [variant("pc", "1 pc", 450, "chickenFlavor25c.png")]),
  makeGood("chicken-80", "Chicken flavor 80 cubes", "Seasoning cubes", [variant("pc", "1 pc", 1400, "chickenFlavor80c.png")]),
  makeGood("chicken-100", "Chicken flavor 100 cubes", "Seasoning cubes", [variant("pc", "1 pc", 1600, "chickenFlavor100c.png")]),
  makeGood("gino-max", "Gino max 25 cubes", "Seasoning cubes", [variant("pc", "1 pc", 350, "ginomax25c.png"), variant("row", "row (10 pc)", 3500, "ginomax25c.png")]),
  makeGood("maggi-star-20", "Maggi star 20 cubes", "Seasoning cubes", [variant("pc", "1 pc", 300, "maggiStar20c.png"), variant("row", "row (10 pc)", 3000, "maggiStar20c.png")]),
  makeGood("maggi-star-100", "Maggi star 100 cubes", "Seasoning cubes", [variant("pc", "1 pc", 1600, "maggistar100c.png")]),
  makeGood("maggi-knorr-20", "Maggi knorr 20 cubes", "Seasoning cubes", [variant("pc", "1 pc", 1000, "maggiknorr20c.png"), variant("row", "row", 9800, "maggiknorr20c.png")]),
  makeGood("maggi-knorr-50", "Maggi knorr 50 cubes", "Seasoning cubes", [variant("pc", "1 pc", 2200, "maggiknorr100c.png")]),
  makeGood("geisha", "Geisha", "Processed food", [variant("pc", "1 pc", 900, "Geisha.png"), variant("pack", "pack", 10700, "Geisha.png")]),
  makeGood("sixtus-sardine", "Sixtus sardine", "Processed food", [variant("pc", "1 pc", 900, "sixtussardine.png"), variant("carton", "carton", 44500, "sixtussardine.png")]),
  makeGood("titus-sardine", "Titus sardine", "Processed food", [variant("pc", "1 pc", 1700, "titussardine.png"), variant("carton", "carton", 87000, "titussardine.png")]),
  makeGood("immaculate-sardine", "Immaculate sardine", "Processed food", [variant("pc", "1 pc", 900, "immaculatesardine.png"), variant("carton", "carton", 44500, "immaculatesardine.png")]),
  makeGood("demanna-sardine", "De'manna sardine", "Processed food", [variant("pc", "1 pc", 900, "demannasardine.png"), variant("carton", "carton", 44500, "demannasardine.png")]),
  makeGood("kleo-sardine", "Kleo sardine", "Processed food", [variant("pc", "1 pc", 900, "kleosardine.png"), variant("carton", "carton", 44500, "kleosardine.png")]),
  makeGood("softcare-pad", "Soft care sanitary pad", "Sanitary", [variant("pc", "1 pc", 300, "softcaresanitarypad.png"), variant("row", "row (10 pc)", 1700, "softcaresanitarypad.png"), variant("star-pack", "star pack (30 pc)", 1700, "softcarestarpack.png")]),
  makeGood("besense-pad", "Besense sanitary pad", "Sanitary", [variant("pc", "1 pc", 300, "besensesanitarypad.PNG"), variant("row", "row (10 pc)", 1700, "besensesanitarypad.PNG"), variant("star-pack", "star pack (30 pc)", 1700, "besensestarpack.png")]),
];

export function getGoodVariant(good, variantId) {
  return good?.variants?.find((item) => item.id === variantId) || good?.variants?.[0] || null;
}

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

export const deliveryFee = 0; // Payment is bypassed in test mode. Set delivery pricing before launch.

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
