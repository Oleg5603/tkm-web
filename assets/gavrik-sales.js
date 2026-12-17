(function(root,factory){
  const node=typeof module==='object'&&module.exports;
  const api=factory(node?require('./gavrik.js'):root.GavrikUtils,node?require('./sales-policy.js'):root.TKMSalesPolicy,node?require('./sales-catalog.js'):root.TKMSalesCatalog);
  if(typeof module==='object'&&module.exports)module.exports=api;
  root.GavrikSales=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(base,policy,catalog){
  'use strict';
  const app='https://oleg5603.github.io/tkm-acupuncture/?v=5b3c863';
  const mail=subject=>'mailto:ogp56@bk.ru?subject='+encodeURIComponent(subject);
  const link=(href,label)=>({href,label});
  const contact=subject=>link(mail(subject),'Написать Олегу');
  const topics=link('topics.html#nutrition','Питание и конструктор рациона');
  const appLink=link(app,'Возможности и покупка приложения');

  function detect(value){
    if(/малахов|питан|диет|рацион|меню|похуд/i.test(value))return 'nutrition';
    if(/приложен|программ|демо|windows|виндовс|андроид|android|iphone|macos|linux|установ|лиценз|купить/i.test(value))return 'application';
    if(/ткм|консультац|меридиан|инь|ян|у.син|точк|игл/i.test(value))return 'consultation';
    return null;
  }

  function safeLink(item){
    try{
      const url=new URL(item.href,'https://oleg5603.github.io/tkm-web/');
      if(url.protocol==='mailto:')return url.pathname.toLowerCase()==='ogp56@bk.ru';
      if(url.protocol==='https:'&&url.origin==='https://vk.me'&&url.pathname==='/club226882472')return true;
      return url.protocol==='https:'&&url.origin==='https://oleg5603.github.io'&&
        (url.pathname.startsWith('/tkm-web/')||url.pathname.startsWith('/tkm-acupuncture/'));
    }catch{return false;}
  }

  function legacyRespond(question,previous={}){
    const text=String(question||'').trim().slice(0,500);
    const state={direction:previous.direction||null,closed:previous.closed===true};
    const result=(answer,links=[])=>({text:answer,links:links.filter(safeLink),state:{...state}});
    if(/сильн.*боль|резк.*боль|одыш|не могу дышать|внезапн.{0,35}(?:онем|слаб|реч)|перекос.{0,15}лиц|кровотеч/i.test(text)){
      return result('При внезапной сильной боли, одышке, кровотечении, слабости одной стороны или нарушении речи нужна срочная медицинская помощь. Не откладывайте её ради подбора точек или покупки приложения.');
    }
    if(/не (?:пишите|пиши|звоните)|отписаться|не интересно|^(?:стоп|отмена)[.!]?$/i.test(text)){
      state.closed=true;return result('Хорошо, предложение продолжать не буду. Начать заново можно кнопкой «Новая беседа».');
    }
    if(state.closed)return result('Предложение остановлено. Для нового вопроса нажмите «Новая беседа».');
    const direct=detect(text);if(direct)state.direction=direct;
    if(/данн|конфиден|храните|сервер/i.test(text)){
      return result('Ответы этого блока формируются в браузере. Беседа хранится только в памяти открытой страницы; после перезагрузки она очищается. Через кнопку обращения откроется письмо: проверьте его перед отправкой и не указывайте медицинские данные.',[link('privacy.html','Конфиденциальность')]);
    }
    if(/хочу (?:человека|менеджера)|позовите|позови|связаться с (?:олегом|врачом)|написать олегу/i.test(text)){
      return result('Можно обратиться к Олегу. Кнопка откроет письмо — сообщение нужно отправить самостоятельно. Не добавляйте диагнозы и другие личные медицинские сведения.',[contact('Вопрос по сайту ТКМ')]);
    }
    if(/запис|на при[её]м|хочу консультац|консультац.{0,20}(?:цен|стои)|(?:цен|стои).{0,20}консультац/i.test(text)){
      state.direction='consultation';
      return result('Для личной консультации по ТКМ нужно согласовать с Олегом формат, стоимость и время. Здесь запись ещё не выполнена. В письме достаточно указать, что вы хотите обсудить формат консультации, без подробностей о здоровье.',[contact('Хочу уточнить условия консультации по ТКМ')]);
    }
    if(/оплат|перев[её]л|\bчек(?:а|ом|и)?\b|реквизит/i.test(text)){
      return result('Для покупки приложения свяжитесь с разработчиком: на странице продажи описана ручная проверка платежа и выдача персональной ссылки. Этот диалог не принимает деньги и не подтверждает оплату. Для консультации и сопровождения питания условия уточняются отдельно.',[appLink,contact('Вопрос об оплате приложения ТКМ')]);
    }
    if(state.direction==='application'){
      if(/цен|стои|сколько|руб|деньг/i.test(text))return result('На странице приложения указана полная версия за 4 350 ₽ бессрочно. Перед покупкой уточните у Олега актуальные условия и срок выдачи. Также предлагается бесплатная демо-версия на 7 дней.',[appLink,contact('Хочу приобрести приложение ТКМ')]);
      if(/демо|попроб|пробн|бесплат/i.test(text))return result('На странице приложения предлагается полнофункциональное демо на 7 дней с первого запуска. Чтобы получить его, напишите Олегу. Письмо ещё не отправлено.',[contact('Получить демо ТКМ'),appLink]);
      if(/android|андроид|iphone|айфон|mac|linux|телефон|windows|виндовс|установ/i.test(text))return result('Настольное приложение заявлено для Windows 10 и Windows 11, без отдельной установки Python. Поддержка Android, iPhone, macOS и Linux не подтверждена. Бесплатным веб-подбором можно пользоваться отдельно в браузере.',[appLink,link('#picker','Попробовать веб-подбор')]);
      if(/что умеет|возможност|функци|что входит|риодораку|экспорт|word|готовые диагноз|симптом/i.test(text))return result('На странице программы заявлены каталог из 500+ симптомов, ввод 24 показателей Риодораку, база готовых диагнозов, десять правил ТКМ и экспорт протокола в Word. Программа помогает специалисту подготовить список, а окончательное решение и противопоказания нужно проверить самостоятельно.',[appLink]);
      return result('Приложение ТКМ для Windows помогает собрать список точек с объяснением и сохранить протокол в Word. Оно служит вспомогательным инструментом: результат должен проверить врач. Что рассказать — о демо, совместимости или цене?',[appLink,contact('Получить демо ТКМ')]);
    }
    if(state.direction==='nutrition'){
      if(/диабет|почек|беремен|аллерг|лечебн|назнач|калори|килограмм|\bкг\b|сброс/i.test(text))return result('Могу объяснить материалы по системе Татьяны Малаховой, но личную лечебную диету, калорийность и темп похудения здесь не назначаю. При заболеваниях, беременности и индивидуальных ограничениях рацион нужно согласовать с врачом или диетологом.',[topics,contact('Вопрос об индивидуальной консультации по питанию')]);
      if(/меню|рацион|завтрак|обед|ужин|калькулятор/i.test(text))return result('В разделе питания есть конструктор дневного примера: 30 вариантов блюд и замены продуктов для завтрака, обеда и ужина. Он помогает планировать меню, но не учитывает индивидуально аллергии, лекарства и заболевания.',[topics]);
      if(/цен|стои|сколько|купить/i.test(text))return result('Материалы по питанию и конструктор на сайте доступны для знакомства. Условия личного сопровождения по питанию нужно уточнить у Олега; цену я не придумываю.',[topics,contact('Уточнить условия сопровождения по питанию')]);
      return result('В разделе по системе Татьяны Малаховой речь об устойчивых привычках: планировании меню, спокойном приёме пищи и разнообразии рациона. Это авторский подход без обещания результата. Хотите посмотреть основные принципы или пример дневного рациона?',[topics]);
    }
    if(state.direction==='consultation'){
      const response=base.respond(text);
      return result(response.text,response.links.length?response.links:[link('#picker','Открыть подбор точек'),contact('Вопрос о консультации по ТКМ')]);
    }
    if(/что (?:ты|вы) (?:умеете|умеешь)|помощ|здравств|привет|^да[.!]?$/i.test(text)||!text){
      return result('Помогу разобраться в ТКМ, познакомиться с приложением для Windows или питанием по Татьяне Малаховой. Выберите направление кнопкой или задайте вопрос.');
    }
    const response=base.respond(text);
    return result(response.text,response.links);
  }
  function respond(question,previous={},channel='site',hint=null){
    const text=String(question||'').trim().slice(0,2000);
    const state={...previous};
    if(channel==='vk'&&/данн|конфиден|храните|сервер/i.test(text))return policy.finalize(text,{text:'Переписка обрабатывается ВКонтакте и доступна администраторам сообщества. Помощник хранит состояние беседы и технические признаки повторов, а не просит диагнозы или платёжные данные. Для удаления локальных записей напишите «Удалить мои данные». Удаление самой переписки ВК выполняется средствами ВКонтакте.',links:[],state},catalog,channel);
    if(!state.closed&&!state.humanPending&&!detect(text)&&['application','nutrition','consultation'].includes(hint))state.direction=hint;
    const guarded=policy.before(text,state,catalog,channel);
    let result=guarded||legacyRespond(text,state);
    result.state={...state,...result.state};
    if(!guarded&&result.text===base.fallback){
      result={...result,legacy_unknown:true};
      result={...result,text:'Пока не нашёл в материалах сайта надёжный ответ и не хочу вводить вас в заблуждение. Можно посмотреть раздел ТКМ или написать Олегу — письмо откроется у вас, отправить его нужно самостоятельно.',links:[link('topics.html#tcm','Материалы по ТКМ'),contact('Вопрос по сайту ТКМ')],state:{...result.state,humanPending:true},proposed_action:{type:'human_handoff',reason:'answer_missing',delivery_status:'not_confirmed'}};
    }
    return policy.finalize(text,result,catalog,channel);
  }
  function rememberTurn(turns,question,answer){
    const normalize=value=>String(value).normalize('NFKC').replace(/\s+/g,' ').trim().toLocaleLowerCase('ru-RU');
    const key=normalize(answer);
    return [...turns.filter(turn=>normalize(turn.answer)!==key),{question,answer}].slice(-4);
  }
  return {respond,safeLink,detect,rememberTurn};
});
