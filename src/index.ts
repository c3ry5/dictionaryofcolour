import { toOKLab, toRGB } from "./colour.js"
export * from "./colour.js"

export interface Colour {
  readonly id: string
  readonly name: string
  readonly hex: string
  readonly cmyk?: readonly number[]
}

export interface DictionaryData {
  readonly version: number
  readonly source: string
  readonly colours: readonly Colour[]
  readonly combinations: readonly {
    readonly id: string
    readonly colours: readonly string[]
  }[]
}

export interface Palette {
  readonly id: string
  readonly colours: readonly Colour[]
}

function indexById<T extends { id: string }>(items: readonly T[]) {
  const index = new Map<string, T>()
  for (const item of items) {
    if (index.has(item.id)) throw new Error(`Duplicate ID: ${item.id}`)
    index.set(item.id, item)
  }
  return index
}

/** Expects schema-valid data. Checks ID uniqueness and resolves references. */
export function createDictionary(data: DictionaryData) {
  if (data.version !== 1) throw new Error(`Unsupported version: ${data.version}`)
  const colours = indexById(data.colours.map(c => Object.freeze({ ...c })))
  const palettes = indexById<Palette>(data.combinations.map(({ id, colours: ids }) => {
    const members = ids.map(key => {
      const colour = colours.get(key)
      if (!colour) throw new Error(`Unknown colour ${key} in ${id}`)
      return colour
    })
    return Object.freeze({ id, colours: Object.freeze(members) })
  }))

  const points = [...colours.values()].map(colour => ({ colour, lab: toOKLab(colour.hex) }))
  return {
    nearest(hex: string): Colour | undefined {
      const [l,a,b] = toOKLab(hex)
      let best: Colour | undefined
      let distance = Infinity
      for (const { colour, lab } of points) {
        const d = (l-lab[0])**2 + (a-lab[1])**2 + (b-lab[2])**2
        if (d < distance) { best = colour; distance = d }
      }
      return best
    },
    getColour: (id: string) => colours.get(id),
    getCombination: (id: string) => palettes.get(id),
    findCombinations({ size, contains }: { size?: number, contains?: string } = {}) {
      return [...palettes.values()].filter(({ colours }) =>
        (size === undefined || colours.length === size) &&
        (contains === undefined || colours.some(c => c.id === contains))
      )
    }
  }
}

export function exportPalette({ colours }: Palette, format: 'css' | 'tailwind' | 'tokens') {
  if (format === 'tokens') {
    return JSON.stringify(Object.fromEntries(colours.map(({ id, hex }) =>
      [id, { $type: 'color', $value: { colorSpace: 'srgb', components: toRGB(hex).map(x => x/255), hex } }]
    )), null, 2)
  }
  const theme = format === 'tailwind'
  const lines = colours.map(({ id, hex }) => `  --${theme ? 'color-' : ''}${id}: ${hex};`)
  return [theme ? '@theme {' : ':root {', ...lines, '}'].join('\n')
}
