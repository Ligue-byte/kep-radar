(() => {
  const { catalog, viewers, pickerCss } = JSON.parse(document.getElementById('publication-data').textContent);
  const releases = new Map(catalog.publications.map(p => [p.id, p]));
  const periods = new Map(catalog.periods.map(p => [p.id, p]));
  const menuPeriods = catalog.menuPeriodIds.map(id => periods.get(id));
  const boundDocuments = new WeakSet();
  let frame = document.getElementById('publication-frame');
  const empty = document.getElementById('unavailable'), menu = document.querySelector('.competitor-menu');
  let selectedPeriod, selectedRelease, sequence = 0, bodyObserver, mutationObserver;
  const routeNow = () => location.hash.slice(1) || 'market';
  const escape = value => String(value).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const setChildRoute = (child, route) => { const url = new URL(child.location.href); url.hash = route; child.location.replace(url.href); };
  function navigate(period, route = routeNow()) {
    const url = new URL(location.href); url.searchParams.set('period',period); url.searchParams.delete('publication'); url.hash = route;
    history.pushState({},'',url); render(); window.scrollTo(0,0);
  }
  function routeExists(release, route) {
    const base=route.split('?')[0];
    if(base==='comparison') return release.comparison;
    return !base.startsWith('competitor/') || release.competitors.some(c=>c.slug===base.split('/')[1]);
  }
  function updateNavigation(release, route) {
    const base=route.split('?')[0];
    document.querySelectorAll('nav > a').forEach(link=>{
      link.classList.toggle('active',link.dataset.route===base);
      if(link.dataset.route==='comparison' && release && !release.comparison){link.setAttribute('aria-disabled','true');link.title='Для этого периода раздел недоступен';}
      else{link.removeAttribute('aria-disabled');link.removeAttribute('title');}
    });
    const competitors=release?.competitors ?? releases.get(catalog.currentId).competitors;
    document.getElementById('competitor-links').innerHTML=competitors.map(c=>'<a href="#competitor/'+escape(c.slug)+'" class="'+(base==='competitor/'+c.slug?'active':'')+'">'+escape(c.label)+'</a>').join('');
    const active=competitors.find(c=>base.startsWith('competitor/'+c.slug));
    menu.querySelector('summary').textContent=active?.label ?? 'Конкуренты';menu.classList.toggle('is-current',Boolean(active));
  }
  function closePicker(doc, focus=false) {
    const picker=doc.querySelector('[data-radar-period-picker]'); if(!picker)return;
    picker.querySelector('[role=listbox]').hidden=true;
    const button=picker.querySelector('.radar-period-button');button.setAttribute('aria-expanded','false');if(focus)button.focus();
  }
  function installPicker(doc, period) {
    const h1=doc.querySelector('main h1') ?? doc.querySelector('h1');if(!h1)return;
    const hero=h1.closest('section') ?? h1.parentElement;
    let eyebrow=hero.querySelector('.eyebrow');
    if(!eyebrow){eyebrow=doc.createElement('p');eyebrow.className='eyebrow';h1.before(eyebrow);}
    if(eyebrow.querySelector('[data-radar-period-picker]'))return;
    if(!doc.getElementById('radar-period-styles')){const style=doc.createElement('style');style.id='radar-period-styles';style.textContent=pickerCss;doc.head.append(style);}
    const prefix=eyebrow.textContent.split('·')[0].trim();
    const picker=doc.createElement('span');picker.className='radar-period-picker';picker.dataset.radarPeriodPicker='';
    picker.innerHTML='<button class="radar-period-button" type="button" aria-label="Выбрать период Radar" aria-haspopup="listbox" aria-expanded="false"><span>'+escape(period?.shortLabel ?? 'Выбрать период')+'</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></button><span class="radar-period-list" role="listbox" aria-label="Период Radar" hidden>'+menuPeriods.map(p=>'<button class="radar-period-option" type="button" role="option" aria-selected="'+(p.id===period?.id)+'" data-period="'+p.id+'">'+escape(p.shortLabel)+'</button>').join('')+'</span>';
    eyebrow.replaceChildren(doc.createTextNode(prefix+' · '),picker);
    const button=picker.querySelector('.radar-period-button'),list=picker.querySelector('[role=listbox]');
    const open=()=>{list.hidden=false;list.scrollTop=0;button.setAttribute('aria-expanded','true');};
    button.addEventListener('click',()=>{if(list.hidden)open();else closePicker(doc);});
    list.addEventListener('click',event=>{const option=event.target.closest('[data-period]');if(option)navigate(option.dataset.period);});
    picker.addEventListener('keydown',event=>{
      const options=[...list.querySelectorAll('[role=option]')];
      if(event.key==='Escape'){event.preventDefault();closePicker(doc,true);}
      else if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();if(list.hidden)open();const current=options.indexOf(doc.activeElement),down=event.key==='ArrowDown';options[current<0?(down?0:options.length-1):(current+(down?1:-1)+options.length)%options.length].focus();}
    });
    if(!boundDocuments.has(doc)){doc.addEventListener('click',event=>{const active=doc.querySelector('[data-radar-period-picker]');if(active&&!active.contains(event.target))closePicker(doc);});boundDocuments.add(doc);}
    picker.addEventListener('focusout',event=>{if(!picker.contains(event.relatedTarget))closePicker(doc);});
  }
  function unavailable(title, explanation, period) {
    sequence++;bodyObserver?.disconnect();mutationObserver?.disconnect();frame.hidden=true;frame.dataset.ready='false';empty.hidden=false;
    empty.querySelector('.eyebrow').textContent='Рынок УЦ';
    document.getElementById('unavailable-title').textContent=title;document.getElementById('unavailable-text').textContent=explanation;
    installPicker(document,period);
  }
  function showFrame(release, period, route) {
    const serial=++sequence;bodyObserver?.disconnect();mutationObserver?.disconnect();const previousFrame=frame;
    frame=document.createElement('iframe');frame.id='publication-frame';frame.title='Radar · '+period.label;empty.hidden=true;
    frame.onload=()=>{
      if(serial!==sequence)return;const child=frame.contentWindow;
      const sync=()=>{if(serial!==sequence||!child.document.body)return;installPicker(child.document,period);frame.style.height=Math.ceil(child.document.body.getBoundingClientRect().height+2)+'px';};
      child.document.addEventListener('click',event=>{
        const anchor=event.target.closest('a');if(!anchor)return;const href=anchor.getAttribute('href')||'';
        if(href.startsWith('#')){event.preventDefault();const next=href.slice(1)||'market';if(!routeExists(release,next))navigate(period.id,next);else setChildRoute(child,next);}
        else if(/^https?:/i.test(href)){anchor.target='_blank';anchor.rel='noopener noreferrer';}
      },true);
      child.addEventListener('hashchange',()=>{
        if(serial!==sequence)return;const next=child.location.hash.slice(1)||'market';
        if(next!==routeNow()){const url=new URL(location.href);url.hash=next;history.pushState({},'',url);updateNavigation(release,next);window.scrollTo(0,0);}sync();
      });
      setChildRoute(child,route);bodyObserver=new ResizeObserver(sync);bodyObserver.observe(child.document.body);
      mutationObserver=new MutationObserver(sync);mutationObserver.observe(child.document.body,{childList:true,subtree:true,attributes:true});
      child.document.fonts?.ready.then(sync);requestAnimationFrame(sync);frame.dataset.publication=release.id;frame.dataset.period=period.id;frame.dataset.ready='true';
    };
    frame.dataset.ready='false';frame.srcdoc=viewers[release.id];previousFrame.replaceWith(frame);
  }
  function render() {
    const params=new URL(location.href).searchParams,legacy=releases.get(params.get('publication'));
    const id=params.get('period') ?? legacy?.periodId ?? catalog.latestPeriodId;
    const period=periods.get(id),release=releases.get(period?.publicationId),route=routeNow(),previous=selectedRelease;
    selectedPeriod=id;selectedRelease=release?.id;updateNavigation(release,route);
    if(!period||!release){unavailable('Для этого периода нет сохранённого обзора','Выберите доступный период в меню над заголовком.',period);return;}
    if(!routeExists(release,route)){unavailable('Для этого периода раздел недоступен','Выберите другой период или откройте другую страницу Radar.',period);return;}
    if(previous!==release.id||!frame.hasAttribute('srcdoc')||frame.hidden)showFrame(release,period,route);
    else if(frame.contentWindow.location.hash.slice(1)!==route)setChildRoute(frame.contentWindow,route);
  }
  document.addEventListener('click',event=>{
    const anchor=event.target.closest('a[href^="#"]');
    if(!anchor){if(!menu.contains(event.target))menu.open=false;return;}
    event.preventDefault();if(anchor.getAttribute('aria-disabled')==='true')return;menu.open=false;navigate(selectedPeriod,anchor.hash.slice(1));
  });
  window.addEventListener('popstate',render);window.addEventListener('hashchange',render);
  window.addEventListener('keydown',event=>{if(event.key==='Escape')menu.open=false;});
  render();
})();
