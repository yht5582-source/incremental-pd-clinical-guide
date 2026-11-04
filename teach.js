'use strict';
/* TEACH-START: fictional teaching cases, quiz and mind map. Bracketed numbers match the reference list in index.html. */
const TEACH = (() => {
  const base = {mode:'start',modality:'capd','urgent-reviewed':'yes',indication:'yes',urine:'1000','baseline-urine':'1100',rkf:'adequate',symptoms:'controlled',volume:'controlled',nutrition:'controlled',event:'no',potassium:'4.6',bicarb:'23',phosphate:'4.8',metabolic:'controlled',adherence:'yes',agreement:'yes',ktv:'1.85',collection:'yes',egfr:'7'};

  const cases = [
    {id:'c1',tag:'準備期',title:'eGFR 6，沒有症狀，想早點開始',level:'prepare',
      stem:'62歲男性，糖尿病腎病變，eGFR 6。食慾、體重與活動力穩定，血壓與水腫以利尿劑控制良好，K 4.6、HCO₃⁻ 23。病人聽說「低劑量比較輕鬆」，希望現在就開始PD。',
      data:['eGFR 6 mL/min/1.73 m²','尿量 1200 mL/day','症狀、體液、營養、代謝皆可控制'],
      s:{...base,indication:'no',egfr:'6',urine:'1200','baseline-urine':'',ktv:'',collection:''},
      answer:'持續準備與追蹤，同步安排SDM、導管與訓練。',
      why:['KDIGO要求綜合症狀、徵象、生活品質、偏好、GFR與檢驗決定啟動，GFR 5–10只是常見範圍，不是開關。 [1]','Incremental PD是「已需要透析」的人的起始策略，不是提早開始透析的理由。 [3]'],
      trap:'把「處方負擔低」誤當成「可以提早啟動」的理由。'},
    {id:'c2',tag:'起始候選',title:'腹膜清除未達目標，合計卻足夠',level:'candidate',
      stem:'58歲女性，疲倦與噁心逐漸加重，醫師判定已有透析適應症。24小時尿液收集完整，體液與代謝可控制。規劃每日3袋CAPD，第一個月量測：BUN 70、UUN 300、尿量1100 mL、透析液尿素氮50、引流6.4 L、V 32 L。',
      data:['renal Kt/V ≈ 1.03','peritoneal Kt/V ≈ 1.00','total Kt/V ≈ 2.03'],
      s:{...base,urine:'1100','baseline-urine':'1150',ktv:'2.03',egfr:'8'},
      calc:{urine:1100,bun:70,uun:300,v:32,drain:6.4,dun:50,days:7,representative:'yes'},
      answer:'可考慮漸進式起始，並事先約定增量條件。',
      why:['這正符合定義：腹膜清除起初低於個別目標，加上腎臟清除後達標，且明確打算隨腎功能下降或症狀出現而增量。 [3]','ISPD支持殘餘腎功能足夠時以低劑量開始，再逐步增加。 [2]'],
      trap:'只看peritoneal Kt/V 1.00就認定劑量不足，或忘了和病人預先談增量。'},
    {id:'c3',tag:'先行複評',title:'每週5晚APD，算錯天數就誤判',level:'review',
      stem:'66歲男性，每週5晚APD，無症狀，體液與營養穩定。量測：BUN 65、UUN 280、尿量900 mL、透析液尿素氮48、每治療日引流8.5 L、V 38 L。住院醫師回報total Kt/V 1.87。',
      data:['renal Kt/V ≈ 0.71','peritoneal Kt/V（5天）≈ 0.83','正確total ≈ 1.54；誤用7天才得1.87'],
      s:{...base,mode:'follow',modality:'apd-less',urine:'900','baseline-urine':'1000',ktv:'1.54'},
      calc:{urine:900,bun:65,uun:280,v:38,drain:8.5,dun:48,days:5,representative:'yes'},
      answer:'先更正數值、確認收集與趨勢，不因單一數字自動增量。',
      why:['腹膜部分只算實際治療天數，腎臟部分仍算7天；這裡的誤差足以跨過1.7。','症狀、營養與體液都受控時，不必只為達到某個清除率目標而改處方；V的估算本身也有不確定性。 [2]'],
      trap:'腹膜清除率用7天計算。另一個極端是看到1.54就立刻加量。'},
    {id:'c4',tag:'先行複評',title:'Kt/V 1.95仍噁心，原因還沒查',level:'review',
      stem:'70歲男性，每日APD，total Kt/V 1.95，收集可靠。近2週噁心、食慾下降，兩週前剛開始服用新的止痛藥，也有情緒低落。體液與代謝穩定，其他原因尚未排除。',
      data:['total Kt/V 1.95','症狀：新發，原因待釐清','無其他增量因素'],
      s:{...base,mode:'follow',modality:'apd',ktv:'1.95',symptoms:'possible'},
      answer:'先評估藥物、情緒與其他非透析原因，必要時再試增量。',
      why:['Kt/V超過1.7仍有症狀時，應考慮透析與非透析因素，可試著增加透析劑量。 [2]','單一「尿毒」症狀可有多種原因，ISPD建議支持增量的因素最好不只一項。 [2]','與快速帶入的「Kt/V足夠，仍持續不適」相比，差別在原因是否已排除。'],
      trap:'認定Kt/V達標就不是透析問題，或反過來未查原因就直接加量。'},
    {id:'c5',tag:'先行複評',title:'腹膜炎後尿量掉到幾乎無尿',level:'review',
      stem:'55歲女性，低劑量CAPD滿14個月。上月腹膜炎治療後，尿量由500降至80 mL/day；目前無水腫，症狀穩定。治療後量測total Kt/V 1.55。',
      data:['尿量 500→80 mL/day','total Kt/V 1.55','近期有腹膜炎'],
      s:{...base,mode:'follow',urine:'80','baseline-urine':'500',ktv:'1.55',rkf:'declining',event:'yes'},
      answer:'提前複評，重新確認足量PD，不再倚賴腎臟補足清除。',
      why:['KDOQI以尿量≤100 mL/day視為殘餘腎功能不顯著，此時的目標改看peritoneal Kt/V。 [4]','無尿者的Kt/V下限只有弱證據，建議每週至少1.7。 [7]','Incremental PD本來就預期腎臟清除下降時增量；同時要避免容量不足與低血壓傷害殘餘腎功能。 [2,3]'],
      trap:'把腹膜炎後的變化當成一時波動，沿用原本低劑量處方。'},
    {id:'c6',tag:'調整評估',title:'難治水腫，PET超濾偏低',level:'increment',
      stem:'68歲男性，每日APD，尿量由700降至300 mL/day。限鈉、利尿劑調整並排除漏液與引流問題後，水腫與高血壓持續。4小時PET（3.86%）淨超濾250 mL。total Kt/V 1.8。',
      data:['PET淨超濾 250 mL（3.86%）','total Kt/V 1.8','體液：處理後仍失控'],
      s:{...base,mode:'follow',modality:'apd',urine:'300','baseline-urine':'700',volume:'persistent',rkf:'declining',ktv:'1.8'},
      answer:'醫師評估調整，重點放在超濾與留置，不是追Kt/V。',
      why:['3.86% PET淨超濾<400 mL（或2.27%<100 mL）應懷疑超濾不足；並需排除機械問題與漏液。 [6]','快速PSTR造成的低超濾，可用縮短葡萄糖留置、icodextrin或較高葡萄糖濃度處理。 [6]','長留置超濾不足時可考慮每日一次icodextrin取代高張葡萄糖。 [2]'],
      trap:'看到Kt/V 1.8就判定「足夠」，或為了清除率拉長葡萄糖留置，使液體回吸收更多。'},
    {id:'c7',tag:'急症優先',title:'數字都好看，但休息時會喘',level:'urgent',
      stem:'74歲女性，漸進式CAPD，上次total Kt/V 1.9。節慶飲食後體重3天增加3 kg，今日休息時呼吸困難、血氧下降，胸部影像懷疑肺水腫。',
      data:['上次Kt/V 1.9','K 4.6、HCO₃⁻ 23','休息時呼吸困難、低氧'],
      s:{...base,mode:'follow',ktv:'1.90',pulmonary:true},
      answer:'當日緊急評估與處置，暫停一般增量流程。',
      why:['本工具把急症放在所有評分之前，不會被良好的Kt/V或其他欄位抵銷。','事後再檢視鈉水攝取、遵從性、殘餘腎功能與超濾，決定長期處方。 [2,6]'],
      trap:'先安排清除率收集或等門診，延誤處理。'},
    {id:'c8',tag:'目前維持',title:'高齡衰弱，目標是少一點負擔',level:'maintain',
      stem:'86歲女性，多重共病，由女兒協助CAPD，每日2袋。尿量700 mL/day，症狀、體液與營養穩定。經SDM後，病人最重視在家生活與減少換液，了解病況改變時可能調整。',
      data:['尿量 700 mL/day','症狀、體液、營養穩定','生活目標明確，已完成SDM'],
      s:{...base,mode:'follow',urine:'700','baseline-urine':'750',ktv:'',collection:'',egfr:''},
      answer:'可考慮維持處方，持續追蹤症狀與照顧負擔。',
      why:['對高齡、衰弱或預後有限者，調整處方以減輕治療負擔可能帶來生活品質獲益。 [2]','目標應由病人、照顧者與團隊共同決定，並納入照顧者意願。 [2]'],
      trap:'把所有人都推向同一個Kt/V數字，忽略照顧者負擔與病人目標。'}
  ];

  const quiz = [
    /* 基礎 */
    {level:'基礎',q:'依 Blake 2020，incremental PD 的核心定義是什麼？',o:['起始給足量，之後視症狀逐步減量','腹膜加腎臟清除達標，並預定日後增量','尿量超過1 L者可以免測清除率','僅指每週少於7天治療的APD處方'],a:1,why:'它是策略而非特定處方：腹膜清除起初低於目標，合計達標，且明確打算增量。 [3]'},
    {level:'基礎',q:'KDIGO 2024 建議如何決定開始透析？',o:['綜合症狀、生活品質、偏好與檢驗','eGFR一低於10就立刻安排開始透析','尿量低於500 mL/day就立刻開始','total Kt/V低於1.7就立刻開始透析'],a:0,why:'Practice Point 5.4.1 採綜合評估；5–10只是常見的GFR範圍。 [1]'},
    {level:'基礎',q:'eGFR 6、無症狀、內科治療可控制，病人想用低劑量先開始。本工具的結論是？',o:['可考慮漸進式PD起始','需要醫師評估增量','持續準備與追蹤','當日緊急評估'],a:2,why:'尚無透析適應症時不因想採低劑量而提前啟動。 [1,3]'},
    {level:'基礎',q:'血鉀 6.3 mmol/L，其他欄位都空白，本工具會如何顯示？',o:['資料尚未完整，請先補齊','先釐清警訊及缺項','提前複評，兩週後再驗','當日緊急評估'],a:3,why:'K≥6 優先走急症流程，不等待未完成的欄位。'},
    {level:'基礎',q:'每週治療5天的PD，週清除率應如何換算？',o:['腎臟算7天，腹膜算5天','腎臟與腹膜都算5天','腎臟與腹膜都算7天','腎臟算5天，腹膜算7天'],a:0,why:'腎臟每天都在工作，腹膜只算實際治療天數。'},
    {level:'基礎',q:'KDOQI 2006 建議第一次測量總清除率的時間是？',o:['開始透析後第一週內','開始透析後第一個月內','開始透析後滿三個月','開始透析後滿六個月'],a:1,why:'首月內量測，其後至少每4個月一次。 [4]'},
    {level:'基礎',q:'ISPD 2021 建議何時做第一次4小時PET？',o:['開始PD前一個月','開始後1–2週內','開始後6–12週','開始滿一年以後'],a:2,why:'早期（6–12週）進行，之後依臨床需要重測。 [6]'},
    {level:'基礎',q:'症狀、營養與體液都受控，但Kt/V略低於目標，ISPD 2020的立場是？',o:['立刻增加每日換液的次數','改為血液透析以確保足量','兩週內重測，低於就加量','不必只為達標而更改處方'],a:3,why:'Headline 3.4d：不需只為了任意的清除率目標而改處方。 [2]'},
    {level:'基礎',q:'KDOQI 以每日尿量多少作為殘餘腎功能「不顯著」的界線？',o:['≤100 mL/day','≤200 mL/day','≤500 mL/day','≤1000 mL/day'],a:0,why:'尿量≤100 mL/day視為不顯著，目標改看peritoneal Kt/V。 [4]'},
    {level:'基礎',q:'殘餘GFR的常用近似算法是？',o:['肌酸酐清除率乘以1.73','尿素清除率直接視為GFR','尿素與肌酸酐清除率的平均','total Kt/V除以每週天數'],a:2,why:'兩者平均，且與renal Kt/V所用的尿素清除率不同。 [4]'},
    /* 高階 */
    {level:'高階',q:'尿量1000 mL、UUN 240、BUN 60、V 35 L。renal weekly Kt/V 約為？',o:['0.40','0.80','1.60','2.78'],a:1,why:'Kru = 240÷60×1000÷1440 = 2.78 mL/min；2.78×10.08÷35 ≈ 0.80。2.78是Kru，不是Kt/V。'},
    {level:'高階',q:'透析液尿素氮45、BUN 60、每治療日引流8 L、每週5天、V 40 L。peritoneal Kt/V 約為？',o:['0.75','1.05','0.15','1.50'],a:0,why:'45÷60×8×5÷40 = 0.75；誤用7天會得到1.05。'},
    {level:'高階',q:'病人Kt/V 2.0仍持續疲倦與食慾差，下列哪一項最符合ISPD 2020？',o:['Kt/V已達標，可排除透析不足','只處理憂鬱，透析處方絕不更動','必須立即轉為血液透析','查非透析因素，並可試著增加劑量'],a:3,why:'Kt/V>1.7仍有症狀時，應考慮其他因素，也可能需要試著增量。 [2]'},
    {level:'高階',q:'ISPD 2020 對於用哪些因素支持增量有何建議？',o:['僅以Kt/V低於1.7為依據','只要有一項症狀便應增量','建議不只一項因素同時存在','一律先做PET才能討論增量'],a:2,why:'清除率測量不準確，單一症狀或異常也可能另有原因，所以建議不只一項。 [2]'},
    {level:'高階',q:'使用3.86%葡萄糖的4小時PET，淨超濾低於多少應懷疑超濾不足？',o:['100 mL','200 mL','400 mL','600 mL'],a:2,why:'3.86%／4.25%為<400 mL；2.27%／2.5%為<100 mL。 [6]'},
    {level:'高階',q:'懷疑超濾不足時補做1小時sodium dip（3.86%），哪個結果支持內在膜功能問題？',o:['Sodium dip >10 mmol/L','Sodium dip ≤5 mmol/L','Sodium dip 為 6–8 mmol/L','1小時鈉濃度上升 5 mmol/L'],a:1,why:'Sodium dip ≤5 mmol/L和／或sieving ratio ≤0.03，表示超濾不足。 [6]'},
    {level:'高階',q:'快速PSTR導致淨超濾偏低時，下列哪一項「不是」文獻建議的處理？',o:['縮短葡萄糖留置時間','長留置改用icodextrin','處方較高濃度的葡萄糖','延長葡萄糖留置時間'],a:3,why:'葡萄糖快速吸收後液體會回吸收，延長留置反而不利；建議的是其餘三項。 [6]'},
    {level:'高階',q:'Yan 2017 比較CAPD 3袋與4袋，24個月時的結果是？',o:['GFR與尿量相近，3袋Kt/V與超濾較低','3袋明顯較能保留殘餘GFR','4袋明顯較能延後無尿發生','3袋的病人存活率明顯較差'],a:0,why:'GFR、尿量及無尿存活相近；Kt/V與超濾在3袋組較低；屬單中心小型試驗。 [9]'},
    {level:'高階',q:'Hayat 2026（PDOPPS）顯示轉HD、腹膜炎及死亡未見顯著差異，最恰當的解讀是？',o:['已證實漸進式優於標準劑量','低確定性證據，風險可比但未確立等效','所有新病人都應採漸進式起始','漸進式會增加轉血液透析風險'],a:1,why:'作者稱為低確定性證據；觀察性研究不能確立等效。 [8]'},
    {level:'高階',q:'考量V的估算不確定性，ISPD 2020建議如何看待個別病人的Kt/V？',o:['以1.7作為唯一的及格線','每月都應測量V再計算','只採用清除率而不看Kt/V','定可接受範圍，並依症狀與生化調整'],a:3,why:'V的誤差使單一切點不可靠，應以範圍看待，並依症狀、生化與治療目標調整。 [2]'}
  ];

  const map = [
    {t:'是什麼',c:[
      {t:'是策略，不是固定處方 [3]',c:['腹膜清除起初低於個別目標','腹膜＋腎臟合計達標','明確打算隨腎功能下降或症狀出現而增量']},
      {t:'可能的好處 [3]',c:['減輕工作量與費用','減少腹膜的葡萄糖暴露','可能減少機械性症狀']}
    ]},
    {t:'何時啟動',c:[
      {t:'綜合評估 [1]',c:['症狀、徵象、生活品質','病人偏好','GFR與檢驗異常']},
      {t:'GFR 5–10',c:['常見範圍，非硬性門檻 [1]','無適應症 → 持續準備與追蹤']},
      {t:'急症優先',c:['肺水腫、低氧或休息時喘','尿毒性心包膜炎、腦病變','高血鉀合併心電圖變化、嚴重酸中毒','K≥6 mmol/L：當日緊急評估']}
    ]},
    {t:'誰適合低劑量',c:[
      {t:'條件 [2,3]',c:['殘餘清除已可靠測量','體液與代謝可控制','能配合追蹤','了解未來可能增量']},
      {t:'處方形式 [2,3]',c:['CAPD較少次換液','APD白天乾腹','經篩選者減少治療天數']}
    ]},
    {t:'如何計算',c:[
      {t:'腎臟部分',c:['Kru = UUN÷BUN×尿量÷1440','renal Kt/V = Kru×10.08÷V','一律算7天']},
      {t:'腹膜部分',c:['D÷BUN×每日引流量×治療天數÷V','只算實際治療天數']},
      {t:'殘餘GFR [4]',c:['尿素與肌酸酐清除率平均','未校正體表面積']},
      {t:'解讀限制 [2]',c:['V的估算有誤差，看範圍不看單一切點','無特定目標能保證足夠']}
    ]},
    {t:'如何追蹤',c:[
      {t:'院內建議',c:['居家每日：體重、血壓、超濾、症狀','開始後1–2週複評','每月臨床檢視','每1–3個月依風險重測清除率']},
      {t:'指引時程',c:['KDOQI：首月內，其後至少每4個月 [4]','KDOQI：計入腎臟清除時，至少每2個月收尿 [4]','ISPD：6–12週做4小時PET [6]']},
      {t:'事件後提前',c:['腹膜炎','AKI、住院','尿量驟降']}
    ]},
    {t:'何時增量',c:[
      {t:'支持增量的因素 [2]',c:['尿毒症狀、營養不良','症狀性容量過多','殘餘腎功能下降','高鉀、高磷、低碳酸氫根','建議不只一項同時存在']},
      {t:'院內草案警訊',c:['尿量<500 mL/day或下降≥25%','K≥5.5、HCO₃⁻<20、P>6','觸發複評，不等於自動增量']},
      {t:'Kt/V的位置 [2,7]',c:['受控時不必只為達標而加量','Kt/V>1.7仍有症狀：查其他原因，可試增量','無尿：弱證據支持至少1.7']}
    ]},
    {t:'怎麼調整',c:[
      {t:'清除不足',c:['增加有效液量或治療天數','合適留置時間或白天留置']},
      {t:'容量過多 [2,6]',c:['查鈉水、利尿劑、引流、漏液','長留置考慮icodextrin','避免容量不足傷害殘餘腎功能']},
      {t:'超濾不足 [6]',c:['PET淨超濾：3.86%<400 mL、2.27%<100 mL','Sodium dip ≤5 mmol/L 支持膜功能問題','快速PSTR：縮短留置、icodextrin、較高葡萄糖']},
      {t:'仍然失控',c:['評估更換模式','合併HD或轉HD']}
    ]},
    {t:'特殊族群與證據',c:[
      {t:'高齡、衰弱、預後有限 [2]',c:['調整處方以減輕負擔','由病人與照顧者共同定目標']},
      {t:'證據強度',c:['PDOPPS：低確定性，風險可比，未確立等效 [8]','Yan 2017：3袋與4袋的腎功能相近 [9]','尚無大型試驗確立改善存活或保留腎功能 [3]']}
    ]}
  ];

  return {cases, quiz, map};
})();
/* TEACH-END */
if (typeof module !== 'undefined' && module.exports) module.exports = TEACH;

if (typeof document !== 'undefined') {
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

  /* Teaching cases */
  const caseHost = document.getElementById('teach-cases');
  TEACH.cases.forEach((c, i) => {
    const card = el('article', 'teach-case'); card.id = c.id;
    const head = el('div', 'teach-head');
    head.append(el('span', 'tag', c.tag), el('span', 'teach-no', '病例 ' + (i + 1)));
    const data = el('ul', 'teach-data');
    c.data.forEach(d => data.append(el('li', '', d)));
    const row = el('div', 'actions');
    const load = el('button', 'btn primary', '帶入評估 →'); load.type = 'button';
    load.onclick = () => window.PDApp.loadCase(c.s, c.title);
    row.append(load);
    if (c.calc) {
      const calc = el('button', 'btn', '帶入清除率計算 →'); calc.type = 'button';
      calc.onclick = () => window.PDApp.loadCalc(c.calc);
      row.append(calc);
    }
    const det = el('details', 'teach-answer');
    det.append(el('summary', '', '想一想，再看判斷與解析'), el('p', 'teach-verdict', c.answer));
    const why = el('ul');
    c.why.forEach(w => why.append(el('li', '', w)));
    det.append(why, el('p', 'teach-trap', '常見陷阱：' + c.trap));
    card.append(head, el('h3', '', c.title), el('p', '', c.stem), data, row, det);
    caseHost.append(card);
  });

  /* Quiz: answers are revealed per question; nothing is stored. */
  const quizHost = document.getElementById('quiz-list');
  const scoreEl = document.getElementById('quiz-score');
  const LETTERS = ['A', 'B', 'C', 'D'];
  const answers = new Map();
  const renderScore = () => {
    const right = [...answers.values()].filter(Boolean).length;
    scoreEl.textContent = `已作答 ${answers.size} / ${TEACH.quiz.length} 題，答對 ${right} 題`;
  };
  const renderQuiz = () => {
    answers.clear();
    quizHost.replaceChildren();
    let lastLevel = null;
    TEACH.quiz.forEach((item, i) => {
      if (item.level !== lastLevel) {
        quizHost.append(el('h3', 'quiz-level', item.level === '基礎' ? '基礎題（第1–10題）' : '高階題（第11–20題）'));
        lastLevel = item.level;
      }
      const box = el('fieldset', 'quiz-q'); box.id = 'q' + (i + 1);
      box.append(el('legend', '', `${i + 1}. ${item.q}`));
      const opts = el('div', 'quiz-opts');
      const feedback = el('p', 'quiz-why'); feedback.hidden = true; feedback.setAttribute('aria-live', 'polite');
      item.o.forEach((text, j) => {
        const b = el('button', 'quiz-opt', `${LETTERS[j]}. ${text}`); b.type = 'button';
        b.onclick = () => {
          const correct = j === item.a;
          answers.set(i, correct);
          opts.querySelectorAll('button').forEach((x, k) => {
            x.disabled = true;
            if (k === item.a) x.classList.add('right');
            else if (k === j) x.classList.add('wrong');
          });
          feedback.hidden = false;
          feedback.textContent = (correct ? '答對。' : `答錯，正確答案是 ${LETTERS[item.a]}。`) + item.why;
          renderScore();
        };
        opts.append(b);
      });
      box.append(opts, feedback);
      quizHost.append(box);
    });
    renderScore();
  };
  renderQuiz();
  document.getElementById('quiz-reset').onclick = () => { renderQuiz(); document.getElementById('quiz').scrollIntoView(); };

  /* Mind map: every branch starts collapsed. */
  const branch = node => {
    if (typeof node === 'string') return el('li', 'map-leaf', node);
    const li = el('li', 'map-branch');
    const det = el('details');
    det.append(el('summary', '', node.t));
    const ul = el('ul');
    node.c.forEach(child => ul.append(branch(child)));
    det.append(ul);
    li.append(det);
    return li;
  };
  const mapRoot = document.getElementById('map-tree');
  TEACH.map.forEach(n => mapRoot.append(branch(n)));
  const setAll = open => document.querySelectorAll('#map-tree details').forEach(d => { d.open = open; });
  document.getElementById('map-expand').onclick = () => setAll(true);
  document.getElementById('map-collapse').onclick = () => setAll(false);
}
