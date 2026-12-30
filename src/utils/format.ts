import { STORE_CONFIG } from '../config/store';
import { CartItem, Product, ProductColor } from '../types/product';

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat(STORE_CONFIG.currency.locale, {
    style: 'currency',
    currency: STORE_CONFIG.currency.code,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function getDiscountPercent(price: number, originalPrice?: number): number | null {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function buildOrderSummaryText(
  items: CartItem[],
  customerName?: string,
  note?: string
): string {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const lines: string[] = [
    `Hi ${STORE_CONFIG.brandName}! I'd like to order:`,
    '',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name}\n   • Size: ${item.size} | Color: ${item.color.name}\n   • Qty: ${item.quantity} × ${formatPrice(item.price)} = ${formatPrice(item.price * item.quantity)}`
    ),
    '',
    `Total: ${formatPrice(subtotal)}`,
  ];

  if (customerName?.trim()) {
    lines.push(`Name: ${customerName.trim()}`);
  }
  if (note?.trim()) {
    lines.push(`Delivery / Note: ${note.trim()}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(
  items: CartItem[],
  customerName?: string,
  note?: string
): string {
  const message = buildOrderSummaryText(items, customerName, note);
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppItemUrl(
  product: Product,
  size: string,
  color: ProductColor
): string {
  const message = `Hi ${STORE_CONFIG.brandName}! Is this available?\n\n• Item: ${product.name}\n• Size: ${size}\n• Color: ${color.name}\n• Listed Price: ${formatPrice(product.price)}`;
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildDirectWhatsAppChatUrl(): string {
  const message = `Hi ${STORE_CONFIG.brandName}! I was just browsing your store and had a quick question.`;
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
