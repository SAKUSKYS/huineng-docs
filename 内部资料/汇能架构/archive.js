// Both the offline handbook and the service desk use these same hash links.
window.HNArchive = function ({ $, esc, icon, number, chapters, drawer }) {
  const reader = $('reading'), heading = $('book-title'), nav = $('chapters')
  const docs = window.HNDocuments || []
  const books = [{ title:'系统架构手册', group:'架构与部署', sections:chapters, graph:true }, ...docs]
  const groups = Array.from(new Set(books.map(book => book.group)))
  const bySection = new Map(docs.flatMap(book => book.sections.map(sec => [sec.id, book])))
  const url = group => '#archive' + (group ? '/' + encodeURIComponent(group) : '')
  const active = value => value ? 'aria-current="page"' : ''
  const counts = group => books.filter(book => !group || book.group===group)
  let mode, current, group, section, index, headings = [], frames = 0
  function catalogue() {
    const list = counts(group)
    const rows = list.map(book => {
      const start = book.sections[0], size = book.sections.length
      const sample = book.sections.slice(book.graph ? 0 : 1, book.graph ? 2 : 3).map(s => s.title).join('　·　')
      return `<a class="record" href="#${esc(start.id)}">
        <span class="record-name">${icon(book.graph?'control':'file')}<span><b>${esc(book.title)}</b>
        ${sample ? '<small>'+esc(sample)+'</small>' : ''}</span></span>
        <span>${esc(book.group)}</span><span>${book.graph?'交互图册':'文档'}</span>
        <span>${size} ${book.graph?'章':'节'}</span>${icon('next')}</a>`
    }).join('')
    reader.innerHTML = `<div class="catalog">
      <header><h1>${esc(group || '全部档案')}</h1><span>${list.length} 份</span></header>
      <div class="record fields"><span>名称</span><span>分类</span><span>类型</span><span>篇幅</span><span></span></div>${rows}</div>`
    reader.scrollTop = 0
  }
  function textIndex() {
    // Build lazily and keep each result scoped to a heading.
    if (index) return index
    index = []
    const box = document.createElement('template')
    for (const doc of docs) {
      box.innerHTML = doc.html
      const sections = new Map(doc.sections.map(s => [s.id, { s, doc, parts:[] }]))
      let entry = sections.get(doc.sections[0].id)
      const walker = document.createTreeWalker(box.content, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const n = walker.currentNode
        if (sections.has(n.id)) entry = sections.get(n.id)
        if (n.nodeType===Node.TEXT_NODE) entry.parts.push(n.nodeValue)
      }
      for (const { s, parts } of sections.values()) {
        index.push({ s, doc, text:parts.join(' ').replace(/\s+/g,' ') })
      }
    }
    return index
  }
  function search(match, terms) {
    const hits = []
    if (match('系统架构手册','平台关系图','架构与部署')) {
      hits.push({direct:true,row:'<a class="result" href="#system">'+icon('control')+'<span>系统架构手册<small>架构与部署</small></span></a>'})
    }
    for (const { doc,s,text } of textIndex()) {
      const first = s===doc.sections[0]
      const direct = match(s.title,first ? doc.title+' '+doc.group : '')
      if (!direct && !match(text)) continue
      const where = terms.map(t => text.toLowerCase().indexOf(t)).filter(n => n>=0)
      const from = Math.max(0, Math.min(...where, text.length) - 12)
      const sample = direct ? '' : '<small>'+(from?'…':'')+esc(text.slice(from, from+52))+(text.length>from+52?'…':'')+'</small>'
      hits.push({ direct, row:`<a class="result" href="#${esc(s.id)}">${icon('file')}<span>${esc(s.title)}
        <small>${esc(first ? doc.group : doc.title)}</small>${sample}</span></a>` })
    }
    return hits.sort((a,b) => Number(b.direct) - Number(a.direct)).map(h => h.row)
  }
  function open(id, part) {
    const target = bySection.get(id)
    const next = target ? 'document' : id==='archive' ? 'catalogue' : 'manual'
    const changed = target !== current || next !== mode
    mode = next
    current = target
    section = id
    const manual = mode==='manual'
    $('manual').hidden = !manual
    reader.hidden = manual
    $('back-archive').hidden = mode==='catalogue'
    document.querySelector('.chapter-foot').hidden = !manual
    $('print-options').hidden = true
    $('print').setAttribute('aria-expanded','false')
    $('print').setAttribute('aria-label',manual?'打印选项':current?'打印文档':'打印目录')
    heading.textContent = manual ? '系统架构手册' : current?.title || '档案目录'
    heading.title = heading.textContent
    document.body.classList.toggle('text-page', !manual)
    if (manual) return false
    drawer(false)
    document.body.classList.remove('focus')
    $('focus').setAttribute('aria-pressed','false')
    document.title = heading.textContent+' · 汇能智能档案'
    if (!current) {
      group = groups.includes(part) ? part : ''
      catalogue()
      return true
    }
    if (changed) {
      reader.innerHTML = '<div class="document"><a class="group-return" href="'+url(current.group)+'">'+esc(current.group)+'</a>'+current.html+'</div>'
      headings = current.sections.map(sec => $(sec.id)).filter(Boolean)
    }
    const el = $(id)
    reader.scrollTop = el && id!==current.sections[0].id ?
      reader.scrollTop + el.getBoundingClientRect().top - reader.getBoundingClientRect().top - 16 : 0
    return true
  }
  function navigation() {
    if (mode==='manual') return false
    if (current) {
      $('rail-title').textContent = '文档目录 · '+number(current.sections.length)
      nav.innerHTML = current.sections.map((s, i) => `<a class="toc" href="#${esc(s.id)}" ${active(section===s.id)}>
        <span class="seq">${number(i+1)}</span><span>${esc(s.title.replace(/^\d+[.、\s]+/,''))}</span></a>`).join('')
    } else {
      $('rail-title').textContent = '档案分类'
      nav.innerHTML = ['',...groups].map(g => `<a class="category" href="${url(g)}" ${active(group===g)}>
        <span>${esc(g || '全部档案')}</span><span class="seq">${counts(g).length}</span></a>`).join('')
    }
    nav.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})
    return true
  }
  reader.addEventListener('scroll',() => {
    if (!current || frames) return
    frames = requestAnimationFrame(() => {
      frames = 0
      if (!current || !headings.length) return
      const top = reader.getBoundingClientRect().top
      let latest = headings[0]
      for (const h of headings) {
        if (h.getBoundingClientRect().top > top+22) break
        latest=h
      }
      if (reader.scrollTop+reader.clientHeight >= reader.scrollHeight-1 &&
          reader.scrollTop>0 && $(section)?.getBoundingClientRect().top >= top) return
      if (section===latest.id) return
      section = latest.id
      if ($('query').value) return
      nav.querySelector('[aria-current]')?.removeAttribute('aria-current')
      const link = nav.querySelector('a[href="#'+section+'"]')
      link?.setAttribute('aria-current','location')
      link?.scrollIntoView({block:'nearest'})
    })
  })
  nav.addEventListener('click',e => {
    const link = e.target.closest('a')
    if (current && link?.hash===location.hash) {
      open(link.hash.slice(1))
      navigation()
    }
  })
  function print() {
    const body = reader.firstElementChild.cloneNode(true)
    if (current) body.dataset.book = current.id
    for (const item of body.querySelectorAll('[id]')) item.removeAttribute('id')
    const page = $('print-pages')
    page.innerHTML = '<div class="folio">汇能智能档案　/　'+esc(heading.textContent)+'　·　内部资料</div>'
    page.append(body)
  }
  return {open, navigation, search, print}
}
