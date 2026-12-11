import { db as prisma } from "../lib/db";

// Starting data for the shop. Running this script wipes the Product
// table and refills it, so it's safe to re-run whenever you want a
// clean slate (e.g. after testing delete/update in the admin pages).
const products = [
  {
    name: "Classic Croissant",
    description: "Buttery, flaky, baked fresh every morning.",
    price: 3.5,
    category: "Bread",
    imageEmoji: "🥐",
  },
  {
    name: "Sourdough Loaf",
    description: "24-hour fermented, crusty on the outside, soft inside.",
    price: 6.0,
    category: "Bread",
    imageEmoji: "🍞",
  },
  {
    name: "Chocolate Cake Slice",
    description: "Rich dark chocolate sponge with ganache frosting.",
    price: 4.75,
    category: "Cake",
    imageEmoji: "🍰",
  },
  {
    name: "Birthday Cake (Whole)",
    description: "Custom message and colors. Order 2 days ahead.",
    price: 28.0,
    category: "Cake",
    imageEmoji: "🎂",
  },
  {
    name: "Chocolate Chip Cookie",
    description: "Crisp edges, soft center, loaded with chocolate chips.",
    price: 2.25,
    category: "Cookie",
    imageEmoji: "🍪",
  },
  {
    name: "Iced Coffee",
    description: "Cold brew over ice, served with the pastries.",
    price: 3.0,
    category: "Drink",
    imageEmoji: "🥤",
  },
];

async function main() {
  await prisma.product.deleteMany();
  await prisma.product.createMany({ data: products });
  console.log(`Seeded ${products.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
