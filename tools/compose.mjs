// Private local inference. No token, secrets or third-party access.
import { writeFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
const jobs = [
 ['dusk',1,'A fishing boat has lost its way. A quiet inlet at sunset. One mirror near the left shore, x 328, y 425, facing 161 degrees. Choose an evocative two-word name for the inlet.'],
 ['aurora',2,'A boat crosses a northern fjord under the aurora. Give this place a two-word name. Two mirrors. Set the first one high in the sky and the next one low over the water. Start at 4 and 148 degrees.'],
 ['storm',3,'Name a rugged headland in two words. A storm is coming in. Give the player three mirrors in a high, low, high zigzag. Begin at angles 16, 157 and 24.']
]
const out = resolve(process.argv[2] || 'generated')
await mkdir(out,{recursive:true})
for (const [sky,n,brief] of jobs) {
 const ids=['a','b','c'].slice(0,n)
 const system=`Write a valid OpenUI Lang program for Windowlight. No Markdown, comments, code fences or added explanations. One assignment per line. Harbor(title, sky, items) owns the game. Beacon(light) emits a beam, Mirror(id,x,y,angle) makes an interactive movable mirror and Tower() is the receiving lighthouse. The sky is "${sky}", the beam is one of "gold", "ice", "rose". The first line must be root = Harbor("your two word place name", "${sky}", [beam, ${ids.join(', ')}, tower]). The second line must be beam = Beacon("gold") with the appropriate color. Then write ${n} mirrors named ${ids.join(', ')} in order. Use consecutive numeric id from 1, any integer x from 260 to 870 in increasing order with gaps of 190 or more, y from 160 to 500 and angle from 0 to 179. Example of one mirror: a = Mirror(1, 330, 232, 10). End with tower = Tower().`
 const shape=['root = Harbor("NAME", "'+sky+'", [beam, '+ids.join(', ')+', tower])','beam = Beacon("gold")',...ids.map((k,i)=>k+' = Mirror('+(i+1)+', '+[[[328,425,161]],[[355,215,4],[777,443,148]],[[267,245,16],[508,499,157],[839,221,24]]][n-1][i].join(', ')+')'),'tower = Tower()'].join('\n')
 const request={model:process.env.WINDOWLIGHT_MODEL||'qwen2.5:3b',system: system+'\nMatch the reference format below, keep all variable names. Replace NAME with a creative title in Title Case. Choose the light to suit the setting and vary coordinates by at most 12.\n'+shape,prompt:brief+'\nComplete this exact blueprint with a title and suitable details.\n'+shape,stream:false,options:{temperature:0.12,num_predict:235,seed:825+n,num_ctx:2048}}
 const reply=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(100000)})
 if(!reply.ok)throw Error('Local inference failed. Check Ollama and your installed model.')
 const {model,created_at,response}=await reply.json()
 const file=resolve(out,sky+'.json')
 await writeFile(file,JSON.stringify({model,created_at,request,response},null,2)+'\n',{flag:'wx'})
 console.log(file,response)
}
