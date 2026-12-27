/** Several NFC products together. Kits take the full width of the product grid. */
export const isKit = (product) => product.contents.reduce((n, c) => n + c.qty, 0) > 1;

/** Position of the first cell left empty in the two-column product grid (-1: none). The link to the demo fills it. */
export function demoTileIndex(products) {
  let half = false; // the current row has one product
  for (const [i, product] of products.entries()) {
    if (isKit(product)) {
      if (half) return i;
    } else {
      half = !half;
    }
  }
  return half ? products.length : -1;
}
