'use strict';
function nextMorning(now) {
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(now).map(({type,value})=>[type,Number(value)]));
 const day=new Date(Date.UTC(parts.year,parts.month-1,parts.day));
 const minutes=parts.hour*60+parts.minute;
 for(let step=0;step<8;step++){
  const weekday=day.getUTCDay();
  if((weekday===6||weekday===0)&&(step>0||minutes<450)){
   const date=new Intl.DateTimeFormat('de-DE',{timeZone:'UTC',weekday:'short',day:'numeric',month:'numeric'}).format(day);
   return date+' · ca. 7:30';
  }
  day.setUTCDate(day.getUTCDate()+1);
 }
}
if(typeof document!=='undefined'){
 const slot=document.getElementById('next-slot');
 if(slot) slot.textContent=nextMorning(new Date())||slot.textContent;
}
if(typeof module!=='undefined') module.exports={nextMorning};

