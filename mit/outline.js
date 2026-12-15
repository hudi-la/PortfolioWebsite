import copy from './copy.js'
import photos from './photos.js'

function renderEcho(body) {
  const caption = 'Installation view with audience interaction'
  window.renderBlocks([
    { type: 'image', url: photos.visitors[0], name: caption },
    { type: 'caption', content: caption },
    { type: 'text', content: [copy.overview, copy.participation].join('\n') },
    { type: 'text', content: copy.assemblage, noWorkLinks: true },
  ], body)

  const video = document.createElement('div')
  video.className = 'block-video'
  video.innerHTML = `
    <button type="button" aria-label="Play Echo Chamber Realms (2024)"
      style="position:absolute;inset:0;width:100%;height:100%;border:0;cursor:pointer;background:#111">
      <img src="${photos.poster[0]}" alt="" loading="lazy"
        style="width:100%;height:100%;object-fit:cover;object-position:center 58%">
      <svg aria-hidden="true" width="60" height="60" viewBox="0 0 60 60" style="position:absolute;inset:0;margin:auto">
        <circle cx="30" cy="30" r="29" fill="#0008" stroke="white"/>
        <path d="M24 18L43 30L24 42Z" fill="white"/>
      </svg>
    </button>`
  video.querySelector('button').onclick = () => {
    const player = document.createElement('iframe')
    player.title = 'Echo Chamber Realms (2024)'
    player.allow = 'autoplay; fullscreen; picture-in-picture'
    player.src = 'https://www.youtube.com/embed/X73Xr98Dnhc?autoplay=1'
    video.replaceChildren(player)
    player.focus()
  }
  body.lastElementChild.before(video)
  renderArchitecture(body)
}

function renderArchitecture(body) {
  const [headers, ...roles] = copy.characters
  const part = document.createElement('div')
  part.className = 'architecture'
  part.innerHTML = `
    <link rel="stylesheet" href="/mit/architecture.css">
    <h2>Agent architecture.</h2>
    <p class="text-para">${copy.architecture}</p>
    <div class="agent-pair">
      <table aria-label="Character drives and relational strategies">
        <thead><tr>${headers.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>
        <tbody>${roles.map(([who, drive, strategy]) => `
          <tr><th scope="row">${who}</th><td>${drive}</td><td>${strategy}</td></tr>`).join('')}
        </tbody>
      </table>
      <figure>
        <div class="agent-photos"></div>
        <figcaption class="block-caption">Puppets - AI-generated conversation interface</figcaption>
      </figure>
    </div>
    <p class="text-para">${copy.context}</p>
    <p class="text-para">${copy.embodiment}</p>`
  for (const key of ['ostrich', 'mouse', 'dog', 'screen']) {
    const [src, alt] = photos[key]
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-label', 'Enlarge ' + alt)
    const img = new Image()
    img.className = key
    img.alt = alt
    img.loading = 'lazy'
    img.src = src
    window.registerLb(img, src)
    button.append(img)
    button.onclick = event => { if (event.target === button) img.click() }
    part.querySelector('.agent-photos').append(button)
  }
  body.append(part)
}

export function mount(host, pageMap, closeMobileNav) {
  const works = [
    pageMap['echo-chamber-realms'],
    pageMap['we-talked-a-door-into-being'],
    { purl: 'selected', title: 'Selected other works', blocks: [] },
  ]
  host.innerHTML = `
    <div class="works-layout">
      <nav class="work-index" aria-label="Works"></nav>
      <div class="proj-main">
        <div class="text-block-wrap"><p class="text-para"></p></div>
      </div>
    </div>`

  const main = host.querySelector('.proj-main')
  main.querySelector('.text-para').textContent = copy.intro
  const template = document.querySelector('#proj-view .proj-header')
  const sections = works.map(({ purl, title, blocks }) => {
    const section = document.createElement('section')
    const header = template.cloneNode(true)
    const heading = header.querySelector('.proj-title')
    heading.id = 'mit-' + purl
    heading.tabIndex = -1
    heading.textContent = title
    section.setAttribute('aria-labelledby', heading.id)
    const info = header.querySelector('.proj-info')
    info.removeAttribute('id')
    info.textContent = blocks.find(block => block.type === 'info')?.content || ''
    const body = document.createElement('div')
    body.className = 'proj-body'
    if (purl === 'echo-chamber-realms') renderEcho(body)
    section.append(header, body)
    main.append(section)
    return section
  })

  const index = host.querySelector('nav')
  const layout = host.querySelector('.works-layout')
  const mobile = matchMedia('(max-width: 900px)')

  function placeIndex() {
    index.className = mobile.matches ? 'nav-top' : 'work-index'
    if (mobile.matches) document.getElementById('m-nav').append(index)
    else layout.prepend(index)
  }

  function select(i) {
    links.forEach((link, j) => {
      link.classList.toggle('active', i === j)
      if (i === j) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }

  const links = works.map(({title}, i) => {
    const link = document.createElement('a')
    link.href = '#/mit_portfolio'
    link.textContent = title
    link.addEventListener('click', event => {
      event.preventDefault()
      closeMobileNav()
      select(i)
      sections[i].scrollIntoView({block:'start'})
      sections[i].querySelector('h1').focus({preventScroll:true})
    })
    index.append(link)
    return link
  })

  select(0)
  placeIndex()
  mobile.addEventListener('change', placeIndex)
  return () => {
    mobile.removeEventListener('change', placeIndex)
    index.remove()
  }
}
