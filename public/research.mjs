const $ = (id) => document.getElementById(id)
const formatMoney = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const money = (value) => formatMoney.format(value)
const compact = (value) => value === 0 ? '€0' : `€${+(value / 1000).toFixed(1)}k`
const score = (value) => value.toFixed(3)
const chart = { left: 59, right: 565, top: 20, bottom: 221 }
const positions = ['GK', 'DEF', 'MID', 'FWD']
const namespace = 'http://www.w3.org/2000/svg'

function node(tag, content) {
  const element = document.createElement(tag)
  if (content !== undefined) element.textContent = content
  return element
}

function svg(tag, attributes = {}, content) {
  const element = document.createElementNS(namespace, tag)
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value)
  if (content !== undefined) element.textContent = content
  return element
}

function axes(svgElement, low, high, maximumWage, yLabel) {
  const x = (wage) => chart.left + wage / maximumWage * (chart.right - chart.left)
  const y = (value) => chart.bottom - (value - low) / (high - low) * (chart.bottom - chart.top)
  const grid = svg('g', { 'aria-hidden': 'true' })
  for (let index = 0; index <= 4; index++) {
    const fraction = index / 4
    const value = low + fraction * (high - low)
    const wage = maximumWage * fraction
    grid.append(
      svg('line', { x1: chart.left, x2: chart.right, y1: y(value), y2: y(value), class: 'axis' }),
      svg('text', { x: chart.left - 8, y: y(value) + 3, 'text-anchor': 'end', class: 'axis-label' }, value.toFixed(2)),
      svg('text', { x: x(wage), y: 239, 'text-anchor': 'middle', class: 'axis-label' }, compact(wage)),
    )
  }
  grid.append(
    svg('text', { x: 312, y: 262, 'text-anchor': 'middle', class: 'axis-label' }, 'Weekly wage'),
    svg('text', { x: 14, y: 120, transform: 'rotate(-90 14 120)', 'text-anchor': 'middle', class: 'axis-label' }, yLabel),
  )
  svgElement.replaceChildren(svgElement.querySelector('title'), grid)
  return { x, y }
}

async function readExport(name) {
  const response = await fetch(new URL(`./data/${name}.json`, import.meta.url))
  if (!response.ok) throw new Error(`Could not load ${name} (HTTP ${response.status})`)
  return response.json()
}

function renderFrontier(points, cap, optimum, max) {
  const target = $('frontier')
  const { x, y } = axes(target, 0, points.at(-1).vaep * 1.08, max, 'Summed VAEP/90')
  const [first, ...remaining] = points
  const path = [`M ${x(first.wage)} ${y(first.vaep)}`, ...remaining.map(point => `H ${x(point.wage)} V ${y(point.vaep)}`), `H ${x(max)}`].join(' ')
  target.append(
    svg('line', { x1: x(cap), x2: x(cap), y1: chart.top, y2: chart.bottom, class: 'guide' }),
    svg('path', { d: path, class: 'step' }),
    svg('circle', { cx: x(optimum.wage), cy: y(optimum.vaep), r: 5, class: 'point' }),
  )
  target.querySelector('title').textContent = `Exact wage frontier. At a cap of ${money(cap)}, the optimal XI costs ${money(optimum.wage)} and scores ${score(optimum.vaep)} summed VAEP per 90.`
}

function renderMarket(players, chosen, position) {
  const target = $('scatter')
  const min = Math.min(0, ...players.map(player => player.vaep))
  const max = Math.max(...players.map(player => player.vaep))
  const maxWage = Math.max(...players.map(player => player.weeklyWage))
  const { x, y } = axes(target, min, max * 1.07, maxWage, 'Player VAEP/90')
  const visible = players.filter(player => position === 'All' || player.position === position)
  const selected = new Set(chosen)
  for (const player of visible.sort((a, b) => Number(selected.has(a.id)) - Number(selected.has(b.id)))) {
    const inXi = selected.has(player.id)
    const dot = svg('circle', { cx: x(player.weeklyWage), cy: y(player.vaep), r: inXi ? 4.1 : 2.7, class: inXi ? 'market-point selected' : 'market-point' })
    dot.append(svg('title', {}, `${player.name} · ${player.position} · ${money(player.weeklyWage)} · ${score(player.vaep)} VAEP/90`))
    target.append(dot)
  }
  $('market-rows').replaceChildren(...visible.map(player => {
    const row = node('tr')
    const heading = node('th', player.name)
    heading.scope = 'row'
    const club = node('small', player.club)
    heading.append(club)
    row.append(heading, node('td', player.position), node('td', money(player.weeklyWage)),
      node('td', score(player.vaep)), node('td', selected.has(player.id) ? 'Selected' : '—'))
    return row
  }))
  const count = visible.filter(player => selected.has(player.id)).length
  $('market-summary').textContent = `${visible.length} players shown · ${count} selected in the optimal XI`
  target.querySelector('title').textContent = `${position === 'All' ? 'All positions' : position}. ${$('market-summary').textContent}. Weekly wage versus VAEP per 90.`
}

function renderXI(optimum, cap, players) {
  const entries = [['Summed VAEP/90', score(optimum.vaep)], ['Weekly wage', money(optimum.wage)], ['Cap headroom', money(cap - optimum.wage)]]
  $('totals').replaceChildren(...entries.map(([label, value]) => {
    const entry = node('div')
    entry.append(node('dt', label), node('dd', value))
    return entry
  }))
  const playersInXI = optimum.playerIds.map(id => players.get(id))
  playersInXI.sort((a, b) => positions.indexOf(a.position) - positions.indexOf(b.position) || b.vaep - a.vaep)
  $('xi-rows').replaceChildren(...playersInXI.map(player => {
    const row = node('tr')
    const heading = node('th')
    const marker = node('span', player.position)
    marker.className = 'position'
    heading.scope = 'row'
    heading.append(marker, document.createTextNode(player.name), node('small', player.club))
    row.dataset.playerId = player.id
    row.append(heading, node('td', money(player.weeklyWage)), node('td', score(player.vaep)))
    return row
  }))
}

function control(label, onClick) {
  const button = node('button', label)
  button.type = 'button'
  button.setAttribute('aria-pressed', 'false')
  button.addEventListener('click', onClick)
  return button
}

async function initialize() {
  const [players, points, metadata] = await Promise.all(['players', 'frontier', 'metadata'].map(readExport))
  const byId = new Map(players.map(player => [player.id, player]))
  const slider = $('cap')
  slider.min = points[0].wage
  slider.max = metadata.budget
  slider.step = 1
  slider.value = metadata.budget
  $('coverage').textContent = `${players.length} wage-matched players · ${points.length} attainable frontier points · exact 4–4–2`
  $('limitations').textContent = metadata.limitations
  $('source-link').href = `${metadata.sourceRepository}/blob/${metadata.sourceCommit}/${metadata.sourcePath}`
  let position = 'All'
  let optimum = points.at(-1)
  let nextPoint
  const nextButton = $('next-point')
  nextButton.addEventListener('click', () => {
    if (!nextPoint) return
    slider.value = nextPoint.wage
    updateBudget()
    if (nextButton.disabled) slider.focus()
  })
  const benchmarks = [
    [points[0].wage, 'Cheapest XI'],
    [points[Math.floor(points.length / 2)].wage, 'Middle frontier point'],
    [metadata.budget, 'Game cap'],
  ]
  const budgetButtons = benchmarks.map(([budget, label]) => {
    const button = control(label, () => { slider.value = budget; updateBudget() })
    $('presets').append(button)
    return [budget, button]
  })
  const filters = ['All', ...positions].map(label => {
    const button = control(label, () => { position = label; updateMarket() })
    $('positions').append(button)
    return [label, button]
  })
  function updateMarket() {
    for (const [label, button] of filters) button.setAttribute('aria-pressed', String(position === label))
    renderMarket(players, optimum.playerIds, position)
  }
  function updateBudget() {
    const cap = Number(slider.value)
    const index = points.findLastIndex(point => point.wage <= cap)
    optimum = points[index]
    nextPoint = points[index + 1]
    nextButton.disabled = !nextPoint
    $('next-step-copy').textContent = nextPoint
      ? 'The next step needs ' + money(nextPoint.wage - cap) + ' more cap and adds ' + score(nextPoint.vaep - optimum.vaep) + ' summed VAEP/90.'
      : 'You have reached the highest-scoring XI within the game cap.'
    $('cap-value').textContent = money(cap)
    slider.setAttribute('aria-valuetext', money(cap))
    for (const [budget, button] of budgetButtons) button.setAttribute('aria-pressed', String(cap === budget))
    renderFrontier(points, cap, optimum, metadata.budget)
    renderXI(optimum, cap, byId)
    updateMarket()
  }
  slider.addEventListener('input', updateBudget)
  updateBudget()
  $('analysis').hidden = false
  $('load-status').hidden = true
}

initialize().catch(() => {
  $('load-status').textContent = 'The historical exports could not load. Reload to retry.'
})
