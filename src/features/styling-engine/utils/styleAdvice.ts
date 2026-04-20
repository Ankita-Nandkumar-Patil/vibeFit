interface Item {
  id: string;
  name: string;
  category: string;
}

export function getStyleAdvice(
  bodyType: string,
  top: Item,
  bottom: Item,
  layer: Item
): string {
  const bodyTypeAdvice: Record<string, string[]> = {
    pear: [
      `The structured ${layer.name} balances your lower silhouette beautifully, while the ${top.name} draws the eye upward, creating perfect proportional harmony.`,
      `By pairing the ${top.name} with your ${bottom.name}, you're celebrating your natural curves while the ${layer.name} adds architectural interest to your shoulders.`,
      `This combination uses the ${layer.name} to create visual weight on top, perfectly balancing the fluidity of your ${bottom.name} for an effortlessly elegant silhouette.`
    ],
    rectangle: [
      `The ${layer.name} creates a defined waistline through its structured cut, while the ${top.name} and ${bottom.name} work together to sculpt beautiful curves.`,
      `This ensemble uses the ${top.name} to create dimension, while the ${layer.name} cinches subtly, transforming your natural lines into an hourglass illusion.`,
      `The architectural lines of your ${layer.name} paired with the ${bottom.name} creates visual interest, while the ${top.name} adds feminine softness to your frame.`
    ],
    hourglass: [
      `The ${layer.name} follows your natural waistline perfectly, while the ${top.name} celebrates your balanced proportions with understated elegance.`,
      `This combination honors your curves - the ${bottom.name} skims beautifully while the ${layer.name} provides just enough structure without overwhelming your natural silhouette.`,
      `The fitted ${top.name} paired with your ${layer.name} creates a harmonious balance, allowing your natural hourglass shape to shine through with sophistication.`
    ],
    'inverted-triangle': [
      `The ${bottom.name} adds visual weight to your lower half, beautifully balancing your strong shoulders, while the ${layer.name} follows your natural lines without adding bulk.`,
      `This ensemble uses the flowing ${bottom.name} to create harmony with your athletic upper body, while the ${top.name} maintains clean, simple lines.`,
      `The minimalist cut of the ${layer.name} complements your frame without emphasizing the shoulders, while the ${bottom.name} adds graceful movement below.`
    ],
    apple: [
      `The ${layer.name} creates a long, lean line that elongates your torso, while the ${top.name} drapes beautifully without clinging.`,
      `This combination uses the structured ${layer.name} to create definition, while the ${bottom.name} maintains a sleek silhouette that balances your proportions.`,
      `The open lines of the ${layer.name} frame your figure beautifully, while the ${top.name} and ${bottom.name} work together to create a columnar, elegant effect.`
    ]
  };

  const defaultAdvice = [
    `The juxtaposition of the ${layer.name} against the ${top.name} creates a dialogue between structure and fluidity, a signature of contemporary minimalism.`,
    `By combining the ${bottom.name} with the ${top.name}, you achieve a balance of proportions that speaks to both comfort and sophistication.`,
    `The ${layer.name} elevates this ensemble, transforming the simplicity of the ${top.name} and ${bottom.name} into a statement of refined taste.`
  ];

  const advice = bodyTypeAdvice[bodyType.toLowerCase()] || defaultAdvice;
  return advice[Math.floor(Math.random() * advice.length)];
}

export function getColorRecommendations(skinTone: string): Array<{ name: string; hex: string }> {
  const colorPalettes: Record<string, Array<{ name: string; hex: string }>> = {
    fair: [
      { name: 'Dusty Rose', hex: '#D4A5A5' },
      { name: 'Sage', hex: '#87A96B' },
      { name: 'Navy', hex: '#223344' }
    ],
    light: [
      { name: 'Coral', hex: '#FF6B6B' },
      { name: 'Teal', hex: '#4ECDC4' },
      { name: 'Camel', hex: '#C19A6B' }
    ],
    medium: [
      { name: 'Terracotta', hex: '#C65D00' },
      { name: 'Olive', hex: '#708238' },
      { name: 'Plum', hex: '#8E4585' }
    ],
    tan: [
      { name: 'Mustard', hex: '#FFDB58' },
      { name: 'Forest', hex: '#228B22' },
      { name: 'Wine', hex: '#722F37' }
    ],
    deep: [
      { name: 'Burnt Orange', hex: '#CC5500' },
      { name: 'Emerald', hex: '#50C878' },
      { name: 'Gold', hex: '#FFD700' }
    ],
    rich: [
      { name: 'Burgundy', hex: '#800020' },
      { name: 'Royal Blue', hex: '#002366' },
      { name: 'Copper', hex: '#B87333' }
    ]
  };

  return colorPalettes[skinTone.toLowerCase()] || colorPalettes.medium;
}