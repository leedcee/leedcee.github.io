const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
let en=false
const tr=(a,b)=>en?b:a,base='https://github.com/leedcee/',svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
all('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon))
const projects=[
{title:'Restaurant Delivery',repo:'restaurant-delivery-microservices',img:'delivery',file:'internal/integration/outbox.go',tags:['Go','PostgreSQL','SSE','React'],
desc:['Как передать заказ, если ресторан временно недоступен? Сохраняю событие вместе с заказом и повторяю отправку в фоне.','How do you deliver an order when a restaurant is offline? I save the event with the order and retry delivery in the background.'],
flow:[['API','Проверяю цены, остатки и ключ идемпотентности запроса.','Validate prices, available stock and the idempotency key.'],['PostgreSQL','Создание заказа, списание остатков и запись события в outbox проходят в одной транзакции.','A single transaction creates the order, updates stock and writes the outbox event.'],['Worker','Фоновый обработчик забирает событие и увеличивает паузу после каждой неудачной попытки.','The worker picks up the event and increases the delay after each failed attempt.'],['Restaurant','Ресторан получает заказ по HTTP. Идентификатор события помогает распознать повтор.','The restaurant receives the order over HTTP. An event ID helps detect duplicates.']],
note:['Задержка растёт от 2 до 64 секунд. Случайная добавка разносит повторные запросы во времени.','The base delay grows from 2 to 64 seconds. Jitter spreads retries over time.']},
{title:'UplinkWatch',repo:'uplinkwatch',img:'watch',file:'internal/checker/checker.go',tags:['Go','Prometheus','Grafana'],
desc:['Монитор проверяет сайт с компьютера пользователя под Windows. Видно, где именно оборвался запрос, от DNS до проверки страницы.','A Windows monitor tests websites from the user’s computer and pinpoints the failing step, from DNS to content validation.'],
flow:[['DNS','Получаю IP-адрес по имени сайта.','Resolve the hostname to an IP address.'],['TCP','Проверяю соединение с портом сервера.','Connect to the server port.'],['TLS','Для HTTPS проверяю установку защищённого соединения.','For HTTPS, check the secure handshake.'],['HTTP','Сравниваю код ответа с ожидаемыми статусами.','Match the response code against expected statuses.'],['Content','Проверяю, есть ли ожидаемый текст в ответе.','Check the response for expected text.']],
note:['Отличаю таймаут DNS от других ошибок разрешения имени. Причину сбоя можно вывести отдельно на панели.','Distinguish a DNS timeout from other resolution errors so the dashboard can show the cause.']}]
const groups=[
['Знаю','Skills',['Go','SQL','REST','SSE','OpenAPI','TypeScript','React']],
['Использую','Tools',['PostgreSQL','pgx','chi','Docker','Linux','GitHub Actions','Prometheus','Grafana','OpenTelemetry','Playwright']],
['Изучаю','Learning',['Распределённые системы','Отказоустойчивость']]]
const glyph={SQL:'◉',REST:'⇄',SSE:'◌',pgx:'⚙',chi:'⑂',Playwright:'◒','Распределённые системы':'⑂','Отказоустойчивость':'◇'}
function render(){
document.documentElement.lang=en?'en':'ru'
all('[data-en]').forEach(e=>{e.dataset.ru??=e.textContent;e.textContent=en?e.dataset.en:e.dataset.ru})
$('#lang').textContent=en?'RU':'EN'

if($('#case'))return story(location.pathname.endsWith('watch.html')?1:0)

$('#skills').innerHTML=groups.map(([ru,eng,items],i)=>'<div class="skillrow"><h3><span class="n">0'+(i+1)+'</span>'+tr(ru,eng)+'</h3><div class="actions">'+items.map((t,j)=>{
let k=Object.keys(icons).find(k=>k.toLowerCase()===t.toLowerCase().replaceAll(' ',''))||(t==='OpenAPI'?'Openapiinitiative':null)
let label=en&&i===2?['Distributed systems','Fault tolerance'][j]:t
return '<button class="chip" data-skill="'+t+'"><i aria-hidden="true">'+(k?svg(k):glyph[t])+'</i>'+label+'</button>'}).join('')+'</div></div>').join('')

}
function openProject(i){location.href=projects[i].img+'.html'+(en?'?lang=en':'')}

all('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d&& !d.matches(':hover'))d.close()}))

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const root=document.documentElement
function themeIcon(){
 const dark=root.classList.contains('night')
 $('#theme').textContent=dark?'☼':'☾'
 $('#theme').setAttribute('aria-pressed',String(dark))
}
themeIcon()
$('#theme').onclick=()=>{
 const flip=()=>{
  const dark=root.classList.toggle('night')
  themeIcon()
  try{localStorage.setItem('portfolioTheme',dark?'night':'day')}catch{}
 }
 if(reduced.matches||!document.startViewTransition)return flip()
 const box=$('#theme').getBoundingClientRect()
 const x=box.x+box.width/2,y=box.y+box.height/2
 const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))
 const transition=document.startViewTransition(flip)
 transition.ready.then(()=>root.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+radius+'px at '+x+'px '+y+'px)']},{duration:480,easing:'ease-in-out',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})
}
try{en=localStorage.getItem('language')==='en'}catch{}
if(location.search.includes('lang=en'))en=true
$('#lang').onclick=()=>{en=!en;try{localStorage.setItem('language',en?'en':'ru')}catch{}render()}




if($('#skills'))$('#skills').addEventListener('click',e=>{
let btn=e.target.closest('.chip');if(!btn)return
let t=btn.dataset.skill,d=$('#detail')
let list=['Go','GitHub Actions','Docker','Prometheus','Grafana','Отказоустойчивость','Linux'].includes(t)?[0,1]:[0]
let info={
SQL:['Транзакции и обновление остатков','Transactions and stock updates'],
SSE:['Обновление статуса заказа без перезагрузки','Live order status updates'],
OpenAPI:['Контракт REST API','REST API contract'],
TypeScript:['Типы заказов, меню и корзины','Order, menu and cart types'],
React:['Каталог и оформление заказа','Catalogue and checkout'],
pgx:['Подключение к PostgreSQL','PostgreSQL connections'],
chi:['Маршрутизация HTTP-запросов','HTTP routing'],
Playwright:['Сквозные тесты интерфейса','End-to-end browser tests'],
Prometheus:['Сбор метрик сервисов','Service metrics'],
Grafana:['Панели мониторинга','Monitoring dashboards'],
OpenTelemetry:['Трассировка запросов','Request tracing'],
'GitHub Actions':['Автоматические проверки','Automated checks'],
Docker:['Запуск окружения через Compose','Local setup with Compose'],
'Распределённые системы':['Передача событий через outbox','Event delivery via outbox'],
'Отказоустойчивость':['Повторные попытки и диагностика сбоев','Retries and failure diagnosis'],
PostgreSQL:['Хранение заказов и событий','Order and event storage'],
REST:['HTTP API для каталога и заказов','Catalogue and order API'],
Go:['Сервисы и сетевые проверки','Backend services and network checks'],
Linux:['Запуск и тестирование сервисов','Running and testing services']}
d.innerHTML='<div class="topline"><h2>'+btn.lastChild.textContent+'</h2><button aria-label="Close">×</button></div><div class="view"><p>'+tr(...info[t])+'</p><div class="actions">'+list.map(i=>'<button class="btn" data-i="'+i+'">'+projects[i].title+' →</button>').join('')+'</div></div>'
d.querySelector('button').onclick=()=>d.close()
all('[data-i]').forEach(a=>a.onclick=()=>{d.close();openProject(+a.dataset.i)})
d.showModal()
})
let face=0
if($('#petal')){
$('#petal').onclick=()=>{
if(!reduced.matches)$('#petal svg').animate([{transform:'scale(1)'},{transform:'scale(.83) rotate(-12deg)',offset:.22},{transform:'scale(1.09) rotate(9deg)',offset:.6},{transform:'scale(1)'}],{duration:480,easing:'ease-out'})
face=(face+1)%3
$('#petal').className=['','wink','cool'][face]
}
$('.eyes').insertAdjacentHTML('afterend','<path class="shades" d="M-70-48H70L62-15Q35 16 11-13L4-35H-4L-11-13Q-35 16-62-15Z" fill="#222226"/>')
}
function story(i){
const p=projects[i],u=base+p.repo,alt=projects[1-i],h=(ru,eng)=>'<h2>'+tr(ru,eng)+'</h2>',para=(ru,eng)=>'<p>'+tr(ru,eng)+'</p>'
let problem=i?para('У пользователя не открывается сайт, хотя внешний монитор показывает, что всё работает. Я написал агент на Go, который выполняет проверку на самом Windows-компьютере. Так можно увидеть, на каком этапе оборвался именно этот запрос.','A website fails to load on one PC while an external monitor shows green. My Go agent runs on the Windows machine itself and reports the exact stage at which its request failed.'):
para('В дипломном проекте я собрал путь заказа от меню до выдачи. Самая интересная часть начинается, когда клиент уже нажал «Заказать», а ресторан не отвечает. Как не потерять заказ и не списать остатки дважды?','My graduation project follows an order from menu to pickup. The hard part starts when the customer submits an order and the restaurant goes offline. How can we keep the order without deducting stock twice?')
let a=i?para('Если DNS не вернул адрес, проверять сертификат ещё рано. Если сервер ответил 200, это тоже не конец проверки. Вместо нужной страницы могла прийти заглушка. Поэтому агент отдельно сверяет содержимое ответа.','Without an IP address there is no certificate to check yet. And HTTP 200 can still mean a placeholder page. That’s why the agent validates content separately.'):
para('Основной API работает как модульный сервис на Go. Демонстрационный ресторан запущен отдельно. Заказ, позиции, остатки и событие для ресторана записываются в одной транзакции PostgreSQL. Отправка по HTTP происходит уже после фиксации данных.','The API is a modular Go service with a separate demo restaurant. One PostgreSQL transaction saves the order, line items, stock changes and an outbox event. The HTTP request happens after commit.')
let b=i?para('Локальная панель работает сама по себе. Для истории проверок можно запустить Prometheus, Grafana и Alertmanager через Docker Compose. Правила различают три ситуации: сайт недоступен 5 минут, HTTP отвечает дольше 1,5 секунды в течение 10 минут или сам агент не виден 2 минуты.','The local dashboard works on its own. Docker Compose adds Prometheus, Grafana and Alertmanager. Alerts distinguish five minutes of downtime, ten minutes of HTTP latency above 1.5 seconds and two minutes without the agent.'):
para('Обработчик выбирает свободное событие через FOR UPDATE SKIP LOCKED. Пока один обработчик занят, другой может взять следующий заказ. На ответ ресторана отведено 5 секунд. Код вне диапазона 2xx или сетевая ошибка запускают повторную отправку.','A worker claims an event with FOR UPDATE SKIP LOCKED. Another worker can take the next order instead of waiting. The restaurant has five seconds to respond. Network failures and non-2xx responses trigger retries.')
let tests=i?para('В тестах есть недоверенный TLS-сертификат, таймаут DNS, неожиданный статус и несовпадение содержимого. Цель 99,9% успешных проверок за 30 дней задана для демонстрации расчёта бюджета ошибок. Это учебная цель, а не измеренный результат.','Tests cover untrusted TLS certificates, DNS timeouts, unexpected statuses and content mismatches. The 99.9% rolling 30-day objective demonstrates error budgeting. It is a target, not a measured result.'):
para('После восьмой неудачной попытки событие остаётся в базе с причиной ошибки для разбора и повторного запуска. В сквозных тестах проверяю, что очередь переживает перезапуск API, а клиент после переподключения к SSE получает пропущенные статусы.','After eight unsuccessful attempts, the event stays in the database with its error for inspection and replay. End-to-end tests cover API restarts and SSE clients catching up on missed status updates.')
$('#case').innerHTML=`<a class="back" href="index.html#projects">← ${tr('Все проекты','Projects')}</a><div class="ticket cover"><div><small>${i?tr("ПРОВЕРКА № 002","CHECK № 002"):tr("ЗАКАЗ № 001","ORDER № 001")}</small><h1>${p.title}</h1><div class="tags">${p.tags.map(t=>'<span>'+t+'</span>').join('')}<a href="${u}">GitHub ↗</a></div></div><aside aria-hidden="true"><img src="assets/flower.svg" alt=""><i></i></aside></div>
<div class="lead">${problem}</div>
<figure><a href="assets/${p.img}.png"><img src="assets/${p.img}.png" alt="${p.title}"></a><figcaption>${i?tr('Локальная панель UplinkWatch','UplinkWatch local dashboard'):tr('Каталог ресторанов с демонстрационными данными','Restaurant catalogue with demo data')} ↗</figcaption></figure>
<div class="reading">${i?h('Где оборвался запрос?','Where did the request fail?'):h('От корзины до ресторана','From cart to restaurant')}${a}
<div class="flow">${p.flow.map(f=>'<button>'+f[0]+'</button>').join(' → ')}</div><div class="explain" aria-live="polite"></div>
${i?h('Как отличить таймаут DNS','Identifying a DNS timeout'):h('Что будет, если ресторан молчит?','When the restaurant goes offline')}
${i?'':b}${para(...p.note)}
<div class="sample"><a href="${u}/blob/main/${p.file}">${p.file} ↗</a><pre></pre></div>
${i?h('От одной проверки к мониторингу','From a single check to monitoring')+b:h('Восстановление после сбоя','Recovery after failure')}
${tests}
<div class="actions"><a class="btn" href="${u}/blob/main/${i?'internal/checker/checker_test.go':'tests/e2e/resilience_test.go'}">${tr('Тесты','Tests')} ↗</a><a class="btn" href="${u}/${i?'releases':'blob/main/docs/rendered/order-sequence.svg'}">${i?tr('Релизы','Releases'):tr('Схема заказа','Order sequence')} ↗</a></div></div>
${i?'<figure><a href="assets/grafana.png"><img src="assets/grafana.png" alt="Grafana"></a><figcaption>Grafana ↗</figcaption></figure>':''}
<a class="ticket nextTicket" href="${alt.img}.html"><div><small>${tr("ДАЛЬШЕ","NEXT")} / 00${i?1:2}</small><h2>${alt.title}</h2></div><aside aria-hidden="true">→<i></i></aside></a>`
$('pre').textContent=codes[i]
let buttons=all('.flow button')
buttons.forEach((b,j)=>b.onclick=()=>{buttons.forEach(el=>el.setAttribute('aria-pressed',el===b));$('.explain').textContent=p.flow[j][en?2:1]})
buttons[0].click();example(i)
}
render()
function example(i){
let el=document.createElement('section')
el.className='demo'
$('.sample').after(el)
let opts=i?['DNS','TLS','HTTP 503','HTTP 200']:Array.from({length:8},(_,n)=>n+1)
el.innerHTML='<h3>'+ (i?tr('Какой сбой увидит агент?','What will the agent report?'):tr('Что произойдёт после ошибки?','What happens after a failure?'))+'</h3><label>'+(i?tr('Пример проверки','Example check'):tr('Номер неудачной попытки','Failed attempt number'))+'</label><div class="choices">'+opts.map(o=>'<button>'+o+'</button>').join('')+'</div><output aria-live="polite"></output>'
let buttons=[...el.querySelectorAll('button')]
buttons.forEach((b,j)=>b.onclick=()=>{
buttons.forEach(t=>t.setAttribute('aria-pressed',b===t))
let sec=2**Math.min(6,j+1)
let test=[
['dns_timeout','Сервер DNS не ответил вовремя. Агент ещё не подключался к сайту.','The DNS lookup timed out. The agent has not yet connected to the website.'],
['tls_certificate_error','TCP-соединение установлено, но сертификат не прошёл проверку.','TCP connected but the certificate check failed.'],
['unexpected_status','Вместо ожидаемого 200 сервер вернул 503. Проверка содержимого не началась.','The server returned 503 instead of 200. Content validation has not started.'],
['content_mismatch','Ответ 200 получен, но на странице нет ожидаемого текста. Так бывает, если вместо сайта открывается заглушка.','The server returned 200 but the expected text is missing. This can happen when a placeholder replaces the website.']][j]
el.querySelector('output').innerHTML=i?'<b>'+test[0]+'</b>'+test[en?2:1]:j===7?tr('<b>Dead letter</b>Лимит исчерпан. Причина ошибки сохранена, автоматических отправок больше не будет.','<b>Dead letter</b>The retry limit has been reached. The worker stores the error and stops retrying.'):tr('<b>От '+sec+' до '+(sec*1.5)+' секунд</b>Базовая пауза — '+sec+' с. К ней прибавляется случайная задержка до '+(sec/2)+' с.','<b>'+sec+' to '+(sec*1.5)+' seconds</b>The base delay is '+sec+' s with up to '+sec/2+' s of jitter.')
})
buttons[i?3:0].click()
}


document.addEventListener('click',e=>{
 if(reduced.matches)return
 const btn=e.target.closest('.flow button,.choices button,.chip,#lang')
 if(!btn)return
 const target=btn.closest('.flow')?$('.explain'):btn.closest('.choices')?$('output'):btn
 target.animate([{opacity:.4,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:260,easing:'ease-out'})
})
