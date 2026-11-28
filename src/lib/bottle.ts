/**
 * Bouteille dessinée en SVG : visuel d'attente tant qu'un produit n'a pas de
 * vraie photo, et images des données de démonstration.
 */
export type BottleShape = 'bordeaux' | 'bourgogne' | 'champagne' | 'liqueur' | 'whisky'

const shapes: Record<BottleShape, string> = {
  // viewBox 0 0 200 250
  bordeaux:
    'M92 20h16v12c0 2 1 3 1 6v36c0 12 22 15 22 34v120c0 5-3 8-8 8H77c-5 0-8-3-8-8V108c0-19 22-22 22-34V38c0-3 1-4 1-6z',
  bourgogne:
    'M92 20h16v12c0 2 1 3 1 6v28c0 16 28 30 28 54v108c0 5-3 8-8 8H71c-5 0-8-3-8-8V120c0-24 28-38 28-54V38c0-3 1-4 1-6z',
  champagne:
    'M90 14h20v16c0 2 1 3 1 5v28c0 18 29 32 29 58v106c0 6-4 9-9 9H69c-5 0-9-3-9-9V121c0-26 29-40 29-58V35c0-2 1-3 1-5z',
  liqueur:
    'M93 34h14v10c0 2 1 3 1 5v18c0 8 32 10 32 32v121c0 5-4 8-9 8H69c-5 0-9-3-9-8V99c0-22 32-24 32-32V49c0-2 1-3 1-5z',
  whisky:
    'M93 26h14v14c0 2 1 3 1 5v20c0 6 6 8 18 10 8 1 12 6 12 14v137c0 5-3 8-8 8H72c-5 0-8-3-8-8V89c0-8 4-13 12-14 12-2 18-4 18-10V45c0-2 1-3 1-5z',
}

const label: Record<BottleShape, [number, number, number, number]> = {
  bordeaux: [74, 136, 52, 66],
  bourgogne: [69, 140, 62, 64],
  champagne: [67, 146, 66, 58],
  liqueur: [66, 126, 68, 74],
  whisky: [70, 120, 60, 80],
}

const capsuleSize: Record<BottleShape, [number, number, number, number]> = {
  bordeaux: [90, 18, 20, 26],
  bourgogne: [90, 18, 20, 26],
  champagne: [88, 12, 24, 44],
  liqueur: [92, 30, 16, 18],
  whisky: [91, 22, 18, 20],
}

function esc(s: string) {
  return s.replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string,
  )
}

export function bottleSvg(opts: {
  shape: BottleShape
  glass: string
  capsule: string
  labelColor?: string
  text?: string
  bg?: string | null
}) {
  const { shape, glass, capsule, labelColor = '#F4EAD5', text = '', bg = null } = opts
  const [lx, ly, lw, lh] = label[shape]
  const [cx, cy, cw, ch] = capsuleSize[shape]
  const id = Math.random().toString(36).slice(2, 7)
  const words = text.split(' ').slice(0, 3)
  const hex = labelColor.replace('#', '')
  const lum =
    (parseInt(hex.slice(0, 2), 16) * 299 +
      parseInt(hex.slice(2, 4), 16) * 587 +
      parseInt(hex.slice(4, 6), 16) * 114) /
    1000
  const ink = lum < 110 ? '#D9BC7A' : '#5E1324'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250">
  <defs>
    <linearGradient id="g${id}" x1="0" x2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".55"/>
      <stop offset=".22" stop-color="#fff" stop-opacity=".18"/>
      <stop offset=".3" stop-color="#fff" stop-opacity=".42"/>
      <stop offset=".38" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".8" stop-color="#000" stop-opacity=".1"/>
      <stop offset="1" stop-color="#000" stop-opacity=".6"/>
    </linearGradient>
    <linearGradient id="c${id}" x1="0" x2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".45"/>
      <stop offset=".35" stop-color="#fff" stop-opacity=".45"/>
      <stop offset=".6" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".5"/>
    </linearGradient>
    <radialGradient id="s${id}" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#1E1210" stop-opacity=".28"/>
      <stop offset="1" stop-color="#1E1210" stop-opacity="0"/>
    </radialGradient>
  </defs>
  ${bg ? `<rect width="200" height="250" fill="${bg}"/>` : ''}
  <ellipse cx="100" cy="242" rx="52" ry="6" fill="url(#s${id})"/>
  <path d="${shapes[shape]}" fill="${glass}"/>
  <rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" fill="${labelColor}"/>
  <rect x="${lx + 3}" y="${ly + 3}" width="${lw - 6}" height="${lh - 6}" fill="none" stroke="#B8924A" stroke-width=".9"/>
  <rect x="${lx + 5}" y="${ly + 5}" width="${lw - 10}" height="${lh - 10}" fill="none" stroke="#B8924A" stroke-width=".4"/>
  <path d="M${lx + lw / 2 - 6} ${ly + 13}l6-5 6 5-6 3z" fill="#B8924A"/>
  ${words
    .map(
      (w, i) =>
        `<text x="${lx + lw / 2}" y="${ly + 26 + i * 10}" text-anchor="middle" font-family="DejaVu Serif, Georgia, serif" font-size="${i === 0 ? 8.5 : 6.5}" font-style="${i === 0 ? 'normal' : 'italic'}" fill="${ink}">${esc(w)}</text>`,
    )
    .join('')}
  <rect x="${lx + 12}" y="${ly + lh - 8}" width="${lw - 24}" height="1.2" fill="#1E1210" opacity=".35"/>
  <path d="${shapes[shape]}" fill="url(#g${id})"/>
  <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="2" fill="${capsule}"/>
  <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="2" fill="url(#c${id})"/>
</svg>`
}
