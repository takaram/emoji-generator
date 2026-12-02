declare module "oklume" {
  export default class Oklume {
    constructor(
      container: string,
      options: { showFormats: boolean; onChange: (color: { oklch: string }) => void },
    );
    setColor(lightness: number, chroma: number, hue: number): void;
  }
}
