import copy from './copy.js?v=door-hypotheses'
import photos from './photos.js'
import { agentFlow } from './agent-flow.js'

function renderDoor(body, blocks) {
  // Calling renderBlocks again would clear the preceding work's lightbox entries.
  appendDoorImage(body, blocks.find(block => block.type === 'image'))
  appendTextBlock(body, { paragraphs: copy.doorParagraphs })
  appendDoorImage(body, {
    url: '/images/we-talked-a-door-into-being/visitors-in-conversation.jpg',
    name: 'Two visitors facing the puppets inside the tent, beside the lamp and screen.',
    credit: 'Photo: Siqi Fan.',
  })
  appendTextBlock(body, copy.doorExperience)
  body.append(agentFlow())
  appendTextBlock(body, { paragraphs: [copy.privateThoughts] })
  body.append(doorScreens(blocks), doorGallery(blocks), exhibitionObservations(blocks))
}

function doorPhoto({ url, name, credit }, description = '') {
  const photo = document.createElement('figure')
  const img = document.createElement('img')
  img.loading = 'lazy'
  img.src = url
  img.alt = name
  window.registerLb(img, url)
  photo.append(img)

  const caption = document.createElement('figcaption')
  if (description) {
    caption.className = 'block-caption'
    caption.textContent = description
  }
  if (credit) {
    const byline = document.createElement('span')
    byline.className = 'photo-credit'
    byline.textContent = credit
    caption.append(description ? ' ' : '', byline)
  }
  if (caption.hasChildNodes()) photo.append(caption)
  return photo
}

function appendDoorImage(body, { url, name, credit }) {
  const photo = document.createElement('div')
  photo.className = 'block-img credited-image'
  photo.innerHTML = '<img loading="lazy" width="2600" height="1733"><div class="photo-credit"></div>'
  const img = photo.querySelector('img')
  img.src = url
  img.alt = name
  photo.querySelector('.photo-credit').textContent = credit
  window.registerLb(img, url)
  body.append(photo)
}

function projectImage(blocks, file, alt) {
  const path = '/' + file
  for (const [index, block] of blocks.entries()) {
    const image = block.type === 'image' ? block : block.images?.find(item => item.url.endsWith(path))
    if (!image?.url.endsWith(path)) continue
    const next = blocks[index + 1]
    const caption = block.type === 'image' && next?.type === 'caption' ? next : null
    return { ...image, name: alt || image.name, credit: caption?.credit || image.credit, description: caption?.content }
  }
  return null
}

function projectPhoto(blocks, file, caption) {
  const image = projectImage(blocks, file, visitorDescriptions[file])
  return image && doorPhoto(image, caption ?? image.description)
}

const visitorDescriptions = {
  'visitors-79.jpg': 'Two visitors sit beside the lamp inside the tent.',
  'visitors-592.jpg': 'A visitor watches the display outside the tent while another sits inside.',
  'visitors-1087.jpg': 'A visitor leans through the tent opening as others look on.',
  'visitors-159.jpg': 'A view across the gallery toward visitors seated inside the tent.',
  'visitors-203.jpg': 'Visitors sit together on the sofa facing the puppets.',
  'visitors-818.jpg': 'Two visitors crouch beside miniature objects on the gallery floor.',
}

function exhibitionObservations(blocks) {
  const part = document.createElement('div')
  part.className = 'door-gallery exhibition-observations'
  appendTextBlock(part, copy.doorResearch)
  const files = [
    'visitors-159.jpg', 'tent-threshold.jpg', 'culturehub-923.jpg', 'visitors-79.jpg',
    'visitors-592.jpg', 'visitors-1087.jpg', 'visitors-203.jpg', 'visitors-818.jpg',
  ]
  const slides = files.map(file => projectImage(blocks, file, visitorDescriptions[file]))
    .filter(Boolean).map(image => [image])
  if (slides.length) part.append(photoGallery(slides, copy.doorResearch.title))
  return part
}

function doorScreens(blocks) {
  const screens = document.createElement('div')
  screens.className = 'door-screens'
  const photos = [
    projectPhoto(blocks, 'live-dialogue.jpg'),
    projectPhoto(blocks, 'visitors-592.jpg', 'Screens inside and outside the tent show the same real-time visualization of the characters’ spoken dialogue and private thoughts.'),
  ]
  for (const figure of photos.filter(Boolean)) {
    figure.className = 'block-img'
    screens.append(figure)
  }
  return screens
}

function doorGallery(blocks) {
  const gallery = document.createElement('div')
  gallery.className = 'door-gallery'
  gallery.innerHTML = `
    <h2>Embodiment and Spatial</h2>
    <p class="text-para"></p>
    <div class="block-grid puppet-portraits credited-grid"></div>
    <p class="block-caption"></p>
    <div class="block-grid door-details credited-grid"></div>`
  gallery.querySelector('.text-para').textContent = copy.insideTent
  const portraits = gallery.querySelector('.puppet-portraits')
  const lead = projectPhoto(blocks, 'culturehub-249.jpg')
  if (lead) {
    lead.className = 'block-img'
    portraits.before(lead)
  }
  const index = blocks.findIndex(block => block.portraits)
  if (index >= 0) {
    const group = blocks[index]
    portraits.style.gridTemplateColumns = group.columns
    for (const image of group.images) portraits.append(doorPhoto(image, image.name))
    const note = blocks[index + 1]
    if (note?.type === 'caption') portraits.nextElementSibling.textContent = note.content
  }
  const files = ['nest-lamp-0129.jpg', 'selected-0137.jpg']
  gallery.querySelector('.door-details').append(...files.map(file => projectPhoto(blocks, file)).filter(Boolean))
  const overhead = projectPhoto(blocks, 'selected-0070.jpg')
  if (overhead) {
    overhead.className = 'block-img'
    gallery.append(overhead)
  }

  const start = blocks.findIndex(block => block.url?.endsWith('/gallery-overview.jpg'))
  const end = blocks.findIndex(block => block.images?.some(image => image.url.endsWith('/detail-0342.jpg')))
  if (start < 0 || end < start) return gallery

  const outside = document.createElement('p')
  outside.className = 'text-para'
  outside.textContent = copy.outsideTent
  gallery.append(outside)
  const details = {
    'detail-0300-straight.jpg': 'Tiny figures beside a cable and a red and white striped tower.',
    'detail-0302-straight.jpg': 'A multicolored tuft on a thin stem beside a tripod.',
    'detail-0296-straight.jpg': 'Miniature cows around a moka pot with whisks in the background.',
    'detail-0305-straight.jpg': 'A tall cone surrounded by tiny white cones.',
    'detail-0341.jpg': 'White branching forms on a miniature platform.',
    'detail-0342.jpg': 'A strand of leaves pinned to a wooden upright.',
  }
  const slides = []
  for (const block of blocks.slice(start, end + 1)) {
    if (block.type === 'image') slides.push([block])
    if (block.type === 'grid') {
      for (let i = 0; i < block.images.length; i += 2) {
        slides.push(block.images.slice(i, i + 2).map(image => ({
          ...image, name: image.name || details[image.url.split('/').pop()],
        })))
      }
    }
  }
  gallery.append(photoGallery(slides, 'Outside the tent'))
  return gallery
}

function photoGallery(slides, label) {
  const view = document.createElement('div')
  view.className = 'outside-gallery'
  view.setAttribute('role', 'region')
  view.setAttribute('aria-label', label)
  view.setAttribute('aria-roledescription', 'carousel')
  view.innerHTML = `
    <div class="outside-stage">
      <div class="outside-track" tabindex="0" aria-label="Gallery photographs"></div>
      <button type="button" aria-label="Previous slide">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>
      </button>
      <button type="button" aria-label="Next slide">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg>
      </button>
    </div>
    <div class="outside-thumbs" role="group" aria-label="Choose a slide"></div>
    <div class="outside-controls">
      <span class="photo-credit"></span>
      <span aria-live="polite" aria-atomic="true"></span>
    </div>`
  const track = view.querySelector('.outside-track')
  const thumbs = view.querySelector('.outside-thumbs')
  thumbs.style.setProperty('--slide-count', slides.length)
  const [prev, next] = view.querySelectorAll('.outside-stage button')
  const count = view.querySelector('[aria-live]')
  const credit = view.querySelector('.photo-credit')
  for (const [index, photos] of slides.entries()) {
    const thumb = document.createElement('button')
    thumb.type = 'button'
    thumb.setAttribute('aria-label', 'Show slide ' + (index + 1) + ' of ' + slides.length + '. ' + photos[0].name)
    thumb.onclick = () => goTo(index)
    thumbs.append(thumb)
    const slide = document.createElement('div')
    slide.className = 'outside-slide'
    for (const { url, name } of photos) {
      const preview = document.createElement('img')
      preview.alt = ''
      preview.loading = 'lazy'
      preview.src = url
      thumb.append(preview)
      const figure = doorPhoto({ url, name })
      const img = figure.firstElementChild
      img.setAttribute('role', 'button')
      img.tabIndex = -1
      img.onkeydown = event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          img.click()
        }
      }
      slide.append(figure)
    }
    track.append(slide)
  }
  function slidePitch() {
    return track.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap)
  }
  let current = -1
  function update() {
    const index = Math.round(track.scrollLeft / slidePitch()) || 0
    if (index === current || !slides[index]) return
    if (current >= 0) {
      thumbs.children[current].removeAttribute('aria-current')
      track.children[current].querySelectorAll('img').forEach(img => img.tabIndex = -1)
    }
    track.children[index].querySelectorAll('img').forEach(img => img.tabIndex = 0)
    current = index
    const active = thumbs.children[index]
    active.setAttribute('aria-current', 'true')
    if (active.offsetTop < thumbs.scrollTop || active.offsetTop + active.offsetHeight > thumbs.scrollTop + thumbs.clientHeight) {
      thumbs.scrollTop = active.offsetTop - (thumbs.clientHeight - active.offsetHeight) / 2
    }
    count.textContent = (index + 1) + ' / ' + slides.length
    credit.textContent = [...new Set(slides[index].map(photo => photo.credit))].join(' ')
  }
  function goTo(index) {
    track.scrollTo({
      left: index * slidePitch(),
      behavior: Math.abs(index - current) > 1 ? 'instant' : 'auto',
    })
  }
  function move(step) {
    const index = (current + step + slides.length) % slides.length
    goTo(index)
    if (thumbs.contains(document.activeElement)) thumbs.children[index].focus({ preventScroll: true })
  }
  track.addEventListener('scroll', update, { passive: true })
  prev.onclick = () => move(-1)
  next.onclick = () => move(1)
  view.onkeydown = event => {
    if (document.querySelector('#lightbox.open')) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      move(event.key === 'ArrowRight' ? 1 : -1)
    }
  }
  update()
  return view
}

function appendTextBlock(body, { title, paragraphs }) {
  const text = document.createElement('div')
  text.className = 'text-block-wrap'
  if (title) {
    const heading = document.createElement('h2')
    heading.textContent = title
    text.append(heading)
  }
  for (const paragraph of paragraphs) {
    if (paragraph.items) {
      const list = document.createElement('ul')
      list.className = 'research-hypotheses text-para'
      for (const item of paragraph.items) {
        const li = document.createElement('li')
        li.textContent = item
        list.append(li)
      }
      text.append(list)
      continue
    }
    const p = document.createElement('p')
    p.className = 'text-para'
    p.textContent = paragraph
    text.append(p)
  }
  body.append(text)
}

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
      <img src="/images/echo-chamber-realms/K1737148150720192891420277626951_c942189987f75ca8555c79e5631b8441.JPG" alt="" loading="lazy"
        style="width:100%;height:100%;object-fit:cover;object-position:center 45%">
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
  renderSpatialDesign(body)
  renderObservations(body)

  const reading = document.getElementById('echo-research').content.querySelector('.block-cta')
  if (reading) {
    body.append(reading.cloneNode(true))
    const caption = reading.nextElementSibling
    if (caption?.matches('.block-caption')) body.append(caption.cloneNode(true))
  }
}

function renderObservations(body) {
  const [headers, ...rows] = copy.statistics
  const part = document.createElement('div')
  part.className = 'observations'
  part.innerHTML = `
    <h2>Observations and Research Questions.</h2>
    <p class="text-para"></p>
    <div class="dialogue-logs">
      <button type="button" aria-label="Enlarge the first dialogue log">
        <img loading="lazy" src="/mit/pressure.png" width="1500" height="992" alt="Joint pressure and accommodation in the gallery dialogue">
      </button>
      <button type="button" aria-label="Enlarge the second dialogue log">
        <img loading="lazy" src="/mit/mediation.png" width="1500" height="1190" alt="Rivalry and attempted mediation in two gallery exchanges">
      </button>
    </div>
    <div class="dialogue-review">
      <p class="text-para">${copy.review}</p>
      <table aria-label="Interaction patterns in one day of gallery dialogue" aria-describedby="dialogue-note">
        <thead><tr>${headers.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(([pattern, ...values]) => `
          <tr class="${pattern.startsWith('Of these') ? 'subset' : ''}">
            <th scope="row">${pattern}</th>${values.map(v => `<td>${v}</td>`).join('')}
          </tr>`).join('')}
        </tbody>
      </table>
      <p id="dialogue-note">${copy.note}</p>
      <p class="text-para">${copy.limits}</p>
      <p class="text-para">${copy.audience}</p>
    </div>
    <dialog aria-label="Enlarged gallery dialogue"><button type="button" aria-label="Close">×</button><img alt=""></dialog>`
  part.querySelector('p').textContent = copy.patterns
  const viewer = part.querySelector('dialog')
  const full = viewer.querySelector('img')
  for (const button of part.querySelectorAll('.dialogue-logs button')) {
    button.onclick = () => {
      full.src = button.firstElementChild.src
      full.alt = button.firstElementChild.alt
      viewer.showModal()
      viewer.scrollTo(0, 0)
    }
  }
  viewer.onclick = event => {
    if (event.target === full) full.classList.toggle('actual')
    else viewer.close()
  }
  viewer.onclose = () => full.classList.remove('actual')
  body.append(part)
}

function renderSpatialDesign(body) {
  const part = document.createElement('div')
  part.className = 'spatial-design'
  part.innerHTML = '<h2>Spatial design.</h2>'
  const views = [
    [photos.duck, 'Details: Miniature cityscape constructed from personal items'],
    [photos.bridge, 'Details: Miniature cityscape constructed from local collected materials'],
    [photos.city, 'The miniature city was assembled from everyday materials gathered near the exhibition site.'],
  ]
  for (const [[src, alt], caption] of views) {
    const figure = document.createElement('figure')
    const img = new Image(1400, 933)
    img.src = src
    img.alt = alt
    img.loading = 'lazy'
    window.registerLb(img, src)
    const label = document.createElement('figcaption')
    label.className = 'block-caption'
    label.textContent = caption
    figure.append(img, label)
    part.append(figure)
  }
  for (const text of copy.spatialParagraphs) {
    const paragraph = document.createElement('p')
    paragraph.className = 'text-para'
    paragraph.textContent = text
    part.append(paragraph)
  }
  const group = document.createElement('div')
  group.className = 'route-views'
  group.innerHTML = `
    <button type="button" class="route-plan" aria-label="Enlarge floor plan showing the route from the input screen at A to the Laboratory Notebook at B">
      <img src="/mit/plan.png" loading="lazy" alt="Visitor route and sightline from A to B">
      <svg class="route-layer" viewBox="0 0 534 610" aria-hidden="true">
        <!-- Continue the printed route from the edge of the central area. -->
        <path d="M188 213 Q199 200 212 190" fill="none" stroke="white" stroke-width="11"/>
        <path d="M184 218 C201 197 205 157 236 139" fill="none" stroke="#096d73" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M241 136 L234 145 L229 137 Z" fill="#096d73"/>
        <g fill="#628369">
          <rect x="83" y="59" width="8" height="14" rx="1"/>
          <rect x="101" y="76" width="7" height="11" rx="1"/>
          <rect x="119" y="43" width="8" height="16" rx="1"/>
          <rect x="143" y="54" width="7" height="10" rx="1"/>
          <rect x="164" y="32" width="9" height="14" rx="1"/>
          <rect x="94" y="117" width="8" height="15" rx="1"/>
          <rect x="106" y="159" width="7" height="12" rx="1"/>
          <rect x="307" y="32" width="8" height="14" rx="1"/>
          <rect x="328" y="44" width="7" height="10" rx="1"/>
          <rect x="347" y="36" width="8" height="16" rx="1"/>
          <rect x="377" y="46" width="9" height="12" rx="1"/>
          <rect x="368" y="100" width="7" height="15" rx="1"/>
          <rect x="389" y="117" width="8" height="11" rx="1"/>
          <rect x="376" y="167" width="8" height="15" rx="1"/>
        </g>
      </svg>
      <span class="route-marker" aria-hidden="true">A</span>
    </button>
    <figure>
      <button type="button" aria-label="Enlarge view from A toward B">
        <img src="/images/echo-chamber-realms/T1839172460417357697750767917127_7J7A1422.jpg" loading="lazy" alt="Chairs and a lamp beyond the miniature city">
      </button>
      <figcaption class="block-caption">View from the input screen (A) toward the side table (B).</figcaption>
    </figure>
    <figure>
      <button type="button" aria-label="Enlarge the Laboratory Notebook at B">
        <img src="/images/echo-chamber-realms/H1839168741719773134568548096071_7J7A1392.JPG" loading="lazy" alt="Laboratory Notebook under the lamp">
      </button>
      <figcaption class="block-caption">At B, visitors find the Laboratory Notebook on the table.</figcaption>
    </figure>`
  const plan = group.querySelector('.route-plan')
  const zoom = document.createElement('dialog')
  zoom.className = 'plan-zoom'
  const enlarged = plan.cloneNode(true)
  enlarged.setAttribute('aria-label', 'Close floor plan')
  zoom.append(enlarged)
  plan.onclick = () => zoom.showModal()
  zoom.onclick = () => zoom.close()
  for (const img of group.querySelectorAll('figure img')) {
    window.registerLb(img, img.src)
    img.parentElement.onclick = event => { if (event.target !== img) img.click() }
  }
  part.append(group, zoom)
  body.append(part)
}

function renderArchitecture(body) {
  const [headers, ...roles] = copy.characters
  const part = document.createElement('div')
  part.className = 'architecture'
  part.innerHTML = `
    <link rel="stylesheet" href="/mit/architecture.css?v=ai-note">
    <h2>Agent architecture.</h2>
    <p class="text-para">${copy.architecture}</p>
    <div class="agent-pair">
      <ul class="agent-roles">
        ${roles.map(([who, drive, strategy]) => `
          <li>
            <strong>${who}</strong>
            <p><span>${headers[1]}</span> ${drive}</p>
            <p><span>${headers[2]}</span> ${strategy}</p>
          </li>`).join('')}
      </ul>
      <figure>
        <div class="agent-photos"></div>
        <figcaption class="block-caption">Puppets - AI-generated conversation interface</figcaption>
      </figure>
    </div>
    <p class="text-para">${copy.dialogue}</p>`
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
      <div class="proj-main"></div>
    </div>`

  const main = host.querySelector('.proj-main')
  appendTextBlock(main, { paragraphs: [copy.intro, copy.projectOverview] })
  const template = document.querySelector('#proj-view .proj-header')
  function appendHeader(container, { purl, title, blocks }) {
    const header = template.cloneNode(true)
    const heading = document.createElement(container.matches('article') ? 'h2' : 'h1')
    heading.className = 'proj-title'
    header.querySelector('.proj-title').replaceWith(heading)
    heading.id = 'mit-' + purl
    heading.tabIndex = -1
    heading.textContent = title
    container.setAttribute('aria-labelledby', heading.id)
    const info = header.querySelector('.proj-info')
    info.removeAttribute('id')
    info.textContent = blocks.find(block => block.type === 'info')?.content || ''
    container.append(header)
    return heading
  }

  const sections = works.map(work => {
    const { purl, blocks } = work
    const section = document.createElement('section')
    appendHeader(section, work)
    const body = document.createElement('div')
    body.className = 'proj-body'
    if (purl === 'echo-chamber-realms') renderEcho(body)
    if (purl === 'we-talked-a-door-into-being') renderDoor(body, blocks)
    section.append(body)
    main.append(section)
    return section
  })

  const index = host.querySelector('nav')
  const layout = host.querySelector('.works-layout')
  const mobile = matchMedia('(max-width: 900px)')

  function placeIndex() {
    index.className = mobile.matches ? 'nav-top research-index' : 'work-index research-index'
    if (mobile.matches) document.getElementById('m-nav').append(index)
    else layout.prepend(index)
  }

  let active = -1
  function revealActive() {
    const link = links[active]
    if (!link) return
    const pane = mobile.matches ? index.parentElement : index
    const bounds = pane.getBoundingClientRect()
    const { top, bottom } = link.getBoundingClientRect()
    if (top < bounds.top) pane.scrollTop += top - bounds.top
    else if (bottom > bounds.bottom) pane.scrollTop += bottom - bounds.bottom
  }

  function select(i) {
    if (i === active) return
    active = i
    links.forEach((link, j) => {
      link.classList.toggle('active', i === j)
      if (i === j) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
    revealActive()
  }

  function addLink(parent, title, target, heading) {
    const i = links.length
    const link = document.createElement('a')
    link.href = location.pathname === '/research_portfolio' ? '/research_portfolio' : '/#/research_portfolio'
    link.textContent = title
    link.addEventListener('click', event => {
      event.preventDefault()
      closeMobileNav()
      select(i)
      target.scrollIntoView({block:'start'})
      heading.focus({preventScroll:true})
    })
    parent.append(link)
    links.push(link)
    targets.push(target)
  }

  const targets = []
  const links = []
  works.forEach(({title}, i) => addLink(index, title, sections[i], sections[i].querySelector('h1')))

  const subnav = document.createElement('ul')
  subnav.className = 'research-subnav'
  index.append(subnav)
  const selected = main.querySelector('#mit-selected').closest('section').querySelector('.proj-body')
  for (const { purl, title, paragraphs } of copy.otherWorks) {
    const article = document.createElement('article')
    article.className = 'other-work'
    const { blocks } = pageMap[purl]
    const heading = appendHeader(article, { purl, title, blocks })
    appendTextBlock(article, { paragraphs })

    const slides = []
    for (const [i, block] of blocks.entries()) {
      if (block.type !== 'image') continue
      const caption = blocks[i + 1]?.type === 'caption' ? blocks[i + 1] : null
      slides.push([{
        url: block.url,
        name: block.name || title + ', photograph ' + (slides.length + 1),
        credit: [caption?.content, block.credit || caption?.credit].filter(Boolean).join(' '),
      }])
    }
    if (slides.length) article.append(photoGallery(slides, title))
    for (const video of blocks.filter(block => block.type === 'video')) {
      const wrap = document.createElement('div')
      wrap.className = 'block-video'
      const player = document.createElement('iframe')
      player.title = title
      player.loading = 'lazy'
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      player.allowFullscreen = true
      player.referrerPolicy = 'strict-origin-when-cross-origin'
      player.src = video.url
      wrap.append(player)
      article.append(wrap)
    }
    selected.append(article)
    const item = document.createElement('li')
    subnav.append(item)
    addLink(item, title, article, heading)
  }

  const note = document.createElement('footer')
  note.className = 'ai-use-note'
  note.innerHTML = `<strong>Note on AI use:</strong> AI was used to assist with translation and to ensure that the English wording accurately reflects the author's intended meaning.`
  main.append(note)

  // Follow the last heading to reach the reading area below the fixed header.
  function syncIndex() {
    if (document.body.classList.contains('nav-open')) return
    const line = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + Math.min(64, innerHeight * .1)
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1
    const i = atEnd ? targets.length - 1 : targets.findLastIndex(target => target.getBoundingClientRect().top <= line)
    select(Math.max(0, i))
  }

  placeIndex()
  syncIndex()
  window.addEventListener('scroll', syncIndex, { passive: true })
  window.addEventListener('resize', syncIndex)
  const observer = new ResizeObserver(syncIndex)
  observer.observe(main)
  const navObserver = new ResizeObserver(revealActive)
  navObserver.observe(index)
  mobile.addEventListener('change', placeIndex)
  return () => {
    navObserver.disconnect()
    observer.disconnect()
    window.removeEventListener('scroll', syncIndex)
    window.removeEventListener('resize', syncIndex)
    mobile.removeEventListener('change', placeIndex)
    index.remove()
  }
}
