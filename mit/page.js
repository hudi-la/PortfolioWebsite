import copy from './copy.js'
import photos from './photos.js'

const figures = {
  ...photos,
  plan: ['/mit/plan.png', 'Floor plan with the visitor route and sightline to the Laboratory Notebook'],
  pressure: ['/mit/pressure.png', 'Gallery dialogue log in the original chat interface'],
  mediation: ['/mit/mediation.png', 'Two exchanges showing Lucy’s attempts to mediate'],
}
function image(key) {
  const [src, alt] = figures[key]
  const ratio = {plan:'2048/1447', pressure:'1500/992', mediation:'1500/1190', visitors:'1400/858'}[key] || '1400/933'
  return `<button class="photo" aria-label="Enlarge: ${alt}"><img style="aspect-ratio:${ratio}" src="${src}" alt="${alt}" loading="${key==='room'?'eager':'lazy'}"></button>`
}
function table([headers,...rows], label) {
  return `<table aria-label="${label}"><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(([title,...values])=>`<tr class="${title.startsWith('Of these')?'subset':''}"><th scope="row">${title}</th>${values.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`
}
const pair = (a,b) => `<div class="pair">${image(a)}${image(b)}</div>`
const section = (id,title) => `<section id="${id}"><h3>${title}</h3>`
const titled = str => `<h4>${str.slice(0,str.indexOf('.'))}</h4><p>${str.slice(str.indexOf('.')+2)}</p>`
const chapters = [
  ['installation','Installation and Concept'],
  ['system','System and Spatial Design'],
  ['observations','Observations and Research Questions']
]
function echo() {
  return `<article>
    <h2>Echo Chamber Realms <span>(2024)</span></h2>
    ${section(...chapters[0])}
      ${image('room')}
      <div class="split"><p>${copy.overview}</p>${image('trio')}</div>
      <p>${copy.participation}</p>
      <iframe loading="lazy" title="Echo Chamber Realms (2024)" src="https://www.youtube.com/embed/X73Xr98Dnhc" allowfullscreen></iframe>
      <div class="split"><div>${image('city')}${pair('glove','bridge')}</div><p>${copy.assemblage}</p></div>
    </section>
    ${section(...chapters[1])}
      <h4>Agent architecture</h4><p>${copy.architecture}</p>
      ${table(copy.characters,'Character drives and strategies')}
      <!-- Insert the artist's architecture diagram here when available. -->
      <h4>Conversation Context and Turn-taking</h4><p>${copy.context}</p>
      ${titled(copy.embodiment)}
      ${pair('charlie','screen')}
      <!-- Puppet fabrication and electronics photographs belong here. -->
      <div class="split"><div><h4>Spatial design</h4><p>${copy.space}</p></div>${image('plan')}</div>
      ${pair('lake','notebook')}
    </section>
    ${section(...chapters[2])}
      <p>${copy.patterns}</p>
      ${pair('pressure','mediation')}
      <p>${copy.review}</p>
      ${table(copy.statistics,'One day of gallery dialogue')}
      <p class="note">${copy.note}</p><p>${copy.limits}</p>
      <h4>Audience Encounters</h4>
      ${image('visitors')}
      <div class="split"><p>${copy.audience}</p>${image('chairs')}</div>
      ${titled(copy.research)}
      <p class="reading">Further reading: <a href="https://docs.google.com/document/d/17VY6ae4DerHyeqR5gTrTc6yBCTnjsEpjwa1Ko9Ff69Y/edit?usp=sharing" target="_blank" rel="noopener">${copy.reading.slice(17)}</a></p>
    </section>
  </article>`
}

export function mount(host) {
  host.style.visibility = "hidden"
  const root = host.attachShadow({mode:'open'})
  root.innerHTML = `<link rel="stylesheet" href="/mit/page.css">
    <header id="intro"><a href="/">Hu Di</a><h1>Research Portfolio</h1></header>
    <p class="intro">${copy.intro}</p>
    <nav aria-label="Portfolio chapters">${[['intro','Introduction'],...chapters].map(([id,title])=>`<button data-to="${id}">${title}</button>`).join('')}</nav>
    ${echo()}
    <dialog aria-label="Enlarged image"><button aria-label="Close">×</button><img alt=""></dialog>`
  const css = root.querySelector("link")
  css.onload = css.onerror = () => { host.style.visibility = "" }
  const dialog = root.querySelector('dialog')
  const large = dialog.querySelector('img')
  root.addEventListener('click', e => {
    const button = e.target.closest('button')
    if (button?.dataset.to) root.getElementById(button.dataset.to).scrollIntoView()
    if (button?.classList.contains('photo')) {
      large.src = button.firstChild.src
      large.alt = button.firstChild.alt
      dialog.showModal()
    } else if (e.target === large) {
      large.classList.toggle('actual')
    } else if (dialog.open) dialog.close()
  })
  dialog.onclose = () => large.classList.remove('actual')
}
