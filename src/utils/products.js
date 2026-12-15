// keeps products whose title OR category contains the text
export function filterProducts(products, text) {
  const search = text.trim().toLowerCase();
  if (search === "") return products;
  return products.filter(
    (p) => p.title.toLowerCase().includes(search) || p.category.toLowerCase().includes(search)
  );
}

export const productSortOptions = [
  { value: "id", label: "Newest / default" },
  { value: "title", label: "Title A-Z" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "stock", label: "Stock: most first" },
];

export function sortProducts(products, sortKey) {
  const copy = [...products];
  if (sortKey === "title") return copy.sort((a, b) => a.title.localeCompare(b.title));
  if (sortKey === "price-asc") return copy.sort((a, b) => a.price - b.price);
  if (sortKey === "price-desc") return copy.sort((a, b) => b.price - a.price);
  if (sortKey === "stock") return copy.sort((a, b) => b.stock - a.stock);
  return products;
}

export function getProductStats(products) {
  const totalStock = products.reduce((sum, p) => sum + Number(p.stock), 0);
  const inventoryValue = products.reduce((sum, p) => sum + Number(p.price) * Number(p.stock), 0);
  return { count: products.length, totalStock, inventoryValue: Math.round(inventoryValue * 100) / 100 };
}
