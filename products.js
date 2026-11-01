
const collections = [
    ["Dresses", "dress", [
        "Sunshine Yellow Maxi", "Midnight Black Mini", "Merlot Elegance",
        "Black Off-Shoulder Maxi", "Blue Princess Dream", "Noir Shoulder Mini",
        "Golden Hour Maxi", "Black Butterfly Muse", "Buttercream Beauty",
        "Burgundy Belle", "Pink Satin Romance", "Wine Red Affair",
        "Pink Petal Muse", "Blush Garden", "Ivory Grace", "Merlot Nights",
        "Bluebell Mini", "Pink Satin Dream", "Sky Blue Darling", "Pistachio Princess"
    ]],

    ["Tops", "top", [
        "Pink Petal Muse", "The Paris Stripe", "Daisy Dream Crop", "Olive Crush",
        "Midnight Blue", "Ivory Charm", "Midnight Muse", "Emerald Flow",
        "Noir Casual", "Ivory Zip Muse", "Cherry Pop Tee", "Floral Daydream",
        "Blush & Grey", "Burgundy Bloom", "Noir Everyday", "Lavender Muse",
        "Ivory Grace", "Ocean Breeze", "Navy Nights", "Cloud Nine"
    ]],

    ["Shirts", "shirt", [
        "Grey Elegance", "Buttercup Fit", "Merlot Muse", "Pink Pinstripe",
        "The Formal Edit", "Midnight Classic", "Cherry Fitted Shirt",
        "Ivory Essential", "Snowfall Fit", "Blush Hour"
    ]],

    ["Jeans", "jeans", [
        "Vintage Wash", "Blue Crush", "Sky Blue Dreams", "Ashen Denim",
        "Blue Bow Affair", "Icy Blue Baggy", "Midnight Cargo",
        "Washed Blue Muse", "Grey Matter", "The Perfect Slouch"
    ]],

    ["Trousers", "trouser", [
        "Peach Please", "Noir Lounge", "Midnight Fit", "Silver Lining",
        "Latte Luxe", "Ruffle Affair", "Cherry Red", "Noir & Ivory",
        "Grey Cloud Baggy", "Ivory Slouch"
    ]],

    ["T-Shirts", "tshirt", [
        "Daisy Doodle Tee", "The Oversized Ivory", "Noir Fitted Tee",
        "Grey Cloud Off-Shoulder", "Midnight Jersey", "Cherry Sport Jersey",
        "Navy Everyday", "Red Rush Jersey", "Navy Muse", "Blue Hour Jersey"
    ]],

    ["Skirts", "skirt", [
        "Blue Belle Maxi", "Midnight Mini", "Pink Checkered Charm",
        "Ivory Flow", "Noir Elegance", "Little Black Skirt", "Mocha Mini",
        "Floral Daydream", "Noir Check Mini", "Cocoa Crush"
    ]],

    ["Sweaters", "sweater", [
        "Vanilla Cloud", "Mocha Sunday", "Cocoa Stripes", "Pink Marshmallow",
        "Pink Bow Dreams", "Cherry Heart Cardigan", "Mocha Off-Shoulder",
        "Blush Bow Cardigan", "Ivory Comfort", "Baby Blue Bliss"
    ]]
];

let nextId = 1;

const products = collections.flatMap(([category, prefix, names]) =>
    names.map((name, index) => ({
        id: nextId++,
        name: name,
        category: category,
        price: 799 + index * 100,
        image: `images/${prefix}-${String(index + 1).padStart(2, "0")}.jpg`
    }))
);
