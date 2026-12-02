
(() => {
  'use strict';
  const originalPages=JSON.parse(document.getElementById('page-data').textContent);
  let pages=originalPages.slice();
  const prev=document.getElementById('prev');
  const next=document.getElementById('next');
  const leftHost=document.getElementById('content-left');
  const rightHost=document.getElementById('content-right');
  const stage=document.querySelector('.stage');
  const narrow=window.matchMedia('(max-width:1020px)');
  let index=0;

  const dialog=document.getElementById('research-dialog');
  const dialogTitle=document.getElementById('research-dialog-title');
  const dialogBody=document.getElementById('research-dialog-body');
  const closeDialog=dialog.querySelector('.research-dialog-close');
  let dialogTrigger=null;
  let imageViewer=null;
  function closeImageViewer(restoreFocus=true){
    if(!imageViewer)return;
    const {panel,trigger,underlying}=imageViewer;
    imageViewer=null;
    panel.remove();
    if(underlying)underlying.inert=false;
    if(restoreFocus&&trigger.isConnected)trigger.focus({preventScroll:true});
  }
  function openImageViewer(trigger){
    closeImageViewer(false);
    const host=trigger.closest('#content-left,#content-right');
    if(!host)return;
    const underlying=trigger.closest('.textpage');
    const panel=document.createElement('section');
    panel.className='research-image-viewer';
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-labelledby','image-viewer-title');
    panel.innerHTML=`<div class="viewer-top"><h2 id="image-viewer-title">Modelo de formación docente</h2><button type="button" data-viewer-close aria-label="Cerrar ampliación">×</button></div>
      <div class="viewer-controls"><label for="image-viewer-zoom">Zoom</label><button type="button" data-viewer-minus aria-label="Reducir zoom">−</button><input id="image-viewer-zoom" type="range" min="100" max="400" step="25" value="175" aria-label="Nivel de zoom"><button type="button" data-viewer-plus aria-label="Aumentar zoom">+</button><output for="image-viewer-zoom">175%</output><button type="button" class="viewer-fit" data-viewer-fit aria-label="Ajustar imagen al ancho">Ajustar</button></div>
      <div class="research-image-viewport" tabindex="0" role="region" aria-label="Infografía ampliada, área desplazable"></div><p class="viewer-hint">Desplaza la imagen horizontal y verticalmente para explorar sus detalles.</p>`;
    const viewport=panel.querySelector('.research-image-viewport');
    const img=trigger.querySelector('img').cloneNode(true);img.draggable=false;
    viewport.appendChild(img);
    const range=panel.querySelector('input'), output=panel.querySelector('output');
    const minus=panel.querySelector('[data-viewer-minus]'),plus=panel.querySelector('[data-viewer-plus]');
    let zoom=100;
    function setZoom(value,keepCenter=true){
      const next=Math.min(400,Math.max(100,Number(value)));
      const cx=viewport.scrollWidth?(viewport.scrollLeft+viewport.clientWidth/2)/viewport.scrollWidth:.5;
      const cy=viewport.scrollHeight?(viewport.scrollTop+viewport.clientHeight/2)/viewport.scrollHeight:.5;
      zoom=next;range.value=String(zoom);range.setAttribute('aria-valuetext',zoom+'%');output.value=zoom+'%';output.textContent=zoom+'%';img.style.width=zoom+'%';
      minus.disabled=zoom===100;plus.disabled=zoom===400;
      if(keepCenter){viewport.scrollLeft=cx*viewport.scrollWidth-viewport.clientWidth/2;viewport.scrollTop=cy*viewport.scrollHeight-viewport.clientHeight/2;}
      else{viewport.scrollLeft=0;viewport.scrollTop=0;}
    }
    panel.querySelector('[data-viewer-close]').addEventListener('click',()=>closeImageViewer());
    range.addEventListener('input',()=>setZoom(range.value));
    minus.addEventListener('click',()=>setZoom(zoom-25));plus.addEventListener('click',()=>setZoom(zoom+25));
    panel.querySelector('[data-viewer-fit]').addEventListener('click',()=>setZoom(100,false));
    host.appendChild(panel);
    if(underlying)underlying.inert=true;
    imageViewer={panel,trigger,underlying};
    setZoom(175,false);
    panel.querySelector('[data-viewer-close]').focus({preventScroll:true});
  }
  function positionDialog(){
    if(!dialog.open||!dialogTrigger)return;
    const anchor=dialogTrigger.closest('.book-page');
    const r=anchor.getBoundingClientRect();
    const vw=document.documentElement.clientWidth,vh=window.innerHeight;
    const l=Math.max(0,r.left),rr=Math.min(vw,r.right),t=Math.max(0,r.top),b=Math.min(vh,r.bottom);
    const w=Math.max(120,Math.min(510,rr-l-22));
    dialog.style.setProperty('--dialog-width',w+'px');
    dialog.style.setProperty('--dialog-height',Math.max(100,b-t-22)+'px');
    dialog.style.setProperty('--dialog-x',(l+rr)/2+'px');
    dialog.style.setProperty('--dialog-y',(t+b)/2+'px');
  }
  document.addEventListener('click',e=>{
    const trigger=e.target.closest('[data-research-popup],[data-research-zoom]');
    if(!trigger||dialog.open)return;
    if(trigger.hasAttribute('data-research-zoom')){openImageViewer(trigger);return;}
    dialogTrigger=trigger;
    dialogTitle.textContent='Investigación interinstitucional';
    dialogBody.replaceChildren(document.getElementById('research-note').content.cloneNode(true));
    dialog.showModal();positionDialog();closeDialog.focus();
  });
  closeDialog.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>{dialogBody.replaceChildren();if(dialogTrigger?.isConnected)dialogTrigger.focus({preventScroll:true});dialogTrigger=null;});
  window.addEventListener('resize',()=>{if(dialog.open){if(!dialogTrigger?.isConnected)dialog.close();else positionDialog();}});


  const researchStart=9, researchEnd=15;
  const storyBlocks=[];
  for(const pg of originalPages.slice(researchStart,researchEnd)){
    const temp=document.createElement('template');temp.innerHTML=pg.html;
    for(const el of temp.content.querySelector('.research-copy').children){
      if(el.tagName==='FIGURE'){
        const image=el.querySelector('img');image.setAttribute('width','1536');image.setAttribute('height','1024');
        storyBlocks.push({figure:el.outerHTML});
      }else{
        storyBlocks.push({tokens:el.innerHTML.trim().match(/<button\b[\s\S]*?<\/button>|[^\s]+/g)||[]});
      }
    }
  }
  const referenceEntries=[];
  let referencesEnd=researchEnd;
  while(referencesEnd<originalPages.length && originalPages[referencesEnd].html?.includes('research-references')){
    const temp=document.createElement('template');temp.innerHTML=originalPages[referencesEnd++].html;
    for(const el of temp.content.querySelectorAll('.reference-entry'))referenceEntries.push(el.outerHTML);
  }
  const referenceHeader='<header class="page-header"><h1>Referencias</h1><div class="double-rule" aria-hidden="true"></div></header>';
  function referenceArticle(entries,first){return '<article class="textpage research-page research-references '+(first?'research-first':'research-continuation')+'">'+(first?referenceHeader:'')+'<div class="prose-copy research-copy reference-list">'+entries.join('')+'</div></article>';}
  // El flujo bibliográfico admite cortes entre palabras, incluso dentro de una referencia.
  // Range conserva los enlaces, cursivas y demás marcas de cada fragmento.
  const referenceBlocks=referenceEntries.map(html=>{
    const t=document.createElement('template');t.innerHTML=html;
    const el=t.content.firstElementChild;
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    const nodes=[];let node,offset=0;
    while((node=walker.nextNode())){nodes.push({node,start:offset,end:offset+node.length});offset+=node.length;}
    const value=el.textContent;
    const cuts=[0,...Array.from(value.matchAll(/\S+\s*/g),m=>m.index+m[0].length)];
    if(cuts[cuts.length-1]!==value.length)cuts.push(value.length);
    const unique=[...new Set(cuts)];
    function point(pos){const n=nodes.find(n=>pos<=n.end)||nodes[nodes.length-1];return [n.node,Math.max(0,pos-n.start)];}
    function fragment(start,end){
      if(start===0&&end===unique.length-1)return html;
      const range=document.createRange();range.setStart(...point(unique[start]));range.setEnd(...point(unique[end]));
      const part=el.cloneNode(false);
      if(start)part.classList.add('reference-continued');
      // cloneContents may omit the common inline ancestor (e.g. a link or italics).
      let contents=range.cloneContents();
      let ancestor=range.commonAncestorContainer;
      if(ancestor.nodeType===Node.TEXT_NODE)ancestor=ancestor.parentNode;
      while(ancestor&&ancestor!==el){const wrapper=ancestor.cloneNode(false);wrapper.appendChild(contents);contents=wrapper;ancestor=ancestor.parentNode;}
      part.appendChild(contents);return part.outerHTML;
    }
    return {length:unique.length-1,fragment};
  });
  function paginateReferences(probe){
    if(!referenceBlocks.length)return [];
    function measure(parts,first){
      probe.innerHTML=referenceArticle(parts,first);
      const page=probe.firstElementChild,copy=page.querySelector('.reference-list');
      const top=page.getBoundingClientRect().top;
      return {height:page.clientHeight,used:copy.getBoundingClientRect().bottom-top+parseFloat(getComputedStyle(page).paddingBottom)};
    }
    const height=measure([],true).height;
    function run(ratio){
      const pages=[];let block=0,word=0,position=0;
      const limit=Math.max(70,height*ratio-3);
      while(block<referenceBlocks.length){
        const first=pages.length===0,start=position,parts=[];
        const fits=part=>measure([...parts,part],first).used<=limit;
        while(block<referenceBlocks.length){
          const item=referenceBlocks[block],remaining=item.length-word;
          const make=n=>item.fragment(word,word+n);
          if(fits(make(remaining))){parts.push(make(remaining));position+=remaining;block++;word=0;continue;}
          let lo=0,hi=remaining-1;
          while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(fits(make(mid)))lo=mid;else hi=mid-1;}
          // Evitar líneas huérfanas cuando hay sitio para una división razonable.
          if(parts.length&&lo<Math.min(5,remaining))break;
          if(!lo)lo=1;
          if(remaining-lo>0&&remaining-lo<4&&lo>8)lo=remaining-4;
          parts.push(make(lo));word+=lo;position+=lo;
          if(word===item.length){block++;word=0;}
          break;
        }
        pages.push({type:'html',html:referenceArticle(parts,first),referencePosition:start,used:measure(parts,first).used});
      }
      return pages;
    }
    // Menor cantidad de hojas; dentro de esa cantidad, altura de lectura equilibrada.
    let best=run(.99);
    const score=pages=>{const values=pages.map(p=>p.used/height);const mean=values.reduce((a,b)=>a+b,0)/values.length;return values.reduce((sum,x)=>sum+(x-mean)**2,0)/values.length;};
    for(const ratio of [.97,.95,.93,.91,.89,.87,.85,.83,.81,.79,.77,.75,.73,.71,.69,.67]){
      const option=run(ratio);
      if(option.length<best.length||(option.length===best.length&&score(option)<score(best)))best=option;
    }
    return best;
  }
  let spreads=[];
  function buildSpreads(){
    spreads=[[null,0]];
    for(let i=1;i<pages.length;){
      if(pages[i+1]?.layout==='index-facing-blank' && pages[i+2]?.layout==='index-right'){
        spreads.push([i,null]);i++;
      }else{
        spreads.push([i,i+1<pages.length?i+1:null]);i+=2;
      }
    }
  }
  buildSpreads();
  let storyCount=researchEnd-researchStart, referenceCount=referencesEnd-researchEnd, layoutKey='';
  const storyHeader='<header class="page-header"><h1>Punto de partida</h1><div class="double-rule" aria-hidden="true"></div></header>';
  function storyArticle(parts,first){return '<article class="textpage research-page '+(first?'research-first':'research-continuation')+'">'+(first?storyHeader:'')+'<div class="prose-copy research-copy">'+parts.join('')+'</div></article>';}
  function paginateStory(force=false){
    const spread=document.querySelector('.spread');
    const probe=document.createElement('div');probe.className='book-page right story-measure';
    probe.setAttribute('aria-hidden','true');probe.inert=true;
    probe.innerHTML=storyArticle([],true);spread.appendChild(probe);
    const visible=rightHost.closest('.book-page').getBoundingClientRect();
    probe.style.width=visible.width+'px';const readingHeight=window.matchMedia('(max-width:520px)').matches?Math.max(100,window.innerHeight-18):visible.height;probe.style.height=readingHeight+'px';
    const key=[Math.round(visible.width),Math.round(readingHeight),narrow.matches].join(':');
    if(!force&&key===layoutKey){probe.remove();return false;}
    layoutKey=key;
    // A real, hidden page with the same padding, font and dimensions measures the flow.
    function measure(parts,first){
      probe.innerHTML=storyArticle(parts.map(part=>part.startsWith('<figure')?part.replace(/src="[^"]*"/, 'src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%271536%27 height=%271024%27/%3E"'):part),first);
      const el=probe.firstElementChild, copy=el.querySelector('.research-copy');
      const bottom=copy.getBoundingClientRect().bottom-el.getBoundingClientRect().top+parseFloat(getComputedStyle(el).paddingBottom);
      return {used:bottom,height:el.clientHeight};
    }
    const height=measure([],true).height;
    function run(ratio,figureBreak=false){
      const result=[];let block=0,word=0,position=0;
      const limit=Math.max(70,height*ratio-4);
      while(block<storyBlocks.length){
        const first=result.length===0, start=position;let parts=[];
        const fits=(candidate)=>measure(candidate,first).used<=(candidate.some(part=>part.startsWith('<figure'))?Math.max(limit,height*.98-4):limit);
        while(block<storyBlocks.length){
          const item=storyBlocks[block];
          if(item.figure){
            if(parts.length&&(figureBreak||!fits([...parts,item.figure])))break;
            parts.push(item.figure);block++;word=0;position++;continue;
          }
          const remaining=item.tokens.length-word;
          const paragraph=(n)=>'<p'+(word?' class="paragraph-continued"':'')+'>'+item.tokens.slice(word,word+n).join(' ')+'</p>';
          if(fits([...parts,paragraph(remaining)])){parts.push(paragraph(remaining));position+=remaining;block++;word=0;continue;}
          let low=0,high=remaining;
          while(low<high){const mid=Math.ceil((low+high)/2);if(fits([...parts,paragraph(mid)]))low=mid;else high=mid-1;}
          if(parts.length&&low<Math.min(12,remaining))break;
          if(low===0)low=1;
          if(remaining-low>0&&remaining-low<10&&low>20)low=remaining-10;
          parts.push(paragraph(low));word+=low;position+=low;
          if(word===item.tokens.length){block++;word=0;}
          break;
        }
        const used=measure(parts,first).used;
        result.push({type:'html',html:storyArticle(parts,first),storyPosition:start,used});
      }
      return result;
    }
    // Choose an even rhythm without adding unnecessary pages or stretching paragraph gaps.
    let best=run(.98);
    const score=arr=>{const ratios=arr.map(pg=>pg.used/height);const mean=ratios.reduce((a,b)=>a+b,0)/ratios.length;return ratios.reduce((a,b)=>a+(b-mean)**2,0)/ratios.length;};
    for(const figureBreak of [false,true]){for(const ratio of [.98,.94,.90,.86,.82,.78,.74,.70]){if(!figureBreak&&ratio===.98)continue;const option=run(ratio,figureBreak);if(option.length<best.length||(option.length===best.length&&score(option)<score(best)))best=option;}}
    const refPages=paginateReferences(probe);
    probe.remove();
    const previousIndex=index, previousPage=pages[index];
    const oldEnd=researchStart+storyCount;
    if(previousIndex>=oldEnd+referenceCount)index=previousIndex-oldEnd-referenceCount+researchStart+best.length+refPages.length;
    else if(previousIndex>=oldEnd){
      const pos=previousPage.referencePosition??0;
      let target=0;for(let i=0;i<refPages.length;i++)if(refPages[i].referencePosition<=pos)target=i;
      index=researchStart+best.length+target;
    }
    else if(previousIndex>=researchStart){
      const pos=previousPage.storyPosition??0;
      let target=0;for(let i=0;i<best.length;i++)if(best[i].storyPosition<=pos)target=i;
      index=researchStart+target;
    }
    storyCount=best.length;
    referenceCount=refPages.length;
    pages=[...originalPages.slice(0,researchStart),...best,...refPages,...originalPages.slice(referencesEnd)];
    buildSpreads();return true;
  }
  function spreadIndex(pageIndex){
    return Math.max(0,spreads.findIndex(pair=>pair.includes(pageIndex)));
  }
  function putPage(host, pg, isCover){
    host.replaceChildren();
    const pageShell=host.closest('.book-page');
    if(pageShell) pageShell.style.background='';
    if(!pg) return;
    if(pg.type==='image'){
      const box=document.createElement('div');
      box.className='image-page';
      if(isCover) box.classList.add('cover-page');
      if(pg.bg!==undefined){
        box.style.background=pg.bg;
        if(pageShell && pg.bg && pg.bg!=='transparent') pageShell.style.background=pg.bg;
      }
      const im=document.createElement('img');
      im.src=pg.src;
      im.alt=pg.alt;
      im.draggable=false;
      box.appendChild(im);
      if(isCover){
        const overlay=document.createElement('div');
        overlay.className='cover-road-markings';
        overlay.setAttribute('aria-hidden','true');
        overlay.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 841.693548" preserveAspectRatio="xMidYMid meet" focusable="false"><path d="M 375 710 C 375 678 373 652 381 624 S 395 574 420 550" fill="none" stroke="#fff" stroke-opacity=".93" stroke-width="2.8" stroke-dasharray="13 15" stroke-linecap="round"/></svg>';
        box.appendChild(overlay);
      }
      host.appendChild(box);
    }else{
      host.innerHTML=pg.html;
    }
    const t=host.querySelector('.textpage');
    if(t){t.scrollTop=0;if(t.scrollHeight>t.clientHeight+2){t.tabIndex=0;t.setAttribute('aria-label',t.querySelector('h1')?.textContent||'Página de lectura');}}
  }
  function render(){
    closeImageViewer(false);
    if(dialog.open)dialog.close();
    if(narrow.matches){
      if(pages[index]?.layout==='index-facing-blank')index=Math.min(index+1,pages.length-1);
      putPage(leftHost,null,false);
      putPage(rightHost,pages[index],index===0);
      prev.disabled=index===0;
      next.disabled=index===pages.length-1&&!hasLab(1);
    }else{
      const current=spreadIndex(index);
      const [left,right]=spreads[current];
      putPage(leftHost,left===null?null:pages[left],false);
      putPage(rightHost,right===null?null:pages[right],right===0);
      prev.disabled=current===0;
      next.disabled=current===spreads.length-1&&!hasLab(1);
    }
    const shown=narrow.matches?[index]:spreads[spreadIndex(index)].filter(i=>i!==null);
    document.getElementById('reading-status').textContent='Página '+shown.map(i=>i+1).join(' y ')+' de '+pages.length;
  }
  const labHost=document.getElementById('integrated-lab-host');
  const labFrame=document.getElementById('integrated-lab-frame');
  const labLoading=document.getElementById('integrated-lab-loading');
  const mainReader=document.querySelector('.reader');
  let activeLab=null,loadedLab=null;
  const hasLab=n=>Number.isInteger(n)&&n>=1&&n<=5;
  function openLab(number,entry="first"){
    if(!hasLab(number))return;
    closeImageViewer(false);if(dialog.open)dialog.close();
    if(activeLab&&activeLab!==number)labFrame.contentWindow.postMessage({type:'entre-sentires:pause'},'*');
    activeLab=number;mainReader.inert=true;mainReader.style.visibility='hidden';labHost.hidden=false;
    labFrame.title='Laboratorio '+(['','I','II','III','IV','V'][number]||number)+' · ENTRE-SENTIRES';
    labLoading.textContent='Abriendo Laboratorio '+(['','I','II','III','IV','V'][number]||number)+'…';
    if(loadedLab!==number){
      labLoading.hidden=false;
      labFrame.onload=()=>{if(activeLab!==number)return;labLoading.hidden=true;if(entry==='last')labFrame.contentWindow.postMessage({type:'entre-sentires:lab-last'},'*');labFrame.focus();};
      labFrame.src='laboratorios/laboratorio-'+number+'/index.html';loadedLab=number;
    }else{labLoading.hidden=true;labFrame.contentWindow.postMessage({type:entry==='last'?'entre-sentires:lab-last':'entre-sentires:lab-reset'},'*');labFrame.focus();}
    try{history.replaceState(null,'','#laboratorio-'+number);}catch(_){}
  }
  function returnToIndex(){
    if(!activeLab)return;
    labFrame.contentWindow.postMessage({type:'entre-sentires:pause'},'*');activeLab=null;labHost.hidden=true;mainReader.inert=false;mainReader.style.visibility='';
    const indexPage=pages.findIndex(p=>p.layout==='index-right');if(indexPage>=0)index=indexPage;
    render();try{history.replaceState(null,'','#indice');}catch(_){}
    requestAnimationFrame(()=>document.querySelector('[data-integrated-lab]')?.focus({preventScroll:true}));
  }
  document.addEventListener('click',e=>{const card=e.target.closest('[data-integrated-lab]');if(card){e.preventDefault();openLab(Number(card.dataset.integratedLab));}});
  window.addEventListener('message',e=>{if(e.source!==labFrame.contentWindow||!activeLab||e.data?.lab!==activeLab)return;
    if(e.data.type==='entre-sentires:lab-ready'){labLoading.hidden=true;return;}
    if(e.data.type==='entre-sentires:return-index')returnToIndex();
    if(e.data.type==='entre-sentires:previous-lab'&&hasLab(activeLab-1))openLab(activeLab-1,'last');
    if(e.data.type==='entre-sentires:next-lab'&&hasLab(activeLab+1))openLab(activeLab+1);
  });
  function go(direction){
    if(activeLab||dialog.open)return;
    if(narrow.matches){
      let to=index+direction;
      if(pages[to]?.layout==='index-facing-blank')to+=direction;
      if(to>=pages.length&&direction>0){openLab(1);return;}
      if(to<0 || to>=pages.length)return;
      index=to;
    }else{
      const to=spreadIndex(index)+direction;
      if(to>=spreads.length&&direction>0){openLab(1);return;}
      if(to<0 || to>=spreads.length)return;
      index=spreads[to].find(page=>page!==null);
    }
    render();
  }
  prev.addEventListener('click',()=>go(-1));
  next.addEventListener('click',()=>go(1));
  document.addEventListener('keydown',e=>{
    if(activeLab||dialog.open)return;
    if(imageViewer){if(e.key==='Escape'){e.preventDefault();closeImageViewer();}return;}
    if(e.target.closest('a,button,input,textarea,select,[contenteditable],.textpage[tabindex]')&&!e.target.matches('#prev,#next'))return;
    if(e.key==='ArrowLeft'){e.preventDefault();go(-1);}
    else if(e.key==='ArrowRight'){e.preventDefault();go(1);}
  });
  let x=null,y=null;
  stage.addEventListener('touchstart',e=>{
    if(e.target.closest('.research-image-viewer')){x=null;y=null;return;}
    if(e.touches.length===1){x=e.touches[0].clientX;y=e.touches[0].clientY;}
  },{passive:true});
  stage.addEventListener('touchend',e=>{
    if(e.target.closest('.research-image-viewer')){x=null;y=null;return;}
    if(x===null||!e.changedTouches.length)return;
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
    x=null;y=null;
    if(Math.abs(dx)>65 && Math.abs(dx)>1.4*Math.abs(dy))go(dx<0?1:-1);
  },{passive:true});
  let resizeTimer;
  function refreshLayout(force=false){const changed=paginateStory(force);if(changed||force)render();}
  window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>refreshLayout(),140);});
  refreshLayout(true);
  if(location.hash==='#indice'){index=pages.findIndex(p=>p.layout==='index-right');render();}
  else if(/^#laboratorio-[1-5]$/.test(location.hash)){openLab(Number(location.hash.slice(-1)));}
  if(document.fonts)document.fonts.ready.then(()=>refreshLayout(true));

})();
