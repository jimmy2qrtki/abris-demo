const modal=$('#modal')
function openModal(name,content){
 modal.innerHTML=`<div class="modalhead"><h2 id="modalName">${esc(name)}</h2>${actionIcon('close','X','Закрыть')}</div>${content}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function closeModal(){modal.close();modal.innerHTML=''}
function toast(text){clearTimeout(t);$('#toast').textContent=text;$('#toast').className='show';t=setTimeout(()=>$('#toast').className='',3100)}
const consent=(kind,value)=>{logs.unshift({kind,value,ts:Date.now(),v:'1.0'});logs=logs.slice(0,100);store('log',logs)}
function cookieBanner(){
 let el=$('#cookies')
 el.innerHTML=read('cookie',null)===null?`<section class="banner" aria-label="Выбор cookie"><div class="wrap"><div class="cookieText">${ic('Cookie',25)}<span>Мы используем cookie для работы сайта. Аналитика — только с вашего согласия. ${btn('prefs','Настроить','under')}</span></div><div class="buttons">${btn('decline','Отклонить','btn compact border')}${btn('accept','Принять','btn compact border')}</div></div></section>`:''
 document.body.classList.toggle('hascookie',!!el.innerHTML)
}
function preferences(){
 openModal('Настройки cookie',`<p>В этом демо настройки хранятся в вашем браузере. Внешние счётчики не подключены.</p>
 <label class="check"><input type="checkbox" checked disabled>Необходимые настройки сайта</label>
 <label class="check"><input id="analytics" type="checkbox" ${read('cookie',false)?'checked':''}>Разрешить аналитику</label>
 <div class="actions">${btn('decline','Отклонить','btn border')}${btn('saveCookie','Сохранить выбор','btn border')}</div>`)
}
function onCookie(value){
 consent('Аналитические cookie',value?'Приняты':'Отклонены')
 store('cookie',value);if(modal.open)closeModal();cookieBanner()
 if(route()[1]==='consents')render(false)
}
function showPrivacy(b){
 if(b.closest('.question')&&modal.open){
 const info=modal.querySelector('.consentText')
 if(info)info.remove();else b.closest('.check').insertAdjacentHTML('afterend',`<p class="small consentText">Демо проверяет поля локально. Данные и файл не отправляются. В этом браузере остаются только отметка о согласии и обезличенная карточка обращения.</p>`)
 return
 }
 openModal('Обработка данных','<p>Это демонстрационная форма. Используйте вымышленные значения. Имя, контакты, текст сообщения и содержимое файла не передаются и не добавляются в журнал.</p><p>В этом браузере сохраняются локальные правки, выбор настроек, время, версия согласия и обезличенная карточка тестового обращения. Очистить их можно через «Сбросить демо» в панели управления.</p><p class="small">Демонстрационная редакция 1.0. Для запуска понадобится собственная политика коллегии.</p>')
}
function messageScreen(kind){
 openModal(kind,`<p>Это пример канала связи. У коллегии пока нет подключённого здесь контакта. Для проверки можно заполнить тестовую форму.</p>${cta()}`)
}
function render(scroll=true){
 const parts=route(),[page,id,n]=parts
 if(page==='main'){ $('main')?.focus();return }
 document.body.classList.toggle('inadmin',page==='admin')
 if(modal.open)closeModal()
 if(page!=='admin')lastPage=parts.join('/')||'home'
 query=''
 const service=page==='service'?db.services.find(row=>row.id===id):null
 const label=service?.topics[n]||service?.seoTitle||service?.title||nav[page]||({admin:'Демо админки',team:'Работа в коллегии',post:db.posts.find(x=>x.id===id)?.title})[page]
 document.title=label?label+' | '+db.brand:db.seoTitle
 $('meta[name=description]').content=service?.seoDescription||service?.lead||db.seoDescription
 $('#site').innerHTML=page==='admin'?panel(id):header(page)+`<main id="main" tabindex="-1">${publicPage(parts)}</main>`+footer()
 if($('.menu'))$('.menu').setAttribute('aria-label','Открыть меню')
 if($('.tg'))$('.tg').setAttribute('aria-label','Telegram')
 if($('.searchbtn'))$('.searchbtn').setAttribute('aria-label','Найти услугу')
 if(scroll)window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(a?.hash&&a.hash===location.hash){
 if(modal.open)closeModal()
 if($('#mobile'))$('#mobile').hidden=true
 if(a.classList.contains('skip'))$('main').focus()
 window.scrollTo(0,0)
 }
 if(e.target===modal&&e.clientX!==0){
 const r=modal.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()
 }
 const b=e.target.closest('[data-do]')
 if(!b)return
 const [action,v,i]=b.dataset.do.split(':')
 switch(action){
 case 'menu':{let m=$('#mobile');m.hidden=!m.hidden;b.setAttribute('aria-expanded',!m.hidden);b.innerHTML=ic(m.hidden?'Menu':'X',28);break}
 case 'search':{let f=$('#finderBox');f.hidden=!f.hidden;$('#finder').value=query='';$('#results').innerHTML=cards();if(!f.hidden)$('#finder').focus();break}
 case 'group':filter=v;$('#finder').value=query='';$('.tabs').outerHTML=tabs();$('#results').innerHTML=cards();break
 case 'phone':messageScreen('Звонок в коллегию');break
 case 'telegram':case 'max':messageScreen(action==='max'?'MAX':'Telegram');break
 case 'ask':openModal('Задать вопрос адвокату',question(db.services.find(s=>s.id===v)));break
 case 'close':closeModal();break
 case 'prefs':preferences();break
 case 'decline':onCookie(false);break
 case 'accept':onCookie(true);break
 case 'saveCookie':onCookie($('#analytics').checked);break
 case 'privacy':e.preventDefault();showPrivacy(b);break
 case 'review':openModal('Отзыв на Яндекс Картах',`<p>После подключения карточки коллегии посетитель сможет перейти на Яндекс Карты, выбрать оценку и оставить отзыв.</p><div class="reviewSample"><small>Вымышленный пример для проверки оформления</small><p>«В разговоре разобрали мой вопрос по пунктам. После встречи у меня остался список документов для следующего шага».</p></div>${btn('close','Закрыть','btn border')}`);break
 case 'example':{
 const f=b.closest('form');f.elements.person.value='Алексей';f.elements.contact.value='demo@example.com';f.elements.message.value=f.dataset.purpose==='Карьера'?'Хотел бы узнать о работе в коллегии.':'Какие документы стоит подготовить к первой встрече и когда можно записаться?';f.elements.contact.setCustomValidity('');break}
 case 'edit':edit(v,i);break
 case 'remove':removeItem(v,i);break
 case 'status':leads[v].done=!leads[v].done;store('leads',leads);render(false);break
 case 'reset':restore();break
 }
})
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='finder'){query=el.value.trim();$('#results').innerHTML=cards()}
 if(el.id==='adminSearch')$('#rows').innerHTML=rows(true,el.value)
 if(el.form?.id==='seoForm'){$('.previewSEO span').textContent=el.form.elements.title.value;$('.previewSEO p').textContent=el.form.elements.desc.value}
 if(el.form?.id==='rateForm')$('#saved').innerHTML=''
 if(el.name==='contact'||el.name==='message')el.setCustomValidity('')
})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.name!=='attachment')return
 const f=el.files[0]
 if(f&&(f.size>10485760||!/\.(pdf|docx?|png|jpe?g)$/i.test(f.name))){
 el.value='';el.parentNode.querySelector('span').textContent='Выберите PDF, DOC, DOCX, JPG или PNG до 10 МБ';return}
 el.parentNode.querySelector('span').textContent=f?f.name:'Прикрепить документ · до 10 МБ'
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 const f=e.target,data=new FormData(f)
 if(f.id==='rateForm'){
 db.prices.forEach((p,i)=>{p.amount=+data.get('r'+i);p.from=data.has('from'+i)})
 save();$('#saved').innerHTML=`<div class="success">${ic('CircleCheck')}<div>Цены обновлены. ${link('home','Главная','under')} · ${link('prices','Прайс','under')} ${db.services.length?' · '+link('service/'+db.services[0].id,'Пример услуги','under'):''}</div></div>`;toast('Цены сохранены')
 }else if(f.id==='seoForm'){
 db.seoTitle=data.get('title');db.seoDescription=data.get('desc');save();toast('Настройки сохранены')
 }else if(f.classList.contains('question')){
 if(data.get('fax')||!data.has('agree'))return
 let contact=data.get('contact').trim(),el=f.elements.contact
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)&&!(/^\+?[\d ()-]+$/.test(contact)&&contact.replace(/\D/g,'').length>=7&&contact.replace(/\D/g,'').length<=15)){
 el.setCustomValidity('Укажите телефон или адрес электронной почты');el.reportValidity();return
 }
 if(data.get('message').trim().length<5){f.elements.message.setCustomValidity('Опишите вопрос подробнее');f.elements.message.reportValidity();return}
 consent('Обработка данных · форма','Дано')
 leads.unshift({name:data.get('topic')||f.dataset.purpose,file:!!f.elements.attachment.files.length,ts:Date.now(),done:false})
 leads=leads.slice(0,50);store('leads',leads)
 f.reset();f.querySelector('.file span').textContent=f.dataset.purpose==='Карьера'?'Прикрепить резюме · до 10 МБ':'Прикрепить документ · до 10 МБ'
 openModal('Форма проверена',`<div class="success">${ic('CircleCheck')}Тестовая заявка появилась в демо админки</div><p>Внешней отправки не было. Текст сообщения, контакты и файл не сохранены.</p><div class="actions">${link('admin/inbox','Посмотреть заявку','btn')}${btn('close','Закрыть','btn border')}</div>`)
 }
})
window.addEventListener('hashchange',()=>render())
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#mobile')&&!$('#mobile').hidden)$('.menu').click()})
render();cookieBanner()
