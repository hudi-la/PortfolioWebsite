import copy from './copy.js'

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
