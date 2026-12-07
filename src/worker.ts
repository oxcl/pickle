import {infer} from './engine/model';
import {selectGame} from './engine/select';
import type {List,Settings} from './types';
self.onmessage=({data}:{data:{request:number;list:List;settings:Settings;serial:number}})=>{try{const posterior=infer(data.list.items,data.list.events);const game=selectGame(data.list,posterior,data.settings,data.serial);self.postMessage({request:data.request,posterior,game});}catch(e){self.postMessage({request:data.request,error:String(e)});}};
