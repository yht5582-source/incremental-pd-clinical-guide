'use strict';
const PD = (() => {
  const required = ['urgent-reviewed','rkf','symptoms','volume','nutrition','event','metabolic','adherence','agreement'];
  const names = {'urgent-reviewed':'急症排除','indication':'透析適應症','urine':'24小時尿量','baseline-urine':'先前穩定尿量','rkf':'殘餘清除率','ktv':'總每週Kt/V','symptoms':'症狀','volume':'體液','nutrition':'營養','event':'近期事件','metabolic':'代謝控制','adherence':'執行與追蹤','agreement':'共同決策','potassium':'血鉀','bicarb':'碳酸氫根','phosphate':'血磷','modality':'PD模式','collection':'Kt/V收集品質'};
  const ranges = {urine:[0,10000],'baseline-urine':[0,10000],potassium:[1,12],bicarb:[1,50],phosphate:[.1,20],ktv:[0,10]};
  function num(v){return v === '' || v === null || v === undefined ? null : Number(v);}
  function evaluate(s){
    const keys=[...required,'urine','potassium','bicarb','phosphate','modality'];if(s.mode==='start')keys.push('indication');
    const missing=keys.filter(k=>s[k]===''||s[k]===null||s[k]===undefined);
    const k=num(s.potassium),b=num(s.bicarb),p=num(s.phosphate),u=num(s.urine),old=num(s['baseline-urine']),kt=num(s.ktv);
    const warnings=[],actions=[]; const out=(level,title,intro,reasons,next)=>({level,title,intro,reasons,actions:next,missing,complete:keys.length-missing.length,total:keys.length});
    const inRange=key=>{const v=num(s[key]);return v!==null&&Number.isFinite(v)&&v>=ranges[key][0]&&v<=ranges[key][1]};
    // K>=6 only triggers the emergency branch inside the accepted range, so a typo such as 46 is reported as invalid.
    const highK=inRange('potassium')&&k>=6;
    if(s.pulmonary||s['uremic-emergency']||s['metabolic-emergency']||highK)return out('urgent','當日緊急評估','優先處理急症，暫停一般低劑量／逐階增量流程。',[...(s.pulmonary?['存在肺水腫、低氧或休息時呼吸困難。']:[]),...(s['uremic-emergency']?['疑尿毒性心包膜炎或腦病變。']:[]),...(s['metabolic-emergency']?['已勾選嚴重代謝異常或心電圖變化。']:[]),...(highK?['血鉀≥6 mmol/L，須當日確認、心電圖及緊急處理。']:[])],['立即由醫師評估；依嚴重程度安排急診／住院及緊急透析。','不要等待Kt/V、PET或其他未完成欄位再處置。']);
    const invalid=Object.keys(ranges).filter(key=>num(s[key])!==null&&!inRange(key)).map(key=>names[key]);
    if(invalid.length)return out('review','請確認輸入數值與單位','部分資料不在本工具接受範圍，暫不能判定可起始或維持。',invalid.map(x=>x+'：數值無效或超出輸入範圍。'),['確認檢驗單位、數值及是否誤輸；真實的極端異常須立即由醫師處理。']);
    if(s['urgent-reviewed']==='no')warnings.push('急症尚未明確排除，應先完成臨床評估。');
    if(u!==null&&u<500)warnings.push('尿量<500 mL/day：殘餘功能餘裕可能有限，需個別複評。');
    if(u!==null&&old!==null&&old>0&&(old-u)/old>=.25)warnings.push('尿量較基線下降≥25%，需確認腎功能及可逆原因。');
    if(s.rkf==='declining')warnings.push('殘餘清除率已下降，原處方可能需要調整。');
    if(s.rkf==='unmeasured')warnings.push('殘餘清除率未可靠測量，不能僅憑有尿判定足夠。');
    if(kt!==null&&kt<1.7)warnings.push('總每週Kt/V<1.7：確認收集品質與臨床控制，不自動增量。');
    if(kt!==null&&s.collection!=='yes')warnings.push('已輸入Kt/V，但收集／週換算品質尚未可靠確認。');
    if(k!==null&&k>=5.5)warnings.push('K≥5.5 mmol/L，應及時複查並處理飲食、藥物與處方因素。');
    if(k!==null&&k<3.5)warnings.push('血鉀偏低，需獨立評估營養、流失及補充需求。');
    if(b!==null&&b<20)warnings.push('HCO₃⁻<20 mmol/L，需確認酸中毒及可逆原因。');
    if(p!==null&&p>6)warnings.push('血磷>6 mg/dL，需檢視飲食、結合劑及有效留置。');
    if(p!==null&&p<2.5)warnings.push('血磷偏低，需獨立評估，不能視為全面代謝正常。');
    if(s.event==='yes')warnings.push('近期腹膜炎、住院、AKI或尿量驟降，應提前重測。');
    for(const key of ['symptoms','volume','nutrition','metabolic'])if(s[key]==='possible')warnings.push(names[key]+'出現疑慮，尚需釐清原因。');
    if(s.adherence==='no')warnings.push('處方執行或追蹤有障礙，需先介入支持。');
    if(s.agreement==='no')warnings.push('病人對未來增量尚未形成共識，需再討論。');
    const failed=['symptoms','volume','nutrition','metabolic'].filter(key=>s[key]==='persistent');
    if(failed.length){
      const reasons=failed.map(key=>names[key]+'：已確認持續控制不足。');
      if(s.mode==='follow'){
        if(failed.includes('volume'))actions.push('優先檢查鈉水、利尿劑、引流及PET，依問題調整超濾與留置；嚴重者住院。');
        if(failed.some(x=>x!=='volume'))actions.push('依實際需求增加有效治療量、治療天數或白天留置；不以Kt/V達標否決增量。');
        actions.push('檢查漏做、收集及可逆原因；如已確認充分處理，安排醫師調整。','調整後1–2週複評，嚴重者當日或更早處理。');
        return out('increment','需要醫師評估增量','持續臨床控制不足，比單一清除率數字更具決策意義。',reasons.concat(warnings),actions);
      }
      return out('increment','先處理失控問題並確認起始需求','目前不宜直接判定可低劑量起始。',reasons.concat(warnings),['確認是否已達透析適應症及需要的治療強度。','依病況選擇足夠的PD起始處方或其他透析方式；不強行採低劑量。']);
    }
    if(s.mode==='start'&&s.indication==='no')return out('prepare','持續準備與追蹤','目前填寫為尚無透析適應症，不因想採低劑量而提前啟動。',['已勾選內科治療仍能控制，尚無透析適應症。'].concat(warnings),['安排SDM、導管與訓練規劃，依病情追蹤。',...(warnings.length?['釐清上述警訊；若與「尚無適應症」矛盾，重新由醫師判定。']:[]),...(missing.length?['仍未評估：'+missing.map(x=>names[x]||x).join('、')+'；未填寫不等於正常。']:[])]);
    if(missing.length)return out(warnings.length?'review':'incomplete',warnings.length?'先釐清警訊及缺項':'資料尚未完整','未填寫不等於正常；尚不能確認可低劑量起始或安全維持。',warnings.length?warnings:['尚缺：'+missing.map(x=>names[x]||x).join('、')+'。'],['補齊：'+missing.map(x=>names[x]||x).join('、')+'。','依異常嚴重程度安排當日或短期複評；不得等補齊才處理已存在的急症。']);
    if(warnings.length)return out('review','提前複評，釐清是否需調整','出現警訊，但尚未填寫為持續臨床失控；不可僅憑一次數字自動增量。',warnings,['確認實際執行處方、收集品質及可逆原因，必要時重測殘餘清除率。','依嚴重程度當日或短期處理，確定失控持續後再調整治療量。']);
    if(s.mode==='follow')return out('maintain','目前可考慮維持處方','依本次完整輸入，未發現本工具定義的增量警訊。',['症狀、體液、營養與代謝控制可接受。','殘餘清除率已可靠評估，能配合現行處方。'],['持續居家紀錄與每月臨床檢視。','依風險每1–3個月重測清除率；發生事件時提前。','本次結果不能排除未納入或尚未察覺的臨床問題。']);
    return out('candidate','可考慮漸進式PD起始','已有透析適應症，且本次資料支持由醫師規劃較低負擔處方。',['具殘餘清除能力，體液、代謝及營養目前可控制。','能配合追蹤並理解未來可能增量。'],['依體型、運輸特性與治療需求選擇個別化CAPD／APD處方。','先約定增量條件；首月建立實際PD及腎臟清除率基線。','開始後1–2週複評，6–12週安排PET。']);
  }
  function calculate(c){
    const anuric=num(c.urine)===0;
    // With zero urine output there is no urine to assay, so urine urea and creatinine may be left blank.
    const input=anuric?{...c,uun:num(c.uun)===null?0:c.uun,ucr:num(c.ucr)===null&&num(c.scr)!==null?0:c.ucr}:c;
    const req=['urine','bun','uun','v','drain','dun','days'];
    if(req.some(k=>num(input[k])===null||!Number.isFinite(num(input[k]))))throw Error('請完整填寫必填數值；未知不可用0代替。');
    const n=Object.fromEntries(req.map(k=>[k,num(input[k])]));
    if(n.urine<0||n.urine>10000||n.uun<0||n.drain<0||n.drain>50||n.dun<0||n.bun<=0||n.v<5||n.v>100||!Number.isInteger(n.days)||n.days<1||n.days>7)throw Error('請確認數值範圍、正確單位及每週1–7個整數治療日。');
    if(c.representative!=='yes')throw Error('請先確認處方與完整收集具代表性；若不確定，不能用本表可靠換算一週清除率。');
    const kru=n.uun/n.bun*n.urine/1440,renal=kru*10.08/n.v,peritoneal=n.dun/n.bun*n.drain*n.days/n.v;
    const scr=num(input.scr),ucr=num(input.ucr);let residual=null;
    if(scr!==null||ucr!==null){if(scr===null||ucr===null||!Number.isFinite(scr)||!Number.isFinite(ucr)||scr<=0||ucr<0)throw Error('計算殘餘GFR須同時提供有效的血清Cr及尿液Cr。');residual=(kru+ucr/scr*n.urine/1440)/2;}
    const warnings=n.dun>n.bun?['透析液尿素氮高於BUN（D/P>1），生理上不常見；請確認單位、檢體與採樣時間。']:[];
    return{kru,renal,peritoneal,total:renal+peritoneal,residual,warnings};
  }
  return{evaluate,calculate,num};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=PD;
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id),form=$('assessment');let currentResult,currentState;
 function read(){const s={mode:form.querySelector('[name=mode]:checked').value};form.querySelectorAll('[id]').forEach(el=>{if(['INPUT','SELECT'].includes(el.tagName))s[el.id]=el.type==='checkbox'?el.checked:el.value});return s;}
 const levelLabels={urgent:'急症優先',increment:'醫師調整評估',prepare:'尚未啟動',review:'提前複評',incomplete:'資料不足',maintain:'目前維持',candidate:'低劑量候選'};
 function list(el,items){el.replaceChildren(...items.map(x=>{const li=document.createElement('li');li.textContent=x;return li}));}
 function paperRenderLines(node,text,kind){
  const lines=text.split(/\r?\n/);
  const fragment=document.createDocumentFragment();
  const headings={
    pd:/^(?:處方|治療目標|評估與追蹤|追蹤|安全核對|處方摘要|產品盤點)[：:]$/,
    nirs:/^治療後複評[：:]$/,
    incremental:/^(?:輸入資料|判斷依據|下一步)[：:]$/,
    tpn:/^[一二三四五六七八九十]+、/
  };
  const isKey={
    pd:/^(?:優先模式|平均腎臟清除率|實測總 weekly Kt\/V|初始處方)[：:]|^實測總 weekly Kt\/V[：:]/,
    nirs:/^(?:參考目標 SpO₂|P\/F)[：:]/,
    incremental:/^$/,
    tpn:/^(?:合計約|總熱量約)/
  };
  const isDecision=/^(?:優先模式|結論|評估)[：:]/;
  const isWarning=/^(?:【示範個案|警示|待補|未經|本工具未經|本試算供|門檻屬|尚無 PET|尚無腹膜)/;
  const plain=[];
  function line(text, cls){
    const span=document.createElement('span');
    span.className=cls||'paper-line';
    span.textContent=text;
    fragment.append(span);
  }
  const keys=[];
  lines.forEach((content,i)=>{
    if((kind==='pd'&&/^優先模式[：:]|^理由[：:]/.test(content))||
       (kind==='nirs'&&/^(?:評估|參考目標 SpO₂|P\/F|待補)[：:]/.test(content))||(kind==='incremental'&&/^結論[：:]/.test(content))){
      keys.push(content);
    } else plain.push([content,i]);
  });
  const keyClass=x=>isDecision.test(x)?'paper-decision':isWarning.test(x)?'paper-warning':isKey[kind].test(x)?'paper-key':'paper-line';
  for(const [content,i] of plain){
    if(i===0&&content.trim())line(content,'paper-title');
    else if(content==='')fragment.append(document.createTextNode('\n'));
    else if(headings[kind].test(content.trim()))line(content,'paper-section-title');
    else if(i<=2&&(/^(?:日期[：:]|\d{4})/.test(content)||/台北時間/.test(content)))line(content,'paper-meta');
    else line(content,keyClass(content));
    if(i===0)for(const k of keys)line(k,keyClass(k));
  }
  if(!plain.some(([,i])=>i===0))for(const k of keys)line(k,keyClass(k));
  node.replaceChildren(fragment);
}
 function update(){currentState=read();currentResult=PD.evaluate(currentState);const r=currentResult;$('result').dataset.level=r.level;$('result-label').textContent=levelLabels[r.level];$('result-title').textContent=r.title;$('result-intro').textContent=r.intro;list($('result-reasons'),r.reasons);list($('result-actions'),r.actions);$('progress').style.width=(r.complete/r.total*100)+'%';$('completion').textContent=`核心資料 ${r.complete} / ${r.total} 項已填寫。${r.missing.length?'仍缺：'+r.missing.map(x=>form.querySelector('label[for="'+x+'"]')?.textContent||x).join('、')+'。':''}`;$('indication-field').hidden=currentState.mode==='follow';$('egfr').disabled=currentState.mode==='follow';paperRenderLines($('print-summary'),summary(),'incremental');}
 function summary(){const now=new Date().toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false});const r=currentResult;const lines=['漸進式腹膜透析｜臨床評估摘要',now+'（台北時間）',currentState.mode==='start'?'評估：啟動及低劑量適用性':'評估：PD追蹤與增量','結論：'+r.title,r.intro,'','輸入資料：'];form.querySelectorAll('input[id],select[id]').forEach(el=>{if((el.closest('[hidden]'))||el.disabled)return;const label=form.querySelector('label[for="'+el.id+'"]')?.textContent||el.closest('label')?.textContent.trim()||el.id;const val=el.type==='checkbox'?(el.checked?'已勾選':'未勾選（不等於已排除）'):el.tagName==='SELECT'?(el.value?el.selectedOptions[0].textContent:'未知'):(el.value||'未知');lines.push(label+'：'+val)});return lines.concat(['','判斷依據：',...r.reasons.map(x=>'• '+x),'','下一步：',...r.actions.map(x=>'• '+x),'','門檻屬院內操作草案；非經驗證評分，實際處方由醫師確認。','參考：KDIGO 2024；ISPD goal-directed PD 2020。']).join('\n');}
 form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('reset',()=>setTimeout(update,0));
 let toastTimer;function toast(s){clearTimeout(toastTimer);$('toast').textContent=s;toastTimer=setTimeout(()=>{$('toast').textContent=''},4000);}
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(summary());toast('評估摘要已複製')}catch{toast('瀏覽器未允許複製，請使用「下載摘要」。')}};
 $('download').onclick=()=>{const blob=new Blob([summary()],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='incremental-pd-assessment.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 $('print').onclick=()=>{update();window.print()};
 window.addEventListener('beforeprint',update);
 const tabIds=[...document.querySelectorAll('[data-tab]')].map(b=>b.dataset.tab);
 function showTab(id,focus=false,syncHash=true){document.querySelectorAll('[data-tab]').forEach(b=>{const selected=b.dataset.tab===id;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;if(selected&&focus)b.focus()});document.querySelectorAll('.panel').forEach(p=>p.hidden=p.id!==id);if(syncHash&&location.hash!=='#'+id)history.replaceState(null,'','#'+id);}
 window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(tabIds.includes(id))showTab(id,false,false)});
 document.querySelectorAll('[data-tab]').forEach((b,index)=>{b.onclick=()=>showTab(b.dataset.tab);b.onkeydown=e=>{const buttons=[...document.querySelectorAll('[data-tab]')];let i;if(e.key==='ArrowRight')i=(index+1)%buttons.length;else if(e.key==='ArrowLeft')i=(index+buttons.length-1)%buttons.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=buttons.length-1;else return;e.preventDefault();showTab(buttons[i].dataset.tab,true)}});
 function loadCase(state,name){form.reset();for(const[key,value]of Object.entries(state)){if(key==='mode')form.querySelector('[name=mode][value="'+value+'"]').checked=true;else if($(key)){if($(key).type==='checkbox')$(key).checked=!!value;else $(key).value=value;}}update();showTab('assess');$('result-title').setAttribute('tabindex','-1');$('result-title').focus();toast('已帶入虛構病例：'+name)}
 function loadCalc(values){const form=$('calculator');form.reset();Object.entries(values).forEach(([k,v])=>$('c-'+k).value=v);showTab('calc');form.requestSubmit()}
 window.PDApp={loadCase,loadCalc};
 const base={mode:'start',modality:'capd','urgent-reviewed':'yes',indication:'yes',urine:'1000','baseline-urine':'1100',rkf:'adequate',symptoms:'controlled',volume:'controlled',nutrition:'controlled',event:'no',potassium:'4.6',bicarb:'23',phosphate:'4.8',metabolic:'controlled',adherence:'yes',agreement:'yes',ktv:'1.85',collection:'yes',egfr:'7'};
 const cases=[
 {name:'尚無透析適應症',label:'準備期',desc:'eGFR 7，尿量1000 mL/day，症狀及代謝可由內科治療控制。',expected:'持續準備；eGFR低本身不等於需要開始。',s:{...base,indication:'no',ktv:'',collection:''}},
 {name:'計畫性低劑量起始',label:'起始候選',desc:'已確認透析需求，輕度症狀經穩定處理；殘餘清除可補足低劑量PD，能密切追蹤。',expected:'可由醫師考慮incremental PD；預先約定加量條件。',s:{...base}},
 {name:'Kt/V足夠，仍持續不適',label:'臨床優先',desc:'APD追蹤，total Kt/V 1.90；持續食慾差與噁心，其他原因已排除。',expected:'評估增量；達到1.7不代表病人一定足夠。',s:{...base,mode:'follow',modality:'apd',ktv:'1.90',symptoms:'persistent'}},
 {name:'尿量與Kt/V下降',label:'先行複評',desc:'尿量1000→700 mL/day，total Kt/V 1.55，但症狀、體液與營養穩定。',expected:'確認收集與殘餘清除趨勢，不能只憑一次數值自動加量。',s:{...base,mode:'follow',urine:'700','baseline-urine':'1000',ktv:'1.55',rkf:'declining'}},
 {name:'非每日APD容量失控',label:'調整評估',desc:'每週5晚APD，尿量下降，適當處理後仍水腫與體液過多，目前無肺水腫。',expected:'醫師評估增加天數或調整超濾；同時檢視引流與PET。',s:{...base,mode:'follow',modality:'apd-less',urine:'400',volume:'persistent',rkf:'declining'}},
 {name:'高血鉀伴資料不完整',label:'急症優先',desc:'K 6.3 mmol/L，其他欄位尚未完成。',expected:'當日緊急評估，不等待Kt/V或其他欄位。',s:{mode:'follow',potassium:'6.3'}}];
 cases.forEach(c=>{const el=document.createElement('article');el.className='case';const tag=document.createElement('span');tag.className='tag';tag.textContent=c.label;const h=document.createElement('h3');h.textContent=c.name;const p=document.createElement('p');p.textContent=c.desc;const detail=document.createElement('p');detail.className='help';detail.textContent='預期：'+c.expected;const btn=document.createElement('button');btn.className='btn';btn.type='button';btn.textContent='帶入評估 →';btn.onclick=()=>loadCase(c.s,c.name);el.append(tag,h,p,detail,btn);$('case-list').append(el)});
 const calc=$('calculator');const calcHint=text=>{const p=document.createElement('p');p.className='help';p.style.marginTop='20px';p.textContent=text;$('calc-output').replaceChildren(p)};
 calc.addEventListener('submit',e=>{e.preventDefault();const c={};['urine','bun','uun','v','scr','ucr','drain','dun','days','representative'].forEach(k=>c[k]=$('c-'+k).value);const output=$('calc-output');output.replaceChildren();try{const r=PD.calculate(c);const grid=document.createElement('div');grid.className='calc-results';[['腎臟 weekly Kt/V',r.renal],['腹膜 weekly Kt/V',r.peritoneal],['總 weekly Kt/V',r.total],['Kru（mL/min）',r.kru],...(r.residual!==null?[['殘餘GFR（mL/min，未校正）',r.residual]]:[])].forEach(([name,v])=>{const box=document.createElement('div');box.className='metric';const b=document.createElement('b');b.textContent=v.toFixed(2);const label=document.createElement('span');label.textContent=name;box.append(b,label);grid.append(box)});const note=document.createElement('p');note.className='notice warning';note.textContent='近似估算，不直接產生增量結論。腎臟清除按7天、腹膜清除按'+c.days+'個治療日。即使總Kt/V≥1.7，仍需評估症狀、體液、營養及代謝。非每日治療的BUN波動可能使此估算偏差。';output.append(grid,note);r.warnings.forEach(w=>{const n=document.createElement('p');n.className='notice danger';n.textContent=w;output.append(n)})}catch(err){const p=document.createElement('p');p.className='calc-error';p.textContent=err.message;output.append(p)}});
 const calcHintText='填寫資料後計算。零尿量可計算；未知尿量請留白。';
 // A result left on screen after an input changes would describe numbers that are no longer in the form.
 calc.addEventListener('input',()=>{if($('calc-output').querySelector('.calc-results,.calc-error'))calcHint('輸入已變更，請重新計算。')});
 calc.addEventListener('reset',()=>calcHint(calcHintText));
 $('calc-example').onclick=()=>{const data={urine:1000,bun:60,uun:240,v:35,scr:8,ucr:45,drain:6.5,dun:45,days:7,representative:'yes'};Object.entries(data).forEach(([k,v])=>$('c-'+k).value=v);calc.requestSubmit()};
 update();
 const initial=location.hash.slice(1);if(tabIds.includes(initial))showTab(initial,false,false);
}
