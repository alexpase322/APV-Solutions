/** "1 review", "12 reviews" */
export const reviewCount = (n) => `${n} review${n === 1 ? '' : 's'}`;

/** 4.7 → "4.7", 5 → "5.0" */
export const averageText = (average) => average.toFixed(1);

export const HOW_REVIEWS_WORK =
  'Only customers we invite after their purchase can write a review. We check each one for spam, insults and private data, and we never hide one for being negative.';
