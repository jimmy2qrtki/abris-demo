const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const esc=v=>String(v??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const nl=t=>esc(t).replaceAll('\n','<br>')
const key='abris.preview.1:'+location.pathname.replace(/index[.]html$/,'')+':'
let inMemory={}
function read(n,fallback){try{return JSON.parse(localStorage.getItem(key+n))??fallback}catch{return inMemory[n]??fallback}}
function store(n,v){try{localStorage.setItem(key+n,JSON.stringify(v))}catch{inMemory[n]=v;toast('Данные доступны только до перезагрузки')}}
let db=read('data',structuredClone(original)),logs=read('log',[]),leads=read('leads',[]),lastPage='home',filter='person',query='',t, media={}
const save=()=>store('data',db)
const ic=(k,s=20)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[k]||paths.Scale}</svg>`
const tg=`<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2.4 11.6C8.6 8.9 14 6.7 20.1 4.2c1.7-.7 2.4.1 2.1 1.8l-2.6 13.3c-.2 1.2-.9 1.7-2.1.9l-6-4.4c-.5-.4-.4-.7.1-1.2L18 8.4c.4-.5.2-.7-.4-.3l-8.5 5.4c-.9.6-1.6.7-2.6.4l-4.1-1.2c-.9-.3-.8-.8 0-1.1Z"/></svg>`
const link=(to,txt,cls='')=>`<a href="#${to}" class="${cls}">${txt}</a>`
const btn=(action,txt,cls='btn')=>`<button type="button" class="${cls}" data-do="${action}">${txt}</button>`
const labels={person:'Физическим лицам',company:'Юридическим лицам'}
const nav={services:'Услуги',prices:'Цены',about:'О коллегии',posts:'Публикации',reviews:'Отзывы',contacts:'Контакты'}
const logo=()=>link('home',`<img src="assets/mark.svg" width="52" height="52" alt=""><span>${esc(db.brand)}<small>Коллегия адвокатов</small></span>`,'logo')
const phone=()=>btn('phone',ic('Phone',18)+' '+esc(db.tel),'phone')
const cta=(id='')=>btn('ask:'+id,ic('MessageSquareText',20)+'Задать вопрос адвокату')
const demoLink=()=>link('admin',ic('LayoutDashboard',17)+'Демо админки','demoLink')
const route=()=>location.hash.slice(1).split('/')
function header(page){
 let links=Object.entries(nav).map(([k,v])=>link(k,v,(k===page||k==='services'&&page==='service'||k==='posts'&&page==='post')?'current':'')).join('')
 return `<header><div class="wrap bar">${logo()}<nav>${links}</nav><div class="contactbar">${phone()}${btn('telegram',tg,'tg')}</div>${btn('menu',ic('Menu',28),'menu')}</div>
 <div id="mobile" hidden>${links}${link('team','Стать частью команды')}${demoLink()}${phone()}</div></header>`
}
function footer(){
 return `<footer><div class="wrap"><div class="footer-row">${logo()}${link('team','Адвокатам и помощникам')}${link('contacts','Как нас найти')}${demoLink()}</div>
 <div class="footer-row small"><span>Демо • Все данные условны. Обращения не отправляются.</span>${btn('privacy','Обработка данных','text')}${btn('prefs','Настройки cookie','text')}<a href="assets/credits.txt" target="_blank" rel="noopener">Авторы</a></div></div></footer>`
}
function price(id){let p=db.prices.find(x=>x.id===id);return p?(p.from?'от ':'')+new Intl.NumberFormat('ru-RU').format(p.amount)+' ₽':''}
function tariffList(rates=db.prices.map(p=>p.id)){
 return `<table class="prices"><thead><tr><th>Вид помощи</th><th>Стоимость</th></tr></thead><tbody>${rates.map(k=>db.prices.find(p=>p.id===k)).filter(Boolean).map(p=>`<tr><td>${esc(p.title)}</td><td>${price(p.id)}</td></tr>`).join('')}</tbody></table>`
}
const crumbs=(title,mid='')=>`<div class="crumbs">${link('home','Главная')}${ic('ChevronRight',15)}${mid?link(mid,nav[mid])+ic('ChevronRight',15):''}<span>${esc(title)}</span></div>`
const title=(name,mid='')=>crumbs(name,mid)+`<h1>${esc(name)}</h1>`
const inputSearch=(id,ph)=>`<label class="search">${ic('Search')}<input type="search" id="${id}" aria-label="${ph}" placeholder="${ph}" autocomplete="off"></label>`
const tabs=()=>`<div class="tabs">${Object.entries(labels).map(([v,s])=>`<button class="${v===filter?'on':''}" data-do="group:${v}" aria-pressed="${v===filter}">${s}</button>`).join('')}</div>`
function services(home=false){
 return `<section class="wrap services ${home?'homeSect':''}" id="practices"><div class="sectionHead">${home?'<h2>Направления практики</h2>':''}${tabs()}${home?btn('search',ic('Search',23),'searchbtn'):inputSearch('finder','Найти услугу или тему')}</div>
 ${home?'<div id="finderBox" hidden>'+inputSearch('finder','Поиск по всем услугам')+'</div>':''}
 <div id="results" class="cards" aria-live="polite">${cards()}</div></section>`
}
const norm=v=>v.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9 ]/gi,' ')
function matches(s,q){
 const source=norm([s.title,...s.topics,s.lead,s.keywords||''].join(' '))
 return norm(q).trim().split(/\s+/).every(word=>source.includes(word.length>4?word.slice(0,-2):word))
}
function cards(){
 let items=db.services.filter(s=>query?matches(s,query):s.kind===filter)
 if(!items.length)return `<p class="empty">По этому запросу услуг нет. ${btn('ask:','Описать свой вопрос','under')}</p>`
 return items.map(s=>{
 let item=query?s.topics.findIndex(k=>matches({title:k,topics:[],lead:''},query)):-1
 let note=item>=0?s.topics[item]:query?labels[s.kind]:s.rates.includes('talk')?(s.id==='consult'?'Устно · ':'Консультация · ')+price('talk'):price(s.rates[0])
 return link('service/'+s.id+(item>=0?'/'+item:''),`${ic(s.icon,32)}<div><h3>${esc(s.title)}</h3><span>${esc(note)}</span></div>`,'card')
 }).join('')
}
function home(){
 return `<section class="hero"><div class="building" aria-hidden="true"></div>
 <div class="wrap heroInner"><div class="eyebrow">Адвокатская помощь в Москве</div>
 <h1>Защита ваших<br><em>прав и интересов</em></h1>
 <p>Помогаем частным лицам и бизнесу решать правовые вопросы. От первой консультации до защиты в суде.</p>
 <div class="actions">${cta()}${link('prices','Услуги и цены','btn border')}</div></div>
 <div class="owner">${demoLink()}</div></section>
 ${services(true)}
 <section class="feature"><div class="wrap half"><div><div class="eyebrow">Первая встреча</div><h2>Как подготовиться к консультации</h2><p>Короткое видео о том, с чего начать, какие документы собрать и о чём спросить адвоката.</p>${link('service/consult','Подробнее о консультации','under')}</div>${video('home')}</div></section>
 <div class="wrap posts homeSect"><div class="sectionHead"><h2>Публикации</h2>${link('posts','Все материалы','under')}</div>${posts(3)}</div>
 ${contactSection()}`
}
function video(id){let own=media[id];return `<video aria-label="Как подготовиться к консультации" playsinline controls preload="none" ${own?'':'poster="assets/poster.jpg"'} src="${own||'assets/consultation.mp4'}"></video>`}
const channelButtons=()=>`<div class="channels">${btn('telegram',tg+' Telegram','btn border')}${btn('max',ic('MessageCircle')+' MAX','btn border')}</div>`
function contactSection(){
 return `<section class="feature"><div class="wrap half"><div><div class="eyebrow">Консультация</div><h2>Задайте вопрос адвокату</h2><p>Опишите ситуацию своими словами. Чтобы начать разговор, достаточно нескольких предложений.</p>${phone()}${channelButtons()}</div>${question()}</div></section>`
}
function question(s,topic='',job=false){
 let opts=s?.topics?.length?`<label>Тема<select name="topic"><option>${esc(s.title)}</option>${s.topics.map(k=>`<option ${k===topic?'selected':''}>${esc(k)}</option>`).join('')}</select></label>`:job?'<label>Позиция<select name="topic"><option>Адвокат</option><option>Помощник адвоката</option><option>Стажёр</option></select></label>':''
 return `<form class="question" data-purpose="${job?'Карьера':esc(s?.title??'Общий вопрос')}">
 <div class="formNote">Демо без отправки. Используйте вымышленные данные. ${btn('example','Заполнить пример','under')}</div>
 ${opts}<label>${job?'О себе':'Ваш вопрос'}<textarea name="message" minlength="5" maxlength="1600" rows="3" placeholder="${job?'Расскажите о своём опыте':'Кратко опишите ситуацию'}" required></textarea></label>
 <div class="two"><label>Имя<input name="person" placeholder="Как к вам обращаться" required maxlength="60" pattern=".*[^ ].*"></label><label>Телефон или почта<input type="text" name="contact" required maxlength="100" placeholder="Для ответа" autocomplete="off"></label></div>
 <input tabindex="-1" aria-hidden="true" class="trap" name="fax" autocomplete="off" type="text">
 <label class="file">${ic('Paperclip',18)}<span>Прикрепить ${job?'резюме':'документ'} · до 10 МБ</span><input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" name="attachment"></label>
 <label class="check"><input type="checkbox" name="agree" required><span>Соглашаюсь на ${btn('privacy','обработку персональных данных','under')}</span></label>
 <button class="btn" type="submit">${job?'Оставить отклик':'Отправить вопрос'}</button></form>`
}
function service(s,n){
 if(!s)return missing()
 let topic=s.topics[n],name=topic||s.title
 return `<div class="wrap page">${topic?crumbs(s.title,'services').replace('<span>'+esc(s.title)+'</span>',link('service/'+s.id,esc(s.title),'under')):crumbs(s.title,'services')}<h1>${esc(name)}</h1>
 <div class="dual"><div><div class="tablecard">${tariffList(s.rates)}<div class="inline">${phone()}<small>Демонстрационные тарифы</small></div></div>
 <h2>Чем поможет адвокат</h2><p>${nl(s.lead)}</p>
 ${s.topics.length?`<h2>Вопросы по теме</h2><div class="topiclist">${s.topics.map((v,i)=>link('service/'+s.id+'/'+i,esc(v),topic===v?'active':'')).join('')}</div>`:''}
 ${s.video?'<h2>Перед встречей</h2>'+video(s.id):''}</div>
 <div class="askcard"><h2>Задать вопрос</h2>${question(s,topic)}</div></div></div>`
}
const bodyPage=(name,html)=>`<section class="wrap page">${title(name)}${html}</section>`
function posts(limit){
 return db.posts.slice(0,limit||db.posts.length).map(p=>link('post/'+p.id,`<span>${esc(p.type)}</span><h3>${esc(p.title)}</h3><time>${date(p.date)}</time>`,'postrow')).join('')||'<p>Публикаций пока нет.</p>'
}
function date(iso,time=false){return new Date(iso).toLocaleString('ru-RU',time?{dateStyle:'short',timeStyle:'short'}:{year:'numeric',month:'long',day:'numeric'})}
function article(p){
 if(!p)return missing()
 return `<div class="wrap page">${crumbs(p.type,'posts')}<article><div class="eyebrow">${esc(p.type)} · ${date(p.date)}</div><h1>${esc(p.title)}</h1><p>${nl(p.text)}</p>${cta()}</article></div>`
}
function contacts(){
 return bodyPage('Контакты',`<div class="half"><div class="contact"><div class="eyebrow">Условный адрес</div><h2>Москва, ул. Садовая, 7</h2><p>Понедельник — пятница, 9:00–19:00<br>Очная встреча по записи.</p>${phone()}${channelButtons()}<h3>Как пройти от метро</h3><p>От выхода № 2 пройдите прямо вдоль сквера, затем поверните налево. Вход в здание со стороны Садовой улицы.</p>${cta()}</div>
 <div><div class="map"><svg viewBox="0 0 480 360" role="img" aria-label="Пример пешеходного маршрута от метро до офиса">
 <rect height="360" width="480" fill="#e7e7e0"/><path d="M0 94h480M0 258h480M135 0v360M345 0v360" stroke="white" stroke-width="26"/><path d="M0 20 475 324M390 0 478 76" stroke="white" stroke-width="9"/>
 <path fill="#c3d6c6" d="M4 112h114v127H4zM370 128h110v110H370zM165 270h157v90H165z"/>
 <text x="146" y="69" fill="#3c544d">Садовая улица</text><text x="37" y="185" fill="#416445">Сквер</text>
 <path d="M135 298v-204h210v-36" fill="none" stroke="#17584b" stroke-dasharray="6 7" stroke-width="5"/><circle cx="135" cy="298" r="20" fill="#ae483e"/><text x="126" y="305" font-weight="bold" fill="white" font-size="21">М</text>
 <text x="171" y="307" fill="#174438">Выход № 2</text><circle cx="345" cy="58" r="12" fill="#174438"/><text x="368" y="64" fill="#174438" font-weight="bold">Абрис</text></svg></div>
 <p class="small">Демонстрационная схема. Точный адрес и карта Яндекса появятся после согласования.</p></div></div>`)
}
function reviews(){
 return bodyPage('Отзывы',`<div class="half"><div><div class="eyebrow">Яндекс Карты</div><h2>Впечатления о работе коллегии</h2><p>Здесь можно будет прочитать отзывы о консультациях и перейти в карточку коллегии на Яндекс Картах, чтобы поделиться своим опытом.</p>${btn('review','Как оставить отзыв','btn border')}</div><div class="review">
 <div class="inline"><h3>Отзывы на Яндексе</h3><span class="tag">Пример</span></div>
 <p>В этом блоке появятся оценка, дата и текст отзыва из карточки организации. Реальные отзывы пока не подключены.</p>
 ${btn('review','Посмотреть пример отзыва','under')}</div></div>`)
}
function about(){return bodyPage('О коллегии',`<div class="half"><div><div class="eyebrow">Абрис · Москва</div><h2>От вопроса до решения</h2>
 <p>Сначала вы рассказываете о ситуации и о том, какого результата хотите добиться. Мы подбираем адвоката по направлению и договариваемся о разговоре.</p>
 <p>На встрече разбираем документы и возможные варианты действий. До начала работы согласуем её объём, сроки и стоимость.</p>
 ${cta()}</div><div class="review"><h2>Присоединиться к коллегии</h2><p>Приглашаем адвокатов, помощников и стажёров. Расскажите, в какой области вы специализируетесь и чем хотите заниматься.</p>${link('team','Узнать о сотрудничестве','btn border')}</div></div>`)}
function team(){return bodyPage('Работа в коллегии',`<div class="half"><div><h2>Адвокатам и помощникам</h2><p>Нам интересны коллеги с опытом судебной работы и начинающие специалисты. Расскажите о своей практике или выберите позицию помощника.</p><h3>Как проходит знакомство</h3><p>Обсудим интересующие вас направления, формат сотрудничества и организацию работы с доверителями.</p></div>${question(null,'',true)}</div>`)}
function missing(){return bodyPage('Страница недоступна',link('services','Все услуги','btn'))}
function publicPage([page,id,n]){
 switch(page){
 case 'home':case '':return home()
 case 'services':return `<div class="wrap">${title('Услуги')}</div>${services()}`
 case 'service':return service(db.services.find(s=>s.id===id),n)
 case 'prices':return bodyPage('Стоимость услуг',`<div class="dual"><div class="tablecard">${tariffList()}<div class="inline">${phone()}<small>Цены указаны для примера</small></div></div><div><h2>Обсудим вашу задачу</h2><p>Точный объём работы и стоимость согласуем после знакомства с документами.</p>${cta()}</div></div>`)
 case 'posts':return bodyPage('Публикации',posts())
 case 'post':return article(db.posts.find(p=>p.id===id))
 case 'reviews':return reviews()
 case 'about':return about()
 case 'team':return team()
 case 'contacts':return contacts()
 default:return missing()
 }
}
