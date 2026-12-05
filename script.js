(()=> {
    'use strict';setTimeout(()=>document.getElementById('loadingScreen')?.classList.add('is-hidden'),100);
    const soundFiles={button:'assets/sounds/button.mp3',openCase:'assets/sounds/open-case.mp3',rareItem:'assets/sounds/rare-item.mp3',normalDrop:'assets/sounds/normal-drop.mp3'};
    const soundPlayers={};
    function stopAllSounds(){Object.values(soundPlayers).forEach(audio=>{try{audio.pause();audio.currentTime=0;}catch(e){}});}
    function playSound(name){try{const path=soundFiles[name];if(!path)return;let audio=soundPlayers[name];if(!audio){audio=new Audio(path);audio.preload='auto';soundPlayers[name]=audio;}audio.pause();audio.currentTime=0;const playback=audio.play();if(playback?.catch)playback.catch(()=>{});}catch(error){console.warn('Sound playback failed:',error);}}
    document.addEventListener('click',event=>{const button=event.target.closest('button');if(!button||button.disabled||['openBtn','openDailyCaseBtn'].includes(button.id))return;playSound('button');},true);
    const REGION='75',START=150000,letters=['А','В','Е','К','М','Н','О','Р','С','Т','У','Х'];const cases=[ {
        id:'1',name:'Стартовый',price:30000,weights:[89,11,0.9,0.5,0],icon:'📦',level:1
    }
    , {
        id:'2',name:'Уверенный',price:70000,weights:[70, 22, 2, 1.4, 0.1],icon:'🧰',level:3
    }
    , {
        id:'3',name:'Редкий',price:100000,weights:[55, 30, 5, 3.5, 0.5],icon:'🗃️',level:6
    }
    , {
        id:'4',name:'Эпический',price:250000,weights:[40, 35, 17, 6, 2],icon:'⚡',level:10
    }
    , {
        id:'5',name:'Мифический',price:600000,weights:[25, 35, 22, 13, 5],icon:'💎',level:15
    }
    , {
        id:'6',name:'Легендарный',price:1500000,weights:[10, 25, 30, 22, 13],icon:'👑',level:20
    }
    , {
        id:'7',name:'VOID · Конструктор',price:5000000,weights:[100],icon:'⬛',level:25
    }
    ];const rarityColors= {
        'Обычный':'#9ca3af','Хороший':'#35c978','Элитный':'#438cff','Мифический':'#ff4058','Королевский':'#ffd34d','VOID':'#b36cff'
    }
    ;const incomeBy= {
        'Обычный':500,'Хороший':2500,'Элитный':7500,'Мифический':25000,'Королевский':75000,'VOID':350000
    }
    ;const $=id=>document.getElementById(id),money=n=>Math.round(n).toLocaleString('ru-RU')+' ₽',safeLoad=()=> {
        try {
            return JSON.parse(localStorage.getItem('numberClubSave'))|| {
            }
        }
        catch {
            return {
            }
        }
    }
    ;let ysdk=null,gamePaused=false,adInProgress=false;
    function setGameplay(active){
        if(!ysdk||gamePaused)return;
        try{if(active)ysdk.features?.GameplayAPI?.start?.();else ysdk.features?.GameplayAPI?.stop?.();}catch(e){console.warn('GameplayAPI',e);}
    }
    function pauseGame(){gamePaused=true;stopAllSounds();try{ysdk?.features?.GameplayAPI?.stop?.();}catch(e){}save();}
    function resumeGame(){gamePaused=false;if(!adInProgress&&!document.hidden)setGameplay(true);}
    let saved=safeLoad(),balance=Number.isFinite(saved.balance)?saved.balance:START,wBalance=Math.max(0,Math.floor(Number(saved.wBalance)||0)),exchangeDay=saved.exchangeDay||new Date().toLocaleDateString('en-CA'),exchangeUsed=Math.max(0,Number(saved.exchangeUsed)||0),inventory=Array.isArray(saved.inventory)?saved.inventory:[],lastBonusTime=saved.lastBonusTime||0,bonusStreak=Math.max(0,Number(saved.bonusStreak)||0),selectedCase='1',busy=false,level=saved.level||1,xp=saved.xp||0,totalOpened=saved.totalOpened||inventory.length,totalSold=saved.totalSold||0,totalEarned=saved.totalEarned||0,lastIncomeAt=saved.lastIncomeAt||Date.now(),achievements=saved.achievements||[],myAuctions=Array.isArray(saved.myAuctions)?saved.myAuctions:[],botAuctions=Array.isArray(saved.botAuctions)?saved.botAuctions:[],lastWonItem=null,selectedAvatar=saved.selectedAvatar||'😎',profileName=saved.profileName||'Коллекционер',profileNumbers=Array.isArray(saved.profileNumbers)?saved.profileNumbers:(saved.profileNumber?[saved.profileNumber]:[]),profileNumber=saved.profileNumber||'',profileFrame=saved.profileFrame||'default',profileTitle=saved.profileTitle||'',activeBoosters=saved.activeBoosters||{},extraSlots=Math.max(0,Number(saved.extraSlots)||0),extraAuctionSlots=Math.max(0,Number(saved.extraAuctionSlots)||0),dailyCaseDate=saved.dailyCaseDate||'',dailyCaseId=saved.dailyCaseId||'';let ownedShopItems=new Set(Array.isArray(saved.ownedShopItems)?saved.ownedShopItems:[]);inventory=inventory.map(i=> {
        let key=i.key||(['Королевский','Мифический','Элитный','Хороший'].find(k=>(i.status||'').includes(k))||'Обычный');return {
            ...i,key,income:i.income||incomeBy[key]||incomeBy['Обычный'],digits:i.digits||((i.number||'').match(/\d{3}/)||['000'])[0],letters:i.letters||((i.number||'').match(/[А-Я]{3}/)||[''])[0]
        }
    }
    );const save=()=>{try{localStorage.setItem('numberClubSave',JSON.stringify({
        balance,wBalance,exchangeDay,exchangeUsed,inventory,lastBonusTime,bonusStreak,level,xp,totalOpened,totalSold,totalEarned,lastIncomeAt,achievements,myAuctions,botAuctions,selectedAvatar,profileName,profileNumber:profileNumbers[0]||'',profileNumbers,profileFrame,profileTitle,activeBoosters,extraSlots,extraAuctionSlots,dailyCaseDate,dailyCaseId,ownedShopItems:[...ownedShopItems]
    }));}catch(e){console.warn('Не удалось сохранить прогресс',e);toast('Не удалось сохранить прогресс на устройстве');}};function toast(m) {
        let t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),3000)
    }
    function pick(a) {
        return a[Math.floor(Math.random()*a.length)]
    }
    function weightedPick(w) {
        let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++) {
            r-=w[i];if(r<0)return i+1
        }
        return w.length
    }
    function numberStr(n) {
        return `${n.l1}${n.digits}${n.l2}${n.l3} ${n.region||REGION}`
    }
    function gen(caseId) {
        let a,b,c;if(caseId==='6') {
            a=c=pick([0,1,2,3,4,5,6,7,8,9]);b=Math.random()<.5?a:pick([0,1,2,3,4,5,6,7,8,9].filter(x=>x!==a))
        }
        else if(caseId==='5') {
            a=pick([0,1,2,3,4,5,6,7,8,9]);b=a;c=pick([0,1,2,3,4,5,6,7,8,9])
        }
        else a=pick([0,1,2,3,4,5,6,7,8,9]),b=pick([0,1,2,3,4,5,6,7,8,9]),c=pick([0,1,2,3,4,5,6,7,8,9]);let weights=[...cases.find(x=>x.id===caseId).weights];if((activeBoosters.luckUntil||0)>Date.now()){weights[3]=(weights[3]||0)*1.25;weights[4]=(weights[4]||0)*1.6;}let w=weightedPick(weights),l1,l2,l3;if(w===5)l1=pick(['А','В','М','Ф','К']),l2=pick(['У','О','В','С','Г']),l3=pick(['Е','Р','Б','Д']);else if(w===4)l1=pick(['Х','Ч','Б','М','С']),l2=pick(['О','Е','А','Х','Т']),l3=pick(['Д','С','М','Х','Р']);else if(w===3)l1=l2=pick(letters),l3=pick(letters);else if(w===2)l1=l2=l3=pick(['А','В','Е','К','М','Н']);else l1=pick(letters),l2=pick(letters),l3=pick(letters);return {
            l1,l2,l3,digits:`${a}${b}${c}`,region:REGION
        }
    }
    function rarity(n) {
        let d=n.digits,ls=n.l1+n.l2+n.l3,status,key,price;if(['ВОР','БЕС','ЕКХ','AOO','MOO','AMP'].includes(ls)&&new Set(d).size===1)status='👑 Королевский · Блат + трио',key='Королевский',price=3000000;else if(['777','000','001'].includes(d))status='👑 Королевский · Золотое трио',key='Королевский',price=450000;else if(new Set(ls).size===1)status='💎 Мифический · Три буквы',key='Мифический',price=200000;else if(new Set(d).size===1)status='⭐ Элитный · Трио цифр',key='Элитный',price=150000;else if(['002','004','005','007','009','100','200','500','700'].includes(d))status='⭐ Элитный · Красивые цифры',key='Элитный',price=100000;else if(d[0]===d[2]&&d[0]!==d[1])status='✨ Хороший · Зеркальный',key='Хороший',price=70000;else if(new Set(d).size===2)status='✨ Хороший · Две одинаковые',key='Хороший',price=40000;else status='🚗 Обычный',key='Обычный',price=10000;return {
            status,key,price,color:rarityColors[key],income:incomeBy[key]
        }
    }
    function plateText(n) {
        $('l1').textContent=n.l1;$('digits').textContent=n.digits;$('l2').textContent=n.l2;$('l3').textContent=n.l3;$('region').textContent=n.region||REGION
    }
    function plateMarkup(item, extraClass='') {
        const letters=item.l1&&item.l2&&item.l3 ? [item.l1,item.l2,item.l3] : (item.letters||((item.number||'').match(/[А-Я]/g)||['А','А','А']));
        const digits=item.digits||((item.number||'').match(/\d{3}/)||['000'])[0];
        const region=item.region||((item.number||'').match(/\s(\d{2,3})$/)||[])[1]||REGION;
        return `<div class="plate plate-small ${extraClass}" style="--glow:${safeText(item.color||'#aaa')}"><div class="plate-main"><span class="plate-letter">${safeText(item.l1||letters[0]||'А')}</span><span class="plate-digit">${safeText(digits)}</span><span class="plate-letter">${safeText(item.l2||letters[1]||'А')}</span><span class="plate-letter">${safeText(item.l3||letters[2]||'А')}</span></div><div class="plate-region"><span class="region-num">${safeText(region)}</span><span class="rus">RUS</span><span class="flag"></span></div></div>`;
    }
    function removeProfileNumber(number) { profileNumbers=profileNumbers.filter(n=>n!==number); profileNumber=profileNumbers[0]||''; }
    function xpToNext(){return 100+Math.max(0,level-1)*50}
    function addProgress(points=25){
        xp+=Math.round(points*((activeBoosters.xpUntil||0)>Date.now()?1.5:1));
        while(xp>=xpToNext()){xp-=xpToNext();level++;toast('Новый уровень: '+level+'!');}
        save();if(typeof renderCases==='function')renderCases();
    }
    function unlocked(c) {
        return level >= c.level;
    }
    function renderCases() {
        $('caseGrid').innerHTML=cases.map(c=>`<button class="case-card ${c.id===selectedCase?'selected':''} ${!unlocked(c)?'locked':''}" data-case="${c.id}" ${!unlocked(c)?'disabled':''}><div class="case-art" data-case-art="${c.id}"><img src="assets/images/cases/case-${c.id}.png" alt="${safeText(c.name)}" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden>${c.icon}</span></div><span class="case-name">${c.name}</span><span class="case-price">${money(c.price)}</span><span class="case-chance">${unlocked(c)?'Шансы: '+c.weights.map(v=>(v/c.weights.reduce((a,b)=>a+b,0)*100).toFixed(1).replace('.',',')).join(' / ')+'%':'Открывается на '+c.level+' уровне'}</span></button>`).join('');document.querySelectorAll('[data-case]').forEach(b=>b.addEventListener('click',()=> {
            if(busy)return;selectedCase=b.dataset.case;renderCases();renderSelected();updateOpen();closeModal()
        }
        ));renderSelected()
    }
    function renderSelected() {
        let c=cases.find(x=>x.id===selectedCase);$('selectedCasePreview').innerHTML=`<div class="selected-case-art" data-case-art="${c.id}"><img src="assets/images/cases/case-${c.id}.png" alt="${safeText(c.name)}" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden>${c.icon}</span></div><div><div class="selected-case-name">${c.name}</div><div class="selected-case-price">${money(c.price)}</div><div class="selected-case-chance">${unlocked(c)?'Шансы: '+c.weights.map(v=>(v/c.weights.reduce((a,b)=>a+b,0)*100).toFixed(1).replace('.',',')).join(' / ')+'%':'Требуется уровень '+c.level}</div></div>`
    }
    function openModal() {
        $('caseModal').classList.add('open');$('caseModal').setAttribute('aria-hidden','false')
    }
    function closeModal() {
        $('caseModal').classList.remove('open');$('caseModal').setAttribute('aria-hidden','true')
    }
    function updateOpen() {
        $('openBtn').textContent=`Открыть кейс · ${money(cases.find(c=>c.id===selectedCase).price)}`;$('openBtn').disabled=busy||balance<cases.find(c=>c.id===selectedCase).price||!unlocked(cases.find(c=>c.id===selectedCase))
    }
    function updateBalance() {
        $('balance').textContent=balance.toLocaleString('ru-RU');
        if($('wBalance'))$('wBalance').textContent=wBalance.toLocaleString('ru-RU');
        const needed=xpToNext(),percent=Math.max(0,Math.min(100,(xp/needed)*100));
        if($('levelIndicator'))$('levelIndicator').textContent='Уровень '+level;
        if($('xpText'))$('xpText').textContent=xp+' / '+needed+' XP';
        if($('xpFill'))$('xpFill').style.width=percent+'%';
        if($('xpTrack'))$('xpTrack').setAttribute('aria-valuenow',String(Math.round(percent)));
        if($('xpTrack'))$('xpTrack').setAttribute('aria-valuemax','100');
        updateOpen()
    }
    function incomeRate() {
        return inventory.reduce((s,i)=>s+(i.income||incomeBy[i.key]||0),0)
    }
    function claimIncome() {
        let elapsed=Math.max(0,Date.now()-lastIncomeAt),hours=elapsed/3600000,earned=Math.floor(incomeRate()*hours*((activeBoosters.incomeUntil||0)>Date.now()?1.25:1));if(earned>0) {
            balance+=earned;totalEarned+=earned
        }
        lastIncomeAt=Date.now();return earned
    }
    function sell(i) {
        claimIncome();let item=inventory[i];if(!item)return;inventory.splice(i,1);removeProfileNumber(item.number);balance+=item.price;totalSold++;save();updateBalance();renderInventory();toast(`Продано: ${money(item.price)}`)
    }
    function renderInventory() {
        let sort=$('inventorySort')?.value||'new',filter=$('inventoryFilter')?.value||'all',list=inventory.map((x,i)=>( {
            ...x,index:i
        }
        )).filter(x=>filter==='all'||x.key===filter);if(sort==='price')list.sort((a,b)=>b.price-a.price);if(sort==='income')list.sort((a,b)=>(b.income||0)-(a.income||0));if(sort==='rarity')list.sort((a,b)=>(['Обычный','Хороший','Элитный','Мифический','Королевский','VOID'].indexOf(b.key))-(['Обычный','Хороший','Элитный','Мифический','Королевский','VOID'].indexOf(a.key)));$('itemCount').textContent=inventory.length+' шт.';$('inventoryList').innerHTML=list.length?list.map(x=>`<article class="inventory-item" style="--item-rarity:${x.color||'#fff'}"><div class="item-info"><div class="item-number">${plateMarkup(x,'inventory-plate')}</div><div class="item-meta">${x.status} · ${money(x.price)}</div><div class="item-income">+${money(x.income||0)} / час</div></div><button class="sell" data-sell="${x.index}">Продать</button></article>`).join(''):'<div class="empty">Здесь пока пусто. Коллекция сама себя не соберёт.</div>';document.querySelectorAll('[data-sell]').forEach(b=>b.addEventListener('click',()=>sell(+b.dataset.sell)));if(typeof renderProfile==='function')renderProfile()
    }
    function renderAchievements() {
        let defs=[['Первая покупка','Открой первый кейс',totalOpened>=1],['Коллекционер','Собери 10 номеров',inventory.length>=10],['Сотня','Открой 100 кейсов',totalOpened>=100],['Продажа','Продай первый номер',totalSold>=1],['Богатство','Баланс 1 000 000 ₽',balance>=1000000],['Активный игрок','Открой 25 кейсов',totalOpened>=25],['VOID','Открой VOID-кейс',inventory.some(i=>i.key==='VOID')],['Пассивный доход','Доход 100 000 ₽ в час',incomeRate()>=100000]];$('achievementList').innerHTML=defs.map((a,i)=> {
            let done=a[2];if(done&&!achievements.includes(i)) {
                achievements.push(i);balance+=5000;save();toast('Достижение: '+a[0]+' · +5 000 ₽')
            }
            return`<div class="achievement ${done?'complete':''}"><b>${done?'✓':'◇'} ${a[0]}</b><small>${a[1]}</small><span>${done?'Выполнено · награда 5 000 ₽':'Награда: 5 000 ₽'}</span></div>`
        }
        ).join('')
    }
    function renderStats() {
        let rows=[['Кейсов открыто',totalOpened],['Номеров в коллекции',inventory.length],['Продано номеров',totalSold],['Общий доход от продаж',money(totalEarned)],['Самый дорогой номер',money(Math.max(0,...inventory.map(i=>i.price)))],['Доход коллекции / час',money(incomeRate())],['Баланс',money(balance)]];$('statsGrid').innerHTML=rows.map(x=>`<div class="stat-card"><small>${x[0]}</small><b>${x[1]}</b></div>`).join('')
    }
    function renderAll() {
        renderInventory();renderAchievements();renderStats();updateBalance()
    }
    function trigger(r) {
        let b=document.body;b.classList.remove('rarity-flash','rarity-flash-elite','rarity-flash-mythic','rarity-flash-royal','rarity-flash-void');void b.offsetWidth;b.classList.add('rarity-flash');if(['Элитный','Мифический','Королевский','VOID'].includes(r.key))b.classList.add('rarity-flash-'+r.key.toLowerCase());setTimeout(()=>b.classList.remove('rarity-flash','rarity-flash-elite','rarity-flash-mythic','rarity-flash-royal','rarity-flash-void'),r.key==='VOID'?6500:5000)
    }
    function showInterstitial(){
        if(!ysdk||adInProgress||typeof ysdk.adv?.showFullscreenAdv!=='function')return;
        adInProgress=true;stopAllSounds();setGameplay(false);
        ysdk.adv.showFullscreenAdv({callbacks:{
            onClose:()=>{adInProgress=false;if(!gamePaused&&!document.hidden)setGameplay(true);},
            onError:e=>{console.warn('Реклама не показана',e);adInProgress=false;if(!gamePaused&&!document.hidden)setGameplay(true);},
            onOffline:()=>{adInProgress=false;if(!gamePaused&&!document.hidden)setGameplay(true);}
        }});
    }
    function showRewardedMoney(){
        const button=$('rewardedMoneyBtn');
        if(adInProgress){toast('Дождись завершения рекламы');return;}
        if(!ysdk||typeof ysdk.adv?.showRewardedVideo!=='function'){toast('Реклама пока недоступна. Попробуй позже.');return;}
        adInProgress=true;
        let rewardGranted=false,finished=false;
        button.disabled=true;
        const finish=()=>{
            if(finished)return;
            finished=true;adInProgress=false;button.disabled=false;
            if(!gamePaused&&!document.hidden)setGameplay(true);
        };
        stopAllSounds();setGameplay(false);
        try{
            ysdk.adv.showRewardedVideo({callbacks:{
                onOpen:()=>{stopAllSounds();setGameplay(false);},
                onRewarded:()=>{
                    if(rewardGranted)return;
                    rewardGranted=true;balance+=25000;save();updateBalance();renderAll();
                    toast('Награда за рекламу: +25 000 игровых ₽');
                },
                onClose:()=>{finish();if(!rewardGranted)toast('Просмотр не засчитан — награда не начислена.');},
                onError:error=>{console.warn('Ошибка rewarded-рекламы',error);finish();toast('Не удалось показать рекламу. Попробуй позже.');}
            }});
        }catch(error){console.warn('Не удалось вызвать rewarded-рекламу',error);finish();toast('Не удалось показать рекламу. Попробуй позже.');}
    }
    function showResult(n,r) {
        plateText(n);$('plate').style.setProperty('--glow',r.color);$('plate').style.setProperty('--rarity-color',r.color);$('plate').classList.remove('plate-reveal');void $('plate').offsetWidth;$('plate').classList.add('plate-reveal');trigger(r);$('rarityLabel').textContent=r.status;$('rarityLabel').style.color=r.color;$('rarityDesc').textContent='Выбери: продать номер или забрать его в гараж';$('value').textContent=money(r.price);$('resultIncome').textContent=money(r.income)+' / час';$('resultHint').textContent='Выпало!';$('resultActions').hidden=false;$('resultSellBtn').textContent='Продать · '+money(r.key==='VOID'?3000000:r.price)
    }
    const wCoinCasePrices={'4':20,'5':48,'6':120,'7':400};
    const wCoinCasePrice=id=>wCoinCasePrices[String(id)]||Math.max(1,Math.ceil((cases.find(x=>x.id===String(id))?.price||0)/10000));
    function openCase(payWithW=false,caseOverride=null,bypassLevel=false,wCostOverride=null) {
        if(busy)return;let c=cases.find(x=>x.id===(caseOverride||selectedCase));if(!c)return;if(!bypassLevel&&!unlocked(c)){toast('Кейс откроется на '+c.level+' уровне');return;}
        const wCost=Number.isFinite(wCostOverride)?wCostOverride:wCoinCasePrice(c.id);if(payWithW?wBalance<wCost:balance<c.price) {
            toast(payWithW?'Не хватает W coins':'Не хватает рублей');return
        }
        if(inventory.length>=30+extraSlots){toast('Гараж заполнен. Продай номер или расширь гараж в магазине.');return;}
        claimIncome();if(payWithW)wBalance-=wCost;else balance-=c.price;playSound('openCase');busy=true;updateBalance();$('plateStage').classList.add('rolling');$('resultHint').textContent='Крутим…';$('rarityLabel').textContent='Номер генерируется';$('rarityDesc').textContent='Удача уже рядом';$('value').textContent='…';$('resultIncome').textContent='…';updateOpen();let final,r;if(c.id==='7') {
            let combo=prompt('Введите комбинацию цифр (000–999):','777');if(combo===null||!/^[0-9]{3}$/.test(combo)) {
                busy=false;if(payWithW)wBalance+=wCost;else balance+=c.price;updateBalance();$('plateStage').classList.remove('rolling');toast('VOID-открытие отменено');save();return
            }
            let letterCombo=prompt('Введите 3 буквы из списка: А В Е К М Н О Р С Т У Х','АВЕ');letterCombo=(letterCombo||'').toUpperCase().replace(/\s/g,'');if(letterCombo.length!==3||![...letterCombo].every(ch=>letters.includes(ch))) {
                busy=false;if(payWithW)wBalance+=wCost;else balance+=c.price;updateBalance();$('plateStage').classList.remove('rolling');toast('Некорректные буквы. VOID отменён');save();return
            }
            final= {
                l1:letterCombo[0],l2:letterCombo[1],l3:letterCombo[2],digits:combo,region:REGION
            };r= {
                key:'VOID',status:'⬛ VOID · Выбранная комбинация',price:3000000,color:rarityColors.VOID,income:incomeBy.VOID
            }
        }
        else {
            final=gen(c.id);r=rarity(final)
        }
        let dur=c.id==='7'?1900:3200,start=Date.now(),timer=setInterval(()=> {
            let fake= {
                l1:pick(letters),l2:pick(letters),l3:pick(letters),digits:String(Math.floor(Math.random()*1000)).padStart(3,'0'),region:REGION
            }
            ;plateText(fake);let p=Math.min(1,(Date.now()-start)/dur);$('plate').style.transform=`scale(${1+Math.sin(p*Math.PI)*.035})`;if(p>=1) {
                clearInterval(timer);plateText(final);setTimeout(()=> {
                    let item= {
                        number:numberStr(final),digits:final.digits,letters:final.l1+final.l2+final.l3,status:r.status,key:r.key,price:r.price,color:r.color,income:r.income,l1:final.l1,l2:final.l2,l3:final.l3
                    }
                    ;lastWonItem=item;inventory.unshift(item);if(['Элитный','Мифический','Королевский','VOID'].includes(r.key))playSound('rareItem');else playSound('normalDrop');totalOpened++;addProgress(25);showResult(final,r);busy=false;$('plateStage').classList.remove('rolling');save();renderAll();toast('Номер автоматически добавлен в гараж!');if(totalOpened%4===0)setTimeout(showInterstitial,700);
                }
                ,500)
            }
        }
        ,65)
    }
    const garageBtn=$('resultGarageBtn');
    if(garageBtn)garageBtn.addEventListener('click',()=>{
        if(!lastWonItem){toast('Новый номер появится здесь после открытия кейса');return;}
        toast('Номер уже находится в гараже');
    });
    const sellBtn=$('resultSellBtn');
    if(sellBtn)sellBtn.addEventListener('click',()=>{
        if(!lastWonItem){toast('Сначала открой кейс');return;}
        claimIncome();
        const itemIndex=inventory.indexOf(lastWonItem);
        if(itemIndex!==-1)inventory.splice(itemIndex,1);removeProfileNumber(lastWonItem.number);
        const salePrice=lastWonItem.key==='VOID'?3000000:lastWonItem.price;
        balance+=salePrice;totalSold++;totalEarned+=salePrice;lastWonItem=null;
        save();updateBalance();renderAll();toast('Номер продан!');
    });
    function bonusReward() { return bonusStreak % 2 === 0 ? 5 : 10; }
    function bonusUpdate() {
        const left=86400000-(Date.now()-lastBonusTime),ready=left<=0;
        const day=(bonusStreak%7)+1;
        const reward=bonusReward();
        $('bonusBtn').disabled=!ready;
        $('bonusStatus').textContent=ready?`День ${day} из 7 · награда ${reward} W coins`:`Следующий бонус через ${Math.ceil(left/3600000)} ч. · День ${day}: ${reward} W coins`;
        $('bonusBtn').textContent=ready?`Забрать ${reward} W`:'Уже получен';
        const streak=$('bonusStreak');
        if(streak) streak.innerHTML=Array.from({length:7},(_,i)=>`<div class="bonus-day ${i===bonusStreak%7?'current':''} ${i<bonusStreak%7?'claimed':''}"><b>${i+1} день</b><strong>${i%2===0?5:10} W</strong></div>`).join('');
    }

    // ---------------- AUCTION: BIDDING ----------------
    const AUCTION_COMMISSION = 0.13;
    const AUCTION_DURATION = 10 * 60 * 1000;
    const AUCTION_BOT_NAMES = ['Vladislave','Dimooon','Maxos23','Sasha','ovrad','popa','NEON4ick','__strong1__','Wolf67','Dark | Lose','42Dodis52','0ne0fTheBest','MRBeast','Roma07272','Lox','!Legend!','Noob','LOGIC20139','vnhfjwranjfrwbt','Mihail','LitEnergy'];
    const auctionNet = price => Math.max(0, Math.floor(price * (1 - AUCTION_COMMISSION)));
    const wMoney = n => `${Math.floor(n).toLocaleString('ru-RU')} W`;
    const safeText = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    function auctionItemFromNumber(n, r) {
        return {number:numberStr(n),digits:n.digits,letters:n.l1+n.l2+n.l3,l1:n.l1,l2:n.l2,l3:n.l3,region:n.region||REGION,status:r.status,key:r.key,price:r.price,color:r.color,income:r.income};
    }
    function auctionRemaining(expiresAt) {
        const ms=Math.max(0,expiresAt-Date.now()),mins=Math.floor(ms/60000),secs=Math.floor(ms%60000/1000);
        return `${mins}:${String(secs).padStart(2,'0')}`;
    }
    function auctionStep(item) {
        const rarity=item?.key||'Обычный';
        return ({'Обычный':1,'Хороший':2,'Элитный':3,'Мифический':5,'Королевский':8,'VOID':10})[rarity]||1;
    }
    function auctionNextBid(lot) { return Math.max(1,Math.floor(Number(lot.highestBid)||Number(lot.startPrice)||lot.price||1)+auctionStep(lot.item)); }
    function auctionBidderName(lot) { return lot.highestBidder==='player'?(profileName||'Коллекционер'):(lot.highestBidderName||'Нет ставок'); }
    function renderAuction() {
        const select=$('auctionSelectItem');
        if(select) {
            const previous=select.value;
            select.innerHTML='<option value="">— Выберите номер из гаража —</option>'+inventory.map((item,i)=>`<option value="${i}">${safeText(item.number)} · ${safeText(item.status)} · ${wMoney(Math.max(1,Math.round(item.price/10000)))}</option>`).join('');
            if(previous!=='' && inventory[Number(previous)]) select.value=previous;
        }
        const renderLot=(lot,mine)=>{
            const current=Number(lot.highestBid)||Number(lot.startPrice)||Number(lot.price)||1;
            const next=auctionNextBid(lot);
            const ownBid=lot.highestBidder==='player';
            const canBid=!mine && !ownBid && wBalance>=next;
            return `<article class="auction-item ${mine?'mine':''}">
              <div class="auction-item-main">
                ${plateMarkup(lot.item,'auction-plate')}
                <div class="auction-meta">${safeText(lot.item.status)} · ${mine?'Ваш лот':'Продавец: '+safeText(lot.seller||'Игрок')} · Осталось ${auctionRemaining(lot.expiresAt)}</div>
                <div class="auction-price">Текущая ставка: ${wMoney(current)}</div>
                <div class="auction-meta">Лидер: ${safeText(auctionBidderName(lot))} · Следующая ставка: ${wMoney(next)}</div>
                ${mine?`<div class="auction-net">При победе продавец получит ${wMoney(auctionNet(current))} после комиссии 13%</div>`:''}
              </div>
              ${mine?`<button class="auction-action auction-cancel" data-auction-cancel="${safeText(lot.id)}">Снять лот</button>`:`<button class="auction-action auction-buy" data-auction-bid="${safeText(lot.id)}" ${canBid?'':'disabled'}>${ownBid?'Ваша ставка лидирует':wBalance<next?'Мало W':`Сделать ставку · ${wMoney(next)}`}</button>`}
            </article>`;
        };
        const mine=$('myAuctionsList');
        if(mine) mine.innerHTML=myAuctions.length?myAuctions.map(lot=>renderLot(lot,true)).join(''):'<div class="empty">У вас нет активных лотов.</div>';
        const others=$('auctionList');
        if(others) others.innerHTML=botAuctions.length?botAuctions.map(lot=>renderLot(lot,false)).join(''):'<div class="empty">Лотов пока нет. Новые предложения появятся автоматически.</div>';
    }
    function listAuctionItem() {
        const select=$('auctionSelectItem'),priceInput=$('auctionPriceInput');
        const index=Number(select?.value),startPrice=Math.floor(Number(priceInput?.value));
        if(myAuctions.length>=3+extraAuctionSlots)return toast('Достигнут лимит активных лотов. Купи дополнительные слоты в магазине.');
        if(!select||select.value==='')return toast('Сначала выберите номер.');
        if(!Number.isSafeInteger(startPrice)||startPrice<1)return toast('Начальная ставка — минимум 1 W.');
        const item=inventory[index];if(!item)return toast('Этот номер уже недоступен. Обновите список.');
        removeProfileNumber(item.number);inventory.splice(index,1);
        myAuctions.push({id:`u-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,item:{...item},seller:profileName||'Коллекционер',startPrice,highestBid:startPrice,highestBidder:null,highestBidderName:'Нет ставок',priceCurrency:'W',createdAt:Date.now(),expiresAt:Date.now()+AUCTION_DURATION});
        priceInput.value='';save();renderInventory();renderAuction();updateBalance();
        toast('Лот выставлен! Теперь участники могут повышать ставки в течение 10 минут.');
    }
    function cancelAuction(id) {
        const i=myAuctions.findIndex(l=>l.id===id);if(i<0)return;
        const [lot]=myAuctions.splice(i,1);inventory.unshift({...lot.item});
        save();renderInventory();renderAuction();updateBalance();toast('Лот снят, номер возвращён в гараж.');
    }
    function placePlayerBid(lot) {
        const bid=auctionNextBid(lot);
        if(lot.highestBidder==='player')return toast('Ваша ставка уже лидирует.');
        if(wBalance<bid)return toast(`Для ставки нужно ${wMoney(bid)}.`);
        wBalance-=bid;lot.highestBid=bid;lot.highestBidder='player';lot.highestBidderName=profileName||'Коллекционер';
        save();updateBalance();renderAuction();toast(`Ваша ставка ${wMoney(bid)} принята!`);
    }
    function bidAuction(id) {
        const lot=botAuctions.find(l=>l.id===id);if(!lot)return;
        placePlayerBid(lot);
    }
    function botName(exclude=[]) {
        let name;
        do { name=AUCTION_BOT_NAMES[Math.floor(Math.random()*AUCTION_BOT_NAMES.length)]+Math.floor(10+Math.random()*90); }
        while(exclude.includes(name));
        return name;
    }
    function spawnBotAuction() {
        if(botAuctions.length>=7)return;
        const targetRoll=Math.random()*100;
        const target=targetRoll<10?'Обычный':targetRoll<46?'Хороший':targetRoll<72?'Элитный':targetRoll<88?'Мифический':targetRoll<99.5?'Королевский':'VOID';
        const botCases=['2','3','4','5','6'];
        let n=null,r=null;
        if(target==='VOID') {
            n=gen('1');r={key:'VOID',status:'⬛ VOID · Уникальный номер',price:3000000,color:rarityColors.VOID,income:incomeBy.VOID};
        } else {
            for(let attempt=0;attempt<2500;attempt++) {
                const candidate=gen(botCases[Math.floor(Math.random()*botCases.length)]);
                const candidateRarity=rarity(candidate);
                if(candidateRarity.key===target) { n=candidate;r=candidateRarity;break; }
            }
            if(!n) { n=gen('3');r=rarity(n); }
        }
        const seller=botName();
        const fair=Math.max(1,Math.round((Number(r.price)||10000)/10000));
        const startPrice=Math.max(1,Math.floor(fair*(0.65+Math.random()*0.15)));
        botAuctions.push({id:`b-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,seller,item:auctionItemFromNumber(n,r),startPrice,highestBid:startPrice,highestBidder:null,highestBidderName:'Нет ставок',priceCurrency:'W',createdAt:Date.now(),expiresAt:Date.now()+AUCTION_DURATION,lastBidAt:0,bidCount:0});
        if(!$('auctionView').hidden)renderAuction();save();
    }
    function botBidLot(lot) {
        const current=Number(lot.highestBid)||Number(lot.startPrice)||1;
        const fair=Math.max(1,Math.round((Number(lot.item?.price)||10000)/10000));
        const ceiling=Math.max(lot.startPrice,Math.ceil(fair*1.35));
        const step=Math.max(1,Math.ceil(fair*0.08));
        const next=current+step;
        if(next>ceiling)return false;
        const previous=lot.highestBidder;
        if(previous==='player') { wBalance+=current; updateBalance(); }
        const bidder=botName([lot.seller,lot.highestBidderName]);
        lot.highestBid=next;
        lot.highestBidder='bot';
        lot.highestBidderName=bidder;
        lot.lastBidAt=Date.now();
        lot.bidCount=(Number(lot.bidCount)||0)+1;
        if(previous==='player')toast(`Вашу ставку перебил ${bidder}. Новая ставка: ${wMoney(next)}.`);
        return true;
    }
    function botBidWeight(lot) {
        return ({'Обычный':0.004,'Хороший':0.075,'Элитный':0.16,'Мифический':0.27,'Королевский':0.34,'VOID':0.42})[lot.item?.key||'Обычный']||0.004;
    }
    function settleAuctionTick() {
        const now=Date.now();let changed=false,myChanged=false;
        for(let i=myAuctions.length-1;i>=0;i--) {
            const lot=myAuctions[i];
            if(lot.expiresAt<=now) {
                if(lot.highestBidder==='bot') {
                    const payout=auctionNet(lot.highestBid);wBalance+=payout;totalSold++;totalEarned+=payout;
                    toast(`Ваш номер ${lot.item.number} продан за ${wMoney(lot.highestBid)}. Получено ${wMoney(payout)} после комиссии.`);
                } else {inventory.unshift({...lot.item});myChanged=true;toast(`Аукцион ${lot.item.number} завершён без продажи. Номер возвращён в гараж.`);}
                myAuctions.splice(i,1);changed=true;
            }
        }
        for(let i=botAuctions.length-1;i>=0;i--) {
            const lot=botAuctions[i];
            if(lot.expiresAt<=now) {
                if(lot.highestBidder==='player') {
                    inventory.unshift({...lot.item});
                    toast(`Вы выиграли ${lot.item.number} за ${wMoney(lot.highestBid)}!`);
                    myChanged=true;
                    botAuctions.splice(i,1);
                } else {
                    const newOwner=lot.highestBidder==='bot' ? lot.highestBidderName : lot.seller;
                    const resaleStart=Math.max(1,Math.round((Number(lot.highestBid)||lot.startPrice||1)*0.9));
                    lot.seller=newOwner||lot.seller;lot.startPrice=resaleStart;lot.highestBid=resaleStart;
                    lot.highestBidder=null;lot.highestBidderName='Нет ставок';lot.bidCount=0;
                    lot.createdAt=now;lot.expiresAt=now+AUCTION_DURATION;lot.lastBidAt=0;
                    lot.id=`b-${now}-${Math.random().toString(36).slice(2,8)}`;
                    toast(`Игрок ${safeText(newOwner)} выкупил ${lot.item.number} и выставил номер повторно.`);
                }
                changed=true;
            }
        }
        const candidates=[...myAuctions,...botAuctions].filter(lot=>{
            const last=Number(lot.lastBidAt)||Number(lot.createdAt)||now;
            const ownerIsPlayer=myAuctions.includes(lot);
            return now-last>5000 && (!ownerIsPlayer || lot.highestBidder!=='player');
        });
        if(candidates.length) {
            const weighted=candidates.map(lot=>({lot,weight:botBidWeight(lot)}));
            const total=weighted.reduce((sum,x)=>sum+x.weight,0);
            let roll=Math.random()*total,chosen=weighted[weighted.length-1].lot;
            for(const entry of weighted){roll-=entry.weight;if(roll<=0){chosen=entry.lot;break;}}
            if(Math.random()<0.72 && botBidLot(chosen))changed=true;
        }
        if(botAuctions.length<7&&Math.random()<0.22){spawnBotAuction();changed=true;}
        if(changed){save();updateBalance();renderStats();if(myChanged)renderInventory();if(!$('auctionView').hidden)renderAuction();}
        else if(!$('auctionView').hidden)renderAuction();
    }
    $('auctionSellBtn')?.addEventListener('click',listAuctionItem);
    $('myAuctionsList')?.addEventListener('click',e=>{const b=e.target.closest('[data-auction-cancel]');if(b)cancelAuction(b.dataset.auctionCancel);});
    $('auctionList')?.addEventListener('click',e=>{const b=e.target.closest('[data-auction-bid]');if(b)bidAuction(b.dataset.auctionBid);});
    for(const lot of [...myAuctions,...botAuctions]) {
        if(lot&&lot.priceCurrency!=='W'){lot.price=Math.max(1,Math.ceil((Number(lot.price)||10000)/10000));lot.priceCurrency='W';}
        if(lot&&!Number.isFinite(Number(lot.startPrice))){lot.startPrice=Math.max(1,Number(lot.price)||1);lot.highestBid=lot.startPrice;lot.highestBidder=null;lot.highestBidderName='Нет ставок';}
        if(lot&&lot.highestBid===undefined)lot.highestBid=lot.startPrice;
    }
    (()=>{
        const now=Date.now();
        for(let i=myAuctions.length-1;i>=0;i--){const lot=myAuctions[i];if(!lot?.item||!lot.id||!Number.isFinite(lot.expiresAt)||lot.expiresAt<=now){if(lot?.item)inventory.unshift({...lot.item});myAuctions.splice(i,1);}}
        botAuctions=botAuctions.filter(l=>l?.item&&l.id&&Number.isFinite(l.expiresAt)&&l.expiresAt>now);save();
    })();
    if(botAuctions.length===0) spawnBotAuction();
    let nextBotSpawnAt=Date.now()+12000+Math.random()*18000;
    const auctionTimer=setInterval(()=>{
        settleAuctionTick();
        const now=Date.now();
        if(botAuctions.length<7&&now>=nextBotSpawnAt) {
            spawnBotAuction();
            nextBotSpawnAt=now+12000+Math.random()*48000;
        }
    },3000);
    // -------------- END AUCTION --------------

    // ---------------- W COINS / EXCHANGE ----------------
    const W_BUY_RATE = 10000;
    const W_SELL_RATE = 8000;
    const W_DAILY_LIMIT = 10;
    function exchangeResetIfNeeded() {
        const today = new Date().toLocaleDateString('en-CA');
        if(exchangeDay !== today) { exchangeDay=today; exchangeUsed=0; save(); }
    }
    function updateExchangePreview() {
        exchangeResetIfNeeded();
        const amount=Math.max(0,Math.floor(Number($('exchangeAmount')?.value)||0));
        const remaining=Math.max(0,W_DAILY_LIMIT-exchangeUsed);
        if($('exchangePreview')) $('exchangePreview').textContent=`Покупка: ${amount} W = ${(amount*W_BUY_RATE).toLocaleString('ru-RU')} ₽ · Продажа: ${amount} W = ${(amount*W_SELL_RATE).toLocaleString('ru-RU')} ₽`;
        if($('exchangeLimit')) $('exchangeLimit').textContent=`Сегодня обменено: ${exchangeUsed} / ${W_DAILY_LIMIT} W · Осталось: ${remaining} W`;
        if($('buyWBtn')) $('buyWBtn').disabled=amount<1||amount>remaining||balance<amount*W_BUY_RATE;
        if($('sellWBtn')) $('sellWBtn').disabled=amount<1||amount>remaining||wBalance<amount;
    }
    function exchangeW(direction) {
        exchangeResetIfNeeded();
        const amount=Math.floor(Number($('exchangeAmount')?.value)||0);
        if(!Number.isSafeInteger(amount)||amount<1) return toast('Укажи целое количество W coins.');
        if(exchangeUsed+amount>W_DAILY_LIMIT) return toast(`Дневной лимит: осталось ${W_DAILY_LIMIT-exchangeUsed} W.`);
        if(direction==='buy') {
            const cost=amount*W_BUY_RATE;
            if(balance<cost) return toast('Недостаточно рублей для обмена.');
            balance-=cost;wBalance+=amount;
            toast(`Обмен выполнен: получено ${amount} W.`);
        } else {
            if(wBalance<amount) return toast('Недостаточно W coins.');
            wBalance-=amount;balance+=amount*W_SELL_RATE;
            toast(`Обмен выполнен: получено ${(amount*W_SELL_RATE).toLocaleString('ru-RU')} ₽.`);
        }
        exchangeUsed+=amount;save();updateBalance();updateExchangePreview();renderStats();
    }
    $('exchangeAmount')?.addEventListener('input',updateExchangePreview);
    $('buyWBtn')?.addEventListener('click',()=>exchangeW('buy'));
    $('sellWBtn')?.addEventListener('click',()=>exchangeW('sell'));

    // ---------------- SHOP, DAILY CASE & PLAYER PROFILE ----------------
    const AVATARS=['😎','🦊','🐺','🐉','👑','🦁','🤖','👽','🐼','🦅','💀','🌙'];
    const shopCatalog={
      cases:[
        {id:'case4',name:'Эпический кейс',desc:'Повышенный шанс на элитные и мифические номера.',price:20,icon:'⚡',action:'case',caseId:'4'},
        {id:'case5',name:'Мифический кейс',desc:'Кейс для охотников за редкими комбинациями.',price:48,icon:'💎',action:'case',caseId:'5'},
        {id:'case6',name:'Легендарный кейс',desc:'Высокая вероятность ценных номеров.',price:120,icon:'👑',action:'case',caseId:'6'},
        {id:'case7',name:'VOID · Конструктор',desc:'Создай собственную номерную комбинацию.',price:400,icon:'⬛',action:'case',caseId:'7'}
      ],
      boosters:[
        {id:'xp',name:'XP-бустер',desc:'+50% опыта за открытия на 1 час.',price:5,icon:'⚡',action:'booster',boost:'xp'},
        {id:'luck',name:'Удача',desc:'Увеличивает вес редких выпадений на 1 час.',price:8,icon:'🍀',action:'booster',boost:'luck'},
        {id:'income',name:'Бустер дохода',desc:'+25% пассивного дохода на 30 минут.',price:6,icon:'💰',action:'booster',boost:'income'}
      ],
      cosmetics:[
        {id:'frame_gold',name:'Золотая рамка',desc:'Золотое оформление карточки профиля.',price:20,icon:'🟨',action:'frame',frame:'gold'},
        {id:'frame_neon',name:'Неоновая рамка',desc:'Холодное свечение вокруг профиля.',price:30,icon:'💠',action:'frame',frame:'neon'},
        {id:'frame_void',name:'VOID-рамка',desc:'Тёмная редкая рамка с фиолетовым свечением.',price:60,icon:'⬛',action:'frame',frame:'void'}
      ],
      upgrades:[
        {id:'garage',name:'Расширение гаража',desc:'+10 дополнительных мест для номеров.',price:20,icon:'🏠',action:'upgrade',upgrade:'garage'},
        {id:'auction',name:'Слоты аукциона',desc:'+2 дополнительных активных лота.',price:30,icon:'🔨',action:'upgrade',upgrade:'auction'}
      ],
      exclusive:[
        {id:'title_vip',name:'Титул VIP',desc:'Особая подпись на карточке профиля.',price:25,icon:'✦',action:'title',title:'VIP'},
        {id:'title_legend',name:'Титул Легенда',desc:'Для тех, чья коллекция говорит сама за себя.',price:75,icon:'👑',action:'title',title:'ЛЕГЕНДА'}
      ]
    };
    function dailyCaseRefresh(){
      const today=new Date().toLocaleDateString('en-CA');
      if(dailyCaseDate!==today||!['4','5','6','7'].includes(String(dailyCaseId))){dailyCaseDate=today;dailyCaseId=pick(['4','5','6','7']);save();}
    }
    function renderDailyCase(){
      dailyCaseRefresh();const c=cases.find(x=>x.id===String(dailyCaseId));if(!c)return;
      $('dailyCaseName').textContent=c.name;$('dailyCaseArt').innerHTML=`<img src="assets/images/cases/case-${c.id}.png" alt="${safeText(c.name)}" onerror="this.replaceWith(document.createTextNode('${c.icon}'))">`;$('dailyCasePrice').textContent=wMoney(wCoinCasePrice(c.id));
      $('dailyCaseDescription').textContent=c.id==='7'?'Особый VOID-конструктор. Выбери собственную комбинацию.':'Ежедневный особый кейс. Редкость предложения меняется раз в сутки.';
      $('openDailyCaseBtn').disabled=wBalance<wCoinCasePrice(c.id)||busy;
      const tomorrow=new Date();tomorrow.setHours(24,0,0,0);const left=tomorrow-Date.now();$('dailyCaseTimer').textContent=`Новый кейс через ${Math.floor(left/3600000)} ч ${Math.floor(left%3600000/60000)} мин`;
    }
    function renderShop(category='cases'){
      const root=$('shopProducts');if(!root)return;
      root.innerHTML=(shopCatalog[category]||[]).map(item=>{
        const owned=ownedShopItems.has(item.id);const label=item.action==='booster'?'Активировать':item.action==='case'?'Открыть':'Купить';
        return `<article class="shop-product"><div class="shop-product-icon">${item.icon}</div><div class="shop-product-copy"><b>${item.name}</b><p>${item.desc}</p><strong>${wMoney(item.price)}</strong></div><button class="shop-buy" data-shop-buy="${item.id}" ${owned?'disabled':''}>${owned?'Куплено':label}</button></article>`;
      }).join('');
      document.querySelectorAll('[data-shop-category]').forEach(b=>b.classList.toggle('active',b.dataset.shopCategory===category));
    }
    function buyShopItem(id){
      const item=Object.values(shopCatalog).flat().find(x=>x.id===id);if(!item)return;
      if(item.action==='case'){openCase(true,item.caseId,false,item.price);return;}
      if(wBalance<item.price)return toast('Недостаточно W coins.');
      if(item.action!=='booster'&&ownedShopItems.has(id))return toast('Этот товар уже куплен.');
      wBalance-=item.price;
      if(item.action==='booster'){
        const now=Date.now(),duration=item.boost==='income'?30*60000:3600000;activeBoosters[item.boost]=Math.max(now,activeBoosters[item.boost]||0)+duration;
      }else if(item.action==='upgrade'){
        if(item.upgrade==='garage')extraSlots+=10;else extraAuctionSlots+=2;
        ownedShopItems.add(id);
      }else if(item.action==='frame'){
        ownedShopItems.add(id);profileFrame=item.frame;
      }else if(item.action==='title'){
        ownedShopItems.add(id);profileTitle=item.title;
      }
      save();updateBalance();renderShop(document.querySelector('[data-shop-category].active')?.dataset.shopCategory||'cases');renderProfile();
      toast(item.action==='booster'?`${item.name} активирован!`:`Покупка: ${item.name}`);
    }
    function renderProfile(){
      if(!$('profileCard'))return;
      $('profileAvatar').textContent=selectedAvatar;$('profileName').textContent=profileName||'Коллекционер';$('profileLevel').textContent=`Уровень ${level}${profileTitle?' · '+profileTitle:''}`;
      $('profileCard').dataset.frame=profileFrame;
      profileNumbers=profileNumbers.filter(n=>inventory.some(i=>i.number===n));profileNumber=profileNumbers[0]||'';
      const featured=$('profileFeaturedNumber');
      featured.innerHTML=profileNumbers.length?profileNumbers.map(number=>{const item=inventory.find(i=>i.number===number);return `<div class="profile-plate-row">${plateMarkup(item,'profile-plate')}<button type="button" class="profile-remove-number" data-profile-remove="${safeText(number)}" aria-label="Убрать номер">×</button></div>`;}).join(''):'<div class="empty">Пока не выбраны</div>';
      $('profileNumberCount').textContent=`${inventory.length} номеров`;$('profileTotalOpened').textContent=`${totalOpened} кейсов открыто`;
      $('profileNameInput').value=profileName;
      $('profileNumberSelect').innerHTML='<option value="">Выберите номер из гаража</option>'+inventory.filter(i=>!profileNumbers.includes(i.number)).map(i=>`<option value="${safeText(i.number)}">${safeText(i.number)} · ${safeText(i.status)}</option>`).join('');
      $('profileAddNumberBtn').disabled=profileNumbers.length>=10||!inventory.some(i=>!profileNumbers.includes(i.number));
      $('avatarPicker').innerHTML=AVATARS.map(a=>`<button type="button" class="avatar-choice ${a===selectedAvatar?'active':''}" data-avatar="${a}">${a}</button>`).join('');
      const frameOptions=[{id:'default',name:'Стандартная',frame:'default',icon:'◻️'},...shopCatalog.cosmetics.filter(x=>x.action==='frame'&&ownedShopItems.has(x.id)).map(x=>({id:x.id,name:x.name,frame:x.frame,icon:x.icon}))];
      $('profileFramePicker').innerHTML=frameOptions.map(x=>`<button type="button" class="profile-frame-choice ${profileFrame===x.frame?'active':''}" data-profile-frame="${x.frame}"><span>${x.icon}</span><b>${x.name}</b>${profileFrame===x.frame?'<small>Выбрана</small>':''}</button>`).join('');
    }
    $('shopCategoryTabs')?.addEventListener('click',e=>{const b=e.target.closest('[data-shop-category]');if(b)renderShop(b.dataset.shopCategory);});
    $('shopProducts')?.addEventListener('click',e=>{const b=e.target.closest('[data-shop-buy]');if(b){const it=Object.values(shopCatalog).flat().find(x=>x.id===b.dataset.shopBuy);if(it&&wBalance<it.price)return toast('Недостаточно W coins.');buyShopItem(b.dataset.shopBuy);}});
    $('openDailyCaseBtn')?.addEventListener('click',()=>{dailyCaseRefresh();openCase(true,String(dailyCaseId),true);});
    $('avatarPicker')?.addEventListener('click',e=>{const b=e.target.closest('[data-avatar]');if(!b)return;selectedAvatar=b.dataset.avatar;save();renderProfile();});
    $('profileFramePicker')?.addEventListener('click',e=>{const b=e.target.closest('[data-profile-frame]');if(!b)return;const frame=b.dataset.profileFrame;if(frame!=='default'&&!shopCatalog.cosmetics.some(x=>x.action==='frame'&&x.frame===frame&&ownedShopItems.has(x.id)))return toast('Эта рамка ещё не куплена.');profileFrame=frame;save();renderProfile();});
    $('profileNameInput')?.addEventListener('change',e=>{profileName=(e.target.value||'').trim().slice(0,20)||'Коллекционер';save();renderProfile();});
    $('profileAddNumberBtn')?.addEventListener('click',()=>{const number=$('profileNumberSelect').value;if(!number)return toast('Сначала выберите номер.');if(profileNumbers.length>=10)return toast('На карточке можно разместить максимум 10 номеров.');if(!inventory.some(i=>i.number===number))return toast('Номер больше не находится в гараже.');if(!profileNumbers.includes(number))profileNumbers.push(number);profileNumber=profileNumbers[0]||'';save();renderProfile();});
    $('profileFeaturedNumber')?.addEventListener('click',e=>{const b=e.target.closest('[data-profile-remove]');if(!b)return;removeProfileNumber(b.dataset.profileRemove);save();renderProfile();});
    // ---------------- END SHOP & PROFILE ----------------

    function tab(name) {
        document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));['inventory','achievements','stats','bonus','auction','shop','profile'].forEach(x=>$(x+'View').hidden=x!==name);if(name==='bonus')bonusUpdate();if(name==='stats')renderStats();if(name==='auction')renderAuction();if(name==='shop'){updateExchangePreview();renderShop();renderDailyCase()}if(name==='profile')renderProfile()
    }
    $('chooseCaseBtn').addEventListener('click',openModal);$('closeCaseModal').addEventListener('click',closeModal);$('caseModal').addEventListener('click',e=> {
        if(e.target===$('caseModal'))closeModal()
    }
    );document.addEventListener('keydown',e=> {
        if(e.key==='Escape')closeModal()
    }
    );$('openBtn').addEventListener('click',()=>{try{if(document.fullscreenEnabled&&!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{});}catch(e){}openCase();});$('rewardedMoneyBtn').addEventListener('click',showRewardedMoney);$('bonusBtn').addEventListener('click',()=> {
        claimIncome();if(Date.now()-lastBonusTime<86400000) {
            bonusUpdate();return
        }
        const reward=bonusReward();wBalance+=reward;bonusStreak=(bonusStreak+1)%7;lastBonusTime=Date.now();save();updateBalance();bonusUpdate();toast(`Ежедневный бонус: +${reward} W coins`)
    }
    );document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.tab)));$('inventorySort').addEventListener('change',renderInventory);$('inventoryFilter').addEventListener('change',renderInventory);let offline=claimIncome();if(offline>0)toast(`Пассивный доход: +${money(offline)}`);renderCases();renderAll();bonusUpdate();updateExchangePreview();renderShop();dailyCaseRefresh();renderDailyCase();renderProfile();save();setInterval(()=> {
        let gained=claimIncome();if(gained) {
            updateBalance();renderStats();save()
        }
    }
    ,60000);setInterval(()=>{dailyCaseRefresh();renderDailyCase();},60000);
    const initSDK=()=>{if(!window.YaGames?.init){$('loadingScreen')?.classList.add('is-hidden');return;}
        window.YaGames.init().then(sdk=>{
            ysdk=sdk;
            try{const lang=ysdk.environment?.i18n?.lang;if(lang&&lang!=='ru')document.documentElement.lang=lang;}catch(e){}
            ysdk.on?.('game_api_pause',pauseGame);
            ysdk.on?.('game_api_resume',resumeGame);
            setGameplay(true);
            ysdk.features?.LoadingAPI?.ready?.();
        }).catch(e=>{console.warn('Не удалось инициализировать SDK Яндекс Игр',e);$('loadingScreen')?.classList.add('is-hidden');});
    };
    if(window.YaGames)initSDK();else window.addEventListener('YaGamesReady',initSDK,{once:true});
    document.addEventListener('contextmenu',e=>{if(e.target.closest('.app'))e.preventDefault();});
    document.addEventListener('keydown',e=>{if((e.code==='Space'||e.code==='Enter')&&e.target===document.body){e.preventDefault();if(!$('openBtn').disabled)openCase();}});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAllSounds();setGameplay(false);}else if(!gamePaused&&!adInProgress)setGameplay(true);});
    window.addEventListener('blur',()=>{stopAllSounds();setGameplay(false);});
    window.addEventListener('focus',()=>{if(!document.hidden&&!gamePaused&&!adInProgress)setGameplay(true);});
    window.addEventListener('pagehide',()=>{stopAllSounds();save();setGameplay(false);});
}
)();    
