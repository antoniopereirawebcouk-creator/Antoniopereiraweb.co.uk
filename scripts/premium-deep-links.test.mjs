import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../demo/demo.js',import.meta.url),'utf8');
const ids=['workflow-stages','workflow-advance','workflow-reset','workflow-title','workflow-detail','workflow-next','workflow-announcement','workflow','workflow-language'];
function init(query,pt){
 const obj=(sector)=>({dataset:{sector},attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},addEventListener(k,f){this[k]=f},focus(){}});
 const btns=['cleaning','construction','garage'].map(obj),map=Object.fromEntries(ids.map(n=>[n,obj()]));
 map['workflow-stages'].children=[obj(),obj(),obj()];
 let url=new URL('https://apw.invalid/'+(pt?'pt/':'')+'demo/'+query);
 const document={documentElement:{lang:pt?'pt-PT':'en-GB'},getElementById:id=>map[id],querySelectorAll:()=>btns};
 vm.runInNewContext(source,{document,URLSearchParams,location:url,history:{replaceState(_,__,next){url=new URL(next,url)}}});
 return {btns,map,url:()=>url};
}
for(const pt of [false,true]) test('sector deep link, switching and language '+pt,()=>{
 const {btns,map,url}=init('?sector=garage',pt);
 assert.equal(btns[2].attrs['aria-pressed'],'true');
 assert.equal(map['workflow-language'].href,(pt?'/demo/':'/pt/demo/')+'?sector=garage');
 btns[1].click();
 assert.equal(url().search,'?sector=construction');
 assert.equal(map['workflow-language'].href,(pt?'/demo/':'/pt/demo/')+'?sector=construction');
});
test('unknown input has an inert default',()=>{
 const {btns,map}=init('?sector=constructor',false);
 assert.equal(btns[0].attrs['aria-pressed'],'true');
 assert.equal(map['workflow-language'].href,'/pt/demo/');
});
