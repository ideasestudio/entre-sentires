function mountCoverHome(lab, iconSrc){
  const firstSpread=document.querySelector('.spread');
  const cover=firstSpread?.querySelector('.page.cover');
  if(!cover || cover.querySelector('#entre-sentires-cover-home')) return;
  const style=document.createElement('style');
  style.textContent=`
    #entre-sentires-cover-home{position:absolute!important;top:50%!important;right:5px!important;bottom:auto!important;left:auto!important;transform:translateY(-50%)!important;z-index:2147483640!important;display:grid!important;place-items:center!important;box-sizing:border-box!important;width:44px!important;height:44px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;box-shadow:none!important;cursor:pointer!important;opacity:1!important;pointer-events:auto!important;touch-action:manipulation;}
    #entre-sentires-cover-home img{display:block!important;width:34px!important;height:34px!important;max-width:none!important;max-height:none!important;object-fit:contain!important;clip-path:circle(44.3% at 49.2% 50.8%);pointer-events:none!important;filter:drop-shadow(0 1px 2px rgba(0,0,0,.20));}
    #entre-sentires-cover-home:hover img{transform:scale(1.10);}
    #entre-sentires-cover-home:focus-visible{outline:2px solid #173c61!important;outline-offset:-2px!important;}
    @media(max-width:900px){#entre-sentires-cover-home{right:3px!important;}#entre-sentires-cover-home img{width:31px!important;height:31px!important;}}
    @media(prefers-reduced-motion:reduce){#entre-sentires-cover-home:hover img{transform:none;}}
  `;
  if(lab===5) style.textContent += '\n.page.cover[data-pagenum="1"] .page-controls{display:none!important;}';
  document.head.appendChild(style);
  const home=document.createElement('button');
  home.type='button';home.id='entre-sentires-cover-home';home.title='Volver al índice general de laboratorios';home.setAttribute('aria-label',home.title);
  const img=document.createElement('img');img.src=iconSrc;img.alt='';img.draggable=false;home.appendChild(img);
  home.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();window.parent.postMessage({type:'entre-sentires:return-index',lab},'*');});
  cover.appendChild(home);
}

mountCoverHome(Number(document.currentScript.dataset.lab), "../../recursos/imagenes/ab28ccfdd3288d4c79ae2ef9.png");
