import { BUDGET, frontier, frontierAt, frontierGap, money, totals, type Squad } from '../lib/engine'
type Rival = { id: string; data: Squad }
export function FrontierChart({ ids, rivals, userId }: { ids: string[]; rivals: Rival[]; userId: string | null }) {
  const t = totals(ids), maxY = Math.max(...frontier.map(p => p.vaep)) * 1.12
  const x = (w: number) => 64 + w / BUDGET * 620
  const y = (v: number) => 286 - v / maxY * 232
  let curve = `M ${x(frontier[0].wage)} ${y(frontier[0].vaep)}`
  for (const p of frontier.slice(1)) curve += ` H ${x(p.wage)} V ${y(p.vaep)}`
  curve += ` H ${x(BUDGET)}`
  const gap = frontierGap(ids), benchmark = frontierAt(t.wage)
  const capBenchmark = frontier[frontier.length - 1]
  const capGap = gap === null ? null : Math.max(0, capBenchmark.vaep - t.vaep)
  return <section className="panel chart-panel" aria-labelledby="frontier-title">
    <div className="panel-head"><div><span className="eyebrow">THE EFFICIENCY TEST · 2015/16</span><h2 id="frontier-title">Live frontier</h2></div><span className="chip">Exact 4–4–2 frontier</span></div>
    <div className="chart-legend"><span><i className="legend-line"/> Best feasible XI</span><span><i className="legend-dot own"/> Your squad</span><span><i className="legend-dot rival"/> Room squads</span></div>
    <svg viewBox="0 0 730 338" role="img" aria-label={`Efficient frontier for 2015/16. Your ${t.size}/11 ${t.size === 11 ? 'complete' : 'incomplete'} squad: ${money(t.wage)} weekly, ${t.vaep.toFixed(3)} summed VAEP per 90.`} data-testid="frontier-chart">
      {[0,1,2,3,4].map(i => { const value = i * maxY / 4; return <g key={i}><line x1="64" x2="684" y1={y(value)} y2={y(value)} className="grid-line"/><text x="53" y={y(value)+4} textAnchor="end" className="chart-tick">{value.toFixed(1)}</text></g> })}
      {[0,1,2,3].map(i => <text key={i} x={x(i*BUDGET/3)} y="309" textAnchor="middle" className="chart-tick">€{i*BUDGET/3000}k</text>)}
      <text x="374" y="332" textAnchor="middle" className="axis-title">WEEKLY WAGE · EUR</text><text x="16" y="169" transform="rotate(-90 16 169)" textAnchor="middle" className="axis-title">SUMMED VAEP / 90</text>
      <path d={`${curve} L ${x(BUDGET)} 286 L ${x(frontier[0].wage)} 286 Z`} fill="url(#frontier-fill)"/>
      <defs><linearGradient id="frontier-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1c7053" stopOpacity=".16"/><stop offset="100%" stopColor="#1c7053" stopOpacity="0"/></linearGradient></defs>
      <path d={curve} fill="none" stroke="#24684f" strokeWidth="2.5"/>
      {rivals.filter(r => r.data.userId !== userId).map(r => { const s=totals(r.data.playerIds); return <circle key={r.id} cx={x(s.wage)} cy={y(s.vaep)} r="5" fill="#a6ac9d" stroke="#fffdf6" strokeWidth="2"><title>{r.data.label}: {s.size}/11, {money(s.wage)}, {s.vaep.toFixed(3)} VAEP/90</title></circle> })}
      {gap !== null && benchmark && <line x1={x(t.wage)} x2={x(t.wage)} y1={y(t.vaep)} y2={y(benchmark.vaep)} stroke="#8a5d18" strokeDasharray="4 4" strokeWidth="2"/>}
      <circle cx={x(t.wage)} cy={y(t.vaep)} r="11" fill="#e5bd72" opacity=".35"/>
      <circle data-testid="squad-point" data-wage={t.wage} data-vaep={t.vaep} cx={x(t.wage)} cy={y(t.vaep)} r="6" fill="#e5bd72" stroke="#102d27" strokeWidth="2"><title>Your {t.size}/11 squad: {money(t.wage)} · {t.vaep.toFixed(3)} VAEP/90</title></circle>
    </svg>
    <div className="frontier-insight"><span className="insight-icon">↗</span><div><strong>{gap === null ? 'Build your XI to measure the gap.' : gap < 0.00001 ? 'You have reached the frontier at this spend.' : `${gap.toFixed(3)} VAEP/90 left on the table.`}</strong><p>{gap === null ? 'Your point moves with every pick. A fair frontier gap requires all eleven players.' : `The best XI costing no more than your ${money(t.wage)} earns ${benchmark!.vaep.toFixed(3)}. The gap compares squads at your current spend.`}</p></div></div>
    <dl className="frontier-gaps">
      <div><dt>Gap at current spend</dt><dd>{gap === null ? 'Complete your XI' : gap.toFixed(3)}</dd></div>
      <div><dt>Gap at {money(BUDGET)} cap</dt><dd>{capGap === null ? 'Complete your XI' : capGap.toFixed(3)}</dd></div>
    </dl>
    <a className="lab-link" href="/research.html">Explore the exact steps in Frontier Lab ↗</a>
    <p className="fine-print">Exact Pareto dynamic programming · steps are attainable XIs, not interpolated promises · wage-matched historical pool only.</p>
  </section>
}
