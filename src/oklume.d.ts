declare module "oklume" {
  export default class Oklume {
    constructor(
      container: string,
      options: {
        palette: { l: number; c: number; h: number }[];
        showPreview: boolean;
        showFormats: boolean;
        onChange: (color: { oklch: string }) => void;
      },
    );
    setColor(lightness: number, chroma: number, hue: number): void;
  }
}
