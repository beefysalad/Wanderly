export interface RatingSpread {
  average: number;
  /** Share of reviews per star, from 5 down to 1, in percent. */
  shares: { stars: number; percent: number }[];
}

export function ratingSpread(ratings: number[]): RatingSpread {
  const total = ratings.length;
  return {
    average: total ? ratings.reduce((sum, rating) => sum + rating, 0) / total : 0,
    shares: [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      percent: total ? (ratings.filter((rating) => rating === stars).length / total) * 100 : 0,
    })),
  };
}
