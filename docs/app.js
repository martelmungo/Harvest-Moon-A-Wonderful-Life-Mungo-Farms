(() => {
  'use strict';
  const data = window.ALMANAC;
  const {crops, guides, balance} = data;
  const {page, prefix, scope} = document.body.dataset;
  const main = document.getElementById('main');
  const seasons = ['Spring', 'Summer', 'Fall', 'Winter'];
  const grades = ['B', 'A', 'S'];
  const cropById = Object.fromEntries(crops.map(crop => [crop.id, crop]));
  const groups = [
    ['crop', 1, 'Basic crops'], ['tree', 1, 'Basic fruit trees'],
    ['crop', 2, 'Hybrid crops'], ['tree', 2, 'Hybrid fruit trees'],
    ['crop', 3, 'Rare crops'], ['tree', 3, 'Rare fruit trees']
  ];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
  const fmt = value => Number.isFinite(value) ? value.toLocaleString('en-US', {maximumFractionDigits: 2}) : '—';
  const money = value => Number.isFinite(value) ? fmt(value) + ' G' : '—';
  const range = (low, high) => fmt(low) + (low === high ? '' : '–' + fmt(high));
  const asset = name => prefix + 'assets/' + name;
  const picture = (name, cls, alt='') => `<img class="sprite ${cls}" src="${esc(asset(name))}" alt="${esc(alt)}" loading="lazy">`;
  const cropLink = id => prefix + 'crops/' + id + '.html';
  const guideLink = id => prefix + 'guides/' + id + '.html';
  const icon = (crop, cls='s32', alt='') => picture(crop.icon, cls, alt);
  const groupFor = c => groups.find(([kind,generation]) => c.kind===kind && c.generation===generation)[2];
  const section = (title, body, small='') => `<section class="section"><div class="section-title"><h2>${title}</h2>${small ? `<small>${small}</small>` : ''}</div>${body}</section>`;
  const panel = body => `<div class="panel panel-pad">${body}</div>`;
  const heading = (title, intro, eyebrow, image='') => `<div class="page-heading">${image}<div class="title-text"><div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(title)}</h1>${intro?`<p class="subhead">${esc(intro)}</p>`:''}</div></div>`;
  const crumb = (title, from='index.html', base='Crops') => `<div class="crumbs"><a href="${prefix+from}">${esc(base)}</a><span class="divider">/</span><span>${esc(title)}</span></div>`;
  const cardSeasons = c => `<span class="season-pills">${seasons.map(s => `<span class="season-pill ${s.toLowerCase()} ${c.seasons.includes(s) ? 'active' : ''}">${s}</span>`).join('')}</span>`;
  const duration = crop => crop.growthDays ? range(...crop.growthDays)+' days' : 'Unmeasured';
  const table = (headers, rows, className='data-table') => `<div class="table-wrap"><table class="${className}"><thead><tr>${headers.map(name => `<th scope="col">${name}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((entry,i) => i===0 ? `<th scope="row">${entry}</th>` : `<td>${entry}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  let overviewMode = 'cards';

  function filteredCrops() {
    const kind = document.getElementById('kind-filter').value;
    const season = document.getElementById('season-filter').value;
    const tier = document.getElementById('tier-filter').value;
    const query = document.getElementById('crop-search').value.trim().toLowerCase();
    return crops.filter(c => (kind==='all' || c.kind===kind) && (season==='all' || c.seasons.includes(seasons[+season])) &&
      (tier==='all' || c.generation===+tier) && [c.name, ...c.aliases, ...c.recipes.flat().map(id => cropById[id].name)].join(' ').toLowerCase().includes(query));
  }
  function updateDirectory() {
    const directory = document.getElementById('directory');
    if (scope==='guides') {
      document.getElementById('crop-filters').hidden = true;
      document.getElementById('directory-title').textContent = 'Expansion guide';
      directory.innerHTML = guides.map(g => `<a class="dir-link ${g.id===page ? 'selected' : ''}" href="${guideLink(g.id)}">${esc(g.title)}</a>`).join('');
      return;
    }
    const matches = filteredCrops();
    document.getElementById('directory-count').textContent = `${matches.length} plants`;
    directory.innerHTML = groups.map(([kind,generation,title]) => {
      const found = matches.filter(c => c.kind===kind && c.generation===generation);
      return found.length ? `<div class="dir-group">${title} · ${found.length}</div>`+found.map(c =>
        `<a class="dir-link ${page===c.id ? 'selected' : ''}" href="${cropLink(c.id)}">${icon(c,'s16')}<span class="dir-name">${esc(c.name)}</span></a>`).join('') : '';
    }).join('') || '<p class="empty-state">No matching plants.</p>';
  }

  function cropTable(items, showPrices) {
    return table(['Plant','Timing',...seasons,...(showPrices?['Produce B / A / S','Seed B / A / S']:[])], items.map(c => [
      `<a class="table-name" href="${cropLink(c.id)}">${icon(c,'s16')}${esc(c.name)}</a>`,
      c.kind==='tree' ? 'Seasonal fruit' : duration(c),
      ...seasons.map(s => c.seasons.includes(s) ? `<strong>${c.kind==='tree'?'Fruit':'Grow'}</strong>` : '—'),
      ...(showPrices ? [grades.map(q=>fmt(c.sellCrop[q])).join(' / ')+' G',grades.map(q=>fmt(c.sellSeed[q])).join(' / ')+' G'] : [])
    ]));
  }
  function overview() {
    const matches = filteredCrops();
    const hero = `<div class="overview-intro"><div><div class="eyebrow">Harvest Moon: Another Wonderful Life</div><h1>Mungo Farms crop guide</h1><p class="subhead">Compare prices, look up Tartan recipes, and plan crops or orchards.</p><div class="overview-stats"><span>60 field crops</span><span>24 fruit trees</span><span>10 days per season</span><a href="expansion.html">Explore the expansion</a></div></div><div class="hero-sprites">${['strawberry','carrot','orange','watermelon','potato','apple'].map(id => icon(cropById[id],'s48')).join('')}</div></div>`;
    const controls = `<div class="overview-controls"><p>${matches.length} plants shown</p><div class="view-switch" aria-label="Display mode"><button data-mode="cards" aria-pressed="${overviewMode==='cards'}">Cards</button><button data-mode="table" aria-pressed="${overviewMode==='table'}">Table</button></div></div>`;
    const content = overviewMode==='table' ? cropTable(matches,true) : groups.map(([kind,generation,title]) => {
      const subset = matches.filter(c => c.kind===kind && c.generation===generation);
      if (!subset.length) return '';
      return section(title,`<div class="crop-grid">${subset.map(c => `<a class="crop-card" href="${cropLink(c.id)}"><div class="crop-card-top">${icon(c,'s48')}<div><h3>${esc(c.name)}</h3><small>${c.kind==='tree'?'Fruit tree':'Field crop'}</small></div></div><div class="growth-value">${c.kind==='tree'?'Seasonal fruit':duration(c)}</div>${cardSeasons(c)}</a>`).join('')}</div>`);
    }).join('');
    main.innerHTML = hero + controls + (matches.length ? content : '<p class="empty-state">No plants match your filters.</p>');
    main.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {overviewMode=b.dataset.mode; overview();}));
  }
  function seasonChart() {
    const matches = filteredCrops();
    main.innerHTML = crumb('Season chart') + heading('Season chart','Each season is ten days. Crop growth and orchard fruit seasons come from the Another Wonderful Life tables.','Calendar') +
      section('Field crops',cropTable(matches.filter(c=>c.kind==='crop'),false)) + section('Fruit trees',cropTable(matches.filter(c=>c.kind==='tree'),false));
  }

  function prices(c) {
    return `<aside class="infobox" aria-label="${esc(c.name)} facts"><div class="infobox-heading"><h2>${esc(c.name)}</h2>${icon(c,'s96',c.name)}<div class="icon-caption">Harvested produce</div></div><div class="wiki-bar">Information</div>
      ${table(['Property','Value'],[['Category',groupFor(c)],[c.kind==='tree'?'Fruit season':'Grow in',cardSeasons(c)],['Seeds',`${picture(c.seed_icon,'s32')} ${c.buySeed===null?'Mix with Tartan':money(c.buySeed)+' at Vesta’s farm'}`],['Stable species ID',String(c.species)]],'info-table')}
      <div class="wiki-bar">Mungo Farms sale price</div>${table(['Grade',c.kind==='tree'?'Fruit':'Crop','Seed'],grades.map(q=>[`<span class="quality quality-${q.toLowerCase()}">${q}</span>`,money(c.prices[q].produce), money(c.prices[q].seed)]),'price-table')}
      <div class="infobox-foot">Base proceeds per unit and ordinary seed. Perks and Van’s negotiated offers can change what reaches your wallet.</div></aside>`;
  }

  function gallery(c) {
    const late = c.stages.filter(stage => stage.label.startsWith('Late pose'));
    const strip = stages => `<div class="native-stage-list">${stages.map(stage => `<figure>${picture(stage.png,'stage-sprite',c.name+' · '+stage.label)}<figcaption><strong>${esc(stage.label)}</strong> <a href="${asset(stage.model)}">3D model</a></figcaption></figure>`).join('')}</div>`;
    return `<div class="panel">${strip(c.stages.filter(stage => !late.includes(stage)))}</div>
      ${late.length?`<details class="panel panel-pad late-stages"><summary>Additional late-stage poses</summary>${strip(late)}</details>`:''}
      <p class="stage-note">Rendered from AnWL geometry and textures with a fixed camera per plant. ${c.kind==='tree'?'Fruit and blossoms illustrate native attachment positions. Their visible number changes during play.':'The early stages are sampled from the native animation endpoints. The blossom and crop panels show representative attachments. Several gameplay stages can share a pose.'} These pictures show appearance independently of the calendar.</p>`;
  }

  function growthInfo(c) {
    const compare = table(['Watering','Ready in game days','Successful runs','Trial start'],
      [['ideal','Continuously hydrated'],['twice_daily','Twice daily'],['never','No watering']].map(([key,label]) => {
        const result = c.care[key];
        return [label,result.minimum===null?'—':range(result.minimum,result.maximum),`${result.successes} / ${result.trials}`,result.start_season];
      }));
    const yieldNote = c.orchard ? `<p>Established-year releases in the orchard model ranged from <strong>${range(c.orchard.minimum,c.orchard.maximum)} fruit</strong> across ${c.orchard.observations} B-grade year observations with room for every drop. Inspect and collect during ${c.seasons.join(', ')}.</p>` : '';
    return compare + `<p class="source-small">Retail AnWL B-grade native execution trials. ${c.kind==='tree'?'The endpoint is structural maturity. First fruit also depends on the tree’s fruit season.':'The endpoint is first harvest readiness.'} Weather, the planting hour, and water availability change the result.</p>${yieldNote}
      <details class="panel panel-pad"><summary>Native growth requirements</summary><p>Factors ${c.growth_factors.map(n=>n<0?'—':n).join(' / ')}. Each active factor represents 9,000 nominal growth credits. The native calendar evaluates transitions at noon and midnight.</p></details>`;
  }

  function planner(c) {
    return `<div class="panel"><div class="wiki-bar">Twice-daily watering scenarios</div><div class="planner-controls"><label class="control-label">Planting season<select id="plant-season">${seasons.map((s,i)=>`<option value="${i}" ${s===c.seasons[0]?'selected':''}>${s}</option>`).join('')}</select></label><label class="control-label">Day<select id="plant-day">${Array.from({length:10},(_,i)=>`<option>${i+1}</option>`).join('')}</select></label></div><div id="planner-output"></div><div class="panel-pad source-small">The model plants B seed at 06:00 and waters twice daily on eligible soil. Each date uses 16 fixed RNG states. The outcomes describe the tested scenario and can differ from your diary.</div></div>`;
  }
  function renderPlanner(c) {
    const s = +document.getElementById('plant-season').value;
    const day = +document.getElementById('plant-day').value;
    const model = c.calendar[s+'-'+day];
    const date = offset => {
      const abs = s*10 + day-1 + Math.floor(offset + .250001);
      return seasons[Math.floor(abs/10)%4]+' '+(abs%10+1)+(abs>=40?' (next year)':'');
    };
    const dateRange = model && model.minimum!==null && model.maximum!==null ? `${date(model.minimum)}${date(model.minimum)!==date(model.maximum)?' – '+date(model.maximum):''}` : '—';
    const eligible = Object.entries(c.calendar).filter(([key,r])=>key.startsWith(s+'-') && r.before_deadline===r.trials);
    const latest = eligible.length ? Math.max(...eligible.map(([key])=>+key.split('-')[1])) : null;
    document.getElementById('planner-output').innerHTML = `<div class="planner-results"><div class="result-chip"><span>Estimated harvest dates</span><strong>${dateRange}</strong></div><div class="result-chip"><span>Ready by season boundary</span><strong>${model ? `${model.before_deadline} / ${model.trials} trials` : '—'}</strong></div><div class="result-chip"><span>Latest day with every trial on time</span><strong>${latest ? seasons[s]+' '+latest : '—'}</strong></div></div><div class="planner-message" role="status">${model ? `${model.loss} lost, ${model.censored} unfinished by the simulation horizon. Consecutive suitable seasons can extend the window.` : 'This is outside its native planting seasons. Happy Lamp changes the seasonal check for field seeds.'}</div>`;
  }

  function recipes(c) {
    if (!c.recipes.length) return `<p>Buy B-grade seeds at Vesta’s farm for <strong>${money(c.buySeed)}</strong> each.</p>`;
    const rows = c.recipe_evidence.map(r => `<div class="recipe">${r.parents.map(id=>`<a class="recipe-crop" href="${cropLink(id)}">${icon(cropById[id])}${esc(cropById[id].name)}</a>`).join('<span aria-hidden="true">+</span>')}</div>`);
    const midnight = c.species===59 ? ' Mix between 18:00 and 05:59.' : c.species===60 ? ' Mix between 06:00 and 17:59.' : '';
    const cap = c.daily_ceiling===null ? 'This species has no profitability-derived ceiling.' : `This species allows up to <strong>${c.daily_ceiling}</strong> successes when today’s shared count starts at zero.`;
    return `<p>Use a verified pair of parents at <a href="${guideLink('tartan')}">Tartan</a>. Outcomes can fail.${midnight} ${cap}</p>${rows.slice(0,4).join('')}${rows.length>4?`<details class="panel panel-pad"><summary>${rows.length-4} more verified pairs</summary>${rows.slice(4).join('')}</details>`:''}`;
  }

  function renderCrop(c) {
    const soilNames = ['Poor','Average','Rich'].filter((_,i)=>c.soil_mask & (1<<i)).join(', ');
    const intro = c.kind==='tree' ? `${c.name} bears fruit in ${c.seasons.join(', ')} once established.` : `${c.name} grows in ${c.seasons.join(', ')}. Harvest it once, then plant again.`;
    const itemRows = grades.map(q => [q, c.prices[q].produce_id,
      ...[0,1,2,3].filter(trait=>c.kind==='crop'||trait===0).map(trait=>c.prices[q].variants.find(s=>s.traits===trait)?.id ?? '—')]);
    const paid = grades.map(q => [q,money(c.prices[q].retail_produce),money(c.prices[q].retail_seed),money(c.prices[q].produce),money(c.prices[q].seed)]);
    const related = crops.filter(child=>child.recipes.some(pair=>pair.includes(c.id)));
    const tips = `<p>Suitable soil for plain seeds <strong>${soilNames}</strong>. ${c.kind==='crop'?'Gemsoil can bypass soil restrictions. Happy Lamp can bypass the native season restriction for field crops.':'Water and fertilizer are separate. A promoted tree retains its grade over later fruit seasons.'} See <a href="${guideLink('farming')}">Fieldwork</a> and <a href="${guideLink('seeds')}">Seed Makers and traits</a>.</p>`;
    main.innerHTML = crumb(c.name)+heading(c.name,intro,groupFor(c),icon(c,'s64',c.name))+`<div class="page-layout"><article class="article-content">`+
      section('Growth stages',gallery(c),esc(c.native_family))+
      section(c.kind==='tree'?'Maturity and fruiting':'Growth timing',growthInfo(c))+
      (c.kind==='crop'?section('Planting calendar',planner(c)):'')+
      section(c.recipes.length?'Hybrid recipes':'Getting seeds',recipes(c))+
      (related.length?section('Used in these hybrids',`<div class="children-links">${related.map(r=>`<a class="child-link" href="${cropLink(r.id)}">${icon(r,'s16')}${esc(r.name)}</a>`).join('')}</div>`):'')+
      section('Growing notes',tips)+section('Item IDs and retail comparison',`<details class="panel panel-pad"><summary>Compare item IDs and original prices</summary>${table(['Grade','Produce ID','Plain seed ID',...(c.kind==='crop'?['Gemsoil','Happy Lamp','Both traits']:[])],itemRows)}${table(['Grade','Retail produce','Retail seed','Mungo produce','Mungo seed'],paid)}</details>`)+
      `</article>${prices(c)}</div>`;
    if (c.kind==='crop') {
      for (const id of ['plant-season','plant-day']) document.getElementById(id).addEventListener('change',()=>renderPlanner(c));
      renderPlanner(c);
    }
  }

  function expandMarkup(html) {
    return html.replaceAll('@asset@',prefix+'assets/').replaceAll('@root@',prefix)
      .replace(/@balance:([a-z_]+)@/g, (_, key)=>money(balance[key]));
  }
  function guideIndex() {
    main.innerHTML = heading('Mungo Farms expansion guide','Where to find each feature and how it works in the current release.','Player reference')+
      `<div class="guide-grid">${guides.map(g=>`<a class="panel guide-card" href="${guideLink(g.id)}"><strong>${esc(g.title)}</strong><span>${esc(g.summary)}</span></a>`).join('')}</div>`;
  }
  function renderGuide(guide) {
    main.innerHTML = crumb(guide.title,'expansion.html','Expansion guide')+heading(guide.title,guide.summary,'Mungo Farms')+
      `<article class="guide-article">${expandMarkup(guide.body)}</article>`+
      section('Related pages',`<div class="children-links">${guide.related.map(id=>`<a class="child-link" href="${guideLink(id)}">${esc(guides.find(g=>g.id===id).title)}</a>`).join('')}</div>`);
    const skillReference = document.getElementById('skill-reference');
    if (skillReference) {
      const thresholds = data.journal.default_level_thresholds_xp;
      skillReference.innerHTML = data.journal.skills.filter(skill => skill.enabled).map(skill => `<details class="panel panel-pad"><summary>${esc(skill.label)} perk list</summary>${table(['Level','XP','Choose one option'],Object.entries(skill.tier_overrides).map(([level,options])=>[
        level,fmt(thresholds[+level]),`<ul class="perk-list">${options.map(perk=>`<li><strong>${esc(perk.label)}</strong> ${esc(perk.description)}</li>`).join('')}</ul>`
      ]))}</details>`).join('');
    }
  }

  function sources() {
    main.innerHTML = heading('Sources and methods','Gameplay data, price provenance, and model credits.','About the wiki')+
      section('Mungo Farms economy',panel(`<p>Prices and upgrade settings were read from the playable ${esc(data.version)} build. Its DOL SHA-256 is <code>${data.executable_sha256}</code>. Vesta’s prices apply to base seeds. Seed bags, crops, and fruits have separate item IDs and base sale amounts. Journal purse credits and negotiated offers are separate from base quotes.</p>`))+
      section('Cultivation research',panel('<p>Species, grades, season flags and soil masks are from the US GameCube release of Another Wonderful Life. Timings come from the project’s native PowerPC trials and the later validated calendar model. Each crop page includes the trial counts and the modeled conditions. Orchard figures summarize years two and three in the established-season model with room for drops.</p>'))+
      section('Growth model art',panel(`<p>Produce and seed images come from the game’s item models. Field renders use the game’s own animation decoder against the native field clips. Tree renders use the game’s orchard meshes, textures and attachment points. Rare and hybrid crops often share their parent geometry. Tree tilt, plot placement and lighting vary in-game.</p><p>Use the linked glTF files with the neighboring geometry and texture folders intact. The static exports show reference poses. Growth models are sourced from US retail <code>commonall.arc.clz</code>, SHA-256 <code>${data.growth_source.archive_sha256}</code>.</p>`))+
      section('Recipes and credits',panel(`<p>The recipe listing is built from ${data.recipe_edges} verified native recipe edges across the day and night probes. The original almanac supplied the offline site layout, browser structure and stable page names. Harvest Moon and the original game artwork belong to their respective rights holders. See <a href="data.json">the structured offline data</a> for item IDs, exact prices and evidence fields.</p>`));
  }

  const update = () => { updateDirectory(); if (page==='overview') overview(); else if (page==='seasons') seasonChart(); };
  document.getElementById('brand-icon').innerHTML = icon(cropById.strawberry,'s48');
  document.getElementById('crop-search').addEventListener('input',update);
  for (const id of ['kind-filter','season-filter','tier-filter']) document.getElementById(id).addEventListener('change',update);
  update();
  if (page==='expansion') guideIndex();
  else if (page==='sources') sources();
  else if (cropById[page]) renderCrop(cropById[page]);
  else if (guides.some(g=>g.id===page)) renderGuide(guides.find(g=>g.id===page));
})();
