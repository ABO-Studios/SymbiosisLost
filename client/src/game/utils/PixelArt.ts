export class PixelArt {
  static drawPixelSprite(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    pixels: number[][]
  ): Phaser.GameObjects.Graphics {
    const graphics = scene.add.graphics();
    graphics.setPosition(x, y);
    
    const pixelSize = 2; // Size of each pixel
    
    for (let row = 0; row < pixels.length; row++) {
      for (let col = 0; col < pixels[row].length; col++) {
        const pixelColor = pixels[row][col];
        if (pixelColor !== 0) { // 0 represents transparent
          graphics.fillStyle(pixelColor);
          graphics.fillRect(
            col * pixelSize - (width * pixelSize) / 2,
            row * pixelSize - (height * pixelSize) / 2,
            pixelSize,
            pixelSize
          );
        }
      }
    }
    
    return graphics;
  }
  
  static createPlayerPixelArt(): number[][] {
    // 12x16 pixel art for player character
    return [
      [0, 0, 0, 0x004499, 0x004499, 0x004499, 0x004499, 0x004499, 0x004499, 0, 0, 0],
      [0, 0, 0x004499, 0x0066ff, 0x0066ff, 0x0066ff, 0x0066ff, 0x0066ff, 0x0066ff, 0x004499, 0, 0],
      [0, 0x004499, 0x0066ff, 0x0088ff, 0x0088ff, 0x0088ff, 0x0088ff, 0x0088ff, 0x0088ff, 0x0066ff, 0x004499, 0],
      [0x004499, 0x0066ff, 0x0088ff, 0xffffff, 0x000000, 0x0088ff, 0x0088ff, 0xffffff, 0x000000, 0x0088ff, 0x0066ff, 0x004499],
      [0x004499, 0x0066ff, 0x0088ff, 0xffffff, 0x000000, 0x0088ff, 0x0088ff, 0xffffff, 0x000000, 0x0088ff, 0x0066ff, 0x004499],
      [0x004499, 0x0066ff, 0x0088ff, 0x0088ff, 0x0088ff, 0x000000, 0x000000, 0x0088ff, 0x0088ff, 0x0088ff, 0x0066ff, 0x004499],
      [0, 0x004499, 0x0066ff, 0x0088ff, 0x0088ff, 0x000000, 0x000000, 0x0088ff, 0x0088ff, 0x0066ff, 0x004499, 0],
      [0, 0, 0x004499, 0x0066ff, 0x0066ff, 0x0066ff, 0x0066ff, 0x0066ff, 0x0066ff, 0x004499, 0, 0],
      [0, 0, 0, 0x004499, 0x0066ff, 0x0066ff, 0x0066ff, 0x0066ff, 0x004499, 0, 0, 0],
      [0, 0, 0, 0x004499, 0x0066ff, 0x0066ff, 0x0066ff, 0x0066ff, 0x004499, 0, 0, 0],
      [0, 0, 0, 0x004499, 0x0066ff, 0x0066ff, 0x0066ff, 0x0066ff, 0x004499, 0, 0, 0],
      [0, 0, 0, 0x004499, 0x0066ff, 0x0066ff, 0x0066ff, 0x0066ff, 0x004499, 0, 0, 0],
      [0, 0, 0, 0x004499, 0x004499, 0x004499, 0x004499, 0x004499, 0x004499, 0, 0, 0],
      [0, 0, 0, 0x002244, 0x002244, 0, 0, 0x002244, 0x002244, 0, 0, 0],
      [0, 0, 0, 0x002244, 0x002244, 0, 0, 0x002244, 0x002244, 0, 0, 0],
      [0, 0, 0, 0x002244, 0x002244, 0, 0, 0x002244, 0x002244, 0, 0, 0]
    ];
  }
  
  static createSurvivorPixelArt(status: string): number[][] {
    const colorMap: { [key: string]: number } = {
      'injured': 0xff6666,
      'trapped': 0x66ff66,
      'sick': 0xffff66,
      'panicked': 0xff66ff
    };
    
    const mainColor = colorMap[status] || 0xcccccc;
    const darkColor = this.darkenColor(mainColor, 0.3);
    
    // 10x14 pixel art for survivor
    return [
      [0, 0, 0, darkColor, darkColor, darkColor, darkColor, 0, 0, 0],
      [0, 0, darkColor, mainColor, mainColor, mainColor, mainColor, darkColor, 0, 0],
      [0, darkColor, mainColor, mainColor, mainColor, mainColor, mainColor, mainColor, darkColor, 0],
      [darkColor, mainColor, mainColor, 0xffffff, 0x000000, mainColor, 0xffffff, 0x000000, mainColor, darkColor],
      [darkColor, mainColor, mainColor, 0xffffff, 0x000000, mainColor, 0xffffff, 0x000000, mainColor, darkColor],
      [darkColor, mainColor, mainColor, mainColor, 0x000000, 0x000000, mainColor, mainColor, mainColor, darkColor],
      [0, darkColor, mainColor, mainColor, mainColor, mainColor, mainColor, mainColor, darkColor, 0],
      [0, 0, darkColor, mainColor, mainColor, mainColor, mainColor, darkColor, 0, 0],
      [0, 0, 0, darkColor, mainColor, mainColor, darkColor, 0, 0, 0],
      [0, 0, 0, darkColor, mainColor, mainColor, darkColor, 0, 0, 0],
      [0, 0, 0, darkColor, mainColor, mainColor, darkColor, 0, 0, 0],
      [0, 0, 0, darkColor, darkColor, darkColor, darkColor, 0, 0, 0],
      [0, 0, 0, 0x333333, 0x333333, 0x333333, 0x333333, 0, 0, 0],
      [0, 0, 0, 0x333333, 0x333333, 0x333333, 0x333333, 0, 0, 0]
    ];
  }
  
  private static darkenColor(color: number, factor: number): number {
    const r = Math.floor(((color >> 16) & 0xff) * factor);
    const g = Math.floor(((color >> 8) & 0xff) * factor);
    const b = Math.floor((color & 0xff) * factor);
    return (r << 16) | (g << 8) | b;
  }
}
