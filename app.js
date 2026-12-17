'use strict'
const $=id=>document.getElementById(id), dialog=document.querySelector('dialog'), panel=$('panel')
const paths={
 heart:'M12 21 3 12C-3 5 6-1 12 6 18-1 27 5 21 12Z',
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
 scan:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0M7 18a5 4 0 0 1 10 0',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 filter:'M3 7h5m4 0h9M3 17h9m4 0h5M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 sort:'M7 20V4L3 8m4-4 4 4m6-4v16l4-4m-4 4-4-4',
 close:'M5 5l14 14M5 19 19 5'
}
function icon(key,fill=false){return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[key]}"/></svg>`}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
let department='',category='All',filters={},saved=[],looks=[],comparison=[],outfit=[],sizes={},profile='',angle=0,photo='',current=0
let persistent=false
try{
 const data=JSON.parse(localStorage.getItem('project-name:v1')||'{}')
 const valid=id=>Number.isInteger(id)&&!!products[id]
 saved=(data.saved||[]).filter(valid)
 looks=(data.looks||[]).filter(a=>Array.isArray(a)&&a.length>0&&a.every(valid))
 persistent=true
}catch{}
function persist(){
 try{localStorage.setItem('project-name:v1',JSON.stringify({saved,looks}))}catch{persistent=false}
}
const money=n=>'$'+n.toLocaleString('en-US')
function toggle(list,id){list.includes(id)?list.splice(list.indexOf(id),1):list.push(id)}
function imageOf(id){
 const p=products[id],t=p.tile
 return `<span class="photo"><img src="assets/${Math.floor(t/4)}.jpg" alt="${p.color} ${p.name}" style="--cx:${t%2?75:25}%;--cy:${t%4>1?75:25}%;left:${t%2?-100.5:-.5}%;top:${t%4>1?-100.5:-.5}%"></span>`
}
function card(id,mini=false){
 const p=products[id],s=saved.includes(id)
 return `<article><div class="photo"><button class="item" onclick="detail(${id})">${imageOf(id)}</button>
 <button class="fav" aria-label="${s?'Unsave':'Save'} ${p.name}" aria-pressed="${s}" onclick="save(${id},this)">${icon('heart',s)}</button>
 ${mini?'':`<button class="quick" onclick="room(${id})">${icon('scan')} Try on</button>`}</div>
 <button class="item" onclick="detail(${id})"><b>${p.brand}</b><span class="title">${p.name}</span>${money(p.price)}</button></article>`
}
const mini=ids=>'<div class="minis">'+ids.map(id=>card(id,true)).join('')+'</div>'
const chip=(label,fn,on=false)=>`<button class="chip" aria-pressed="${on}" onclick="${fn}">${label}</button>`
const btn=(label,fn,main=false)=>`<button class="${main?'primary':'outline'}" onclick="${fn}">${label}</button>`
const cats=['All','Clothing','Dresses','Shoes','Bags','Accessories']
function render(){
 $('dept').innerHTML=['Women','Men'].map(d=>`<button aria-pressed="${department===d}" onclick="department=department==='${d}'?'':'${d}';category='All';filters={};collection();render()">${d}</button>`).join('')+'<button onclick="filterPanel(true)">Designers</button>'
 $('cats').innerHTML=cats.map(c=>chip(c,`category='${c}';render()`,category===c)).join('')
 const q=$('query').value.toLowerCase().trim()
 const list=products.filter(p=>(!department||p.dept===department[0]||p.dept==='U')&&(category==='All'||category===p.cat)
 &&(!filters.brand||filters.brand===p.brand)&&(!filters.max||p.price<=+filters.max)&&(!filters.size||p.sizes.includes(filters.size))
 &&(!filters.color||p.color===filters.color)&&q.split(/\s+/).every(w=>[p.brand,p.name,p.cat,p.color,p.store[0]].join(' ').toLowerCase().includes(w)))
 const sort=$('sort').selectedIndex
 if(sort)list.sort((a,b)=>sort===3?a.brand.localeCompare(b.brand):(a.price-b.price)*(sort===1?1:-1))
 $('order').textContent=sort?$('sort').value:'Sort by'
 $('count').textContent=list.length+' item'+(list.length===1?'':'s')
 const n=Object.values(filters).filter(Boolean).length
 $('filters').innerHTML=icon('filter')+'Filters'+(n?' ('+n+')':'')
 $('heart').innerHTML=icon('heart')+(saved.length+looks.length?`<i>${saved.length+looks.length}</i>`:'')
 $('grid').innerHTML=list.map(p=>card(p.id)).join('')||'<div class="empty"><h3>No matches</h3>'+btn('Clear search and filters','reset()')+'</div>'
}
function reset(){collection();department='';category='All';filters={};$('query').value='';$('sort').selectedIndex=0;render()}
$('query').oninput=()=>{collection();render()}
$('sort').onchange=render
function show(title,html){
 panel.innerHTML=`<button class="x" aria-label="Close" onclick="dialog.close()">${icon('close')}</button><h2>${title}</h2>`+html
 dialog.setAttribute('aria-label',title)
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 panel.querySelector('.x').focus({preventScroll:true})
}
dialog.onclick=e=>{if(e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
function filterPanel(designers=false){
 const options={brand:['Designer',...new Set(products.map(p=>p.brand).sort())],max:['Maximum price (USD)',300,500,750,1000],color:['Color',...new Set(products.map(p=>p.color).sort())],size:['Size',...new Set(products.flatMap(p=>p.sizes))]}
 show(designers?'Designers':'Filters',designers?options.brand.slice(1).map(b=>btn(b,`reset();filters.brand='${b}';render();dialog.close()`)).join(''):
 '<form id="choices">'+Object.entries(options).map(([key,[label,...values]])=>`<label class="field">${label}<select name="${key}"><option value="">Any</option>${values.map(v=>`<option ${filters[key]==v?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')+'<button class="primary">Apply filters</button></form>'+btn('Clear filters','filters={};render();dialog.close()'))
 if(!designers)$('choices').onsubmit=e=>{e.preventDefault();filters=Object.fromEntries(new FormData(e.target));render();dialog.close()}
}
function save(id,el){
 toggle(saved,id);persist();render();refreshSave()
 if(dialog.open){
 if(panel.querySelector('#saved'))wardrobe()
 else if(el.classList.contains('fav')){el.innerHTML=icon('heart',saved.includes(id));el.setAttribute('aria-pressed',saved.includes(id));el.setAttribute('aria-label',(saved.includes(id)?'Unsave ':'Save ')+products[id].name)}
 else el.textContent=saved.includes(id)?'Saved ✓':'Save'
 }
}
// View images are fixed catalog illustrations. No personal image enters a render request.
const views=['Product','On model','Straight on','Back view','Side profile','Three-quarter','Video try-on']
const angleRows=[-1,2,0,-1,1,2,0]
let collectionY=0,showReference=false
const drafts=new Map()
function collection(){
 if(dialog.open)dialog.close()
 if(!$('product').hidden){
  $('product').hidden=true
  $('collection').hidden=false
  $('product').innerHTML=''
  window.scrollTo(0,collectionY)
 }
 document.title='Project Name — New arrivals'
}
function picture(id,index){
 const p=products[id],row=angleRows[index]
 if(row<0)return imageOf(id)
 const col=p.tile%4
 return `<span class="photo angle ${index===1?'crop':''}"><img src="assets/angles${Math.floor(p.tile/4)}.jpg" style="--cx:${(col+.5)*25}%;--cy:${(row+.5)*100/3}%;left:${-col*101-0.5}%;top:${-row*101-0.5}%" alt="${p.name}, ${views[index]} sample"></span>`
}
function profileImage(){
 if(photo)return '<img class="portrait" src="'+photo+'" alt="Selected photo on this device">'
 if(profile)return imageOf(profile==='Twin A'?0:4)
 return ''
}
function gallery(){
 $('rail').innerHTML=views.map((name,i)=>`<button aria-pressed="${i===angle}" onclick="selectView(${i})"><span class="thumb">${picture(current,i)}${i===6?'<span class="play">▶</span>':i===3?'<span class="play">—</span>':''}</span>${name}</button>`).join('')
 const unavailable=angle===3||angle===6
 const ref=profileImage()
 $('stage').innerHTML=`<button class="enlarge" aria-label="Zoom product image" onclick="this.classList.toggle('zoom')">${picture(current,angle)}</button>
 ${unavailable?`<div class="unavailable"><strong>${views[angle]}</strong><span>Unavailable in this preview</span></div>`:''}
 <button class="identity" onclick="editProfile()">${ref||icon('scan')}${profile?'Change photo or Twin':'Add photo or Twin'}</button>`
 $('referenceView').innerHTML=''
 if(ref){
  if(showReference){
   $('stage').innerHTML=`<div class="fullReference">${ref}</div><button class="identity" onclick="editProfile()">Change photo or Twin</button>`
   $('referenceView').innerHTML=`<button class="sampleRef" onclick="showReference=false;gallery()">${picture(current,angle)}<span>View ${products[current].name} →</span></button>`
  }else{
   $('referenceView').innerHTML=`<button class="sampleRef" onclick="showReference=true;gallery()">${ref}<span>View ${profile} →<small>Reference only · No photo transformation</small></span></button>`
  }
 }
 $('viewNote').textContent=showReference?'Profile reference · No garment has been applied.':unavailable?'Still image only. No rendering service connected.':views[angle]+' · Sample imagery. Personal try-on is offline.'
}
function selectView(i){showReference=false;angle=i;gallery()}
function detail(id,view=0){
 if(dialog.open)dialog.close()
 if(!$('collection').hidden)collectionY=window.scrollY
 current=id;angle=view;showReference=false
 outfit=drafts.get(id)||[id]
 const p=products[id]
 $('collection').hidden=true
 $('product').hidden=false
 document.title=p.name+' — Project Name'
 $('product').innerHTML=`
 <nav class="crumb"><button onclick="collection()">← Collection</button><span>/</span><button onclick="reset();category='${p.cat}';render()">${p.cat}</button><span>/</span><span>${p.brand}</span></nav>
 <div class="split">
  <div class="gallery">
   <div id="rail" aria-label="Product views"></div>
   <div><div id="stage"></div><small id="viewNote" aria-live="polite"></small><div id="referenceView"></div></div>
  </div>
  <section class="purchase">
   <div class="row"><span class="eyebrow">${p.brand}</span><button id="saveProduct" onclick="save(${id},this)"></button></div>
   <h1>${p.name}</h1><div class="price">${money(p.price)}</div>
   <p class="color"><i style="background:${['#9e1224','#171515','#c2a98b','#651725','#39383a','#b7c9ea','#996238','#ebe1d0','#151515','#f0eade','#242f44','#171717'][id]}"></i>${p.color}</p>
   <div class="row"><b id="chosenSize">${sizes[id]?'Size · '+sizes[id]:'Select size'}</b><button class="link" onclick="guide(${id})">Size guide</button></div>
   <div class="wrap sizes">${p.sizes.map(s=>chip(s,`chooseSize(${id},'${s}',this)`,sizes[id]===s)).join('')}</div>
   <p class="fit">${p.fit}. Sample sizing only.</p>
   <a class="primary" href="${p.store[1]}" target="_blank" rel="noopener noreferrer sponsored">Shop at retailer <span>↗</span></a>
   <small>Sample item · Opens the ${p.store[0]} homepage. No tracking or commission.</small>
   <div class="actions">
    <button onclick="editProfile()">${icon('scan')} Your profile</button>
    <button onclick="compare(${id})"><span>◫</span> Compare</button>
    <button onclick="goLook()"><span>＋</span> Build the outfit</button>
    <button onclick="styleFor(${id})"><span>◇</span> Stylist</button>
   </div>
   <details><summary>Product details</summary><p>${p.brand} · ${p.cat} · ${p.color}. ${p.fit}. The images are illustrative and may vary between angles.</p></details>
   <details><summary>Delivery & returns</summary><p>Check price, availability, delivery and returns directly with the retailer. This sample has no live listing.</p></details>
  </section>
 </div>
 <section id="look"><h2>Build the outfit</h2>
  <div class="split"><div><div class="row lookhead"><b>Your complete look</b><button class="link" onclick="editProfile()">Change photo or Twin</button></div>
  <div id="board"></div><small>Outfit board · Sample images shown separately. No combined try-on.</small></div>
  <div id="pieces"></div></div>
 </section>`
 gallery();refreshSave();drawLook()
 window.scrollTo(0,0)
}
function refreshSave(){
 if($('product').hidden||!$('saveProduct'))return
 const on=saved.includes(current)
 $('saveProduct').innerHTML=icon('heart',on)+(on?'Saved':'Save')
 $('saveProduct').setAttribute('aria-pressed',on)
}
function chooseSize(id,s,el){
 sizes[id]=s
 for(const b of el.parentNode.children)b.setAttribute('aria-pressed',b===el)
 $('chosenSize').textContent='Size · '+s
 drawLook()
}
function goLook(){$('look').scrollIntoView({block:'start'})}
function build(ids){
 if($('product').hidden||current!==ids[0])detail(ids[0])
 if(dialog.open)dialog.close()
 outfit=ids.slice();drawLook();goLook()
}
function drawLook(){
 drafts.set(current,outfit.slice())
 const reference=profileImage()
 $('board').innerHTML=`<div class="collage ${outfit.length===1&&!reference?'single':''}">${reference?'<div class="reference">'+reference+'<small>Profile reference</small></div>':''}${outfit.map(i=>imageOf(i)).join('')}</div>`
 const included=looks.some(a=>a.join()===outfit.join())
 $('pieces').innerHTML=`<div class="row lookhead"><b>Chosen pieces</b><span>${outfit.length}</span></div>
 ${outfit.map((i,n)=>`<div class="piece"><button onclick="detail(${i})">${imageOf(i)}<span><b>${products[i].brand}</b><br>${products[i].name}<br><small>${sizes[i]||products[i].color}</small></span></button>
 <span>${money(products[i].price)}</span>${n?`<button aria-label="Remove ${products[i].name}" onclick="removePiece(${i})">${icon('close')}</button>`:''}</div>`).join('')}
 ${outfit.length<products.length?btn('＋ Find the finishing piece','finish()'):''}
 <div class="row total"><span>Look total</span><b>${money(outfit.reduce((sum,i)=>sum+products[i].price,0))}</b></div>
 <button class="primary" onclick="saveLook()">${included?'View saved look':'Save look'}</button>
 <small>${persistent?'Saved in this browser only.':'Saved until this page reloads.'}</small>`
}
function removePiece(id){outfit=outfit.filter(i=>i!==id);drawLook()}
function finish(){
 show('Finishing pieces','<p>Choose a piece to add to your look.</p><div class="minis">'+products.filter(p=>!outfit.includes(p.id)).map(p=>`<button class="item" onclick="addPiece(${p.id})">${imageOf(p.id)}<b>${p.brand}</b>${p.name} · ${money(p.price)}<span class="add">＋ Add</span></button>`).join('')+'</div>')
}
function addPiece(id){
 if(!outfit.includes(id))outfit.push(id)
 dialog.close();drawLook()
}
function saveLook(){
 if(!looks.some(a=>a.join()===outfit.join()))looks.unshift(outfit.slice())
 persist();render();drawLook();wardrobe()
}
function guide(id){
 const p=products[id], one=p.sizes.length===1
 show('Size guide','<p class="notice">Illustrative sizing only. Personalized fit is unavailable in this preview.</p><h3>'+p.fit+'</h3>'+p.sizes.map((s,i)=>`<p class="row"><strong>${s}</strong>${one?'One size':p.cat==='Shoes'?'EU · foot length ≈ '+(23+i*.66).toFixed(1)+' cm':'Waist '+(p.id===10?+s:24+i*3)+' in'}</p>`).join('')+btn('Back to item','dialog.close()'))
}
function compare(id){
 if(id!=null&&!comparison.includes(id))comparison.push(id)
 show('Compare',`<p>Select another item from the collection and choose Compare. These are sample item details.</p><div class="minis">${comparison.map(i=>`<div>${card(i,true)}<p>${products[i].fit}<br>${sizes[i]||products[i].sizes.join(' · ')}<br>${products[i].store[0]}</p>${btn('Remove',`toggle(comparison,${i});compare()`)}</div>`).join('')}</div>`+btn('Browse collection','collection()',true))
}
function wardrobe(){
 show('Saved',`<p id="saved">${persistent?'Stored in this browser only.':'Available until this page reloads.'} No cloud sync.</p><h3>Items (${saved.length})</h3>`+(saved.length?mini(saved):'<p>Tap the heart on any item to save it.</p>')+'<h3>Looks ('+looks.length+')</h3>'+looks.map((ids,i)=>mini(ids)+'<div class="row">'+btn('Edit a copy',`build(looks[${i}].slice())`)+btn('Delete look',`looks.splice(${i},1);persist();render();if(!$(\'product\').hidden)drawLook();wardrobe()`)+'</div>').join('')+btn('Compare ('+comparison.length+')','compare()')+btn('Browse collection','collection()',true))
}
function styleFor(id,mode='Day'){
 const choices={Day:[9,11,6,5,10],Evening:[3,1,11,8],Work:[2,6,4,5,10,9]}
 const advice={Day:'A low sneaker and soft bag keep the silhouette relaxed.',Evening:'Pair a compact bag with a pointed heel to draw the line down to the floor.',Work:'Start with a structured layer and leave room for a practical carryall.'}
 const p=products[id]
 const picks=choices[mode].filter(i=>products[i].cat!==p.cat&&!(p.cat==='Dresses'&&[5,10].includes(i))).slice(0,2)
 show('Stylist','<p>Preset styling ideas · No live chat or AI</p><div class="wrap">'+Object.keys(choices).map(m=>chip(m,`styleFor(${id},'${m}')`,mode===m)).join('')+'</div><h3>'+p.name+'</h3><p>'+advice[mode]+'</p>'+mini(picks)+btn('Build this outfit',`build([${[id,...picks]}])`,true)+btn('Back to item',`dialog.close()`))
}
function room(id=current){
 detail(id,2)
 editProfile()
}
function clearPhoto(){
 if(photo)URL.revokeObjectURL(photo)
 photo='';profile=''
}
function updateProfile(t='',file=null){
 clearPhoto()
 if(file)photo=URL.createObjectURL(file)
 profile=t;showReference=!!t
 dialog.close()
 gallery();drawLook()
}
function editProfile(){
 show('Your profile',`<p>Choose a reference to display beside the sample imagery. Personal rendering, fit prediction and cloud sync are offline.</p>
 <div class="minis">${['Twin A','Twin B'].map((t,i)=>`<button class="item" aria-pressed="${profile===t}" onclick="updateProfile('${t}')">${imageOf(i?4:0)}<b>Sample ${t} ${profile===t?'✓':''}</b></button>`).join('')}</div>
 <label class="field">Or select your photo<input type="file" id="file" accept="image/jpeg,image/png,image/webp"></label>
 <small>JPG, PNG or WebP up to 10 MB. Nothing is uploaded. Your photo stays in this tab until replaced, removed or reloaded.</small>
 ${profile?btn('Remove profile','updateProfile()'):''}${btn('Return to product','dialog.close()',true)}`)
 $('file').onchange=e=>{
  const f=e.target.files[0]
  if(!f)return
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>10000000){
   e.target.value='';e.target.insertAdjacentText('afterend','Choose a supported file up to 10 MB.');return
  }
  updateProfile('Local photo',f)
 }
}
function account(register=false){
 show(register?'Register':'Log in','<p class="notice">Demo only. Use sample details. No account, authentication, email or data storage.</p><form id="auth" autocomplete="off">'+(register?['First name','Last name'].map(label=>`<label class="field">${label}<input required pattern=".*\\S.*" maxlength="70"></label>`).join(''):'')+'<label class="field">Email<input type="email" placeholder="alex@example.com" required></label><button class="primary">Preview '+(register?'registration':'email login')+'</button></form>'+btn(register?'Log in':'Register',`account(${!register})`)+btn('My saved looks','wardrobe()'))
 $('auth').onsubmit=e=>{e.preventDefault();show('Demo complete','<p>Form validated. In production, you would verify your email here. No information was sent or saved.</p>'+btn('Return to shopping','dialog.close()',true))}
}
const info={
 'How to shop':'Select an item, explore the sample views and choose Shop at retailer. This preview opens a retailer homepage. There is no checkout here.',
 'Delivery & returns':'The retailer handles payment, shipping, returns and refunds. Check its policies before purchasing.',
 'Contact & accessibility':'For order help, contact the retailer on your receipt. Project support is not connected. Use Tab to navigate and Escape to dismiss panels.',
 'About us':'Project Name is a working concept for discovering fashion across retailers. The collection uses generated images and fictional listings.',
 'Affiliate disclosure':'These homepage links have no affiliate codes and earn no commission. No partnership is implied.',
 'Privacy & cookies':'Item and outfit IDs are stored locally. Remove them from Saved or clear site data. Photos stay in memory until removed or reloaded. No tracking cookies are set by this preview. Retailers have their own policies.',
 'Terms':'For evaluation only. Products, sizes, prices and availability are illustrative. No orders or accounts are created.'
}
Object.keys(info).forEach((label,i)=>$(i<3?'help':'about').innerHTML+=`<button onclick="show('${label}','<p>'+info['${label}']+'</p>')">${label}</button>`)
document.querySelectorAll('footer a').forEach(a=>a.onclick=e=>{e.preventDefault();show('Social preview','<p>Placeholder link. No social account connected.</p>')})
render()

if(location.hash==='#dress'||document.body.dataset.start==='dress')detail(0)
