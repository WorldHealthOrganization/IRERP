export function randomColorByLightness(minL = 20, maxL = 80) {
  const h = Math.floor(Math.random() * 360); // random hue
  const s = Math.floor(Math.random() * (90 - 40) + 40); // saturation range
  const l = Math.floor(Math.random() * (maxL - minL) + minL);

  return `hsl(${h}, ${s}%, ${l}%)`;
}

// Curated modern palette (Predefined for consistency and aesthetics)
const MODERN_PALETTE = [
  '#4361ee', // Blue
  '#3a0ca3', // Deep Purple
  '#7209b7', // Purple
  '#f72585', // Pink
  '#4cc9f0', // Light Blue
  '#06d6a0', // Teal
  '#ffd166', // Yellow
  '#ef476f', // Red/Pink
  '#118ab2', // Blue
  '#073b4c', // Dark Blue
  '#8338ec', // Violet
  '#fb5607', // Orange
  '#ffbe0b', // Amber
];

export function generateDistinctColors(count: number) {
  const colors = [];
  for (let i = 0; i < count; i++) {
    colors.push(MODERN_PALETTE[i % MODERN_PALETTE.length]);
  }
  return colors;
}
