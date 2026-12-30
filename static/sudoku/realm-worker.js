import bank from './realm-seeds.js'
import {generateGrid} from './realm-generator.js'
self.onmessage=({data:{id,recent,previous}})=>{
 self.postMessage(generateGrid(id,bank,recent,previous))
}
