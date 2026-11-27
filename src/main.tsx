import { createRoot } from 'react-dom/client'
import { routes } from '@generouted/react-router/lazy'
import { createBrowserRouter, RouterProvider } from 'react-router'
import './styles.css'
createRoot(document.getElementById('root')!).render(<RouterProvider router={createBrowserRouter(routes)} />)
