export function marketOutputNames(periodEnd){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(periodEnd))throw new Error('Market requires a confirmed KEP period end');
 const date=new Date(periodEnd+'T00:00:00Z');
 const month=new Intl.DateTimeFormat('ru-RU',{month:'long',timeZone:'UTC'}).format(date);
 const suffix=`обновление ${month} ${date.getUTCFullYear()}`;
 return {full:`Market — ${suffix}.html`,review:`Market — карточки для проверки — ${suffix}.html`};
}
