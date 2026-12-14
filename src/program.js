import {createLibrary,defineComponent} from '@openuidev/react-lang'
import {createParser} from '@openuidev/lang-core'
import {z} from 'zod'
import {trace, solution} from './optics.js'

// The renderer mounts the same library we parse for ray tracing. The parser sees
// only a tiny closed set of literal statements. No functions, expressions or URLs.
export function makeLibrary(views={}) {
  const part=(name,description,props)=>defineComponent({
    name,description,props:z.object(props),component:views[name]||(()=>null)
  })
  const beam=part('Beacon','The lamp at the end of the pier',{color:z.enum(['gold','ice','rose'])})
  const mirror=part('Mirror','An independent optical control',{id:z.number().int(),x:z.number(),y:z.number(),angle:z.number()})
  const tower=part('Tower','The goal lens on the cliff',{})
  const harbor=part('Harbor','A coastal relay puzzle',{name:z.string(),theme:z.enum(['dusk','storm','aurora']),items:z.array(z.union([beam.ref,mirror.ref,tower.ref]))})
  return createLibrary({root:'Harbor',components:[harbor,beam,mirror,tower]})
}

const parser=createParser(makeLibrary().toJSONSchema())
const header=/^root = Harbor\("[A-Za-z0-9 .'-]{1,28}", "(?:dusk|aurora|storm)", \[beam, a(?:, b(?:, c)?)?, tower\]\)$/
const lamp=/^beam = Beacon\("(?:gold|ice|rose)"\)$/
const lens=/^[abc] = Mirror\([123], \d{1,3}, \d{1,3}, \d{1,3}\)$/
function check(ok,message){if(!ok)throw new Error(message)}
export function readProgram(s) {
  check(typeof s==='string' && s.length<=560,'Use a short route of one to three mirrors.')
  const lines=s.trim().split(/\r?\n/).map(x=>x.trim())
  check(lines.length>=4&&lines.length<=6&&header.test(lines[0]),'Check the Harbor name, sky and ordered parts against an example.')
  check(lamp.test(lines[1]),'Choose a Beacon color of gold, ice or rose.')
  check(lines.at(-1)==='tower = Tower()','Finish with tower = Tower().')
  check(lines.slice(2,-1).every(x=>lens.test(x)),'Mirror format is letter = Mirror(id, x, y, angle). Use a space after commas.')
  const {root,meta}=parser.parse(lines.join('\n'))
  check(root?.typeName==='Harbor' && !meta.errors.length && !meta.unresolved.length && !meta.orphaned.length,'Check the mirror list in Harbor. Every mirror needs its own letter.')
  const {name,theme,items}=root.props
  const mirrors=items.slice(1,-1).map((part,i)=>{
    check(part?.typeName==='Mirror'&&part.props.id===i+1,'Number mirrors 1, 2, 3 in that order.')
    let {id,x,y,angle}=part.props
    check(x>=210&&x<=935&&y>=125&&y<=530,'Mirror positions use x 210–935 and y 125–530.')
    check(angle<180,'Use an angle between 0 and 179 degrees.')
    return {id,x,y,angle}
  })
  check(mirrors.length===lines.length-3 && mirrors.every((m,i)=>!i||m.x-mirrors[i-1].x>=145),'Leave 145 horizontal units between mirrors, increasing from left to right.')
  check(name.trim(),'Give the harbor a name.')
  const board={name:name.replace(/([a-z])([A-Z])/g,'$1 $2'),theme,color:items[0].props.color,mirrors}
  check(trace(mirrors.map((m,i)=>({...m,angle:solution(mirrors)[i]}))).won,'This route cannot reach the lens.')
  return board
}
export function transcribe(board) {
  const letters='abc'.slice(0,board.mirrors.length).split('')
  return [
    'root = Harbor("'+board.name+'", "'+board.theme+'", [beam, '+letters.join(', ')+', tower])',
    'beam = Beacon("'+board.color+'")',
    ...board.mirrors.map((m,i)=>letters[i]+' = Mirror('+(i+1)+', '+Math.round(m.x)+', '+Math.round(m.y)+', '+(Math.round(m.angle)%180+180)%180+')'),
    'tower = Tower()'
  ].join('\n')
}
