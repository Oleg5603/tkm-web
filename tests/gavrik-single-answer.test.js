const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const sales=require('../assets/gavrik-sales.js');
const base=require('../assets/gavrik.js');
function element(){return {value:'',textContent:'',children:[],hidden:false,listeners:{},
  addEventListener(name,callback){this.listeners[name]=callback},replaceChildren(...items){this.children=items},focus(){}};}
const ids=Object.fromEntries(['gavrikForm','gavrikQuestion','gavrikAnswer','gavrikLinks','gavrikHistory','gavrikReset'].map(x=>['#'+x,element()]));
ids['#gavrikHistory'].children=['old duplicate','old duplicate'];
ids['#gavrikHistory'].hidden=false;
const ctx={window:{GavrikSales:sales,GavrikUtils:base},document:{querySelector:id=>ids[id],querySelectorAll:()=>[],createElement:()=>element()}};
const source=fs.readFileSync('assets/app.js','utf8').split("const gavrikForm=document.querySelector('#gavrikForm');")[1];
vm.runInNewContext("const gavrikForm=document.querySelector('#gavrikForm');"+source,ctx);
function submit(text){ids['#gavrikQuestion'].value=text;ids['#gavrikForm'].listeners.submit({preventDefault(){}});}
for(let i=0;i<4;i++)submit('как прогревать точки?');
assert.match(ids['#gavrikAnswer'].textContent,/Прогревание/);
assert.equal(ids['#gavrikHistory'].children.length,0,'Остатки старой истории должны очищаться');
assert.equal(ids['#gavrikHistory'].hidden,true,'История не должна показываться');
submit('Хочу купить приложение');submit('Сколько стоит?');
assert.match(ids['#gavrikAnswer'].textContent,/4 350/,'Контекст сохраняется без видимой истории');
ids['#gavrikReset'].listeners.click();
assert.match(ids['#gavrikAnswer'].textContent,/Новая беседа/);
assert.equal(ids['#gavrikLinks'].children.length,0);
console.log('OK: repeated warming question shows one answer; stale history cleared; context and reset work');
