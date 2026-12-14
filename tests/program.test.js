import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readProgram,transcribe} from '../src/program.js'
import {solution,trace} from '../src/optics.js'
import {subpoint,within} from '../src/window.js'
const samples=['dusk','aurora','storm'].map(k=>JSON.parse(readFileSync(new URL('../src/maps/'+k+'.json',import.meta.url))).response)
samples.forEach((s,i)=>test('An actual model program creates a solvable crossing #'+(i+1),()=>{
 const b=readProgram(s)
 assert.equal(b.mirrors.length,i+1)
 assert.deepEqual(readProgram(transcribe(b)),b)
 assert.equal(trace(b.mirrors).won,false)
 const angles=solution(b.mirrors)
 assert.equal(trace(b.mirrors.map((m,k)=>({...m,angle:Math.round(angles[k])%180}))).won,true)
}))
test('Only known literal geometry enters the renderer',()=>{
 for(const bad of ['','root = Tool("go")',samples[0].replace('425','975'),samples[0].replace('Mirror','fetch'),samples[0].replace('gold','silver'),samples[0].replace('328','9e2'),samples[0]+'\nsneaky = Beacon("ice")',samples[1].replace('777','411'),samples[2].replace('RuggedHeadland','<img>'),samples[1].replace('a, b','a, z')])assert.throws(()=>readProgram(bad))
})
test('Real frame borders and unequal header heights enter the projection',()=>{
 const parent={screenX:20,screenY:15,outerWidth:1440,outerHeight:940,innerWidth:1424,innerHeight:845}
 const window={screenX:336,screenY:407,outerWidth:270,outerHeight:333,innerWidth:254,innerHeight:259}
 const p=subpoint(parent,window,{width:1186,height:691.8,left:119,top:80})
 assert.ok(Math.abs(p.x-328)<.7&&Math.abs(p.y-425)<.7)
 const board=readProgram(samples[0])
 Object.assign(board.mirrors[0],within(p,board.mirrors,0))
 assert.ok(!trace(board.mirrors).won)
 window.screenY-=169
 Object.assign(board.mirrors[0],within(subpoint(parent,window,{width:1186,height:691.8,left:119,top:80}),board.mirrors,0))
 assert.ok(trace(board.mirrors).won)
})
