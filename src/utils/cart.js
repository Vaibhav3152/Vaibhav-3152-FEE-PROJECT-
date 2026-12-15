export function getTotalItems(items) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getTotalPrice(items) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return Math.round(total * 100) / 100;
}

export function formatPrice(amount) {
  return "$" + Number(amount).toFixed(2);
}
