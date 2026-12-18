'use strict';
(() => {
  const grid = document.getElementById('clip-grid');
  const status = document.getElementById('clip-status');
  if (!grid || !status) return;
  const endpoint = 'https://gql.twitch.tv/gql';
  const client = 'ue6666qo983tsx6so1t0vnawi233wa'; // Public Twitch web client identifier, not an account credential.
  const source = 'https://www.twitch.tv/titanielde/clip/';
  const date = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'medium' });
  let active = false;
  function cleanClip(n) {
    if (!n || !/^[A-Za-z0-9_-]{1,140}$/.test(n.slug || '') || typeof n.title !== 'string' || !Number.isFinite(Date.parse(n.createdAt))) return null;
    let thumb;
    try {
      const u = new URL(n.thumbnailURL);
      if (u.protocol === 'https:' && /(^|\.)jtvnw\.net$/.test(u.hostname)) thumb = u.href;
    } catch {}
    return {slug:n.slug, title:n.title.slice(0,200), at:n.createdAt, thumb, duration:Number(n.durationSeconds)};
  }
  async function getClips(filter, signal) {
    const found = [];
    let cursor = '';
    for (let i=0; i<24; i++) {
      const query = 'query RecentClips { user(login:"titanielde") { clips(first:100,' +
        (cursor ? 'after:'+JSON.stringify(cursor)+',' : '') +
        'criteria:{filter:'+filter+'}) { edges { cursor node { slug title createdAt durationSeconds thumbnailURL } } pageInfo { hasNextPage } } } }';
      const response = await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal,
        headers:{'Client-Id':client,'Content-Type':'application/json'},body:JSON.stringify({query})});
      if (!response.ok) throw Error('Twitch ' + response.status);
      const body = await response.json();
      const p = body?.data?.user?.clips;
      if (body.errors?.length || !Array.isArray(p?.edges) || typeof p?.pageInfo?.hasNextPage !== 'boolean') throw Error('Unerwartete Antwort');
      for (const e of p.edges) {
        const c = cleanClip(e.node);
        if (!c) throw Error('Unvollständige Clip-Daten');
        found.push(c);
      }
      if (!p.pageInfo.hasNextPage) return found;
      const next=p.edges.at(-1)?.cursor;
      if (typeof next !== 'string' || next===cursor || !next) throw Error('Keine vollständige Liste');
      cursor=next;
    }
    throw Error('Clip-Liste zu lang');
  }
  function card(c) {
    const a=document.createElement('a'); a.className='clip-card';a.href=source+c.slug;
    const frame=document.createElement('div');frame.className='clip-image';
    const img=document.createElement('img');img.alt='';img.loading='lazy';img.width=640;img.height=360;img.referrerPolicy='no-referrer';
    img.addEventListener('error',()=>{img.src='assets/depth.webp';},{once:true});
    img.src=c.thumb||'assets/depth.webp';
    const play=document.createElement('span');play.className='clip-play';play.setAttribute('aria-hidden','true');play.textContent='▶';frame.append(img,play);
    const copy=document.createElement('div');copy.className='clip-copy';
    const info=document.createElement('p');info.className='eyebrow';
    info.textContent=date.format(new Date(c.at))+(Number.isFinite(c.duration)&&c.duration>0?' · '+Math.round(c.duration)+' Sek.':'');
    const title=document.createElement('h3');title.textContent=c.title;
    const label=document.createElement('span');label.className='under';label.textContent='Auf Twitch ansehen';
    copy.append(info,title,label);a.append(frame,copy);return a;
  }
  async function refresh() {
    if (active) return; active=true;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),14500);
    try {
      // Fetch the largest pages first, then sort only after the full list arrives.
      // Twitch's returned order is not chronological.
      let clips=await getClips('ALL_TIME',controller.signal);
      clips=[...new Map(clips.map(c=>[c.slug,c])).values()].sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)).slice(0,3);
      if (clips.length) {
        const before=[...grid.querySelectorAll('a')].map(a=>a.href).join('|');
        const after=clips.map(c=>source+c.slug).join('|');
        if(before!==after) grid.replaceChildren(...clips.map(card));
      } else {
        const empty=document.createElement('p');empty.className='note';empty.textContent='Aktuell sind keine öffentlichen Clips verfügbar.';
        grid.replaceChildren(empty);
      }
      status.textContent='Nach Erstellungsdatum sortiert. Beim Öffnen der Seite mit Twitch abgeglichen.';
      grid.dataset.sync='ready';
    } catch {
      const old=grid.dataset.sync==='ready';
      status.textContent=old?'Twitch gerade nicht erreichbar. Die zuletzt geladenen Clips bleiben sichtbar.':'Twitch gerade nicht erreichbar. Hier siehst du den gespeicherten Stand vom 18.12.2026.';
      if (!old) grid.dataset.sync='fallback';
    } finally { clearTimeout(timeout);active=false; }
  }
  refresh();
  setInterval(()=>{if (!document.hidden) refresh();},15*60*1000);
})();
