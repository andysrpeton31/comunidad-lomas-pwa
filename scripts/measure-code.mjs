import { readdirSync,readFileSync,statSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(join(dir,entry.name)):[join(dir,entry.name)])}
const source=walk('src').filter(p=>/\.(tsx?|css|json)$/.test(p))
const assets=walk('public').filter(p=>/\.(png|jpe?g|webp|svg)$/i.test(p)&&!p.includes('comunidad-v4-any-')&&!p.includes('comunidad-v4-maskable-'))
const size=files=>files.reduce((sum,p)=>sum+statSync(p).size,0)
const lines=files=>files.reduce((sum,p)=>{const s=readFileSync(p,'utf8');return sum+s.split('\n').length-Number(s.endsWith('\n'))},0)
const report={source:{files:source.length,lines:lines(source),cssLines:lines(source.filter(p=>p.endsWith('.css'))),bytes:size(source)},publicAssets:{files:assets.length,bytes:size(assets)}}
try{const output=walk('dist');for(const ext of ['js','css']){const files=output.filter(p=>p.endsWith('.'+ext));report[ext]={files:files.length,bytes:size(files),gzipBytes:files.reduce((n,p)=>n+gzipSync(readFileSync(p)).length,0)}}report.distBytes=size(output)}catch(error){if(error.code!=='ENOENT')throw error}
console.log(JSON.stringify(report,null,2))
