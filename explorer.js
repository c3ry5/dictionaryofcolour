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
  $('strong').textContent = 'Combination № ' + p.id
  $('section').innerHTML = strip(p) + p.colours.map(c =>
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
$('#copy').onclick = async () => {
  const value = exportPalette(selected, $('dialog select').value)
  try {
    await navigator.clipboard.writeText(value)
    $('#copy').textContent = 'Copied'
  } catch {
    window.prompt('Copy palette', value)
  }
}
render()
