import { prisma } from "../src/index";

// Made-up products. Images come from a public placeholder service so that
// mail clients and their image proxies can load them.
const products = [
  { id: "linen-shirt", name: "Harbor Linen Shirt", imageUrl: "https://placehold.co/480x480/e8e2d6/3b3a36.png?text=Linen+Shirt" },
  { id: "trail-bottle", name: "Trailhead Steel Bottle", imageUrl: "https://placehold.co/480x480/d6e4e8/2f4a52.png?text=Steel+Bottle" },
  { id: "wool-socks", name: "Cabin Wool Socks", imageUrl: "https://placehold.co/480x480/e8d9d6/52332f.png?text=Wool+Socks" },
];

for (const product of products) {
  await prisma.product.upsert({ where: { id: product.id }, update: product, create: product });
}
console.log(`seeded ${products.length} products`);
await prisma.$disconnect();
