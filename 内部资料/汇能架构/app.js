(() => {
  'use strict'
  const chapters = window.HNChapters
  const $ = id => document.getElementById(id)
  const esc = value => String(value ?? '').replace(/[<>&"']/g, c => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;'
  })[c])
  const kinds = { service: '服务', db: '数据库', user: '使用者', device: '设备', control: '管理', file: '文件' }
  const states = { live: '已实现', partial: '部分实现', plan: '规划中' }
  const state = item => Object.hasOwn(states, item.status) ? item.status : 'live'
  const badge = item => `<span class="state ${state(item)}">${states[state(item)]}</span>`
  const number = n => String(n).padStart(2, '0')
  const paths = {
    user: 'M7 7a5 5 0 1 0 10 0A5 5 0 1 0 7 7M3 22v-2a7 5 0 0 1 7-5h4a7 5 0 0 1 7 5v2',
    db: 'M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0v12a9 3.5 0 1 0 18 0V6M3 12a9 3.5 0 1 0 18 0',
    device: 'M5 5h14v14H5zM9 9h6v6H9zM8 2v3m8-3v3M8 19v3m8-3v3M2 8h3m-3 8h3m14-8h3m-3 8h3',
    service: 'M3 3h18v7H3zM3 14h18v7H3zM6 6.5h2M6 17.5h2M16 6.5h2M16 17.5h2',
    file: 'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6',
    control: 'M3 5h6m4 0h8M3 12h10m4 0h4M3 19h3m4 0h11M9 3h4v4H9zM13 10h4v4h-4zM6 17h4v4H6z',
    search: 'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M15 15l6 6',
    print: 'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM18 11h.5',
    previous: 'M20 12H4m6-6-6 6 6 6', next: 'M4 12h16m-6-6 6 6-6 6',
    menu: 'M3 5h18M3 12h18M3 19h18', close: 'M6 6l12 12M6 18 18 6',
    minus: 'M5 12h14', plus: 'M5 12h14M12 5v14', fit: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M8 8h8v8H8z',
    wide: 'M2 4v16M22 4v16M5 12h14M9 8l-4 4 4 4M15 8l4 4-4 4',
    focus: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M3 3l6 6m6 6 6 6M3 21l6-6m6-6 6-6'
  }
  const icon = key => `<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`
  document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)))

  // Route on a rectangular grid with several ports per face. Occupied cells are
  // obstacles. Long runs pay extra for turns, crossings and reusing busy tracks.
  const W = 224, H = 116, X = W + 128, Y = H + 96
  const coordinate = n => ({ x: X * n.col + X / 2, y: Y * n.row + Y / 2 })
  const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
  const box = (p, w, h) => ({ l:p.x - w/2, t:p.y - h/2, r:p.x + w/2, b:p.y + h/2 })
  const overlaps = (a, b, pad=0) => a.l < b.r + pad && a.r > b.l - pad && a.t < b.b + pad && a.b > b.t - pad
  const bounds = (a,b) => ({ l:Math.min(a.x,b.x), r:Math.max(a.x,b.x), t:Math.min(a.y,b.y), b:Math.max(a.y,b.y) })
  const sequence = (count, step, gap, slot) => Array.from({length: count + 1}, (_,i) => {
    const center = step*i
    const tracks = [center-gap, center, center+gap]
    if (i < count) tracks.push(center+step/2-slot, center+step/2, center+step/2+slot)
    return tracks
  }).flat()

  function router(nodes) {
    const xs = sequence(1 + Math.max(...nodes.map(n=>n.col)), X, 44, 56)
    const ys = sequence(1 + Math.max(...nodes.map(n=>n.row)), Y, 28, 32)
    const occupied = nodes.map(n=>box(coordinate(n), W+8, H+8))
    const cols = xs.length
    const grid = ys.flatMap(y => xs.map(x => occupied.some(r => x>r.l && x<r.r && y>r.t && y<r.b)
      ? null : {x, y, links:[], traffic:[0,0]}))
    for (const [i, a] of grid.entries()) if (a) {
      for (const [axis, j] of [i%cols ? i-1 : -1, i-cols].entries()) {
        const b = grid[j]
        if (!b) continue
        const cost = { value:distance(a,b) }
        a.links.push({ axis, to:j, cost })
        b.links.push({ axis, to:i, cost })
      }
    }
    const ports = new Map(nodes.map(n => {
      const {x,y} = coordinate(n), list = []
      for (const sign of [-1,1]) {
        for (const dy of [0,-32,32]) list.push({ x:x+sign*W/2, y:y+dy, dx:20*sign, dy:0, axis:0, cost:dy ? 30 : 20 })
        for (const dx of [0,-56,56]) list.push({ x:x+dx, y:y+sign*H/2, dx:0, dy:20*sign, axis:1, cost:dx ? 30 : 20 })
      }
      for (const p of list) p.index = ys.indexOf(p.y+p.dy)*cols + xs.indexOf(p.x+p.dx)
      return [n.id, list]
    }))
    return edge => {
      const starts=ports.get(edge.from), ends=ports.get(edge.to)
      const costs = new Float64Array(grid.length*2).fill(Infinity)
      const previous = new Int32Array(costs.length).fill(-1)
      // Queue relaxation keeps both arrival axes at every bend.
      const queue = [], queued = new Uint8Array(costs.length)
      function visit(state, cost, prev) {
        if (cost >= costs[state]) return
        costs[state] = cost
        previous[state] = prev
        if (!queued[state]) { queue.push(state); queued[state]=1 }
      }
      starts.forEach((p,i) => visit(p.index*2+p.axis, p.cost, -1-i))
      for (const state of queue) {
        queued[state] = 0
        const current = grid[state>>1]
        for (const move of current.links) {
          const turn = move.axis !== (state&1) ? 32 : 0
          visit(move.to*2+move.axis, costs[state]+move.cost.value+turn+current.traffic[1-move.axis]*50, state)
        }
      }
      let total=Infinity, end, state
      for (const p of ends) for (const axis of [0,1]) {
        const i=p.index*2+axis, cost=costs[i]+p.cost+(axis===p.axis ? 0 : 32)
        if (cost < total) { total=cost; state=i; end=p }
      }
      const path = [end]
      while (state >= 0) {
        const point = grid[state>>1], prev = previous[state]
        point.traffic[state&1]++
        if (prev >= 0) point.links.find(l => l.to===(prev>>1)).cost.value += 320
        path.push(point)
        state=prev
      }
      const start=starts[-1-state]
      start.cost+=460
      end.cost+=460
      path.push(start)
      return path.reverse().filter((p,i,all) => !i || i===all.length-1 ||
        !((p.x===all[i-1].x && p.x===all[i+1].x) || (p.y===all[i-1].y && p.y===all[i+1].y)))
    }
  }

  function layout(chapter) {
    const nodes = chapter.nodes.map(n=>({ ...n, ...coordinate(n) }))
    const lookup = new Map(nodes.map(n=>[n.id,n]))
    const routes = chapter.edges.map((edge, index) => ({ ...edge, index, a:lookup.get(edge.from), b:lookup.get(edge.to) }))
    const sorted = [...routes].sort((a,b)=>distance(a.a,a.b)-distance(b.a,b.b))
    const connect = router(nodes)
    const segments = []
    for (const edge of sorted) {
      edge.points=connect(edge)
      edge.segments=edge.points.slice(1).map((p,i) => ({ edge, start:edge.points[i], end:p, ...bounds(edge.points[i],p) }))
      segments.push(...edge.segments)
    }
    const obstacles=nodes.map(p=>box(p,W,H))
    const captions=[]
    for (const edge of sorted) {
      const width=Math.max(34, [...edge.label].reduce((n,c)=>n+(c.charCodeAt(0)>255 ? 13 : 8), 0)+14)
      const height=24
      let score=Infinity
      for (const s of edge.segments) {
        const horizontal=s.t===s.b
        for (const fraction of [.5,.4,.6,.3,.7,.2,.8,.1,.9]) {
          const center={ x:s.l+(s.r-s.l)*fraction, y:s.t+(s.b-s.t)*fraction }
          const rect=box(center,width,height)
          const spare=distance(s.start,s.end)*Math.min(fraction,1-fraction)-(horizontal ? width : height)/2
          const rank=Math.abs(.5-fraction)*80+(spare<8 ? (8-spare)*6 : 0)
            + segments.filter(other=>other!==s && overlaps(other,rect,4)).length*250
            + captions.filter(other=>overlaps(other,rect,6)).length*2000
            + obstacles.filter(other=>overlaps(other,rect,4)).length*4000
          if (rank<score) {
            edge.labelBox={ ...center, width, height, ...rect }
            score=rank
          }
        }
      }
      captions.push(edge.labelBox)
    }
    const all=[...obstacles,...segments,...captions]
    const x=Math.min(...all.map(r=>r.l))-24, y=Math.min(...all.map(r=>r.t))-24
    return { nodes, routes, lookup, x, y, w:Math.max(...all.map(r=>r.r))-x+24, h:Math.max(...all.map(r=>r.b))-y+24 }
  }
  const maps = new Map()
  function graph(chapter) {
    if (!maps.has(chapter)) maps.set(chapter,layout(chapter))
    return maps.get(chapter)
  }
  const meter = document.createElement('canvas').getContext('2d')
  function lines(text, size) {
    meter.font = `${size}px "Segoe UI","Microsoft YaHei UI",sans-serif`
    const result=['']
    for (const ch of text || '') {
      if (meter.measureText(result.at(-1)+ch).width > W-30) result.push('')
      result[result.length-1] += ch
    }
    return result
  }
  const route = (chapter, type, id) => '#' + encodeURIComponent(chapter.id) +
    (type ? '/' + type + '/' + encodeURIComponent(id) : '')
  const edgeTitle = e => e.a.title + ' → ' + e.b.title
  function artwork(chapter) {
    const g=graph(chapter)
    const wires=[], labels=[]
    for (const e of g.routes) {
      const name = esc(edgeTitle(e)+' · '+e.label)
      const d='M'+e.points.map(p=>p.x+' '+p.y).join('L')
      const last=e.points.at(-1), prev=e.points.at(-2)
      const angle=Math.atan2(last.y-prev.y,last.x-prev.x)*180/Math.PI
      const b=e.labelBox
      wires.push(`<g class="connector ${state(e)}" data-edge="${e.index}">
        <path class="separate" d="${d}"/><path class="line" d="${d}"/>
        <path class="tip" transform="translate(${last.x} ${last.y})rotate(${angle})" d="M0 0 -10 -5 -10 5Z"/>
        <a tabindex="-1" aria-label="${name}" href="${route(chapter,'edge',e.index)}"><title>${name}</title><path class="hit" d="${d}"/></a></g>`)
      labels.push(`<a class="caption ${state(e)}" data-edge="${e.index}" transform="translate(${b.x} ${b.y})"
        href="${route(chapter,'edge',e.index)}" aria-label="${name}"><title>${name}</title>
        <rect x="${-b.width/2}" y="-12" width="${b.width}" height="24"/><text text-anchor="middle" y="4.5">${esc(e.label)}</text></a>`)
    }
    const nodes=g.nodes.map(n=>{
      const kind=kinds[n.kind] ? n.kind : 'service'
      const sub=lines(n.sub,13)
      const size=lines(n.title,18).length===1 ? 18 : 16
      return `<a href="${route(chapter,'node',n.id)}" data-node="${esc(n.id)}" class="box ${state(n)}"
        aria-label="${esc(n.title)}，${states[state(n)]}" transform="translate(${n.x-W/2} ${n.y-H/2})">
        <title>${esc(n.title)} · ${esc(n.sub)}</title>
        <rect class="shell" width="${W}" height="${H}"/>
        <path class="glyph" d="${paths[kind]}" transform="translate(15 11)scale(.8)"/>
        <text x="42" y="25" class="kind">${kinds[kind]}</text>
        <text x="${W-16}" y="25" text-anchor="end" class="status">${states[state(n)]}</text>
        <text class="name" x="16" y="57" font-size="${size}">${esc(n.title)}</text>
        ${sub.map((line,i)=>`<text x="16" y="${82+i*18}" class="sub">${esc(line)}</text>`).join('')}
      </a>`
    })
    return `<svg class="diagram" xmlns="http://www.w3.org/2000/svg" viewBox="${g.x} ${g.y} ${g.w} ${g.h}" aria-label="${esc(chapter.title)}">
      ${wires.join('')}${labels.join('')}${nodes.join('')}</svg>`
  }

  const paper=$('paper'), viewport=$('viewport'), inspector=$('inspector'), query=$('query')
  let current, selected, zoom='width', scale=1, printMode='chapter'
  const small=matchMedia('(max-width: 880px)')
  function resize(keep=false, toSelection=false) {
    if (!current) return
    const g=graph(current), w=viewport.clientWidth, h=viewport.clientHeight
    const x=(viewport.scrollLeft+w/2)/scale, y=(viewport.scrollTop+h/2)/scale
    scale=zoom==='fit' ? Math.min(w/g.w,h/g.h,1.5)
      : zoom==='width' ? Math.max(.7,Math.min(w/g.w,1.35)) : zoom
    paper.style.width= Math.round(g.w*scale)+'px'
    paper.style.height= Math.round(g.h*scale)+'px'
    $('ratio').textContent=Math.round(scale*100)+'%'
    $('fit').classList.toggle('active',zoom==='fit')
    $('wide').classList.toggle('active',zoom==='width')
    if (keep) viewport.scrollTo(x*scale-w/2,y*scale-h/2)
    if (toSelection && selected) {
      const p=selected.labelBox || selected
      viewport.scrollTo((p.x-g.x)*scale-w/2,(p.y-g.y)*scale-h/2)
    }
  }
  const zoomBy = n => { zoom=Math.max(.25,Math.min(2.8,n)); resize(true) }
  $('plus').onclick=()=>zoomBy(scale*1.2)
  $('minus').onclick=()=>zoomBy(scale/1.2)
  $('ratio').onclick=()=>zoomBy(1)
  $('fit').onclick=()=>{ zoom='fit'; resize() }
  $('wide').onclick=()=>{ zoom='width'; resize() }
  $('focus').onclick=()=>{
    const on=document.body.classList.toggle('focus')
    $('focus').setAttribute('aria-pressed',String(on))
    resize(false,true)
  }
  new ResizeObserver(()=>resize()).observe(viewport)
  let drag
  viewport.addEventListener('pointerdown',e=>{
    if (e.target.closest('a') || e.pointerType!=='mouse' || e.button!==0) return
    viewport.setPointerCapture(e.pointerId)
    drag=[e.clientX+viewport.scrollLeft,e.clientY+viewport.scrollTop]
  })
  viewport.addEventListener('pointermove',e=>{
    if (drag) viewport.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)
  })
  viewport.addEventListener('lostpointercapture',()=>{ drag=null })
  viewport.addEventListener('wheel',e=>{
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault()
      zoomBy(e.deltaY>0 ? scale/1.1 : scale*1.1)
    }
  },{passive:false})

  function drawer(open) {
    $('rail').classList.toggle('open',open)
    $('shade').hidden=!open || !small.matches
    $('menu').setAttribute('aria-expanded',String(open))
  }
  $('menu').onclick=()=>drawer(!$('rail').classList.contains('open'))
  $('shade').onclick=()=>drawer(false)
  small.addEventListener('change',()=>drawer(false))
  const archive = window.HNArchive({ $, esc, icon, number, chapters, drawer })
  function navigation() {
    const terms=query.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const match=(...parts)=>terms.every(term=>parts.join(' ').toLowerCase().includes(term))
    if (!terms.length && archive.navigation()) return
    const results=[]
    chapters.forEach((chapter,i)=>{
      if (!terms.length || match(chapter.title,chapter.subtitle)) results.push(
        `<a href="${route(chapter)}" ${chapter===current?'aria-current="page"':''}>
          <span class="seq">${number(i+1)}</span><span>${esc(chapter.title)}</span><i class="${state(chapter)}"></i></a>`)
      if (!terms.length) return
      const result=(url,text,kind)=>results.push(`<a class="result" href="${url}">
        ${icon(kind)}<span>${esc(text)}<small>${number(i+1)} · ${esc(chapter.title)}</small></span></a>`)
      for(const n of chapter.nodes) if(match(n.title,n.sub,n.id,n.detail,...(n.facts||[]).flat())) {
        result(route(chapter,'node',n.id),n.title,n.kind)
      }
      chapter.edges.forEach((e,index)=>{
        if (match(e.label,e.detail)) result(route(chapter,'edge',index),e.label,'next')
      })
    })
    if (terms.length) results.push(...archive.search(match, terms))
    $('rail-title').textContent=terms.length ? '查找结果 · '+results.length : '章节目录 · '+number(chapters.length)
    $('chapters').innerHTML=results.join('') || '<p>没有匹配的内容</p>'
    $('chapters').scrollTop=0
  }
  query.oninput=navigation
  query.onkeydown=e=>{
    if (e.key==='Enter') $('chapters').querySelector('a')?.click()
  }
  function highlight(node,edge) {
    if (!current) return
    const g=graph(current)
    const adjacent=new Set(), related=new Set()
    if (node) related.add(node)
    for (const e of g.routes) if (e.index===edge || (node && [e.from,e.to].includes(node))) {
      adjacent.add(e.index)
      related.add(e.from)
      related.add(e.to)
    }
    for(const el of paper.querySelectorAll('[data-edge]')) {
      const yes=adjacent.has(Number(el.dataset.edge))
      el.classList.toggle('hot',yes)
      el.classList.toggle('faint',!!(node||edge!==undefined) && !yes)
    }
    for(const el of paper.querySelectorAll('[data-node]')) {
      el.classList.toggle('chosen',el.dataset.node===node)
      el.classList.toggle('related',related.has(el.dataset.node))
    }
  }
  const facts = n => (n.facts || []).map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')
  function detail(node,edge) {
    selected=node || edge
    inspector.hidden=!selected
    highlight(node?.id,edge?.index)
    if (!selected) return
    const related=graph(current).routes.filter(e=>e.from===node?.id || e.to===node?.id)
    const data=facts(selected)
    $('details').innerHTML=`<div class="meta">${node ? kinds[node.kind] : '交互关系'} ${badge(selected)}</div>
      <h2>${esc(node ? node.title : edge.label)}</h2>
      ${edge ? `<div class="endpoints"><a href="${route(current,'node',edge.from)}">${esc(edge.a.title)}</a>
        ${icon('next')}<a href="${route(current,'node',edge.to)}">${esc(edge.b.title)}</a></div>` : ''}
      <p>${esc(selected.detail)}</p>${data ? '<dl>'+data+'</dl>' : ''}
      ${related.length ? `<h3>关联路径 · ${related.length}</h3>` + related.map(e=>
        `<a href="${route(current,'edge',e.index)}" class="related-link ${state(e)}">${icon(e.from===node.id?'next':'previous')}
          <span>${esc(e.from===node.id ? e.b.title : e.a.title)}</span><small>${esc(e.label)}</small></a>`).join('') : ''}`
    $('details').scrollTop=0
  }
  function notes(chapter) {
    return (chapter.notes||[]).map((note,i)=>`<p><b>${number(i+1)}</b>${esc(note)}</p>`).join('')
  }
  function show() {
    let id,type,item
    try { [id,type,item]=location.hash.slice(1).split('/').map(decodeURIComponent) } catch {}
    if (!id && location.pathname.endsWith('/archives.html')) id='archive'
    if (archive.open(id,type)) {
      current=selected=undefined
      navigation()
      return
    }
    const chapter=chapters.find(c=>c.id===id) || chapters[0]
    if (!chapter) {
      $('title').textContent='章节数据未加载'
      $('subtitle').textContent='请检查同一目录内的手册数据文件。'
      return
    }
    drawer(false)
    if (current!==chapter) {
      current=chapter
      const i=chapters.indexOf(chapter)
      document.title=chapter.title+' · 系统架构手册 · 汇能智能档案'
      $('context').innerHTML=`第 ${number(i+1)} 章 ${badge(chapter)}<span>${chapter.nodes.length} 个节点 · ${chapter.edges.length} 条关系</span>`
      $('title').textContent=chapter.title
      $('subtitle').textContent=chapter.subtitle
      $('prev').disabled=!i
      $('next').disabled=i===chapters.length-1
      $('prev').onclick=()=>location.hash=route(chapters[i-1])
      $('next').onclick=()=>location.hash=route(chapters[i+1])
      $('notes').innerHTML=notes(chapter)
      $('notes').hidden=!chapter.notes?.length
      paper.innerHTML=artwork(chapter)
      navigation()
      const active=$('chapters').querySelector('[aria-current]')
      active?.scrollIntoView({block:'nearest'})
      viewport.scrollTo(0,0)
      zoom='width'
    }
    const g=graph(chapter)
    detail(type==='node' && g.lookup.get(item), type==='edge' && g.routes.find(e=>String(e.index)===item))
    resize(false,true)
  }
  paper.addEventListener('pointerover',e=>{
    const el=e.target.closest('[data-node], [data-edge]')
    if (el) highlight(el.dataset.node,el.dataset.edge===undefined ? undefined : Number(el.dataset.edge))
  })
  paper.addEventListener('pointerout',e=>{
    if (!e.relatedTarget?.closest?.('[data-node], [data-edge]')) highlight(selected?.id,selected?.index)
  })
  $('close').onclick=()=>location.hash=route(current)
  window.addEventListener('hashchange',show)
  document.addEventListener('keydown',e=>{
    if ((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k') {
      e.preventDefault()
      if (document.body.classList.contains('focus')) $('focus').click()
      drawer(small.matches)
      query.focus()
      query.select()
    }
    if (e.key==='Escape') {
      if (!$('print-options').hidden) printMenu(false)
      else if (!$('shade').hidden) drawer(false)
      else if (query===document.activeElement && query.value) { query.value=''; navigation() }
      else if (selected) $('close').click()
      else if (document.body.classList.contains('focus')) $('focus').click()
    }
  })
  function printMenu(on) {
    $('print-options').hidden=!on
    $('print').setAttribute('aria-expanded',String(on))
  }
  $('print').onclick=()=>current ? printMenu($('print-options').hidden) : window.print()
  document.addEventListener('click',e=>{
    if (!e.target.closest('#print')) printMenu(false)
    if(e.target.closest('#chapters a, .brand, .library-back, #reading a')) {
      drawer(false)
      if (query.value) { query.value=''; navigation() }
    }
    const action=e.target.closest('[data-print]')
    if (action) { printMode=action.dataset.print; window.print() }
  })
  window.addEventListener('beforeprint',()=>{
    if (!current) return archive.print()
    if (document.body.dataset.print) printMode=document.body.dataset.print
    $('print-pages').innerHTML=(printMode==='all' ? chapters : [current]).map(c=>{
      const title=`<div class="folio">汇能智能档案　/　系统架构手册　·　内部资料　　${number(chapters.indexOf(c)+1)}　${esc(c.title)}</div>`
      const list=printMode==='diagram' ? '' : `<section class="appendix">${title}
        <h2>节点说明 · ${number(c.nodes.length)}</h2><div class="columns ${c.nodes.length>10?'dense':''}">
        ${c.nodes.map(n=>`<article><h3>${esc(n.title)} ${badge(n)}</h3><p>${esc(n.detail)}</p><dl>${facts(n)}</dl></article>`).join('')}
      </div></section>
      <section class="appendix">${title}<h2>交互关系 · ${number(c.edges.length)}</h2><div class="columns ${c.edges.length>14?'dense':''}">
        ${graph(c).routes.map(e=>`<article><h3>${esc(e.label)} ${badge(e)}</h3>
          <b>${esc(edgeTitle(e))}</b><p>${esc(e.detail)}</p></article>`).join('')}
      </div></section>`
      return `<section class="sheet">${title}<h1>${esc(c.title)} ${badge(c)}</h1><p>${esc(c.subtitle)}</p>
        ${artwork(c)}<div class="notes">${notes(c)}</div></section>${list}`
    }).join('')
  })
  window.addEventListener('afterprint',()=>{
    $('print-pages').replaceChildren()
    printMode='chapter'
  })
  show()
})()
