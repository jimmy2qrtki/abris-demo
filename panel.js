const sections={rates:['Banknote','Цены'],catalog:['Layers3','Услуги'],articles:['Newspaper','Публикации'],inbox:['MessagesSquare','Заявки'],seo:['Search','Настройки SEO'],consents:['ShieldCheck','Журнал согласий']}
const num=()=>Date.now().toString(36)
const adHead=(h,action='')=>`<div class="sectionHead"><h2>${h}</h2>${action}</div>`
const actionIcon=(a,icon,label)=>`<button aria-label="${esc(label)}" title="${esc(label)}" class="icon" data-do="${a}">${ic(icon,18)}</button>`
function panel(tab='rates'){
 if(!sections[tab])tab='rates'
 return `<div class="admin"><header><div class="wrap bar">${logo()}<span class="tag">Демо админки</span>${link(lastPage,ic('Monitor',18)+'На сайт','btn border compact')}</div></header>
 <main id="main" class="wrap dashboard"><aside>${Object.entries(sections).map(([k,[i,label]])=>link('admin/'+k,ic(i,18)+label,k===tab?'on':'')).join('')}</aside>
 <div class="sheet"><p class="muted note">Все изменения видны только в этом браузере. ${btn('reset','Сбросить демо','under')}</p>
 ${renderTab(tab)}</div></main></div>`
}
function renderTab(tab){
 if(tab==='rates')return `${adHead('Единый реестр цен')}<p>Измените стоимость консультации. Новая цена появится на главной, в прайсе и в связанных услугах.</p>
 <form id="rateForm">${db.prices.map((p,i)=>{
 const used=db.services.filter(s=>s.rates.includes(p.id))
 return `<div class="rate"><div><strong>${esc(p.title)}</strong><small>${used.length?'Связано с услугами · '+used.length:'В общем прайсе'}</small></div>
 <label class="check"><input name="from${i}" type="checkbox" ${p.from?'checked':''}>от</label><label class="rub"><input type="number" step="1" min="0" max="9999999" required aria-label="${esc(p.title)}" name="r${i}" value="${p.amount}"> ₽</label></div>`}).join('')}
 <div class="actions"><button class="btn">Сохранить цены</button>${link('prices','Открыть прайс','under')}</div><div role="status" id="saved"></div></form>`
 if(tab==='catalog'||tab==='articles'){
 let services=tab==='catalog'
 return adHead(services?'Услуги':'Публикации',btn('edit:'+tab+':new',ic('Plus',17)+'Добавить','btn compact'))+(services?inputSearch('adminSearch','Найти раздел или тему'):'')+`<div id="rows">${rows(services)}</div>`
 }
 if(tab==='seo')return `${adHead('Поисковая выдача')}<p>Предпросмотр главной страницы. Для каждой услуги можно задать свой заголовок и описание в разделе «Услуги».</p>
 <form id="seoForm"><label>Заголовок страницы<input name="title" value="${esc(db.seoTitle)}" required maxlength="120"></label><label>Описание<textarea name="desc" required maxlength="290" rows="3">${esc(db.seoDescription)}</textarea></label>
 <div class="previewSEO"><span>${esc(db.seoTitle)}</span><p>${esc(db.seoDescription)}</p></div><p class="small">Индексация демо отключена. Рекламные системы не подключены.</p>
 <button class="btn">Сохранить</button></form>`
 if(tab==='inbox')return adHead('Тестовые обращения',link('service/consult','Попробовать форму','under'))+'<p>Здесь видны только тестовые карточки. Содержимое полей и файлы не сохраняются.</p>'+ (leads.map((r,i)=>`<div class="record"><div><small>${date(r.ts,true)} · ${r.file?'С вложением':'Без вложения'}</small><strong>${esc(r.name)}</strong></div>${btn('status:'+i,r.done?'Обработано':'Новое','tag')}</div>`).join('')||'<div class="empty">Тестовых обращений пока нет.</div>')
 return adHead('Журнал согласий',btn('prefs','Настроить cookie','under'))+'<p>Локальный пример журнала. Указаны время, версия документа и выбор посетителя. IP-адрес не собирается.</p>'+(logs.map(r=>`<div class="record"><div><small>${date(r.ts,true)} · версия ${esc(r.v)}</small><strong>${esc(r.kind)}</strong></div><span class="tag">${esc(r.value)}</span></div>`).join('')||'<div class="empty">Записей пока нет.</div>')
}
function rows(services,q=''){
 const list=services?db.services.filter(s=>matches(s,q)):db.posts
 const mode=services?'catalog':'articles'
 return list.map(s=>`<div class="record"><div><small>${services?labels[s.kind]+' · тем '+s.topics.length:esc(s.type)+' · '+date(s.date)}</small>${link((services?'service':'post')+'/'+s.id,esc(s.title))}</div>
 <div class="tools">${actionIcon('edit:'+mode+':'+s.id,'Pencil','Изменить «'+s.title+'»')}${actionIcon('remove:'+mode+':'+s.id,'Trash2','Удалить «'+s.title+'»')}</div></div>`).join('')||'<p class="empty">Здесь пока нет записей.</p>'
}
function edit(tab,id){
 const service=tab==='catalog', list=service?db.services:db.posts
 const s=list.find(x=>x.id===id) || (service?practice('','Scale','',''):{id:'',title:'',type:'Статья',text:'',date:new Date().toISOString().slice(0,10)})
 openModal((s.id?'Изменить ':'Добавить ')+(service?'услугу':'публикацию'),`<form id="editor">
 <label>Название<input name="title" maxlength="160" required value="${esc(s.title)}"></label>
 ${service?`<label>Для кого<select name="kind">${Object.entries(labels).map(([k,v])=>`<option value="${k}" ${s.kind===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label>Описание<textarea name="lead" rows="3" maxlength="4000" required>${esc(s.lead)}</textarea></label>
 <label>Темы, каждая с новой строки<textarea name="topics" rows="3" maxlength="4000">${esc(s.topics.join('\n'))}</textarea></label>
 <details><summary>Тарифы и видео</summary>
 ${db.prices.map(p=>`<label class="check"><input type="checkbox" name="rates" value="${p.id}" ${s.rates.includes(p.id)?'checked':''}>${esc(p.title)}</label>`).join('')}
 <label class="check"><input name="video" type="checkbox" ${s.video?'checked':''}>Показывать видео о консультации</label>
 <label>Проверить своё видео до перезагрузки<input type="file" accept="video/mp4,video/webm" name="clip"></label><small>Для просмотра в этом окне, без загрузки на сервер.</small></details>
 <details><summary>Настроить SEO</summary><label>Заголовок для поиска<input name="seoTitle" maxlength="120" value="${esc(s.seoTitle)}"></label><label>Описание<textarea name="seoDescription" maxlength="300">${esc(s.seoDescription)}</textarea></label><label>Ключевые фразы для поиска на сайте<input name="keywords" maxlength="250" value="${esc(s.keywords)}"></label></details>`:
 `<div class="two"><label>Рубрика<select name="type"><option>Статья</option><option ${s.type==='Новость'?'selected':''}>Новость</option></select></label><label>Дата<input type="date" name="date" value="${esc(s.date)}" required></label></div><label>Текст<textarea name="text" rows="7" maxlength="9000" required>${esc(s.text)}</textarea></label>`}
 <p class="error" role="alert"></p><button class="btn">Сохранить</button></form>`)
 $('#editor').onsubmit=e=>{
 e.preventDefault()
 const f=new FormData(e.target),entry={...s,title:f.get('title').trim(),id:s.id||'new'+num()}
 if(!entry.title){$('#editor .error').textContent='Укажите название';return}
 if(service){
 let rates=f.getAll('rates')
 if(!rates.length){$('#editor .error').textContent='Выберите хотя бы один тариф';return}
 Object.assign(entry,{lead:f.get('lead'),kind:f.get('kind'),rates,video:f.has('video'),topics:f.get('topics').split('\n').map(x=>x.trim()).filter(Boolean),seoTitle:f.get('seoTitle'),seoDescription:f.get('seoDescription'),keywords:f.get('keywords')})
 let clip=f.get('clip')
 if(clip?.size>0){
 if(!['video/mp4','video/webm'].includes(clip.type)){$('#editor .error').textContent='Выберите видео MP4 или WebM';return}
 if(media[entry.id])URL.revokeObjectURL(media[entry.id])
 media[entry.id]=URL.createObjectURL(clip);entry.video=true
 }
 }else Object.assign(entry,{type:f.get('type'),date:f.get('date'),text:f.get('text')})
 if(s.id)list[list.indexOf(s)]=entry;else list.unshift(entry)
 save();closeModal();render(false);toast('Изменения сохранены в этом браузере')
 }
}
function confirmAction(title,text,label,fn){
 openModal(title,`<p>${esc(text)}</p><div class="actions">${btn('close','Отмена','btn border')}<button class="btn" id="confirmIt">${label}</button></div>`)
 $('#confirmIt').onclick=()=>{closeModal();fn();render(false)}
}
function removeItem(tab,id){
 let list=tab==='catalog'?db.services:db.posts,i=list.findIndex(p=>p.id===id)
 if(i<0)return
 confirmAction('Удалить запись?','«'+list[i].title+'» исчезнет из вашей версии сайта.','Удалить',()=>{list.splice(i,1);save();toast('Запись удалена')})
}
function restore(){
 confirmAction('Восстановить демо?','Локальные правки, обращения и история согласий в этом браузере будут очищены.','Восстановить',()=>{
 db=structuredClone(original);logs=[];leads=[];filter='person';query='';Object.values(media).forEach(u=>URL.revokeObjectURL(u));media={}
 save();store('log',[]);store('leads',[]);store('cookie',null);cookieBanner();toast('Начальные данные восстановлены')
 })
}
