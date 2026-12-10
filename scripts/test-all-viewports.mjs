import {spawn} from 'node:child_process'
const widths=[320,360,393,411,480]
// Three concurrent browsers limit CPU and memory pressure on shared runners.
const queue=[...widths]
let failed=false
async function worker(){
 while(queue.length){
  const width=queue.shift()
  const code=await new Promise(resolve=>{
   const child=spawn(process.execPath,['scripts/test-viewport.mjs'],{env:{...process.env,TEST_WIDTH:String(width)},stdio:['ignore','pipe','pipe']})
   for(const stream of [child.stdout,child.stderr])stream.on('data',chunk=>process.stdout.write('['+width+'] '+chunk))
   child.on('error',error=>{console.error(error);resolve(1)})
   child.on('close',code=>resolve(code??1))
  })
  if(code!==0)failed=true
 }
}
await Promise.all(Array.from({length:3},worker))
if(failed)process.exitCode=1
