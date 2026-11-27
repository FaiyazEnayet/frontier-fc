import { Outlet, useRouteError } from 'react-router-dom'
export default function Root() { return <div data-testid="app-root"><Outlet /></div> }
export function Catch() {
  const error = useRouteError()
  console.error(error)
  return <main className="boot"><h1>Frontier FC</h1><p>The draft room could not open.</p><p>Your saved squad is kept on the server. Reload to reconnect.</p><button onClick={() => window.location.reload()}>Reload room</button></main>
}
export function HydrateFallback() { return <div className="boot">Frontier FC · Opening the 2015/16 draft room…</div> }
