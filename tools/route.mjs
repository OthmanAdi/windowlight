import {generate} from './generate.mjs'
const prompt=process.argv.slice(2).join(' ').trim()
try {
 const {model,response,text}=await generate(prompt)
 const u=new URL(process.env.WINDOWLIGHT_URL||'http://127.0.0.1:5173/')
 u.hash=new URLSearchParams({route:text})
 console.log(model+'\n'+response+'\n\n'+text+'\n\n'+u.href)
} catch (e) {
 console.error('Unable to build a local route. Check that Ollama is running.',e.message)
 process.exitCode=1
}
