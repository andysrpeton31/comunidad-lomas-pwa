// Shared search: accent-insensitive, word prefixes and bounded Damerau edit distance.
import {procedureItems,type Procedure} from './procedureCatalog'
import keywordData from './procedureKeywords.json'
const keywords:Readonly<Record<string,string[]>>=keywordData
export function normalizeSearch(s:string){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function distance(a:string,b:string){const d=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i===0?j:j===0?i:0));for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]}
function wordScore(q:string,w:string){if(q===w)return 0;if(w.startsWith(q))return 1;if(q.length<3)return Infinity;const limit=q.length>=7?2:1;if(Math.abs(q.length-w.length)<=limit&&distance(q,w)<=limit)return 4+distance(q,w);if(w.length>q.length&&q.length>=4){const dist=distance(q,w.slice(0,q.length));if(dist<=limit)return 7+dist}return Infinity}
export function searchScore(query:string,label:string){const q=normalizeSearch(query),s=normalizeSearch(label);if(!q)return 0;if(q===s)return 0;if(s.includes(q))return 1;const words=s.split(' '),terms=q.split(' ');let score=0;for(const term of terms){const best=Math.min(...words.map(w=>wordScore(term,w)));if(!Number.isFinite(best))return Infinity;score+=best}return 2+score}
export function matchesSearch(query:string,label:string){return Number.isFinite(searchScore(query,label))}
// Exact titles precede exact keywords, then prefixes and conservative typo matches.
export function procedureSearchScore(query:string,item:Pick<Procedure,'title'|'description'>){
 const q=normalizeSearch(query)
 if(!q)return 0
 const title=normalizeSearch(item.title), tags=(keywords[item.title]??[]).map(normalizeSearch)
 if(q===title)return 0
 if(title.includes(q))return 1
 if(tags.includes(q))return 2
 if(tags.some(tag=>tag.includes(q)))return 3
 const terms=q.split(' ').filter(w=>!['de','del','la','el','los','las','para','un','una','en','mi','mis','quiero'].includes(w))
 if(!terms.length)return Infinity
 const titleWords=title.split(' '),tagWords=tags.flatMap(tag=>tag.split(' ')),descWords=normalizeSearch(item.description).split(' ')
 let total=0
 for(const term of terms){
  const exact=Math.min(...titleWords.map(w=>w===term?0:w.startsWith(term)?1:Infinity),...tagWords.map(w=>w===term?2:w.startsWith(term)?3:Infinity),...descWords.map(w=>w===term?4:w.startsWith(term)?5:Infinity))
  if(Number.isFinite(exact)){total+=exact;continue}
  if(term.length<3)return Infinity
  const approximate=Math.min(...titleWords.map(w=>wordScore(term,w)),...tagWords.map(w=>term.length>=5&&Math.abs(term.length-w.length)<=1&&distance(term,w)<=1?5:Infinity))
  if(!Number.isFinite(approximate))return Infinity
  total+=10+approximate
 }
 return 4+total
}
export function matchesProcedure(query:string,item:Pick<Procedure,'title'|'description'>){return Number.isFinite(procedureSearchScore(query,item))}
export type SearchSuggestion={kind:'category'|'procedure';key:string;title:string;score:number}
export function getSuggestions(query:string,categories:readonly (readonly [string,string])[]):SearchSuggestion[]{if(normalizeSearch(query).replace(/ /g,'').length<3)return [];const candidates:SearchSuggestion[]=[...categories.map(([key,title])=>({kind:'category' as const,key,title,score:searchScore(query,title)})),...Object.entries(procedureItems).flatMap(([key,items])=>items.map(item=>({kind:'procedure' as const,key,title:item.title,score:procedureSearchScore(query,item)})))];return candidates.filter(x=>Number.isFinite(x.score)).sort((a,b)=>a.score-b.score||(a.kind===b.kind?0:a.kind==='category'?-1:1)).slice(0,8)}
