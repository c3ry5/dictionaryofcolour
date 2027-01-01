export function toRGB(hex: string) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error('Expected #RRGGBB')
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255] as const
}

export function toHSL(hex: string) {
  const [r,g,b] = toRGB(hex).map(x => x / 255)
  const max = Math.max(r,g,b), min = Math.min(r,g,b)
  const d = max - min, l = (max + min) / 2
  if (!d) return [0,0,l * 100] as const
  const h = max === r ? (g-b)/d : max === g ? (b-r)/d + 2 : (r-g)/d + 4
  return [(h*60+360)%360, 100*d/(1-Math.abs(2*l-1)), l*100] as const
}

// Generic device-independent approximation. Prefer catalogue CMYK for Wada.
export function toCMYK(hex: string) {
  const [r,g,b] = toRGB(hex)
  const max = Math.max(r,g,b)
  if (!max) return [0,0,0,100] as const
  return [100*(1-r/max),100*(1-g/max),100*(1-b/max),100*(1-max/255)] as const
}

export function toOKLab(hex: string) {
  const [r,g,b] = toRGB(hex).map(channel => {
    const x = channel/255
    return x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4
  })
  const l = Math.cbrt(.4122214708*r + .5363325363*g + .0514459929*b)
  const m = Math.cbrt(.2119034982*r + .6806995451*g + .1073969566*b)
  const s = Math.cbrt(.0883024619*r + .2817188376*g + .6299787005*b)
  return [
    .2104542553*l + .793617785*m - .0040720468*s,
    1.9779984951*l - 2.428592205*m + .4505937099*s,
    .0259040371*l + .7827717662*m - .808675766*s
  ] as const
}

export function toOKLCH(hex: string) {
  const [l,a,b] = toOKLab(hex)
  const c = Math.hypot(a,b)
  return [l,c,c < 1e-7 ? 0 : (Math.atan2(b,a)*180/Math.PI+360)%360] as const
}
