import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/host-grotesk/wght.css'
import './styles.css'
import { App } from './App'
import { PreviewRouter } from './PreviewRouter'

const root = document.getElementById('root')!
if (import.meta.env.MODE === 'preview') {
  createRoot(root).render(<PreviewRouter><App /></PreviewRouter>)
} else {
  const app = <BrowserRouter><App /></BrowserRouter>
  if (root.firstElementChild) hydrateRoot(root, app)
  else createRoot(root).render(app)
}
