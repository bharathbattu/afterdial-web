import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import './styles/theme.css'

const root = document.getElementById('root')!
const app = <App ages={root.dataset.ages!.split(',').map(Number)} />
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
