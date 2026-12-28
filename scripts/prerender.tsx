import { readFile, writeFile } from 'node:fs/promises'
import { renderToString } from 'react-dom/server'
import { App } from '../src/App'

const path = 'dist/index.html'
const html = await readFile(path, 'utf8')
const root = /(<div id="root" data-ages="([\d,]+)">)<\/div>/
const match = html.match(root)
if (!match) throw Error('Missing application root or portrait assets')
const content = renderToString(<App ages={match[2].split(',').map(Number)} />)
await writeFile(path, html.replace(root, () => match[1] + content + '</div>'))
