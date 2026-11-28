const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const listeners=new Map(),media=new Map();let focus=null,refreshes=0;
class N{
 constructor(tag='div',cls='',id=''){this.tagName=tag.toUpperCase();this.id=id;this.classes=new Set(cls.split(' ').filter(Boolean));this.dataset={};this.children=[];this.attrs={};this.events=new Map();this.style={removeProperty:k=>delete this.style[k]};this.hidden=false;this.naturalWidth=1000;this.naturalHeight=700;this.classList={add:(...keys)=>keys.forEach(k=>this.classes.add(k)),remove:(...keys)=>keys.forEach(k=>this.classes.delete(k)),contains:c=>this.classes.has(c),toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k)};}
 get firstChild(){return this.children[0]||null;}get parentElement(){return this.parentNode;}
 appendChild(n){n.remove();this.children.push(n);n.parentNode=this;return n;}
 insertBefore(n,b){n.remove();this.children.splice(this.children.indexOf(b),0,n);n.parentNode=this;return n;}
 before(n){this.parentNode.insertBefore(n,this);}after(n){const p=this.parentNode,b=p.children[p.children.indexOf(this)+1];if(b)p.insertBefore(n,b);else p.appendChild(n);}
 prepend(n){this.insertBefore(n,this.firstChild);}remove(){if(this.parentNode){const p=this.parentNode;p.children.splice(p.children.indexOf(this),1);this.parentNode=null;}}
 setAttribute(k,v){this.attrs[k]=String(v);}getAttribute(k){return this.attrs[k]??null;}removeAttribute(k){delete this.attrs[k];}
 addEventListener(k,f){if(!this.events.has(k))this.events.set(k,new Set());this.events.get(k).add(f);}removeEventListener(k,f){this.events.get(k)?.delete(f);}emit(k,e={}){for(const f of [...this.events.get(k)||[]])f(e);}
 contains(n){return this===n||this.children.some(c=>c.contains(n));}focus(){assert(!this.hidden&&!this.inert);focus=this;}
 all(){return this.children.flatMap(c=>[c,...c.all()]);}
 matches(s){if(s.includes('[')&&!s.startsWith('[')){const i=s.indexOf('[');return this.matches(s.slice(0,i))&&this.matches(s.slice(i));}if(s.startsWith('#'))return this.id===s.slice(1);if(s.startsWith('.'))return this.classes.has(s.slice(1));if(s.startsWith('[')){const m=s.match(/^\[([^=$\]]+)(\$?=)?["']?([^"'\]]*)/);const val=m[1].startsWith('data-')?(this.dataset[m[1].slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]??this.getAttribute(m[1])):this.getAttribute(m[1]);return m[2]==='$='?val?.endsWith(m[3]):m[2]?val===m[3]:val!==null&&val!==undefined;}return this.tagName.toLowerCase()===s;}
 querySelectorAll(s){const parts=s.split(' ');return this.all().filter(n=>{if(!n.matches(parts.at(-1)))return false;let p=n.parentNode;for(let i=parts.length-2;i>=0;i--){while(p&&!p.matches(parts[i]))p=p.parentNode;if(!p)return false;p=p.parentNode;}return true;});}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}getBoundingClientRect(){return{left:20,top:150,bottom:194,width:200,height:44};}
}
const body=new N('body'),root=new N('html'),doc=new N('document');doc.body=body;doc.documentElement=root;root.clientWidth=375;root.dir='rtl';doc.appendChild(root);root.appendChild(body);Object.defineProperty(doc,'activeElement',{get:()=>focus});doc.createComment=()=>new N('comment');doc.createElement=t=>new N(t);doc.getElementById=id=>body.all().find(n=>n.id===id);doc.hidden=false;
const add=(p,tag,cls,id)=>p.appendChild(new N(tag,cls,id)), about=add(body,'section','','about'),grid=add(about,'div','about-editorial-grid'),text=add(grid,'div'),title=add(text,'h2'),narrative=add(text,'div','','philosophy-glowing-container'),photo=add(grid,'div');add(photo,'img');
const pillars=add(body,'div','','pillars-gallery'),arts=[];for(let i=0;i<3;i++){const v=add(pillars,'div','view-expanded'),copy=add(v,'div'),p=add(copy,'p');p.setAttribute('data-i18n','pillar'+i+'_desc');add(copy,'ul');arts.push(add(v,'div','canvas-mount-point'));}
const skills=add(body,'section','','skills'),layout=add(skills,'div','cap-layout'),list=add(layout,'div','cap-selector-list'),stage=add(layout,'div','cap-stage'),tabs=[],panels=[];layout.dataset.capabilityMode='flow';list.setAttribute('role','navigation');for(const name of ['mindset','skills','tools']){const t=add(list,'a');t.dataset.capabilityTab=name;tabs.push(t);const p=add(stage,'div');p.dataset.capabilityPanel=name;panels.push(p);add(p,'article');}
const specs=[];for(const kind of ['patent','award']){const sec=add(body,'section','',kind==='patent'?'patents':'academic'),container=add(sec,'div','',kind==='patent'?'patents-showcase-container':'awards-showcase-container'),card=add(container,'div','',kind==='patent'?'patents-preview-card':'awards-preview-card');for(let i=0;i<(kind==='patent'?3:4);i++)add(card,'img',kind+'-preview-img');const rows=[];for(let i=0;i<(kind==='patent'?3:4);i++){const row=add(container,kind==='patent'?'div':'li',kind+'-item');row.dataset[kind+'Index']=String(i);let target=row;if(kind==='patent'){target=add(add(row,'h3'),'span');}target.setAttribute('data-i18n',kind+'_'+i);add(target,'text');rows.push(row);}specs.push({sec,container,card,rows});}
const win=new N('window');win.innerWidth=1200;win.innerHeight=450;win.scrollX=win.scrollY=0;
const mm=q=>{if(!media.has(q)){const m=new N();m.matches=q.includes('any-hover');media.set(q,m);}return media.get(q);};
const ctx=vm.createContext({window:win,document:doc,matchMedia:mm,innerHeight:win.innerHeight,currentLang:'en',runVisibleAnimation(){},getComputedStyle:()=>({getPropertyValue:()=>90})});
const html=fs.readFileSync('index.html','utf8'), hoverStart=html.indexOf('    function setFloatingPreviewVisibility(');
vm.runInContext(html.slice(hoverStart,html.indexOf('    // --- INTERESTS PILLS REFINED ENTRANCE',hoverStart)),ctx);
const mouseOwners=[ctx.initPatentShowcase(),ctx.initAwardsShowcase()];
vm.runInContext(fs.readFileSync('assets/mobile-reading.js','utf8'),ctx);
const manager=win.createMobileReading({refresh(){refreshes++;},label:k=>'translated '+k,dismissHover:()=>mouseOwners.map(owner=>owner.hide()).some(Boolean)});
const click=(target,event={})=>{
 const e={target,pointerType:'',detail:0,...event};
 for(let node=target;node;node=node.parentNode)node.emit('click',e);
};
const resize=width=>{
 root.clientWidth=win.innerWidth=width;
 mm('(max-width:767px)').matches=width<=767;
 win.emit('resize');
};
const caseButtons=spec=>spec.rows.map(row=>row.querySelector('button'));
const originalButtons=specs.map(caseButtons);
const pointer=(row,type,pointerType='mouse')=>row.emit(type,{pointerType,clientX:100,clientY:170});
assert.deepEqual(originalButtons.map(buttons=>buttons.length),[3,4]);
assert(originalButtons.flat().every(Boolean),'Wide controls are installed before any touch or mouse event');
for(const width of [1200,768,375]){
 resize(width);
 for(const [specIndex,spec] of specs.entries()){
  assert.deepEqual(caseButtons(spec),originalButtons[specIndex],'Controls survive width and input changes');
  assert.equal(spec.sec.dataset.tapPreview,'true');
  for(const [i,row] of spec.rows.entries()){
   const button=originalButtons[specIndex][i],image=spec.card.querySelectorAll('img')[i];
   pointer(row,'pointerenter','touch');
   assert(spec.card.hidden,'Touch hover events do not trigger a mouse preview');
   click(row,{pointerType:'touch',detail:1});
   assert(!spec.card.hidden,'The first tap works on the row itself at '+width+'px');
   assert.equal(spec.card.parentNode,body);
   assert.equal(image.getAttribute('aria-hidden'),'false');
   assert.equal(button.getAttribute('aria-expanded'),'true');
   pointer(row,'pointerenter');
   assert.equal(spec.card.parentNode,body,'Mouse entry cannot overwrite the deliberate preview');
   click(row,{pointerType:'touch',detail:1});
   assert(spec.card.hidden,'A second tap on the row dismisses');
   assert.equal(spec.card.parentNode,spec.container);
   pointer(row,'pointermove');
   assert(!spec.card.hidden,'Actual mouse motion shows the floating preview at '+width+'px');
   assert.equal(image.style.opacity,'1');
   assert.equal(spec.card.parentNode,spec.container);
   assert.equal(button.getAttribute('aria-expanded'),'false','Passive hover leaves deliberate state closed');
   button.focus();
   click(button);
   assert.equal(button.getAttribute('aria-expanded'),'true','Keyboard click takes ownership while the mouse is present');
   pointer(row,'pointerleave');
   assert(!spec.card.hidden,'Mouse leave does not close a keyboard preview');
   doc.emit('keydown',{key:'Escape',preventDefault(){}});
   assert(spec.card.hidden);
   assert.equal(focus,button);
   pointer(row,'pointermove');
   assert(!spec.card.hidden,'Motion on the same row restores dismissed hover');
   win.emit('scroll');
   assert(spec.card.hidden,'Scroll dismisses the floating preview');
  }
 }
}
assert.equal(photo.parentNode,text);assert.equal(text.children.indexOf(photo),text.children.indexOf(title)+1);assert.equal(text.children.indexOf(narrative),text.children.indexOf(photo)+1);arts.forEach(a=>assert.equal(a.parentNode.children.indexOf(a),1));tabs.forEach((t,i)=>assert.equal(panels[i].firstChild,t));assert.equal(list.getAttribute('role'),null);
const [patent,award]=specs,first=patent.card,b=originalButtons[0][0];
click(b);
assert(!first.hidden);assert.equal(b.getAttribute('aria-expanded'),'true');assert.equal(first.parentNode,body);
assert(parseFloat(first.style.left)>=16);assert(parseFloat(first.style.top)>=98);assert(parseFloat(first.style.left)+parseFloat(first.style.width)<=359);
click(originalButtons[1][2]);assert(first.hidden);assert(!award.card.hidden);assert.equal(award.card.querySelectorAll('img')[2].getAttribute('aria-hidden'),'false');
const closeButton=award.card.querySelector('button');closeButton.focus();click(closeButton);
assert(award.card.hidden);assert.equal(focus,originalButtons[1][2]);
click(b);manager.languageChanged();assert(first.hidden);
click(b);doc.emit('pointerdown',{target:body});assert(first.hidden);
click(b);win.emit('scroll');assert(!first.hidden,'A queued scroll event without movement leaves the new preview open');
win.scrollY+=16;win.emit('scroll');assert(first.hidden,'Actual scroll movement dismisses the preview');
click(b);media.get('(prefers-reduced-motion:reduce)').emit('change');assert(first.hidden);
resize(1200);assert.equal(photo.parentNode,grid);arts.forEach(a=>assert(a.parentNode.classes.has('view-expanded')));tabs.forEach(t=>assert.equal(t.parentNode,list));assert.equal(list.getAttribute('role'),'navigation');assert.equal(patent.card.parentNode,patent.container);assert.equal(patent.rows[0].querySelector('button'),b);
resize(375);assert.equal(list.getAttribute('role'),null);manager.destroy();assert.equal(photo.parentNode,grid);tabs.forEach(t=>assert.equal(t.parentNode,list));assert.equal(patent.card.parentNode,patent.container);assert.equal(patent.rows[0].querySelector('button'),null);assert.equal(patent.rows[0].querySelector('h3 span').getAttribute('data-i18n'),'patent_0');
assert(specs.every(spec=>spec.sec.dataset.tapPreview===undefined),'Destroy restores the CSS fallback');
assert(refreshes>=4);for(const node of [win,doc,...media.values(),...specs.flatMap(spec=>spec.rows)])assert(!node.events.get('click')?.size);
for(const node of [win,doc,...media.values()])assert([...node.events.values()].every(set=>set.size===0));
const css=fs.readFileSync('assets/mobile-reading.css','utf8');
assert.match(css,/#patents\[data-tap-preview="true"\] \.patent-item \.mt-3,#academic\[data-tap-preview="true"\] #awards \.award-mobile-gallery\{display:none\}/);
console.log('PASS MOBILE161–164 + HOVER208: original reading order, seven shared hover/tap/keyboard previews at 375/768/1200px, first tap, input coexistence, bounds, dismissal, focus restoration, inline fallback, and disposal.');
