export function productName() {
  return process.env.SIRH_PRODUCT_NAME?.trim() || 'SIRH M2';
}
