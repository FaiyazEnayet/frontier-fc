import { POSITIONS, QUOTA, playerById, totals, type Position } from '../lib/engine'
function Shirt({ keeper=false }: { keeper?: boolean }) { return <svg viewBox="0 0 44 44" aria-hidden="true" className={keeper ? 'shirt keeper' : 'shirt'}><path d="M14 5 4 10 1 21l9 3 3-7v22h18V17l3 7 9-3-3-11-10-5c-1 7-15 7-16 0Z"/><path d="M19 13h6v15h-6z" className="shirt-stripe"/></svg> }
export function Pitch({ ids, locked, onRemove, editable=true }: { ids:string[]; locked:boolean; onRemove:(id:string)=>void; editable?:boolean }) {
  const groups = [...POSITIONS].reverse()
  return <div className="pitch" aria-label="4–4–2 squad pitch">
    <div className="pitch-lines" aria-hidden="true"><div className="halfway"/><div className="center-circle"/><div className="penalty top"/><div className="penalty bottom"/><div className="goal top"/><div className="goal bottom"/></div>
    {groups.map(position => { const selected=ids.map(playerById).filter(p=>p?.position===position); return <div className="pitch-row" key={position}>
      {Array.from({length:QUOTA[position as Position]},(_,i)=>{const p=selected[i];return <button key={p?.id ?? `${position}-${i}`} type="button" className={`pitch-player ${p ? 'filled' : 'vacant'}`} onClick={()=>p&&onRemove(p.id)} disabled={!p || locked || !editable} aria-label={p ? `Remove ${p.name}` : `Empty ${position} slot`}>
        {p ? <><Shirt keeper={position==='GK'}/><span className="player-tag" title={p.name}>{p.name.split(' ').slice(-1).join(' ')}</span><span className="pitch-value">{p.vaep.toFixed(3)}</span>{editable&&!locked&&<span className="remove-dot" aria-hidden="true">×</span>}</> : <><span className="empty-shirt">+</span><span className="slot-label">{position}</span></>}
      </button>})}
    </div>})}
    <div className="pitch-caption"><span>4-4-2</span><span>{totals(ids).size} / 11 SELECTED</span></div>
  </div>
}
