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
  const ratio = {
    plan:'2048/1447', pressure:'1500/992', mediation:'1500/1190', visitors:'1400/858',
    ensemble:'3/2', dog:'1785/1654', ostrich:'1646/1467', mouse:'1660/1106'
  }[key] || '1400/933'
  const loading = key === 'ensemble' ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'
  return `<button class="photo ${key}" aria-label="Enlarge: ${alt}"><img style="--ratio:${ratio}" src="${src}" alt="${alt}" ${loading}></button>`
}
function table([headers,...rows], label) {
  return `<table aria-label="${label}"><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(([title,...values])=>`<tr class="${title.startsWith('Of these')?'subset':''}"><th scope="row">${title}</th>${values.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`
}
// Keep the approved copy in one place. Break only at sentence boundaries.
function spread(text, start) {
  const index = text.indexOf(start)
  if (index < 0) return `<p>${text}</p>`
  return `<div class="spread"><p>${text.slice(0,index)}</p><p>${text.slice(index)}</p></div>`
}
const works = [
  {id:'echo', title:'Echo Chamber Realms', year:2024, render:echo},
]
function echo() {
  const [lead, pressure, mediation] = copy.patterns.split(/ (?=One pattern,|Another pattern,)/)
  return `
    ${image('ensemble')}
    <section id="installation">
      <div class="row opening">
        <div>
          <h3>Installation and Concept</h3>
          <button class="movie" aria-label="Play Echo Chamber Realms (2024)">
            <img src="${photos.poster[0]}" alt="">
            <svg aria-hidden="true" width="60" height="60" viewBox="0 0 60 60">
              <circle cx="30" cy="30" r="29" fill="#0008" stroke="white"/>
              <path d="M24 18L43 30L24 42Z" fill="white"/>
            </svg>
          </button>
        </div>
        <div><p>${copy.overview.replace('seeks.Without','seeks. Without')}</p><p>${copy.participation}</p></div>
      </div>
      <div class="city">${image('duck')}${image('bridge')}</div>
      ${spread(copy.assemblage, 'In this computational context')}
    </section>
    <section id="system">
      <h3>System and Spatial Design</h3>
      <div class="row"><h4>Agent architecture</h4><p>${copy.architecture}</p></div>
      <!-- Insert the artist's architecture diagram here when available. -->
      <div class="portraits">${['dog','ostrich','mouse'].map((key,i)=>`<figure>${image(key)}<figcaption>${copy.characters[i+1][0].split(' —')[0]}</figcaption></figure>`).join('')}</div>
      ${table(copy.characters,'Character drives and strategies')}
      <div class="row process">
        <div>
          <h4>Conversation Context and Turn-taking</h4><p>${copy.context}</p>
          <h4>${copy.embodiment.split('.')[0]}</h4><p>${copy.embodiment.slice(copy.embodiment.indexOf('.')+2)}</p></div>
        ${image('screen')}
      </div>
      <!-- Add fabrication photographs here. -->
      <div class="row">
        <div><h4>Spatial design</h4><p>${copy.space}</p></div>
        ${image('plan')}
      </div>
    </section>
    <section id="observations">
      <h3>Observations and Research Questions</h3>
      <p>${lead}</p>
      <div class="log"><p>${pressure}</p>${image('pressure')}</div>
      <div class="log"><p>${mediation}</p>${image('mediation')}</div>
      <div class="data">
        <p>${copy.review}</p>
        ${table(copy.statistics,'One day of gallery dialogue')}
        <p class="note">${copy.note}</p>
        <p>${copy.limits}</p>
      </div>
      <div class="row encounter">
        <div><h4>Audience Encounters</h4><p>${copy.audience}</p></div>
        ${image('visitors')}
      </div>
      <div class="row research">
        <h4>${copy.research.split('.')[0]}</h4>
        <div><p>${copy.research.slice(copy.research.indexOf('.')+2)}</p>
        <p class="reading">Further reading: <a href="https://docs.google.com/document/d/17VY6ae4DerHyeqR5gTrTc6yBCTnjsEpjwa1Ko9Ff69Y/edit?usp=sharing" target="_blank" rel="noopener">${copy.reading.slice(17)}</a></p></div>
      </div>
    </section>`
}

export function mount(host) {
  host.style.visibility = "hidden"
  const root = host.attachShadow({mode:'open'})
  root.innerHTML = `<link rel="stylesheet" href="/mit/page.css">
    <header><a href="/">Hu Di</a><h1>Research Portfolio</h1>
      <nav aria-label="Works">${works.map(w=>`<button data-to="${w.id}">${w.title}</button>`).join('')}</nav>
    </header>
    <div class="intro">${spread(copy.intro,'I use computational systems')}</div>
    ${works.map(w=>`<article id="${w.id}"><h2>${w.title} <span>${w.year}</span></h2>${w.render()}</article>`).join('')}
    <dialog aria-label="Enlarged image"><button aria-label="Close">×</button><img alt=""></dialog>`
  const css = root.querySelector("link")
  css.onload = css.onerror = () => { host.style.visibility = "" }
  const dialog = root.querySelector('dialog')
  const large = dialog.querySelector('img')
  root.addEventListener('click', e => {
    const button = e.target.closest('button')
    if (button?.classList.contains('movie')) {
      const player = document.createElement('iframe')
      player.title = 'Echo Chamber Realms (2024)'
      player.allow = 'autoplay; fullscreen; picture-in-picture'
      player.src = 'https://www.youtube.com/embed/X73Xr98Dnhc?autoplay=1'
      button.replaceWith(player)
      player.focus()
      return
    }
    if (button?.dataset.to) root.getElementById(button.dataset.to).scrollIntoView()
    if (button?.classList.contains('photo')) {
      large.src = button.firstChild.src
      large.alt = button.firstChild.alt
      dialog.showModal()
    } else if (e.target === large) {
      large.classList.toggle('actual')
      if (!large.classList.contains('actual')) dialog.scrollTo(0,0)
    } else if (dialog.open) dialog.close()
  })
  dialog.onclose = () => large.classList.remove('actual')
}
