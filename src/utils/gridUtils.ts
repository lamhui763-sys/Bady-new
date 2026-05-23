import bodyBookGridImg from '../assets/images/body_book_grid_1779513151270.png';

export { bodyBookGridImg };

/**
 * Maps each of the 9 children book page IDs to its exact percentage coordinate 
 * (column and row) matching the 3x3 generated photographic layout perfectly.
 */
export const getBgPosition = (pageId: string): string => {
  switch (pageId) {
    case 'cover': return '0% 0%';      // Row 1, Col 1
    case 'eyes': return '50% 0%';      // Row 1, Col 2
    case 'ears': return '100% 0%';     // Row 1, Col 3
    case 'nose': return '0% 50%';      // Row 2, Col 1
    case 'mouth': return '50% 50%';    // Row 2, Col 2
    case 'hands': return '100% 50%';   // Row 2, Col 3
    case 'tummy': return '0% 100%';    // Row 3, Col 1
    case 'legs': return '50% 100%';    // Row 3, Col 2
    case 'feet': return '100% 100%';   // Row 3, Col 3
    default: return '0% 0%';
  }
};
