/**
 * Season Mix, the headline typeface. Its licence does not allow the files on a public server, so
 * they are not in this repository: put SeasonMix-Regular, -Medium and -SemiBold (.woff2 or .ttf) in
 * src/assets/fonts and the next build picks them up. Without them the headlines keep their outlines.
 */
const FILES = import.meta.glob<string>('../assets/fonts/SeasonMix-*.{woff2,ttf}', { eager: true, query: '?url', import: 'default' });
const WEIGHTS = { Regular: '400', Medium: '500', SemiBold: '600' };

const faces = Object.entries(WEIGHTS).flatMap(([name, weight]) => {
  const file = Object.keys(FILES).find((path) => path.includes(`-${name}.`));
  return file ? [new FontFace('Season Mix', `url(${FILES[file]})`, { weight, display: 'block' })] : [];
});

export const HAS_HEADLINE_FONT = faces.length === 3;

if (HAS_HEADLINE_FONT)
  faces.forEach((face) => {
    document.fonts.add(face);
    void face.load();
  });
