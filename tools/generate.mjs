import {readProgram, transcribe} from '../src/program.js'
import {trace} from '../src/optics.js'

const number=(minimum,maximum)=>({type:'integer',minimum,maximum})
const format={
 type:'object',additionalProperties:false,required:['name','theme','color','mirrors'],
 properties:{
  name:{type:'string',minLength:1,maxLength:26,pattern:"^[a-zA-Z0-9 .'-]+$"},
  theme:{type:'string',enum:['dusk','storm','aurora']},color:{type:'string',enum:['gold','ice','rose']},
  mirrors:{type:'array',minItems:1,maxItems:3,items:{type:'object',additionalProperties:false,required:['y','angle'],properties:{y:number(213,480),angle:number(0,179)}}}
 }
}
export async function generate(prompt){
 if(typeof prompt!=='string'||!prompt.trim()||prompt.length>500)throw Error('Use 1 to 500 characters.')
 const model=process.env.WINDOWLIGHT_MODEL||'qwen2.5:3b'
 const request={model,system:'Design a coastal puzzle. Choose a brief place name, a sky, a beam color and one to three mirrors from the description. Each mirror has a height y (213 high, 475 low) and a starting tangent angle (0 to 179 degrees). Set a different angle on each mirror. Do not ignore the count in the prompt.',prompt,format,stream:false,options:{temperature:.4,num_predict:240,num_ctx:2048}}
 const res=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(90000)})
 if(!res.ok)throw Error('Local inference failed. Check Ollama and your model name.')
 const {response}=await res.json(),record=JSON.parse(response)
 // Fix the lanes for separation and turn the constrained plan into OpenUI Lang.
 const xs=[[330],[345,749],[271,535,833]][record.mirrors.length-1]
 const mirrors=record.mirrors.map((m,i)=>({...m,id:i+1,x:xs[i]}))
 let text=transcribe({...record,mirrors})
 if(trace(readProgram(text).mirrors).won){
   mirrors[0].angle=(mirrors[0].angle+25)%180
   text=transcribe({...record,mirrors})
 }
 readProgram(text)
 return {model,response,text}
}
