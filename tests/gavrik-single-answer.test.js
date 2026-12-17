const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const sales=require('../assets/gavrik-sales.js');
const base=require('../assets/gavrik.js');
const root=path.resolve(__dirname,'..');
const pendingTimers=new Map();let timerId=0;
function element(){return {value:'',textContent:'',children:[],hidden:false,listeners:{},
  addEventListener(name,callback){this.listeners[name]=callback},replaceChildren(...items){this.children=items},focus(){},setAttribute(name,value){this[name]=value}};}
const ids=Object.fromEntries(['gavrikForm','gavrikQuestion','gavrikAnswer','gavrikLinks','gavrikHistory','gavrikReset'].map(x=>['#'+x,element()]));
ids['#gavrikHistory'].children=['old duplicate','old duplicate'];
ids['#gavrikHistory'].hidden=false;
const ctx={window:{GavrikSales:sales,GavrikUtils:base},document:{querySelector:id=>ids[id],querySelectorAll:()=>[],createElement:()=>element()},
  setTimeout(callback,ms){const id=++timerId;pendingTimers.set(id,{callback,ms});return id},clearTimeout(id){pendingTimers.delete(id)}};
const source=fs.readFileSync(path.join(root,'assets/app.js'),'utf8').split("const gavrikForm=document.querySelector('#gavrikForm');")[1];
vm.runInNewContext("const gavrikForm=document.querySelector('#gavrikForm');"+source,ctx);
function submit(text){ids['#gavrikQuestion'].value=text;ids['#gavrikForm'].listeners.submit({preventDefault(){}});}
function finishTyping(){while(pendingTimers.size){const [id,timer]=pendingTimers.entries().next().value;pendingTimers.delete(id);assert.equal(timer.ms,500);timer.callback();}}
for(let i=0;i<4;i++)submit('как прогревать точки?');
assert.ok(ids['#gavrikAnswer'].textContent.length>0,'Первое слово выводится сразу');
assert.equal(pendingTimers.size,1,'Продолжение ответа запланировано');
finishTyping();
assert.match(ids['#gavrikAnswer'].textContent,/Прогревание/);
assert.equal(ids['#gavrikHistory'].children.length,0,'Остатки старой истории должны очищаться');
assert.equal(ids['#gavrikHistory'].hidden,true,'История не должна показываться');
submit('Хочу купить приложение');
ids['#gavrikReset'].listeners.click();
assert.equal(pendingTimers.size,0,'Новая беседа отменяет незавершённую печать');
finishTyping();
assert.match(ids['#gavrikAnswer'].textContent,/Новая беседа/);
submit('Хочу купить приложение');finishTyping();submit('Сколько стоит?');finishTyping();
assert.match(ids['#gavrikAnswer'].textContent,/4 350/,'Контекст сохраняется без видимой истории');
ids['#gavrikReset'].listeners.click();
assert.match(ids['#gavrikAnswer'].textContent,/Новая беседа/);
assert.equal(ids['#gavrikLinks'].children.length,0);
console.log('OK: repeated warming question shows one answer; stale history cleared; context and reset work');

