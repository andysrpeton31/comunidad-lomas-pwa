import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from 'typescript'
const read=name=>readFileSync(new URL('../src/services/'+name,import.meta.url),'utf8')
const compile=source=>ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const uri=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64')
const catalogUrl=uri(compile(read('procedureCatalog.ts')))
const keywordData=JSON.parse(read('procedureKeywords.json'))
const keywordsUrl=uri('export default '+JSON.stringify(keywordData))
const searchUrl=uri(compile(read('procedureSearch.ts')).replace(/(['"])\.\/procedureCatalog\1/,JSON.stringify(catalogUrl)).replace(/(['"])\.\/procedureKeywords\.json\1/,JSON.stringify(keywordsUrl)))
const {procedureItems}=await import(catalogUrl)
const {procedureSearchScore,getSuggestions}=await import(searchUrl)
const items=Object.values(procedureItems).flat()
assert.equal(procedureItems.community.filter(i=>i.title==='Reporte Vecinal').length,1)
assert.equal(procedureItems.unclassified.length,0)
assert.equal(items.length,Object.keys(keywordData).length)
for(const item of items){const tags=keywordData[item.title];assert.equal(tags.length,10,item.title);assert.equal(new Set(tags).size,10,item.title);for(const tag of tags)assert.ok(Number.isFinite(procedureSearchScore(tag,item)),item.title+': '+tag)}
for(const [query,title] of [['castración','Hospital de animales'],['castracion','Hospital de animales'],['esterilizacion','Hospital de animales'],['alquiler','Reserva de cancha de pádel'],['luminaria','Reporte Vecinal'],['teatro','Cartelera teatral'],['cv','Empleo Lomas']]){const suggestions=getSuggestions(query+'',[]);if(query.length>=3)assert.equal(suggestions[0]?.title,title,query);assert.ok(Number.isFinite(procedureSearchScore(query,items.find(i=>i.title===title))))}
assert.equal(procedureSearchScore('Hospital de animales',items.find(i=>i.title==='Hospital de animales')),0)
console.log('Verified all 270 search keywords')
