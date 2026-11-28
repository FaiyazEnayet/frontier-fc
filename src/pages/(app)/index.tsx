import { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth, useAuthUser, useMutations, useQuery, usePresenceRoom, signOut } from 'deepspace'
import { SCOPE_ID } from '../../constants'
import { BUDGET, ROOM_ID, POSITIONS, QUOTA, meta, players, playerById, totals, cheapestCompletion, validate, pickError, money, type Position, type Squad } from '../../lib/engine'
import { FrontierChart } from '../../components/FrontierChart'
import { Pitch } from '../../components/Pitch'

function Online() {
  const { peers, connected } = usePresenceRoom(`${SCOPE_ID}:${ROOM_ID}`)
  const unique = [...new Map(peers.filter(p=>!p.userId.startsWith('anon-')).map(p=>[p.userId,p])).values()]
  return <div className="presence" title={unique.length ? unique.map(p=>p.userName).join(', ') : 'You are the first manager here'}><span className={`status-dot ${connected?'online':''}`}/>{connected ? `${unique.length+1} online` : 'Connecting presence…'}{unique.slice(0,3).map(p=><span className="mini-avatar" key={p.userId} title={p.userName}>{p.userName.slice(0,1).toUpperCase()}</span>)}</div>
}
export default function DraftRoom() {
  const { isSignedIn, userId } = useAuth()
  const { user } = useAuthUser()
  const { records, status, error: roomError } = useQuery<Squad>('squads')
  const { records: rooms } = useQuery<{ key:string; title:string }>('rooms')
  const { ready, putConfirmed } = useMutations<Squad>('squads')
  const mine = records.find(r=>r.data.userId===userId && r.data.roomId===ROOM_ID)
  const savedIds = mine?.data.playerIds ?? []
  const [pendingIds,setPendingIds] = useState<string[]|null>(null)
  const [busy,setBusy] = useState(false)
  const busyRef = useRef(false)
  const [message,setMessage] = useState('')
  const [search,setSearch] = useState('')
  const [position,setPosition] = useState<Position|'ALL'>('ALL')
  const [club,setClub] = useState('ALL')
  const [sort,setSort] = useState('vaep')
  const [affordable,setAffordable] = useState(false)
  const [inspect,setInspect] = useState<string|null>(null)
  const ids = pendingIds ?? savedIds
  const locked = !!mine?.data.locked
  const t = totals(ids)
  const completionWage = cheapestCompletion(ids)
  const needsChange = ids.length < 11 && completionWage > BUDGET
  const clubs = [...new Set(players.map(p=>p.club))].sort()
  // Pending picks render instantly; only server broadcasts become saved state.
  useEffect(()=>{setPendingIds(null);setMessage('');setInspect(null)},[userId])
  useEffect(()=>{
    const focusSearch=(event:KeyboardEvent)=>{
      if(event.key==='/' && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement) && !(event.target instanceof HTMLSelectElement)) {
        event.preventDefault();document.querySelector<HTMLInputElement>('[aria-label="Search players"]')?.focus()
      }
    }
    window.addEventListener('keydown',focusSearch)
    return()=>window.removeEventListener('keydown',focusSearch)
  },[])
  const ranked = records.filter(r=>r.data.roomId===ROOM_ID && !validate(r.data.playerIds,!!r.data.locked) && r.data.playerIds.length>0)
    .map(r=>({id:r.recordId,data:{...r.data,label:r.data.label?.trim()||"Manager"},total:totals(r.data.playerIds)}))
    .sort((a,b)=>b.total.vaep-a.total.vaep || a.total.wage-b.total.wage || a.id.localeCompare(b.id))
  const viewed = ranked.find(r=>r.id===inspect)
  const myRank = ranked.findIndex(r=>r.data.userId===userId)+1
  const available = useMemo(()=>players.filter(p =>
    (position==='ALL'||p.position===position) && (club==='ALL'||p.club===club) &&
    `${p.name} ${p.club}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()) &&
    (!affordable || (!ids.includes(p.id) && !pickError(ids,p.id,false)))
  ).sort((a,b)=>sort==='wage'?a.weeklyWage-b.weeklyWage:sort==='value'?b.vaep/Math.max(b.weeklyWage,1)-a.vaep/Math.max(a.weeklyWage,1):b.vaep-a.vaep),[position,club,search,sort,affordable,ids])
  const upgrade = useMemo(()=> {
    if(ids.length!==11) return null
    let best: {out:string; into:string; gain:number}|null=null
    for(const oldId of ids) for(const p of players) {
      const old = playerById(oldId)!
      if(p.position!==old.position || ids.includes(p.id)) continue
      const gain=p.vaep-old.vaep
      if(gain>0.00001 && t.wage-old.weeklyWage+p.weeklyWage<=BUDGET && (!best || gain>best.gain)) best={out:oldId,into:p.id,gain}
    }
    return best
  },[ids,t.wage])
  async function save(next:string[], nextLocked=locked, successMessage?:string) {
    if(busyRef.current) return
    if(!isSignedIn || !userId) {setMessage('Sign in with GitHub to draft and join the leaderboard.');return}
    if(!ready || status!=='ready') {setMessage('The room is reconnecting. Wait for Live sync before picking.');return}
    const invalid=validate(next,nextLocked)
    if(invalid) {setMessage(invalid);return}
    busyRef.current=true;setBusy(true);setMessage('');setPendingIds(next)
    try {
      await putConfirmed(mine?.recordId ?? `squad-${userId}`,{userId,roomId:ROOM_ID,playerIds:next,locked:nextLocked,label:(user?.fullName??'Manager').slice(0,48)})
      setMessage(successMessage ?? (nextLocked ? 'XI locked. Your score is on the board.' : locked ? 'Squad unlocked. You can edit again.' : 'Pick saved to the shared room.'))
    } catch(cause) {setMessage(`Not saved: ${cause instanceof Error?cause.message:String(cause)}`)}
    finally {setPendingIds(null);setBusy(false);busyRef.current=false}
  }
  function pick(id:string) {
    if(!isSignedIn) {setMessage('Sign in with GitHub to draft and join the leaderboard.');return}
    const invalid=pickError(ids,id,locked)
    if(invalid) {setMessage(invalid);return}
    void save([...ids,id])
  }
  function remove(id:string) { if(locked){setMessage('Unlock your squad before editing.');return} void save(ids.filter(x=>x!==id)) }
  function clear() { if(locked){setMessage('Unlock your squad before editing.');return} void save([]) }
  return <>
    <header className="site-header"><a href="/" className="wordmark"><span className="crest" aria-hidden="true">F<span>↗</span></span><span>FRONTIER<span className="wordmark-fc">FC</span></span></a><nav aria-label="Main navigation"><a href="#draft" className="nav-active">Draft room</a><a href="#frontier-title">The frontier</a><a href="#leaderboard">Leaderboard</a><a href="/research.html">Frontier Lab</a></nav><div className="header-account">{isSignedIn?<><Online/><button className="text-button" onClick={async()=>{await signOut();window.location.assign('/')}}>Sign out</button></>:<a className="button sign-in" href="/api/auth/social-redirect?provider=github">Sign in with GitHub <span>↗</span></a>}</div></header>
    <main className="page-shell">
      <div className="season-strip"><span className="season-pill">2015/16 ARCHIVE</span><p>{meta.attribution}</p><span className="archive-note">Historical players. Modern wage proxies.</span></div>
      <section className="hero"><div><div className="eyebrow"><span className="tiny-cross">+</span> THE BEAUTIFUL GAME. THE HARD CHOICES.</div><h1>Build a team.<br/>Prove its <em>worth.</em></h1><p>Eleven players. One wage cap. A room full of rivals.<br className="desktop-break"/> How close can you get to the best possible XI?</p></div><aside className="hero-note"><span className="note-number">4<span>-</span>4<span>-</span>2</span><span className="eyebrow">YOUR FORMATION. YOUR CALL.</span><p>Spend wisely, find overlooked value,<br/>and put your football instincts to the test.</p><a href="#draft">Take your seat <span>↓</span></a></aside></section>
      <section className="scorebar" aria-label="Your squad totals" aria-live="polite"><div><span>PREDICTED VALUE</span><strong data-testid="total-vaep">{t.vaep.toFixed(3)}<small>VAEP/90</small></strong></div><div><span>WEEKLY WAGE</span><strong data-testid="total-wage">{money(t.wage)}</strong></div><div><span>WAGE REMAINING</span><strong className="lime" data-testid="remaining-wage">{money(t.remaining)}</strong><div className="budget-track"><i style={{width:`${Math.min(100,t.wage/BUDGET*100)}%`}}/></div></div><div><span>THE RULES</span><strong className="budget-cap">{money(BUDGET)}<small>/week cap</small></strong><p>1 GK · 4 DEF · 4 MID · 2 FWD</p></div></section>
      <div className="draft-grid" id="draft">
        <section className="panel market-panel" aria-labelledby="market-title"><div className="panel-head"><div><span className="eyebrow">THE PLAYER MARKET · 2015/16</span><h2 id="market-title">Find your edge.</h2></div><span className="count-pill">{players.length} players</span></div>
          <div className="search-wrap"><span aria-hidden="true">⌕</span><input aria-label="Search players" placeholder="Search player or club…" value={search} onChange={e=>setSearch(e.target.value)}/><kbd>/</kbd></div>
          <div className="position-tabs" aria-label="Position filter">{(['ALL',...POSITIONS] as const).map(pos=><button key={pos} aria-pressed={position===pos} className={position===pos?'selected':''} onClick={()=>setPosition(pos)}>{pos==='ALL'?'All players':pos}{pos!=='ALL'&&<small>{t.counts[pos]}/{QUOTA[pos]}</small>}</button>)}</div>
          <div className="market-controls"><select aria-label="Filter by club" value={club} onChange={e=>setClub(e.target.value)}><option value="ALL">All clubs</option>{clubs.map(c=><option key={c}>{c}</option>)}</select><select aria-label="Sort players" value={sort} onChange={e=>setSort(e.target.value)}><option value="vaep">Highest VAEP</option><option value="wage">Lowest wage</option><option value="value">Value per euro</option></select><label className="checkbox-label"><input type="checkbox" checked={affordable} onChange={e=>setAffordable(e.target.checked)}/>Fits XI</label></div>
          <div className="market-table-wrap"><table className="market-table"><thead><tr><th>PLAYER / CLUB</th><th>VAEP/90</th><th>€/WEEK</th><th><span className="sr-only">Draft action</span></th></tr></thead><tbody>{available.map(p=>{const chosen=ids.includes(p.id);return <tr key={p.id} className={chosen?'picked':''}><td><div className="player-cell"><span className={`position-badge ${p.position.toLowerCase()}`}>{p.position}</span><span><strong>{p.name}</strong><small>{p.club}</small></span></div></td><td className="number">{p.vaep.toFixed(3)}</td><td className="number wage-cell">{money(p.weeklyWage)}</td><td><button className={`pick-button ${chosen?'chosen':''}`} aria-label={chosen?`${p.name} selected`:`Pick ${p.name}`} disabled={busy||locked||(isSignedIn&&(!ready||status!=='ready'))||chosen} onClick={()=>pick(p.id)}>{chosen?'✓':'+'}</button></td></tr>})}</tbody></table>{!available.length&&<div className="empty-state">No players match. Try another position, club, or wage filter.</div>}</div>
          <div className="market-foot"><span>{available.length} players shown</span><span>VAEP is model value per 90 minutes</span></div>
        </section>
        <section className="panel squad-panel" aria-labelledby="squad-title"><div className="panel-head"><div><span className="eyebrow">YOUR STARTING ELEVEN · 2015/16</span><h2 id="squad-title">{user?.firstName?`${user.firstName}’s XI`:'An XI with intent.'}</h2></div><span className={`chip ${locked?'locked-chip':''}`}>{locked?'● Locked':'○ Drafting'}</span></div><Pitch ids={ids} locked={locked||busy||!ready} onRemove={remove}/>
          <div className="squad-progress">{POSITIONS.map(pos=><span key={pos} className={t.counts[pos]===QUOTA[pos]?'complete':''}><i>{t.counts[pos]===QUOTA[pos]?'✓':'○'}</i>{pos}<strong>{t.counts[pos]}/{QUOTA[pos]}</strong></span>)}</div>
          <div className="squad-actions"><button className="button primary" data-testid="lock-squad" disabled={busy || (isSignedIn&&(!ready||status!=='ready'))} onClick={()=>void save(ids,!locked)}>{busy?'Saving…':locked?'Unlock to edit':'Lock my XI'}<span>{locked?'↺':'↗'}</span></button><button className="text-button" disabled={busy||locked||!ids.length} onClick={clear}>Clear XI</button></div>
          <div className={`draft-message ${message.startsWith('Not saved')?'error':''}`} role="status" aria-live="polite">{message || (!isSignedIn?'Browse the pool, then sign in to draft.':locked?'Your XI is locked. Unlock whenever you want to edit.':`${11-ids.length} more ${11-ids.length===1?'pick':'picks'} to complete your XI. Click a shirt to remove a player.`)}</div>
          {needsChange&&<p className="draft-message error">Your cheapest possible completed XI costs {money(completionWage)}/week. Remove a player or clear the XI to fit under the cap.</p>}
          {upgrade&&<div className="scout-note"><span className="eyebrow">THE OPPORTUNITY COST</span><p>Swap <strong>{playerById(upgrade.out)!.name}</strong> for <strong>{playerById(upgrade.into)!.name}</strong>: <b>+{upgrade.gain.toFixed(3)} VAEP/90</b>, within your cap.</p>{!locked && <button className="text-button apply-swap" disabled={busy||!ready||status!=='ready'} onClick={()=>void save(ids.map(id=>id===upgrade.out?upgrade.into:id), false, 'Swap saved to the shared room.')}>Apply swap</button>}</div>}
        </section>
      </div>
      <div className="analysis-grid"><FrontierChart ids={ids} rivals={ranked} userId={userId}/>
        <section className="panel leaderboard-panel" id="leaderboard" aria-labelledby="leaderboard-title"><div className="panel-head"><div><span className="eyebrow">{rooms[0]?.data.title??'THE SHARED ROOM'} · 2015/16</span><h2 id="leaderboard-title">The touchline.</h2></div><span className={`sync-label ${ready&&status==='ready'?'is-live':''}`}><i/>{ready&&status==='ready'?'Live sync':'Connecting'}</span></div><p className="leaderboard-intro">Ranked by predicted VAEP/90. Inspect a rival’s XI. Incomplete squads are marked.</p>
          {status==='error'&&<p role="alert" className="draft-message error">The leaderboard could not load: {String(roomError??'connection error')}. <button onClick={()=>window.location.reload()}>Reconnect</button></p>}
          {!ranked.length&&<div className="room-empty"><span aria-hidden="true">↗</span><h3>The room is yours to open.</h3><p>{status==='ready'?'Make the first pick and set the pace.':'Connecting to the shared room…'}</p></div>}
          <ol className="leaderboard">{ranked.map((r,i)=><li key={r.id} className={r.data.userId===userId?'you':''}><button onClick={()=>setInspect(r.id)} aria-label={`Inspect ${r.data.label} squad`}><span className="rank">{String(i+1).padStart(2,'0')}</span><span className="manager-avatar">{r.data.label.slice(0,1).toUpperCase()}</span><span className="manager"><strong>{r.data.label}{r.data.userId===userId&&<small>YOU</small>}</strong><span>{r.total.size}/11 · {r.data.locked?'Locked':r.total.size===11?'Complete · unlocked':'In progress'}</span></span><span className="leader-score"><strong>{r.total.vaep.toFixed(3)}</strong><small>{money(r.total.wage)}/wk</small></span><span className="inspect-arrow">↗</span></button></li>)}</ol>
          <div className="leaderboard-foot">{myRank>0?<><strong>#{myRank}</strong><span>Your place in the room<br/><small>Same players. Same cap. Your decisions.</small></span></>:<span>One shared room. Independent squads.<br/><small>Players can appear in more than one manager’s XI.</small></span>}</div>
        </section>
      </div>
      <details className="methodology"><summary>Behind the numbers <span>Data, method & limitations ↗</span></summary><div><h3>A historical experiment, played together.</h3><p>{meta.attribution}. This is the {players.length}-player wage-matched subset from the linked research repository, not every player from the season.</p><p>{meta.frontierMethod}</p><p>{meta.budgetReason} The model score is the sum of selected player VAEP/90, not a prediction of match points. The frontier is the best full XI at or below a given wage; the chart uses exact steps.</p><p>{meta.limitations}</p><p>StatsBomb open event data: <a href={meta.statsbombUrl}>source and attribution</a>. EA FC 24 wages are EUR/week proxies. <a href={`${meta.sourceRepository}/blob/${meta.sourceCommit}/${meta.sourcePath}`}>Pinned source snapshot ↗</a></p><p><a href="/data/players.json">Player export</a> · <a href="/data/frontier.json">XI frontier export</a> · <a href="/data/metadata.json">Provenance & method</a></p></div></details>
      <footer><a className="footer-brand" href="/">FRONTIER FC <span>↗</span></a><span>Built by Faiyaz Hossain · Eudaimonic SWE 2027</span><span>2015/16 Premier League · Research, in play.</span></footer>
    </main>
    {viewed&&<RivalDialog row={viewed} close={()=>setInspect(null)}/>}
  </>
}
function RivalDialog({row,close}:{row:{data:Squad;total:ReturnType<typeof totals>};close:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{ref.current?.showModal();return()=>ref.current?.close()},[])
  return <dialog ref={ref} className="rival-dialog" onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}} aria-label={`${row.data.label} squad`}><div className="dialog-heading"><div><span className="eyebrow">RIVAL SCOUTING · 2015/16</span><h2>{row.data.label}’s XI</h2></div><button className="close-button" onClick={close} aria-label="Close rival squad">×</button></div><Pitch ids={row.data.playerIds} locked={true} onRemove={()=>{}} editable={false}/><div className="rival-totals"><strong>{row.total.vaep.toFixed(3)} VAEP/90</strong><span>{money(row.total.wage)}/week · {row.total.size}/11</span></div><ul className="rival-list">{row.data.playerIds.map(id=>{const p=playerById(id)!;return <li key={id}><span>{p.position} · {p.name}<small>{p.club}</small></span><strong>{p.vaep.toFixed(3)}<small>{money(p.weeklyWage)}/wk</small></strong></li>})}</ul></dialog>
}
