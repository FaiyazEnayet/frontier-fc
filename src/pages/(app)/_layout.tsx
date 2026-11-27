import { useState, type ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import { DeepSpaceAuthProvider, useAuthStatus, RecordProvider, RecordScope } from 'deepspace'
import { SCOPE_ID } from '../../constants'
import { schemas } from '../../schemas'
import { StaticPreview } from '../../components/StaticPreview'
export default function Layout() { return <DeepSpaceAuthProvider><Boot><Outlet /></Boot></DeepSpaceAuthProvider> }
function Boot({ children }: { children: ReactNode }) {
  const { isLoaded } = useAuthStatus()
  const [error, setError] = useState('')
  if (!isLoaded) return <StaticPreview />
  return <RecordProvider allowAnonymous onWriteError={e => setError(`${e.title}${e.detail ? `: ${e.detail}` : ''}`)}>
    <RecordScope roomId={SCOPE_ID} schemas={schemas}>
      {error && <div className="global-error" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error">×</button></div>}
      {children}
    </RecordScope>
  </RecordProvider>
}
