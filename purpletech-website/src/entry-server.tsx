import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { App } from './App'

export { oldPaths, pageMeta, paths } from './routes'
export const render = (path: string) => renderToString(<StaticRouter location={path}><App /></StaticRouter>)
