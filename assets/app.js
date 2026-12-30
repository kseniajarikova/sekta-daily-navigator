(() => {
  'use strict';
  const form = document.querySelector('#navigator');
  const result = document.querySelector('#result');
  const dialog = document.querySelector('#recipe-dialog');
  const recipes = window.SEKTA_RECIPES;
  const videos = {
    wall:{title:'Пауза у стены',minutes:2,level:1,kind:'mobility',course:'Care',src:'tnW6e9GxofUN2WcVSy4VdJ',url:'tnW6e9GxofUN2WcVSy4VdJ'},
    mobility:{title:'Подвижность стоя',minutes:6,level:1,kind:'mobility',course:'Care',src:'8rY7z5cXSnbNiiHzZZyqV7',url:'8rY7z5cXSnbNiiHzZZyqV7'},
    steps:{title:'Кардио с шагами',minutes:7,level:2,kind:'cardio',course:'Care',src:'ju7xsFfeYmuQmYq1hZztkK',url:'ju7xsFfeYmuQmYq1hZztkK'},
    shoulders:{title:'Плечи и руки',minutes:8,level:1,kind:'mobility',course:'Для мам',src:'qbkL3B2LHUi6wktcEt82nZ',url:'qbkL3B2LHUi6wktcEt82nZ'},
    breathing:{title:'Подвижность и дыхание',minutes:9,level:1,kind:'breathing',course:'Care',src:'62L5nabRDUuazJY2hn7So8',url:'62L5nabRDUuazJY2hn7So8'},
    bed:{title:'Мягкое движение лёжа',minutes:12,level:1,kind:'mobility',course:'Для мам',src:'rg7RCMV78qrU7fMFHZTTPv',url:'rg7RCMV78qrU7fMFHZTTPv'},
    sh1:{title:'Функциональная тренировка',minutes:10,level:2,kind:'strength',course:'SuperHuman 1',src:'nCwSwoDmgfEgCbakMi6DeQ',url:'nCwSwoDmgfEgCbakMi6DeQ'},
    base:{title:'Кардио-силовая с вариантами',minutes:10,level:4,kind:'cardio',course:'Basefit',src:'cgRV6rKR9zKQqKpA52Jh17',url:'cgRV6rKR9zKQqKpA52Jh17'},
    dumbbells:{title:'Силовая с гантелями',minutes:8,level:2,kind:'strength',course:'SuperHuman 3',equipment:true,src:'mSdAiGyLjUSws3KCS3cKNX',url:'mSdAiGyLjUSws3KCS3cKNX'},
    sh3cardio:{title:'Кардио без инвентаря',minutes:7,level:3,kind:'cardio',course:'SuperHuman 3',src:'mPbgQgrpqWFN5EKNzZGxgH',url:'mPbgQgrpqWFN5EKNzZGxgH'},
    hiit:{title:'ВИИТ с вариантами упражнений',minutes:18,level:4,kind:'cardio',course:'Basefit',src:'a6a3GmZ7DWTbDdE1LfwCA8',url:'a6a3GmZ7DWTbDdE1LfwCA8'}
  };
  const refs = {january:'https://t.me/sektascience/225',alcohol:'https://sxsprtscnc.ru/tpost/alcohol'};
  const $ = selector => document.querySelector(selector);
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const selected = name => form.querySelector(`input[name="${name}"]:checked`)?.value;
  const mealNames = {breakfast:'Завтрак',lunch:'Обед',dinner:'Ужин'};
  const mealOrder = Object.keys(mealNames);
  const limit = time => ({5:5,15:15,30:30,45:45})[time] || 15;
  let state = null;
  let progressTimer;
  let fireworksFrame=0;

  const scenarios=[
  {
    "id": "sleep",
    "label": "Сбился режим сна",
    "context": "ordinary",
    "time": "15",
    "energy": "low",
    "focus": "rest",
    "meal": "breakfast",
    "title": "Вечер без спешки",
    "body": "Выберите время, когда закончите дела. Оставьте перед сном немного времени на спокойное занятие.",
    "task": "Выбрать время для отдыха перед сном"
  },
  {
    "id": "back",
    "label": "Снова на работу",
    "context": "work",
    "time": "30",
    "energy": "medium",
    "focus": "all",
    "meal": "lunch",
    "title": "Пауза в рабочем дне",
    "body": "Посмотрите, когда заканчивается первый созвон. Запланируйте после него короткую разминку и оставьте в расписании время на обед.",
    "task": "Поставить перерыв в календарь",
    "video": "steps"
  },
  {
    "id": "home",
    "label": "Дети дома",
    "context": "family",
    "time": "30",
    "energy": "medium",
    "focus": "all",
    "meal": "dinner"
  },
  {
    "id": "cold",
    "label": "На улице холодно и темно",
    "context": "ordinary",
    "time": "30",
    "energy": "medium",
    "focus": "all",
    "meal": "dinner",
    "title": "Движение дома",
    "body": "Если выходить не хочется, можно подвигаться дома. Выберите удобное место и включите короткую тренировку. А к ужину можно сделать горячий чай.",
    "task": "Выбрать время для движения дома",
    "video": "steps"
  },
  {
    "id": "tired",
    "label": "Мало сил",
    "context": "ordinary",
    "time": "15",
    "energy": "low",
    "focus": "all",
    "meal": "dinner"
  },
  {
    "id": "desk",
    "label": "Весь день за компьютером",
    "context": "work",
    "time": "15",
    "energy": "low",
    "focus": "all",
    "meal": "breakfast",
    "title": "Передышка для плеч и спины",
    "body": "Между задачами отойдите от экрана. Если хочется подвигаться, попробуйте комплекс для плеч и рук.",
    "task": "Сделать перерыв без экрана",
    "video": "shoulders"
  },
  {
    "id": "easy",
    "label": "Не хочется готовить",
    "context": "ordinary",
    "time": "15",
    "energy": "low",
    "focus": "food",
    "meal": "breakfast",
    "title": "Завтрак без плиты",
    "body": "Если есть готовая гречка, добавьте к ней творог и ягоды. Можно обойтись и без крупы, а к творогу подать фрукт и орехи.",
    "task": "Собрать завтрак из того, что есть дома"
  },
  {
    "id": "sweet",
    "label": "Постоянно тянет на сладкое",
    "context": "ordinary",
    "time": "30",
    "energy": "medium",
    "focus": "food",
    "meal": "lunch",
    "title": "Оставьте место для десерта",
    "body": "Вспомните, когда вы в последний раз ели. Если проголодались, выберите обед или перекус. А если хочется именно сладкого, выберите десерт, который вам нравится.",
    "task": "Выделить время на обед или перекус"
  },
  {
    "id": "return",
    "label": "Возвращаюсь после перерыва",
    "context": "ordinary",
    "time": "15",
    "energy": "low",
    "focus": "all",
    "meal": "breakfast",
    "title": "Вернитесь в своём темпе",
    "body": "Начните с короткой разминки. Вспомните, когда раньше было удобно заниматься, и выберите время для следующей тренировки.",
    "task": "Выбрать день для следующего занятия",
    "video": "mobility"
  },
  {
    "id": "start",
    "label": "Хочу начать с нуля",
    "context": "ordinary",
    "time": "15",
    "energy": "low",
    "focus": "all",
    "meal": "breakfast",
    "title": "Начните с одного действия",
    "body": "Выберите что-то одно на сегодня. Можно начать с простого завтрака или пары минут движения, если позволяет самочувствие. Подумайте, что из этого удобно повторять.",
    "task": "Выбрать одно действие на завтра",
    "video": "wall"
  }
];
  const preset=a=>scenarios.find(s=>s.id===a.scenario && s.context===a.context);
  function read() {
    return {scenario:form.dataset.scenario,focus:selected('focus'),context:selected('context'),time:selected('time'),energy:selected('energy'),meals:[...form.querySelectorAll('input[name="meal"]:checked')].map(x=>x.value),people:Math.min(6,Math.max(1,Number($('#people').value)||1)),experience:selected('experience'),equipment:$('#equipment').checked,pain:$('#pain').checked,sleepy:$('#sleepy').checked};
  }
  function syncForm() {
    const context = selected('context');
    $('#people-field').hidden = context !== 'family';
    $('#experience-field').hidden = selected('energy') !== 'high';
    $('#equipment-field').hidden = selected('energy') === 'low';
    $('#meal-field').hidden = false;
  }
  function fillForm(a) {
    form.dataset.scenario=a.scenario||'';
    for (const name of ['focus','context','time','energy','experience']) {
      const control = form.querySelector(`input[name="${name}"][value="${a[name]}"]`);
      if (control) control.checked = true;
    }
    const meals = a.meals || [a.meal || 'dinner'];
    form.querySelectorAll('input[name="meal"]').forEach(control => {control.checked = meals.includes(control.value)});
    $('#people').value = a.people || 1;
    $('#equipment').checked = !!a.equipment;
    $('#pain').checked = !!a.pain;
    $('#sleepy').checked = !!a.sleepy;
    syncForm();
  }
  function suitableVideos(a) {
    if (a.focus === 'rest' || a.pain || a.sleepy) return [];
    const maxLevel = a.energy === 'low' ? 1 : a.context === 'corporate' ? 2 : a.energy === 'high' && a.experience === 'experienced' ? 4 : 2;
    const allowed = id => {
      const v = videos[id];
      return v.minutes <= limit(a.time) && v.level <= maxLevel && (!v.equipment || a.equipment) && (a.energy !== 'low' || v.kind === 'mobility' || v.kind === 'breathing');
    };
    const order = a.energy === 'low' ? ['wall','mobility','shoulders','breathing','bed'] :
      a.context === 'corporate' ? ['steps','mobility','shoulders','wall','sh1'] :
      a.energy === 'high' && a.experience === 'experienced' ? ['hiit','base','sh3cardio','sh1','dumbbells','steps','mobility','wall'] :
      a.context === 'work' ? ['steps','sh1','shoulders','mobility','dumbbells','wall'] :
      ['sh1','steps','dumbbells','shoulders','mobility','wall'];
    const found = order.filter(allowed);
    const preferred=preset(a)?.video;
    if(found.includes(preferred)) found.unshift(found.splice(found.indexOf(preferred),1)[0]);
    if (a.context === 'corporate') return found.filter(id => videos[id].level <= 2);
    return found;
  }
  const today = () => new Date().toLocaleDateString('sv-SE');
  const candidates = (meal, a) => recipes.filter(recipe => recipe.meals.includes(meal) && recipe.total <= limit(a.time));
  const dailyKey = a => `sekta-meals-v2-${today()}-${a.time}`;
  function saveDailyMeals(a, map) {try{localStorage.setItem(dailyKey(a),JSON.stringify(map))}catch{}}
  function dailyMeals(a) {
    const available = Object.fromEntries(mealOrder.map(meal => [meal,candidates(meal,a)]));
    let saved;
    try{saved=JSON.parse(localStorage.getItem(dailyKey(a))||'null')}catch{}
    const ids = mealOrder.map(meal => saved?.[meal]).filter(Boolean);
    if(saved && mealOrder.every(meal => saved[meal] == null || available[meal].some(recipe => recipe.id === saved[meal])) && new Set(ids).size === ids.length) return saved;
    const seed = Number(today().replaceAll('-',''));
    const used = new Set(), map = {};
    // Обед и ужин имеют меньше вариантов, поэтому закрепляем их первыми.
    for(const meal of ['lunch','dinner','breakfast']) {
      const list=available[meal], offset=list.length ? (seed + mealOrder.indexOf(meal)) % list.length : 0;
      const rotated=[...list.slice(offset),...list.slice(0,offset)];
      const chosen=rotated.find(recipe => !used.has(recipe.id));
      map[meal]=chosen?.id || null;
      if(chosen) used.add(chosen.id);
    }
    saveDailyMeals(a,map);
    return map;
  }
  const unitQuantity = (amount, n) => {
    const value = Math.round((amount*n + Number.EPSILON)*100)/100;
    const whole = Math.floor(value), fraction = Math.round((value-whole)*100)/100;
    const signs = {0.25:'¼',0.5:'½',0.75:'¾'};
    if (signs[fraction]) return whole ? `${whole} ${signs[fraction]}` : signs[fraction];
    return String(value).replace('.',',');
  };
  function ingredientList(rows,n) {
    const forms={лист:['лист','листа','листов'],кусочек:['кусочек','кусочка','кусочков'],зубчик:['зубчик','зубчика','зубчиков'],веточка:['веточка','веточки','веточек']};
    const label=(unit,value)=>{if(!forms[unit])return unit;const last=value%10,teens=value%100;return forms[unit][Number.isInteger(value)&&last===1&&teens!==11?0:Number.isInteger(value)&&last>=2&&last<=4&&(teens<12||teens>14)?1:Number.isInteger(value)?2:1]};
    return `<ul class="ingredients">${rows.map(([name,amount,unit])=>`<li><span>${escape(name)}</span><strong>${unitQuantity(amount,n)} ${escape(label(unit,amount*n))}</strong></li>`).join('')}</ul>`;
  }
  function recipeMarkup(recipe,n=1) {
    const prep = recipe.prep ? `<details class="prep" open><summary>${escape(recipe.prep.title)}</summary><p class="muted">${escape(recipe.prep.time)}</p><h4>Для лука</h4>${ingredientList(recipe.prep.ingredients,n)}<p class="muted">${escape(recipe.prep.pantry)}</p><ol>${recipe.prep.steps.map(x=>`<li>${escape(x)}</li>`).join('')}</ol></details>` : '';
    return `<article class="recipe-detail"><img class="recipe-photo" src="assets/recipes/${recipe.image}" alt="${escape(recipe.title)}" loading="lazy"><div class="recipe-copy"><div class="recipe-meta">На кухне до ${recipe.hands} мин, всего около ${recipe.total} мин, ${n} ${n===1?'порция':n<5?'порции':'порций'}</div><h3>${escape(recipe.title)}</h3><p>${escape(recipe.intro)}</p><h4>Ингредиенты</h4>${ingredientList(recipe.ingredients,n)}${recipe.pantry?`<p class="muted">${escape(recipe.pantry)}</p>`:''}<h4>Приготовление</h4><ol>${recipe.steps.map(x=>`<li>${escape(x)}</li>`).join('')}</ol>${prep}${recipe.note?`<p class="note">${escape(recipe.note)}</p>`:''}${n>1&&!recipe.note?'<p class="muted">Для нескольких порций может понадобиться больше времени и посуды.</p>':''}</div></article>`;
  }
  function videoMarkup(id) {
    const v = videos[id];
    return `<div class="workout"><div class="recipe-meta">${escape(v.course)}, ${v.minutes} мин, сложность ${v.level}</div><h3>${escape(v.title)}</h3><div class="video"><iframe src="https://kinescope.io/embed/${v.src}" title="${escape(v.title)}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe></div><p class="video-help">Если видео долго загружается или не воспроизводится, попробуйте другой браузер. Иногда помогает включить или выключить программу для маршрутизации интернет-трафика.</p><a class="video-link" href="https://kinescope.io/${v.url}" target="_blank" rel="noopener noreferrer">Открыть видео отдельно</a></div>`;
  }
  function reference(name,key) {return `<a class="source-link" href="${refs[key]}" target="_blank" rel="noopener noreferrer">${escape(name)}</a>`;}
  function movement(a, options, index) {
    if (a.pain) return {title:'Сегодня без тренировки',lead:'Если что-то болит, отложите занятие и не тренируйтесь через боль.',body:'<p>Выберите отдых или другое посильное действие. Если боль сильная, необычная или не проходит, обратитесь к специалисту.</p>'};
    if (a.sleepy) return {title:'Можно выбрать сон',lead:'Вы отметили, что не хватает сна.',body:'<p>Если есть возможность, освободите время для сна или спокойного отдыха — можно поспать 10–20 минут днём (о дневном сне мы рассказываем подробнее <a href="https://t.me/sektascience/339" target="_blank" rel="noopener noreferrer">в нашем телеграм канале Sex Sport Science</a>) или лечь спать раньше. Возвращаться к движению можно, если чувствуете силы.</p>'};
    if (a.focus === 'rest') return {title:'Пауза в расписании',lead:'Сегодня отдых — подходящий выбор.',body:'<p>По возможности выделите время для отдыха. Не нужно навёрстывать пропущенную тренировку.</p>'};
    if (!options.length) return {title:'Небольшая пауза',lead:'Сейчас для тренировки нет подходящего окна.',body:'<p>Отложите видео и вернитесь, когда появится время.</p>'};
    const id = options[index % options.length];
    return {title:videos[id].title,lead:a.context==='corporate'?'Если утром есть силы, выберите короткую тренировку. Перед застольем ничего не нужно «отрабатывать».':a.energy==='low'?'Мягкая тренировка, которую легко начать.':'Готовая тренировка для вашего свободного времени.',body:videoMarkup(id),swap:options.length>1};
  }
  function food(a, map) {
    if(!a.meals.length) return {title:'Выберите приём пищи',lead:'Отметьте завтрак, обед или ужин в ответах выше.',body:''};
    const n=a.context==='family'?a.people:1;
    const cards=a.meals.map(meal => {
      const recipe=recipes.find(item => item.id===map[meal]);
      if(!recipe && a.scenario==='tired' && meal==='dinner') return '<div class="subcard meal-card"><h4>Ужин без готовки</h4><p>Соберите бутерброд из ржаного хлеба, творожного сыра, готовой сельди и огурца.</p><label class="task"><input type="checkbox" data-check="meal-dinner"><span>Собрать простой ужин</span></label></div>';
      if(!recipe) return `<div class="subcard meal-card"><h4>${mealNames[meal]}</h4><p>На ${mealNames[meal].toLowerCase()} пока нет блюда, которое укладывается в выбранное время. Увеличьте окно приготовления или проверьте домашние запасы: замороженные овощи, бобовые, салатный микс.</p>${reference('После праздников','january')}</div>`;
      const alternatives=candidates(meal,a).filter(item => item.id===recipe.id || !Object.entries(map).some(([other,id]) => other!==meal && id===item.id));
      return `<div class="meal-card"><div class="block-top"><h4>${mealNames[meal]}</h4>${alternatives.length>1?`<button type="button" class="text-button" data-swap-meal="${meal}">Другое блюдо ↻</button>`:''}</div>${recipeMarkup(recipe,n)}<label class="task"><input type="checkbox" data-check="meal-${meal}"><span>Приготовить ${mealNames[meal].toLowerCase()}</span></label></div>`;
    }).join('');
    const hasRecipe=a.meals.some(meal=>map[meal]);
    return {title:a.meals.length>1?'Блюда на сегодня':mealNames[a.meals[0]],lead:a.meals.length>1?'Подходящие блюда различаются и сохраняются на сегодня. Если времени не хватит, покажем это в карточке.':!hasRecipe && a.scenario==='tired' && a.meals.includes('dinner')?'Можно обойтись без плиты.':!hasRecipe?'Для выбранного времени подходящего рецепта пока нет.':n>1?`Ингредиенты рассчитаны на ${n} ${n===1?'порцию':n<5?'порции':'порций'}.`:'Рецепт на одну порцию.',body:cards};
  }
  function partyLife() {
    return {title:'Застолье без спешки',lead:'Что можно сделать до встречи, за столом и на следующий день.',body:`<div class="subcard"><h4>До</h4><p>Ешьте как обычно. Если до застолья ещё далеко, а вы уже проголодались, можно перекусить.</p><label class="task"><input type="checkbox" data-check="party-before"><span>Поесть в привычное время</span></label></div><div class="subcard"><h4>Во время</h4><div class="switcher" role="group" aria-label="Формат встречи"><button class="secondary" type="button" data-party="buffet" aria-pressed="true">Фуршет</button><button class="secondary" type="button" data-party="table" aria-pressed="false">Общий стол</button></div><div id="party-copy"><p>Посмотрите, что есть на столе, и соберите тарелку из того, что хочется попробовать.</p><p>Ориентир: половина тарелки — овощи, четверть — белковое блюдо, четверть — крупы, цельнозерновой хлеб или картофель.</p><p>Если удобно, уделите еде 15–30 минут, а затем возвращайтесь к общению, танцам или играм. Пропорции можно менять под доступные блюда и свой аппетит.</p></div><figure class="party-example" id="party-example" hidden><img src="assets/party-plate-new-year.webp" alt="Пример новогодней тарелки: рыба, картофель, овощи и немного оливье; рядом стакан газированной воды" loading="lazy"></figure><p>Держите рядом воду. Если выбираете алкоголь, помните: безопасной порции нет, и не пить — это тоже нормально. Мы рассказывали о тренде на отказ от алкоголя <a href="https://t.me/sektascience/964" target="_blank" rel="noopener noreferrer">в посте канала Sex Sport Science</a>.</p><label class="task"><input type="checkbox" data-check="party-during"><span>Выбрать еду, напитки и занятие по душе</span></label></div><div class="subcard"><h4>После</h4><p>Вернитесь к обычному режиму питания и питья. Если на мероприятии был алкоголь, тренировку на следующий день лучше сделать лёгкой или отложить. Действуйте по самочувствию: можно отдохнуть или прогуляться в комфортном темпе.</p><label class="task"><input type="checkbox" data-check="party-after"><span>Выбрать отдых или прогулку по самочувствию</span></label></div><div class="source">${reference('После праздников','january')}${reference('Алкоголь и тренировки','alcohol')}</div>`};
  }
  function selectParty(format) {
    state.party = format;
    result.querySelectorAll('[data-party]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.party===format)));result.querySelector('#party-example').hidden=format!=='table';$('#party-copy').innerHTML=format==='buffet'?'<p>Посмотрите, что есть на столе, и соберите тарелку из того, что хочется попробовать.</p><p>Ориентир: половина тарелки — овощи, четверть — белковое блюдо, четверть — крупы, цельнозерновой хлеб или картофель.</p><p>Если удобно, уделите еде 15–30 минут, а затем возвращайтесь к общению, танцам или играм. Пропорции можно менять под доступные блюда и свой аппетит.</p>':'<p>Ориентируйтесь на привычную тарелку: примерно половина — овощи, четверть — белковое блюдо, четверть — крупа, цельнозерновой хлеб или картофель. Пример:</p>';
  }
  function life(a) {
    const s=preset(a);
    if(s?.title && (s.id!=='easy'||a.meals.includes('breakfast')) && (s.id==='sleep'||(!a.sleepy && a.focus!=='rest' && !(a.pain && ['cold','return','desk','back'].includes(s.id))))){
      const [lead,...rest]=s.body.split(/(?<=\.) /);
      const link=s.id==='sweet'?'<a class="source-link" href="https://sxsprtscnc.ru/tpost/healthy-sweets" target="_blank" rel="noopener noreferrer">О сладостях</a>':'';
      return {title:s.title,lead,body:(rest.length?'<p>'+escape(rest.join(' '))+'</p>':'')+link,task:s.task};
    }
    if (a.context==='corporate') return partyLife();
    if (a.context==='changed') return {title:'Оставьте одно главное дело',lead:'Планы изменились. Их можно пересмотреть.',body:`<p>Выберите одну задачу, которую действительно нужно завершить сегодня. Остальное перенесите на другой день или уберите из списка. Если времени на движение не нашлось, воспользуйтесь коротким вариантом из плана.</p>${reference('После праздников','january')}`};
    if (a.context==='family') return {title:'Договоритесь о времени вместе',lead:'Прогулка или совместный ужин могут стать общим делом.',body:`<p>Предложите близким конкретное время прогулки или совместного ужина. Если собраться всей семьёй сложно, выберите короткий вариант, который подходит сегодня.</p>${reference('После праздников','january')}`};
    if (a.context==='pet') return {title:'Прогулка уже есть в расписании',lead:'Можно связать движение с прогулкой с питомцем.',body:`<p>Выберите посильный маршрут: вокруг дома или до парка. Не нужно специально удлинять прогулку, если времени или сил мало.</p>${reference('После праздников','january')}`};
    if (a.sleepy || a.focus==='rest') return {title:'Оставьте место для отдыха',lead:'Отдых может быть частью плана на день.',body:`<p>По возможности освободите немного времени для сна или спокойной паузы. Вернуться к обычному ритму можно без попытки наверстать всё сразу.</p>${reference('После праздников','january')}`};
    if (a.context==='work') return {title:'Выберите одно окно в расписании',lead:'Действие легче выполнить, когда у него есть определённое место в расписании.',body:`<p>Найдите паузу между рабочими задачами, чтобы подвигаться или поесть. Если созвон затянется, перенесите действие на другое время.</p>${reference('После праздников','january')}`};
    return {title:'Оставьте место для приятного',lead:'В январе можно не заполнять всё свободное время делами.',body:`<p>Разрешите себе остановиться. Выберите одно приятное занятие: прогулку, встречу с близкими или спокойный вечер. Остальное может подождать.</p>${reference('После праздников','january')}`};
  }
  function signatures(a) {return `${a.scenario?a.scenario+"-":""}${a.context}-${a.focus}-${a.time}-${a.energy}-${a.meals.join(',')}-${a.people}-${a.experience}-${a.equipment}-${a.pain}-${a.sleepy}`;}
  function progressKey() {return `sekta-plan-v2-${new Date().toLocaleDateString('sv-SE')}-${signatures(state.a)}`;}
  function restoreChecks() {let checks=[];try{checks=JSON.parse(localStorage.getItem(progressKey())||'[]')}catch{}result.querySelectorAll('[data-check]').forEach((el,i)=>{el.checked=!!checks[i]});updateProgress();}
  function updateProgress() {const boxes=[...result.querySelectorAll('[data-check]')],done=boxes.filter(x=>x.checked).length;const node=$('#check-progress');if(node)node.textContent=`Готово ${done} из ${boxes.length}. Отмечайте только то, что подошло сегодня.`;}
  function celebrate() {
    document.querySelector('.celebration')?.remove();
    cancelAnimationFrame(fireworksFrame);
    clearTimeout(progressTimer);
    const layer=document.createElement('div');
    layer.className='celebration';
    layer.setAttribute('role','status');
    layer.innerHTML='<canvas aria-hidden="true"></canvas><span class="celebration-message">План сложился! Вы отметили все шаги.</span>';
    document.body.append(layer);
    const canvas=layer.querySelector('canvas');
    const ctx=canvas.getContext('2d');
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cleanup=()=>{cancelAnimationFrame(fireworksFrame);window.removeEventListener('resize',size);layer.remove()};
    if(!ctx||reduced){progressTimer=setTimeout(cleanup,1800);return}
    let width=0,height=0;
    function size(){
      width=window.innerWidth;height=window.innerHeight;
      const ratio=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
    }
    size();
    window.addEventListener('resize',size);
    const palette=[
      ['#3265c7','#86d8fa','#f0c0ff','#ffffff'],
      ['#c23881','#ff8bb3','#fbd67a','#fff5d6'],
      ['#2b9e91','#87e5d4','#f4c9fc','#ffffff'],
      ['#7b52b7','#bfa5f6','#ffe48c','#ffffff']
    ];
    const salvos=[{at:0,x:.5,y:.36,c:0}];
    const particles=[];
    let startTime=0, secondary=false;
    function burst(s,small=false){
      const x=width*s.x,y=height*s.y;
      const radius=Math.min(width*.47,height*.32,340);
      const colors=['#3265c7','#c23881','#7b52b7','#2b9e91','#f6ae35','#ffffff'];
      const count=small?36:120;
      for(let i=0;i<count;i++){
        const a=Math.PI*2*i/count+(Math.random()-.5)*.055;
        const speed=radius*(small?.75:1.9)*(i%4===0?.64:1)*( .85+Math.random()*.3);
        particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
          color:colors[Math.floor(i/5)%colors.length],age:0,life:small?750:1250+Math.random()*400,
          size:i%7===0?3.4:1.8+Math.random()});
      }
    }
    function frame(time){
      if(!startTime)startTime=time;
      const elapsed=time-startTime;
      const dt=Math.min(35,elapsed-(frame.previous||0));
      frame.previous=elapsed;
      ctx.clearRect(0,0,width,height);
      ctx.globalCompositeOperation='source-over';
      for(const s of salvos){
        const age=elapsed-s.at;
        if(age<0)continue;
        const flight=270;
        const x=width*s.x,y=height*s.y;
        if(age<flight){
          const p=age/flight;
          const fromX=width*(.5+(s.x-.5)*.3);
          const currentX=fromX+(x-fromX)*p;
          const currentY=height+(y-height)*p;
          const tail=60*Math.max(.55,Math.min(1,width/550));
          ctx.strokeStyle=palette[s.c][1];ctx.lineWidth=2.5;
          ctx.shadowColor=palette[s.c][1];ctx.shadowBlur=12;
          ctx.beginPath();ctx.moveTo(currentX,currentY);
          ctx.lineTo(currentX-(x-fromX)*.06,currentY+tail);ctx.stroke();
          ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(currentX,currentY,3.5,0,Math.PI*2);ctx.fill();
        }else if(!s.burst){s.burst=true;burst(s)}
      }
      const burstAge=elapsed-270;
      if(burstAge>=0 && burstAge<250){
        const glow=ctx.createRadialGradient(width*.5,height*.36,0,width*.5,height*.36,38);
        glow.addColorStop(0,'rgba(255,255,255,'+(1-burstAge/250)+')');
        glow.addColorStop(.35,'rgba(255,200,90,'+(.7*(1-burstAge/250))+')');
        glow.addColorStop(1,'rgba(255,200,90,0)');
        ctx.fillStyle=glow;ctx.fillRect(width*.5-38,height*.36-38,76,76);
      }
      if(burstAge>390&&!secondary){secondary=true;burst(salvos[0],true)}
      ctx.globalCompositeOperation='source-over';
      const step=dt/1000;
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];
        p.age+=dt;
        if(p.age>=p.life){particles.splice(i,1);continue}
        const oldX=p.x,oldY=p.y;
        p.x+=p.vx*step;p.y+=p.vy*step;
        p.vx*=Math.pow(.987,dt/16);p.vy=p.vy*Math.pow(.987,dt/16)+65*step;
        ctx.globalAlpha=Math.pow(1-p.age/p.life,.75);
        ctx.strokeStyle=p.color;ctx.fillStyle=p.color;ctx.lineWidth=p.size;
        ctx.shadowColor=p.color;ctx.shadowBlur=0;
        ctx.beginPath();ctx.moveTo(p.x-p.vx*.12,p.y-p.vy*.12);ctx.lineTo(p.x,p.y);ctx.stroke();
        if(p.age<120||p.age>p.life*.7){
          ctx.beginPath();ctx.arc(p.x,p.y,p.size*.75,0,Math.PI*2);ctx.fill();
        }
      }
      ctx.globalAlpha=1;ctx.shadowBlur=0;
      if(elapsed<2350)fireworksFrame=requestAnimationFrame(frame);
      else cleanup();
    }
    fireworksFrame=requestAnimationFrame(frame);
    progressTimer=setTimeout(cleanup,2500);
  }
  function render(scroll=true) {
    const a=state.a;
    state.movementOptions=suitableVideos(a);
    state.mealMap=dailyMeals(a);
    state.indices.move%=Math.max(1,state.movementOptions.length);
    const blocks=[['move','Движение',movement(a,state.movementOptions,state.indices.move)],['food','Еда',food(a,state.mealMap)],['life','День без гонки',life(a)]];
    if (a.focus==='food') blocks.sort((x,y)=>x[0]==='food'?-1:y[0]==='food'?1:0);
    if (a.focus==='rest') blocks.sort((x,y)=>x[0]==='life'?-1:y[0]==='life'?1:0);
    result.innerHTML=`<div class="section-kicker">Ваш план</div><h2>${escape(preset(a)?.label||(a.context==='corporate'?'Сегодня застолье':'Что подходит сегодня'))}</h2><p class="lead">Выберите один шаг сейчас. К остальным можно вернуться позже.</p>${blocks.map(([id,label,block])=>`<section class="plan-block" aria-label="${label}"><div class="block-top"><span class="block-label">${label}</span>${block.swap?`<button type="button" class="text-button" data-swap="${id}">Другой вариант ↻</button>`:''}</div><h3>${escape(block.title)}</h3><p>${escape(block.lead)}</p>${block.body}${id==='food'||id==='life'&&a.context==='corporate'?'':`<label class="task"><input type="checkbox" data-check="${id}"><span>${id==='move'?'Выбрать подходящий вариант движения или отдыха':escape(block.task||'Выбрать один посильный шаг на сегодня')}</span></label>`}</section>`).join('')}<p class="check-progress" id="check-progress" role="status"></p><div class="actions"><button class="secondary" type="button" data-action="save">Сохранить план</button><button class="text-button" type="button" data-action="edit">Изменить ответы и донастроить план</button></div><p class="muted" id="feedback" role="status"></p>`;
    if(state.party==='table' && result.querySelector('[data-party="table"]')) selectParty('table');
    restoreChecks();
    if(scroll) result.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function createPlan(a) {state={a,indices:{move:0}};render();}
  function renderSaved() {let saved=[];try{saved=JSON.parse(localStorage.getItem('sekta-saved-v2')||'[]')}catch{}$('#saved-list').innerHTML=saved.length?saved.map((entry,i)=>`<button type="button" class="scenario" data-saved="${i}"><small>Сохранённый план</small><strong>${escape(preset(entry.a)?.label||(entry.a.context==='corporate'?'Застолье':entry.a.context==='family'?'День с близкими':'План на день'))}</strong></button>`).join(''):'<p class="muted">Пока нет сохранённых планов.</p>';}
  function showRecipe(recipe,n) {$('#dialog-title').textContent=recipe.title;$('#dialog-people').value=n;dialog.dataset.recipe=recipe.id;$('#dialog-content').innerHTML=recipeMarkup(recipe,n);dialog.showModal();}
  $('#scenario-list').innerHTML=scenarios.map(({id,label})=>`<button type="button" class="scenario" data-scenario="${id}"><small>Готовая ситуация</small><strong>${label}</strong></button>`).join('');
  $('#recipe-list').innerHTML=recipes.map(recipe=>`<button class="recipe-tile" type="button" data-recipe="${recipe.id}"><img src="assets/recipes/${recipe.image}" alt="" loading="lazy"><span class="recipe-meta">${recipe.meals.map(meal=>mealNames[meal].toLowerCase()).join(', ')}<br>На кухне до ${recipe.hands} мин, всего ${recipe.total} мин</span><strong>${escape(recipe.title)}</strong><span>Открыть рецепт</span></button>`).join('');
  $('#video-list').innerHTML=Object.entries(videos).filter(([id])=>id!=='wall').map(([id,v])=>`<button type="button" class="video-tile" data-video="${id}"><span>${escape(v.course)}, ${v.minutes} мин, сложность ${v.level}</span><strong>${escape(v.title)}</strong></button>`).join('');
  form.addEventListener('change',event=>{if(event.target.name==='context') delete form.dataset.scenario;$('#meal-feedback').textContent='';syncForm();});
  form.addEventListener('submit',event=>{event.preventDefault();const a=read();if(!a.meals.length){$('#meal-feedback').textContent='Выберите хотя бы один приём пищи.';$('#meal-field').scrollIntoView({behavior:'smooth',block:'center'});return;}createPlan(a);});
  $('#reset').addEventListener('click',()=>{HTMLFormElement.prototype.reset.call(form);delete form.dataset.scenario;state=null;$('#meal-feedback').textContent='';$('#people').value=3;syncForm();result.innerHTML='<div class="section-kicker">Ваш план</div><h2>Соберём план на сегодня</h2><p class="lead">Ответьте на вопросы — здесь появятся варианты движения, идеи блюд и одно действие для заботы о себе на сегодня.</p>';form.scrollIntoView({behavior:'smooth'});});
  result.addEventListener('change',event=>{if(!event.target.matches('[data-check]')||!state)return;const boxes=[...result.querySelectorAll('[data-check]')];try{localStorage.setItem(progressKey(),JSON.stringify(boxes.map(x=>x.checked)))}catch{}updateProgress();if(boxes.every(x=>x.checked)&&event.target.checked)celebrate()});
  result.addEventListener('click',event=>{
    const party=event.target.closest('[data-party]');
    if(party){selectParty(party.dataset.party);return;}
    const meal=event.target.closest('[data-swap-meal]')?.dataset.swapMeal;
    if(meal&&state){const map=state.mealMap,options=candidates(meal,state.a).filter(item=>item.id===map[meal]||!Object.entries(map).some(([other,id])=>other!==meal&&id===item.id));const i=options.findIndex(item=>item.id===map[meal]);if(options.length>1){map[meal]=options[(i+1)%options.length].id;saveDailyMeals(state.a,map);const boxes=[...result.querySelectorAll('[data-check]')];boxes.find(x=>x.dataset.check===`meal-${meal}`).checked=false;try{localStorage.setItem(progressKey(),JSON.stringify(boxes.map(x=>x.checked)))}catch{}render(false)}return;}
    const swap=event.target.closest('[data-swap]');if(swap){state.indices[swap.dataset.swap]++;render(false);return;}
    const action=event.target.closest('[data-action]')?.dataset.action;if(action==='edit')form.scrollIntoView({behavior:'smooth'});
    if(action==='save'&&state){let saved=[];try{saved=JSON.parse(localStorage.getItem('sekta-saved-v2')||'[]')}catch{}saved.unshift({a:state.a,indices:state.indices});try{localStorage.setItem('sekta-saved-v2',JSON.stringify(saved.slice(0,10)));renderSaved();$('#feedback').textContent='План сохранён в этом браузере.'}catch{$('#feedback').textContent='Не удалось сохранить план в этом браузере.'}}
  });
  $('#scenario-list').addEventListener('click',event=>{const id=event.target.closest('[data-scenario]')?.dataset.scenario;const item=scenarios.find(x=>x.id===id);if(!item)return;const {context,time,energy,focus,meal}=item;fillForm({...read(),scenario:id,context,time,energy,focus,meals:[meal],people:context==='family'?3:1,experience:'returning',equipment:false});createPlan(read());});
  $('#saved-list').addEventListener('click',event=>{const index=Number(event.target.closest('[data-saved]')?.dataset.saved);if(!Number.isInteger(index))return;let saved=[];try{saved=JSON.parse(localStorage.getItem('sekta-saved-v2')||'[]')}catch{}const item=saved[index];if(!item)return;const a={...item.a,meals:item.a.meals||[item.a.meal||'dinner']};fillForm(a);state={a,indices:item.indices||{move:0}};render();});
  $('#recipe-list').addEventListener('click',event=>{const id=event.target.closest('[data-recipe]')?.dataset.recipe;const recipe=recipes.find(x=>x.id===id);if(recipe)showRecipe(recipe,read().context==='family'?read().people:1);});
  $('#dialog-people').addEventListener('change',()=>{const recipe=recipes.find(x=>x.id===dialog.dataset.recipe),n=Math.min(6,Math.max(1,Number($('#dialog-people').value)||1));$('#dialog-people').value=n;if(recipe)$('#dialog-content').innerHTML=recipeMarkup(recipe,n);});
  $('#dialog-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  $('#video-list').addEventListener('click',event=>{const id=event.target.closest('[data-video]')?.dataset.video;if(!id)return;const a=read(),allowed=suitableVideos(a);if(!allowed.includes(id)){const note=$('#catalog-feedback');note.textContent='Эта тренировка не подходит к выбранному времени или самочувствию. Измените ответы выше, чтобы получить подходящий вариант.';note.scrollIntoView({behavior:'smooth',block:'center'});return;}state={a,indices:{move:allowed.indexOf(id)}};render();});
  syncForm();renderSaved();
})();
