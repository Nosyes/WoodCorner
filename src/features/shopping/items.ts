import type { ShoppingItem } from './api/shoppingApi';
import { formatQuantity } from '../dishes';

/** Dòng nhập tay, số lượng còn là chữ người dùng gõ. */
export interface ExtraRow {
  name: string;
  quantity: string;
  unit: string;
}

export const emptyRow: ExtraRow = { name: '', quantity: '', unit: '' };

/** Bỏ dòng không tên. null nếu có số lượng sai. */
export function readExtras(rows: ExtraRow[]): ShoppingItem[] | null {
  const items: ShoppingItem[] = [];
  for (const row of rows) {
    const name = row.name.trim();
    if (name === '') continue;
    const typed = row.quantity.trim().replace(',', '.');
    const quantity = typed === '' ? null : Number(typed);
    if (quantity !== null && !(Number.isFinite(quantity) && quantity > 0)) return null;
    items.push({ name, quantity, unit: row.unit.trim() || null });
  }
  return items;
}

/** '500 g', '2', 'gói' hoặc chuỗi rỗng. */
export const amountOf = ({ quantity, unit }: ShoppingItem): string =>
  [quantity === null ? '' : formatQuantity(quantity), unit ?? ''].filter(Boolean).join(' ');
