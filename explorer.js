import {createDictionary, exportPalette, toHSL, toOKLCH, toRGB} from './dist/index.js'

const data = await (await fetch('./data/wada.json')).json()
const book = createDictionary(data)
const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const strip = p => '<div class="strip">' + p.colours.map(c =>
  '<span style="background:'+c.hex+'"></span>').join('') + '</div>'
const format = values => values.map(n => +n.toFixed(3)).join(' ')
let selected

function inspect(p) {
  selected = p
  $('dialog strong').textContent = 'Combination № ' + p.id
  $('dialog section').innerHTML = strip(p) + p.colours.map(c =>
    '<article>'+c.name+' · '+c.hex+'<small>RGB '+format(toRGB(c.hex))+
    ' · CMYK '+(c.cmyk ? format(c.cmyk) : 'unavailable')+
    '<br>HSL '+format(toHSL(c.hex))+' · OKLCH '+format(toOKLCH(c.hex))+'</small></article>'
  ).join('')
  $('#copy').textContent = 'Copy palette'
  dialog.showModal()
}

function render() {
  const q = $('input').value.trim().toLowerCase()
  const nearest = /^#[a-f0-9]{6}$/.test(q) ? book.nearest(q) : undefined
  const results = book.findCombinations({size: Number($('nav select').value) || undefined})
    .filter(p => nearest ? p.colours.includes(nearest) :
      p.id === q || p.colours.some(c => c.name.toLowerCase().includes(q)))
  $('output').textContent = (nearest ? 'Closest colour · '+nearest.name+' / ' : '') + results.length + ' of 348'
  $('main').replaceChildren(...results.map(p => {
    const card = document.createElement('button')
    card.className = 'card'
    card.innerHTML = strip(p)+'<small>№ '+p.id.padStart(3,'0')+'</small><b></b>'
    card.querySelector('b').textContent = p.colours.map(c => c.name).join(' · ')
    card.onclick = () => inspect(p)
    return card
  }))
}
$('nav').oninput = render
$('#close').onclick = () => dialog.close()
$('dialog select').onchange = () => $('#copy').textContent = 'Copy palette'
async function copy(button, value) {
  try {
    await navigator.clipboard.writeText(value)
    button.textContent = 'Copied'
  } catch {
    window.prompt('Copy this code', value)
  }
}
$('#copy').onclick = () => copy($('#copy'), exportPalette(selected, $('dialog select').value))

const number = $('#number')
for (const {id} of book.findCombinations()) {
  number.add(new Option(id.padStart(3, '0'), id))
}

function step(text, code) {
  const paragraph = document.createElement('p')
  paragraph.textContent = text
  const block = document.createElement('pre')
  block.tabIndex = 0
  block.textContent = code
  const button = document.createElement('button')
  button.textContent = 'Copy code'
  button.onclick = () => copy(button, code)
  $('#steps').append(paragraph, block, button)
}

let method = 'css'
function showGuide() {
  const palette = book.getCombination(number.value)
  const {colours} = palette
  const stops = key => colours.map((c,i) =>
    `${key(c)} ${100*i/colours.length}% ${100*(i+1)/colours.length}%`).join(', ')
  $('#preview').style.background = `linear-gradient(90deg, ${stops(c => c.hex)})`
  $('#names').textContent = colours.map(c => c.name).join(' · ')
  for (const button of $('#methods').children) {
    button.setAttribute('aria-pressed', button.dataset.method === method)
  }
  $('#steps').replaceChildren()
  if (method === 'css') {
    step('1. Add these variables and the stripe pattern to your stylesheet.',
      exportPalette(palette, 'css') + `

.wada-strip {
  height: 72px;
  background: linear-gradient(90deg,
    ${stops(c => 'var(--'+c.id+')').replaceAll(', ', ',\n    ')});
}`)
    step('2. Put this decorative strip in your HTML to reproduce the preview.',
      '<div class="wada-strip" aria-hidden="true"></div>')
  } else if (method === 'tailwind') {
    step('1. In a Tailwind v4 project, add this theme after the Tailwind import in your CSS.',
      exportPalette(palette, 'tailwind'))
    step('2. Use the generated background utilities in your HTML.',
      '<div class="flex h-[72px]" aria-hidden="true">\n' +
      colours.map(c => `  <div class="flex-1 bg-${c.id}"></div>`).join('\n') + '\n</div>')
  } else if (method === 'js') {
    step('1. Add this line to your project’s .npmrc to use GitHub Packages.',
      '@c3ry5:registry=https://npm.pkg.github.com')
    step('2. In your terminal, sign in with your GitHub username and a classic token with read:packages as the password. Then install the library.',
      'npm login --scope=@c3ry5 --auth-type=legacy --registry=https://npm.pkg.github.com\nnpm install @c3ry5/dictionaryofcolour')
    step('3. Run this ES module with Node.js 22. For TypeScript, use NodeNext and enable resolveJsonModule. The result lists the HEX values in palette order.',
      `import { createDictionary } from '@c3ry5/dictionaryofcolour'
import data from '@c3ry5/dictionaryofcolour/wada.json' with { type: 'json' }

const book = createDictionary(data)
const palette = book.getCombination('${palette.id}')
if (!palette) throw new Error('Unknown palette')
console.log(palette.colours.map(colour => colour.hex))`)
  } else {
    step('1. Save these sRGB design tokens as colours.tokens.json.',
      exportPalette(palette, 'tokens'))
    step('2. To read the first colour in Node.js 22, save this as example.mjs beside the JSON file and run node example.mjs.',
      `import tokens from './colours.tokens.json' with { type: 'json' }

console.log(tokens['${colours[0].id}'].$value.hex) // ${colours[0].hex}`)
  }
}
number.onchange = showGuide
for (const button of $('#methods').children) {
  button.onclick = () => {
    method = button.dataset.method
    showGuide()
  }
}
$('#use').onclick = () => {
  number.value = selected.id
  method = $('dialog select').value
  dialog.close()
  showGuide()
  $('#guide').open = true
  $('#guide summary').focus()
  $('#guide').scrollIntoView()
}
showGuide()
render()
