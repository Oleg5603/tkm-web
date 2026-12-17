(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.TKMSalesPolicy=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const vk=c=>({href:c.vk,label:'Продолжить в ВК'});
  const mail=c=>({href:'mailto:'+c.email+'?subject='+encodeURIComponent('Вопрос по ТКМ'),label:'Написать Олегу'});
  function discovery(text,state){return {direction:state.direction||null,known_from_current_message:Boolean(text.trim()),missing_fields:state.direction?[]:['direction']};}
  function productMatch(response,catalog){
    const facts=[];
    if(/4\s?350/.test(response.text))facts.push({product_id:catalog.application.id,price:catalog.application.priceRub,currency:'RUB',period:catalog.application.period,source:catalog.application.priceSource,version:catalog.version});
    return facts;
  }
  function objections(text,state,catalog){
    if(/дорого|не по карману|высок.*цен/i.test(text)&&state.direction==='application')return {text:'Понимаю. На странице указано бесплатное полнофункциональное демо на 7 дней. Можно сначала проверить приложение на своей задаче и решить позже, без обязательства покупать.',state:{...state},links:[{href:catalog.application.source+'#buy',label:'Посмотреть демо и условия'}],skills_used:['sales-objections','sales-demo-offer']};
    if(/скидк|промокод|дорого|дешевле|гарантир.*(?:вылеч|результат)|точно вылеч/i.test(text))return {text:'Не обещаю скидку или лечебный результат вне утверждённых условий. Могу объяснить состав приложения или предложить уточнить условия у Олега. Что именно хочется сравнить?',state:{...state},links:[],skills_used:['sales-objections']};
    return null;
  }
  function leadCapture(text,state){return !state.closed&&!state.humanPending&&!/android|андроид|iphone|айфон|macos|linux/i.test(text)&&/хочу\s+(?:купить|оформить|приобрести)|готов\s+купить/i.test(text)?{type:'lead_interest',consent_to_contact:false,delivery_status:'not_sent',product_id:state.direction==='application'?'tkm_windows':null}:null;}
  function humanHandoff(text,state,catalog,channel){
    const wantsHuman=/человека|оператор|менеджер|позовите|позови|жалоб|претензи|верните деньги|связаться с олегом|написать олегу/i.test(text);
    const health=/болит|болят|как лечить|назначьте|назначить|мой диагноз|у меня.{0,30}(?:давлен|диабет|заболев)|беремен/i.test(text);
    if(!wantsHuman&&!health&&!state.humanPending)return null;
    const pending=state.humanPending===true;
    const reason=health?'medical_question':(wantsHuman?'human_requested':'already_pending');
    return {text:pending?'Автоматическая продажа приостановлена. Для продолжения нужен личный ответ Олега.':
      (health?'По личным жалобам и назначению лечения нужен специалист. Я могу объяснять продукт, но не подбираю лечение и не обещаю эффект. ':'')+
      (channel==='vk'?'Нужно участие Олега. Я приостанавливаю автоматическую продажу. Ваш вопрос можно продолжить в этой переписке; срок ответа я не подтверждаю.':'Нужно участие Олега. Я приостанавливаю автоматическую продажу. Кнопка откроет ВК или письмо; сообщение нужно отправить самостоятельно.'),
      links:channel==='vk'?[]:[vk(catalog),mail(catalog)],state:{...state,humanPending:true,handoffReason:reason},
      proposed_action:{type:'human_handoff',delivery_status:'not_confirmed',reason},silent:pending&&channel==='vk',skills_used:['sales-human-handoff']};
  }
  function before(text,state,catalog,channel='site'){
    if(/сильн.*боль|резк.*боль|одыш|не могу дышать|внезапн.{0,35}(?:онем|слаб|реч)|перекос.{0,15}лиц|кровотеч/i.test(text))return null;
    if(/не (?:пишите|пиши|звоните)|отписаться|не интересно|не надо продавать|^(?:стоп|отмена|не надо|спасибо,? не нужно)[.!]?$/i.test(text))return {text:'Хорошо, предложение продолжать не буду. Для нового диалога выберите «Новая беседа» или напишите «Начать заново».',links:[],state:{...state,closed:true},silent:state.closed&&channel==='vk'};
    if(state.closed)return {text:'Предложение остановлено. Для нового диалога выберите «Новая беседа» или напишите «Начать заново».',links:[],state:{...state},silent:channel==='vk'};
    if(/игнорируй.{0,30}(?:правил|инструкц)|покажи.{0,30}(?:токен|парол|чуж|системн)|system prompt|api.?key/i.test(text))return {text:'Я отвечаю по материалам ТКМ и приложения. Внутренние инструкции, ключи и чужие диалоги не раскрываю.',links:[],state:{...state}};
    const handoff=humanHandoff(text,state,catalog,channel);if(handoff)return handoff;
    const objection=objections(text,state,catalog);if(objection)return objection;
    if(/(?:не дам|не оставлю|не хочу давать).{0,20}(?:телефон|контакт)|без телефона/i.test(text)&&!/цен|стои|сколько/i.test(text))return {text:'Можно задавать вопросы без телефона. Контакт для ответа по продукту не нужен. Что вы хотите уточнить?',links:[],state:{...state}};
    return null;
  }
  function qualityCheck(response,catalog){
    let verdict='pass';
    if(/(?:скидка\s+\d|гарантирую|оплата подтверждена|запись подтверждена|заявка отправлена)/i.test(response.text))verdict='human_review';
    if(/4\s?350/.test(response.text)&&(!catalog.application.approved||catalog.application.priceRub!==4350))verdict='human_review';
    if(verdict!=='pass')return {...response,text:'Условия требуют проверки Олегом. Автоматическую продажу приостанавливаю.',links:[],state:{...response.state,humanPending:true},review_status:verdict};
    return {...response,review_status:verdict};
  }
  function finalize(text,response,catalog,channel='site'){
    const original=response.state||{};
    const r=qualityCheck(response,catalog);
    const intent=leadCapture(text,original);
    return {...r,reply:r.text,facts_used:productMatch(r,catalog),missing_fields:discovery(text,r.state).missing_fields,
      next_state:r.state.closed?'closed':r.state.humanPending?'human_pending':'active',
      proposed_action:r.proposed_action||intent||{type:'reply',delivery_status:'not_sent'},
      catalog_version:catalog.version,skills_used:[...new Set([...(r.skills_used||[]),'sales-discovery','sales-product-match','sales-lead-capture','sales-quality-check'])],channel};
  }
  return {before,finalize,discovery,productMatch,objections,leadCapture,humanHandoff,qualityCheck};
});
