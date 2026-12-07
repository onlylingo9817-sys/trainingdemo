/* ========== 知识点 ==========
   知识点平铺,不自建层级;分类用「标签树」,一个点可挂多个标签。
   标签树可自主维护:可以是车上部位,也可以是政策、卖点、场景等业务分类。
   内容、题、演练都"挂"在知识点上,各留在原来的地方。 */
const KP_TABS=['总览','知识点库','候选'];
const KP_TYPES=['事实型','技能型'];
const KP_DIMS=['探需','产品讲解','试乘试驾','顾虑解除','促单成交','客户经营','带人辅导'];
const KP_EXT_T=['清河考试','话术演练','角色演练'];
const KP_EXT_SRC={话术演练:'情景演练',角色演练:'情景演练',清河考试:'清河大学',练习题:'本系统'};
const KP_Q_T=['话术演练','清河考试','练习题'];
const KP_CELLS=[['owner','负责人'],['exp','讲解'],['q','测评题'],['drill','演练'],['fresh','新鲜度']];
/* ---- 标签树种子:第一次进入时装载;之后可在标签管理里维护,PTAGS 是当前生效的节点 ---- */
const PTAG_RAW=[
 ['车型卖点',[
  ['外饰',['迎宾踏板','电动侧踏','车身结构','车灯','车轮']],
  ['内饰',['座椅','储物','空间布局','车内冰箱','桌板']],
  ['座舱',['大屏','音响','影音']],
  ['能源',['外放电','续航','充电与补能']],
  ['智驾',['辅助驾驶','主动安全','哨兵']],
  ['安全',['车身安全','被动安全']],
  ['经济性',['用车成本']]
 ]],
 ['政策口径',['国补地补','以旧换新','金融方案']],
 ['销售场景',['邀约到店','展厅接待','试驾','报价谈判']],
 ['带人辅导',['新人带教','目标与例会']]
];
const PTAGS=[];
function ptagSeed(){
  PTAGS.length=0;let n=0;
  const walk=(name,kids,pid,lv)=>{const id='T'+(++n);const path=(pid?PTAGS.find(x=>x.id===pid).path+'_':'')+name;PTAGS.push({id,name,pid,lv,path,status:'on'});(kids||[]).forEach(k=>typeof k==='string'?walk(k,null,id,lv+1):walk(k[0],k[1],id,lv+1))};
  PTAG_RAW.forEach(r=>walk(r[0],r[1],null,1));
  return PTAGS;
}
ptagSeed();
const ptagOf=id=>PTAGS.find(t=>t.id===id);
const ptagByPath=p=>{const norm=p.replace(/^产品_/,'车型卖点_');return PTAGS.find(t=>(t.path===norm||t.path===p||t.path==='产品_'+p||t.path==='车型卖点_'+p)&&t.status!=='off')};
const ptagKids=id=>PTAGS.filter(t=>t.pid===id&&t.status!=='off');
const ptagDesc=id=>{const r=[id];ptagKids(id).forEach(c=>ptagDesc(c.id).forEach(x=>r.push(x)));return r};
const ptagLeaf=id=>!PTAGS.filter(t=>t.pid===id&&t.status!=='off').length;
const kpTagTxt=k=>(k.tags||[]).map(id=>{const t=ptagOf(id);return t?t.path:''}).filter(Boolean);
const kpTagNames=k=>(k.tags||[]).map(id=>{const t=ptagOf(id);return t?t.name:''}).filter(Boolean);
const kp=id=>{if(!id||typeof S==='undefined'||!S)return null;const hit=(S.kps||[]).find(k=>k.id===id);if(hit)return hit;return (S.kps||[]).find(k=>(k.aliasIds||[]).indexOf(id)>=0)||null};
/* 主讲解 / 关联提及:课程可能覆盖多个点，但只有"主讲解"才算备齐了该点的讲解；
   关联提及只用于推荐和检索，不用于完备度。老数据没有 kpRole 时一律按主讲解兼容。 */
const kpMountedAll=k=>S.contents.filter(c=>(c.kps||[]).includes(k.id));
const kpMounted=k=>kpMountedAll(k).filter(c=>!c.kpRole||c.kpRole[k.id]!=='提及');
const kpMentioned=k=>kpMountedAll(k).filter(c=>c.kpRole&&c.kpRole[k.id]==='提及');
const kpRoleOf=(c,kid)=>{const id=(typeof kp==='function'&&kp(kid)||{}).id||kid;return (c.kpRole&&(c.kpRole[id]||c.kpRole[kid]))||'主讲解'};
const kpUsesQH=k=>(k.ext||[]).some(e=>e.src==='清河大学');
const kpLabel=k=>k.name+(k.cars&&k.cars.length?' · '+k.cars.join('/'):(k.car&&k.car!=='通用车型'?' · '+k.car:''));
const kpOwners=()=>[...new Set(LECTURERS.concat(S.roles.map(r=>r.name)).concat(UI.role.type==='boss'?[]:[UI.role.name]))];
const kpLinks=c=>(c.kps||[]).map(kp).filter(Boolean).map(k=>'<a class="link" data-act="kpOpen" data-id="'+k.id+'">'+esc(kpLabel(k))+'</a>').join('、')||'<span class="tag warn">未挂载</span> <span class="hint">到「知识点」挂到知识点上</span>';
const kpUsedBy=k=>{const ids=new Set();kpMounted(k).forEach(c=>usedBy(c.id).forEach(p=>ids.add(p.id)));return ids.size};

function kpHealth(k){
  const m=kpMounted(k);const good=m.filter(c=>usableC(c)&&isPub(c)&&expState(c)!=='已过期');const cells={};
  cells.owner=k.owner?{s:'ok',t:'负责人:'+k.owner}:{s:'err',t:'没有负责人(不能启用)'};
  if(good.length)cells.exp={s:'ok',t:good.length+' 条可用讲解(已定稿且已上架)'};
  else if(!m.length)cells.exp={s:'err',t:'没有挂载任何内容'};
  else if(m.some(c=>usableC(c)))cells.exp={s:'err',t:'有已定稿内容,但没上架或已过期'};
  else cells.exp={s:'err',t:'挂载的内容还没定稿('+m.map(c=>c.st).join('、')+')'};
  const qn=kpQn(k);cells.q=qn>=S.cfg.kpQ?{s:'ok',t:'测评题 '+qn+' 道'}:{s:'warn',t:qn?'测评题 '+qn+' 道,少于 '+S.cfg.kpQ+' 道':'没有测评题'};
  const dro=drsOf(k.id,'已定稿');const dr=(k.ext||[]).filter(e=>['话术演练','角色演练'].includes(e.t));cells.drill=dro.length?{s:'ok',t:dro.length+' 个演练(本系统)'+(dr.length?' + '+dr.length+' 个登记':'')}:dr.length?{s:'ok',t:dr.length+' 个演练(登记自情景演练)'}:{s:'warn',t:(k.type==='技能型'?'销售动作类知识点还没有演练':'没有演练')};
  if(!m.length)cells.fresh={s:'na',t:'没有挂载内容,无法判断'};
  else{const ex=m.filter(c=>expState(c)==='已过期'),soon=m.filter(c=>expState(c)==='即将到期'),fb=m.reduce((a,c)=>a+fbOf(c.id).filter(f=>f.st==='待处理').length,0),hi=m.filter(c=>c.up+c.down>0&&c.down/(c.up+c.down)*100>=S.cfg.dislikeTh).length;
    const bad=[];if(ex.length)bad.push(ex.length+' 条已过期');if(soon.length)bad.push(soon.length+' 条即将到期');if(fb)bad.push(fb+' 条一线反馈待处理');if(hi)bad.push(hi+' 条点踩偏高');
    cells.fresh=bad.length?{s:'warn',t:bad.join('、')}:{s:'ok',t:'内容在有效期内,无待处理反馈'}}
  const vals=Object.values(cells).map(x=>x.s);return {cells,level:vals.includes('err')?'err':vals.includes('warn')?'warn':'ok'}}
const kpDots=h=>KP_CELLS.map(x=>'<span class="kp-d s-'+h.cells[x[0]].s+'" title="'+esc(x[1]+':'+h.cells[x[0]].t)+'"></span>').join('');
const kpLv=l=>'<span class="tag kp-lv-'+l+'">'+({ok:'完备',warn:'待补',err:'有缺口'}[l])+'</span>';

/* ---- 挂载推荐:点名 / 同义词命中 + 二字词重合,同车型加分(演示用规则;正式做用语义向量) ---- */
function kpBg(s){s=String(s||'').replace(/[\s\d·，。、,.!！?？\-—（）()「」"'：:；;]/g,'');const o=new Set();for(let i=0;i<s.length-1;i++)o.add(s.slice(i,i+2));return o}
function kpScore(k,T,car){let s=0;if(T.includes(k.name))s+=6;(k.syn||[]).forEach(w=>{if(w&&T.includes(w))s+=5});
  const b=kpBg(k.name),t=kpBg(T);let ov=0;b.forEach(x=>{if(t.has(x))ov++});if(b.size)s+=4*ov/b.size;
  (k.tags||[]).forEach(id=>{const t=ptagOf(id);if(t&&t.name.length>=2&&T.includes(t.name))s+=3});
  if(car&&car!=='通用车型'&&kpCars(k).includes(car))s+=1.5;return s}
function recKpsFor(o,n){const T=(o.title||'')+' '+(o.kw||'')+' '+(o.text||'');
  return S.kps.filter(k=>k.st==='启用').map(k=>[k,kpScore(k,T,o.car)]).filter(x=>x[1]>=2.5).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0])}
const recKps=c=>recKpsFor({title:c.title,kw:c.kw,car:c.car,text:bodyLines(c.kind,c.body||{}).join(' ')},3);

/* ---- 内容编辑页的「知识点」选择器:先推荐再确认;可搜索;按内容车型预过滤 ---- */
const kpPickLbl=k=>kpLabel(k)+((k.tags||[]).length?' ['+((ptagOf(k.tags[0])||{}).name||'')+']':'');
const kpCarOk=(k,car)=>!car||car==='通用车型'||kpCars(k).includes(car)||kpCars(k).includes('通用车型');
function kpPicker(){
  const has=C.kps||[];const sel=has.map(kp).filter(Boolean);
  const rec=recKpsFor({title:C.title,kw:C.kw,car:C.car,text:(C.kind==='话术'?SPIN_K.map(k=>C.spin[k]||'').join(' '):C.intro)+' '+C.bscene},3).filter(k=>!has.includes(k.id));
  const opts=S.kps.filter(k=>k.st==='启用'&&!has.includes(k.id)&&kpCarOk(k,C.kind==='话术'?C.car:''));
  const role=kid=>(C.kpRole&&C.kpRole[kid])||(C.mainKp===kid||(!C.mainKp&&has[0]===kid)?'主讲解':'提及');
  return (sel.length?'<div style="margin-bottom:8px">'+sel.map(k=>{const r=role(k.id);return '<span class="tag '+(r==='主讲解'?'pri':'')+'" style="margin:0 6px 6px 0;padding:3px 8px">'+(r==='主讲解'?'主讲解 · ':'提及 · ')+esc(k.name)+' <a class="link" data-act="cKpRole" data-v="'+k.id+'">'+(r==='主讲解'?'改为提及':'设为主讲解')+'</a> <a class="link" data-act="cKpDel" data-v="'+k.id+'">×</a></span>'}).join('')+'</div>':'<div class="hint" style="margin-bottom:6px">还没有挂知识点。不挂也能提交,但进不了完备度检查。</div>')
   +(sel.length>1?'<div class="hint" style="margin-bottom:6px;line-height:1.7">一门课可以覆盖多个知识点，但只有「主讲解」算作该点的可用讲解；「提及」只用于检索和推荐，不会让知识点误判为已备齐。</div>':'')
   +(rec.length?'<div style="margin-bottom:8px"><span class="hint">系统推荐(点一下确认):</span> '+rec.map(k=>'<span class="tag blue" style="cursor:pointer;margin:0 6px 4px 0;padding:3px 8px" data-act="cKpRec" data-v="'+k.id+'">+ '+esc(kpPickLbl(k))+'</span>').join('')+'</div>':'')
   +'<input list="cp_kl" data-wc="cKpAdd" placeholder="输入关键词搜索知识点,如 储物、外放电" style="width:100%;max-width:420px"><datalist id="cp_kl">'+opts.map(k=>'<option value="'+esc(kpPickLbl(k))+'"></option>').join('')+'</datalist>'
   +'<div class="hint" style="margin-top:4px">'+(C.kind==='话术'&&C.car&&C.car!=='通用车型'?'已按这条话术的车型预过滤(「'+esc(C.car)+'」+ 通用车型),可选 '+opts.length+' 个':'可选 '+opts.length+' 个')+'</div>'}
A.cKpAdd=el=>{const v=(el.value||'').trim();if(!v)return;const k=S.kps.find(x=>x.id===v)||S.kps.find(x=>kpPickLbl(x)===v||kpLabel(x)===v);if(!k)return toast('没有这个知识点,请从提示列表里选','err');C.kps=C.kps||[];C.kpRole=C.kpRole||{};if(!C.kps.includes(k.id)){C.kps.push(k.id);C.kpRole[k.id]=C.mainKp?'提及':'主讲解';if(!C.mainKp)C.mainKp=k.id}render()};
A.cKpRec=el=>{C.kps=C.kps||[];C.kpRole=C.kpRole||{};if(!C.kps.includes(el.dataset.v)){C.kps.push(el.dataset.v);C.kpRole[el.dataset.v]=C.mainKp?'提及':'主讲解';if(!C.mainKp)C.mainKp=el.dataset.v}render()};
A.cKpDel=el=>{C.kps=(C.kps||[]).filter(x=>x!==el.dataset.v);if(C.kpRole)delete C.kpRole[el.dataset.v];if(C.mainKp===el.dataset.v)C.mainKp=(C.kps||[])[0]||'';render()};
A.cKpRole=el=>{C.kpRole=C.kpRole||{};const id=el.dataset.v;if(C.mainKp===id)C.mainKp='';else C.mainKp=id;C.kps.forEach(kid=>{C.kpRole[kid]=kid===C.mainKp?'主讲解':'提及'});render()};
/* ---- 种子:知识点(试点:销售顾问 · 讲车)。在售车型 10 多个,这里只做 N70 / N90 / 通用三组 ---- */
const KP_SEED=[
 // [id, 名称, 类型, 标签(路径,可多个), 能力维度, 车型, 同义词, 负责人]
 ['K1','极致储物','事实型',['内饰_储物','内饰_空间布局'],'场景化讲车','N70系列',['后备箱容量','储物空间','装得下'],'王磊'],
 ['K2','二排零重力座椅','事实型',['内饰_座椅'],'场景化讲车','N90 Max',['零重力','一键躺平','腿托'],'王磊'],
 ['K3','上下车便利','事实型',['外饰_迎宾踏板','外饰_电动侧踏'],'场景化讲车','N90 Max',['电动侧踏','三节台阶','开门角度'],'李娜'],
 ['K4','6.6kW 外放电','事实型',['能源_外放电'],'场景化讲车','N90 Max',['外放电','露营用电','电磁炉'],'陈刚'],
 ['K5','长续航与补能','事实型',['能源_续航','能源_充电与补能'],'场景化讲车','N90 Max',['续航','纯电 464','1705'],'陈刚'],
 ['K6','辅助驾驶与主动安全','事实型',['智驾_辅助驾驶','智驾_主动安全'],'场景化讲车','N90 Max',['XLA','驾驶辅助','主动安全'],'李娜'],
 ['K7','车身安全与超强钢','事实型',['外饰_车身结构','安全_车身安全'],'场景化讲车','N70系列',['2200兆帕','超强钢'],null],
 ['K8','移动办公空间','事实型',['内饰_桌板','内饰_空间布局'],'场景化讲车','N90 Max',['移动办公室','办公桌板','商务接待','洽谈'],'李娜'],
 ['K9','家庭出行与儿童座椅','事实型',['内饰_座椅','内饰_空间布局'],'场景化讲车','N90 Max',['二胎','儿童座椅','带娃','孕妇','老人'],'李娜'],
 ['K10','车内影音与娱乐','事实型',['座舱_大屏','座舱_音响','座舱_影音'],'场景化讲车','N90 Max',['私人影院','贵妃椅','21.4寸','电影'],'王磊'],
 ['K11','露营与车内休息','事实型',['能源_外放电','内饰_座椅'],'场景化讲车','N90 Max 探索版',['露营','大床房','户外电影'],'陈刚'],
 ['K12','车载冰箱','事实型',['内饰_车内冰箱'],'场景化讲车','通用车型',['压缩机冰箱','冷冻'],null],
 ['K13','宠物出行','事实型',['内饰_空间布局'],'场景化讲车','通用车型',['大型犬','猫咖','猫砂盆'],'王磊'],
 ['K14','个人创业与移动工作','事实型',['内饰_空间布局','能源_外放电'],'场景化讲车','通用车型',['移动咖啡店','移动工作室'],null],
 ['K15','用车成本与省钱账','事实型',['经济性_用车成本'],'场景化讲车','通用车型',['油耗','保养','省钱'],'陈刚'],
 ['K16','哨兵模式与低速照明','事实型',['智驾_哨兵','外饰_车灯'],'场景化讲车','通用车型',['哨兵','低速照明','360'],'李娜'],
 ['K17','场景化讲车(SPIN 四步)','技能型',[],'场景化讲车','通用车型',['SPIN','情境痛点影响需求'],'王磊'],
 ['K18','价格异议处理','技能型',[],'顾虑解除','通用车型',['你们更贵','让价','价值锚点'],'李娜'],
 ['K19','竞品对比与顾虑解除','技能型',[],'顾虑解除','通用车型',['GLC','问界','极氪','对比'],'李娜'],
 ['K20','探需提问','技能型',[],'探需','通用车型',['探需','需求挖掘'],'李娜'],
 ['K21','邀约到店 / 试驾','技能型',[],'探需','通用车型',['邀约','约时间','预约试驾'],'王磊'],
 ['K22','国补地补政策口径','事实型',[],'顾虑解除','通用车型',['国补','地补','以旧换新','补贴'],'李娜'],
 ['K23','展厅接待与开场','技能型',[],'探需','通用车型',['接待','首句问候'],null]
];
/* 外部资源登记:情景演练问答(来自 xm_ast_dialogue_script_qa)/ 清河考试。数量是示意,正式对接时由各系统回写 */
const KP_EXT_SEED={K1:[['话术演练','极致储物应答',4,'情景演练']],K2:[['话术演练','二排座椅卖点',3,'情景演练']],K5:[['清河考试','续航与补能考核',8,'清河大学']],K6:[['清河考试','辅助驾驶认证考试',10,'清河大学']],K7:[['清河考试','车身安全认证考试',6,'清河大学']],K17:[['话术演练','SPIN 话术问答',12,'情景演练'],['角色演练','展厅接待-首购客户',0,'情景演练']],K18:[['话术演练','价格异议应答',8,'情景演练'],['角色演练','关单谈判-价格异议',0,'情景演练']],K19:[['话术演练','竞品对比应答',6,'情景演练']],K20:[['角色演练','门店接待-探需',0,'情景演练']],K21:[['角色演练','电话邀约-首购客户',0,'情景演练'],['清河考试','邀约流程考核',6,'清河大学']],K22:[['清河考试','国补地补政策考试',10,'清河大学']],K23:[['角色演练','门店接待-首次到店',0,'情景演练']]};
/* 话术 / 课程 → 知识点:按标题(卖点名)归类;手工指定几条旧内容,留一批"未挂载"让运营看到缺口 */
const KP_MAP_TITLE=[[/极致储物/,'K1'],[/零重力/,'K2'],[/上下车/,'K3'],[/6\.6kW/,'K4'],[/长续航/,'K5'],[/辅助驾驶/,'K6'],[/2200|超强钢/,'K7'],[/移动办公|商务接待/,'K8'],[/二胎|孕妇|老人|宝妈|带孩子露营|孩子的|小饭桌|游乐场/,'K9'],[/影院|电影之夜/,'K10'],[/露营大床|环国/,'K11'],[/冰箱/,'K12'],[/大型犬|猫咖/,'K13'],[/咖啡店|移动工作室/,'K14'],[/省钱/,'K15'],[/哨兵|低速照明/,'K16']];
const KP_MAP_OLD={N1:['K19'],N2:['K22'],N3:['K21'],N4:['K20'],N7:['K18'],N8:['K19'],N9:['K22'],N10:['K19'],N16:['K23'],N17:['K22']};
function kpSeed(){
  S.kps=KP_SEED.map(a=>({id:a[0],name:a[1],type:a[2],tags:a[3].map(p=>(ptagByPath(p)||{}).id).filter(Boolean),dim:a[4],car:a[5],cars:[a[5]],syn:a[6],owner:a[7],st:a[7]?'启用':'停用',ext:(KP_EXT_SEED[a[0]]||[]).map(e=>({t:e[0],name:e[1],n:e[2],src:e[3]})),created:addDays(today,-20),hist:[]}));
  S.kps.filter(k=>!k.owner).forEach(k=>{k.hist.push({t:addDays(today,-3),who:'系统',act:'停用',note:'没有负责人,按规则不能启用'})});
  S.contents.forEach(c=>{if(KP_MAP_OLD[c.id]){c.kps=KP_MAP_OLD[c.id].slice();return}
    if(/^N1\d\d$/.test(c.id)){const nm=c.title.split(' · ')[1]||c.title;const m=KP_MAP_TITLE.find(x=>x[0].test(nm));
      if(m&&!['N108','N124'].includes(c.id)){c.kps=[m[1]];if(c.id==='N105'||c.id==='N107')c.kps=['K2']}}});
  /* 其中有一条话术同时讲两个点:空间 + 家庭出行 */
  const n15=content('N115');if(n15&&n15.kps)n15.kps=['K9','K1'];
  /* 老内容没有主讲解/提及区分时，按历史口径把已挂点都视为主讲解（不改变原有完备度），并让详情有明确标注 */
  S.contents.forEach(c=>{if(!(c.kps||[]).length)return;c.kpRole=c.kpRole||{};(c.kps||[]).forEach(kid=>{c.kpRole[kid]=c.kpRole[kid]||'主讲解'});c.mainKp=c.mainKp||c.kps[0]||''});
  S.kpCand=[
    {id:'C1',name:'充电与补能规划',type:'事实型',car:'N90 Max',from:'汽车语料 badcase 聚类',why:'近 14 天 86 条会话客户问"路上怎么充电",现有内容没有对应知识点',st:'待确认',sug:['充电补能体系：家充 / 超充 / 三方桩']},
    {id:'C2',name:'智驾功能边界说明',type:'技能型',car:'通用车型',from:'一线点踩反馈',why:'「辅助驾驶省心」被点踩 3 次,原因"夸大"',st:'待确认',sug:['辅助驾驶能力边界与法规责任']},
    {id:'C3',name:'金融方案讲解',type:'事实型',car:'通用车型',from:'课题池「金融口径」',why:'课题池 1 个问题无对应知识点',st:'待确认',sug:['金融方案讲解：首付 / 月供 / 贴息 / 保险']}
  ];
  S.kpDone=0}
/* ================= 知识点页 ================= */
const kpFx=()=>UI.sel.kpf||(UI.sel.kpf={});
/* 总览里每个数字 / 色块都能点进去:带着筛选条件跳到「看板」 */
function kpTreeStat(id){const ids=new Set(ptagDesc(id));const ks=S.kps.filter(k=>k.st==='启用'&&(k.tags||[]).some(t=>ids.has(t)));const hs=ks.map(kpHealth);const all=S.kps.filter(k=>(k.tags||[]).some(t=>ids.has(t)));
  return {n:ks.length,all:all.length,ok:hs.filter(h=>h.level==='ok').length,err:hs.filter(h=>h.level==='err').length,warn:hs.filter(h=>h.level==='warn').length,noExp:hs.filter(h=>h.cells.exp.s!=='ok').length}}
function kpOverview(){
  const st=kpStats();const act=S.kps.filter(k=>k.st==='启用');const hs=act.map(k=>kpHealth(k));
  const cover=act.length?Math.round(hs.filter(h=>h.cells.exp.s==='ok').length/act.length*100):0;const okp=act.length?Math.round(st.ok/act.length*100):0;
  const num=(l,v,sub,attr,col)=>'<div class="stat kp-click" '+attr+' style="cursor:pointer;'+(col?'border-color:'+col:'')+'"><div class="l">'+l+'</div><div class="n">'+v+'</div><div class="hint">'+sub+'</div></div>';
  /* 标签树热力图 */
  const row=t=>{const x=kpTreeStat(t.id);const rate=x.n?Math.round(x.ok/x.n*100):null;const kids=ptagKids(t.id);const lvl=x.n?(x.err?'err':x.warn?'warn':'ok'):'na';
    return '<tr class="kp-click" data-act="kpJump" data-fk="tag" data-fv="'+t.id+'" style="cursor:pointer"><td style="padding-left:'+(10+(t.lv-1)*20)+'px">'+(kids.length?'<b>'+esc(t.name)+'</b>':esc(t.name))+' <span class="hint">'+(t.lv===1?'':'')+'</span></td><td>'+(x.all?x.all:'<span class="tag kp-lv-err" title="树上有这个节点,还没有知识点">0</span>')+'</td><td style="min-width:150px">'+(x.n?'<div style="display:flex;align-items:center;gap:8px"><div class="bar" style="width:90px"><i class="'+(rate>=70?'ok':rate>=30?'warn':'')+'" style="width:'+rate+'%"></i></div><span class="hint">'+x.ok+' / '+x.n+' 完备</span></div>':'<span class="hint">—</span>')+'</td><td>'+(x.n?(x.noExp?'<span class="tag kp-lv-err">'+x.noExp+' 缺讲解</span>':'<span class="tag kp-lv-ok">讲解齐</span>'):'')+'</td><td><span class="kp-d s-'+lvl+'"></span></td></tr>'};
  const tree='<div class="card"><h3>按标签树看 <span class="hint">点任意一行，带着该标签（含子标签）跳到知识点库</span></h3><table class="t"><tr><th>标签</th><th>知识点数</th><th>完备率</th><th>讲解</th><th></th></tr>'+PTAGS.filter(t=>t.lv<=4).map(row).join('')+'</table><div class="hint" style="margin-top:6px">标签可在「标签管理」里自主维护；一个知识点可挂多个标签，所以各行数字不能相加。</div></div>';
  /* 标签树上还没有知识点的叶子 */
  const gaps=PTAGS.filter(t=>ptagLeaf(t.id)&&!S.kps.some(k=>(k.tags||[]).includes(t.id)));
  const gapCard='<div class="card"><h3>树上有、还没有知识点的叶子 <span class="hint">共 '+gaps.length+' 个。叶子是部件 / 系统,通常要拆成若干卖点才是知识点</span></h3>'+(gaps.length?'<div>'+gaps.map(t=>'<span class="tag" style="margin:0 8px 8px 0;padding:4px 10px">'+esc(t.path.replace(/^[^_]+_/,''))+' <a class="link" data-act="kpNewTag" data-id="'+t.id+'">建知识点</a></span>').join('')+'</div>':'<div class="chk ok"><b>✓</b><span>每个叶子下都至少有一个知识点</span></div>')+'<div class="hint" style="margin-top:4px">树和知识点不是一一对应:树解决"这是车的什么部分",知识点解决"这个部分能讲出什么卖点"。</div></div>';
  /* 按车型 / 按负责人分布 */
  const dist=(title,keys,fkey,ofn,fmt)=>{const rows=keys.map(k=>{const ks=act.filter(x=>ofn(x)===k);const h=ks.map(kpHealth);return {k,n:ks.length,ok:h.filter(x=>x.level==='ok').length,err:h.filter(x=>x.level==='err').length,warn:h.filter(x=>x.level==='warn').length}}).filter(r=>r.n);
    return '<div class="card"><h3>'+title+'</h3>'+rows.map(r=>'<div class="kp-click" data-act="kpJump" data-fk="'+fkey+'" data-fv="'+esc(r.k)+'" style="display:flex;align-items:center;gap:10px;margin:8px 0;cursor:pointer"><div style="width:120px;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(fmt?fmt(r.k):r.k)+'</div><div class="kp-seg" style="flex:1" title="完备 '+r.ok+' · 待补 '+r.warn+' · 缺口 '+r.err+'"><i class="s-ok" style="width:'+r.ok/r.n*100+'%"></i><i class="s-warn" style="width:'+r.warn/r.n*100+'%"></i><i class="s-err" style="width:'+r.err/r.n*100+'%"></i></div><div class="hint" style="width:90px;text-align:right">'+r.n+' 个'+(r.err?' · <b style="color:#c8323a">'+r.err+' 缺口</b>':'')+'</div></div>').join('')+'<div class="hint">绿 完备 · 黄 待补 · 红 有缺口;点一行跳到看板</div></div>'};
  const cars=[...new Set(act.map(k=>k.car))];const owners=kpOwners().concat(['(无)']);
  /* 本月变化:能由事件算出来的部分 */
  const since=addDays(today,-30);
  const nNew=S.kps.filter(k=>k.created>=since).length;
  const nMount=S.contents.reduce((a,c)=>a+(c.hist||[]).filter(h=>h.act==='挂载知识点'&&h.t.slice(0,10)>=since).length,0);
  const nTopic=S.topics.filter(t=>t.kpId).length;
  const nExp=S.contents.filter(c=>(c.kps||[]).length&&(expState(c)==='已过期'||expState(c)==='即将到期')).length;
  const chg='<div class="card"><h3>近 30 天变化 <span class="hint">能由操作记录算出来的部分;完整趋势(缺口比上月多还是少)需要每日快照,演示未做</span></h3><div class="grid g4"><div class="stat"><div class="l">新增知识点</div><div class="n">'+nNew+'</div></div><div class="stat"><div class="l">新增挂载</div><div class="n">'+nMount+'</div></div><div class="stat"><div class="l">由薄弱点生成的课题</div><div class="n">'+nTopic+'</div></div><div class="stat kp-click" data-act="kpJump" data-fk="lv" data-fv="只看待补" style="cursor:pointer"><div class="l">挂载内容快到期 / 已过期</div><div class="n" style="color:'+(nExp?'#a15c00':'')+'">'+nExp+'</div></div></div></div>';
  /* 整体问题清单 */
  const noOwner=S.kps.filter(k=>!k.owner).length,noTag=S.kps.filter(k=>k.type==='事实型'&&!(k.tags||[]).length).length,noExpl=hs.filter(h=>h.cells.exp.s!=='ok').length;
  const todo='<div class="card"><h3>现在最该处理的 <span class="hint">每条点进去就是对应的列表</span></h3>'
   +[[noOwner,'个知识点没有负责人(不能启用)','data-act="kpJump" data-fk="owner" data-fv="(无)"'],[noExpl,'个启用的知识点没有可用讲解','data-act="kpJump" data-fk="lv" data-fv="只看有缺口"'],[st.un,'条内容还没挂知识点','data-act="kpJump" data-tab="未挂载内容"'],[S.kpCand.filter(x=>x.st==='待确认').length,'个候选知识点待确认','data-act="kpJump" data-tab="待确认候选"'],[noTag,'个产品知识没挂标签','data-act="kpJump" data-fk="tag" data-fv="__none"'],[kpWeakList().length,'个知识点学员集中薄弱','data-act="kpJump" data-tab="完备度看板"']].filter(x=>x[0]).map(x=>'<div class="kp-click" '+x[2]+' style="padding:7px 0;border-top:1px solid #f2f3f5;cursor:pointer"><b style="color:var(--pri)">'+x[0]+'</b> '+x[1]+' <span class="link">去处理 ›</span></div>').join('')+'</div>';
  return srcBar('这页回答"知识点整体怎么样"：覆盖到哪、缺口在哪个标签 / 车型 / 谁手里、学员侧哪里弱。所有数字和色块都能点，带着筛选条件跳到知识点库。')
   +'<div class="grid g4" style="margin-bottom:16px">'
   +num('讲解覆盖率',cover+'%','启用的点里有可用讲解的占比','data-act="kpJump" data-fk="lv" data-fv="只看有缺口"')
   +num('完备点占比',okp+'%','4 个点全绿的占比','data-act="kpJump" data-fk="lv" data-fv="只看完备"')
   +num('有缺口的点',st.err,'缺负责人 / 没有可用讲解','data-act="kpJump" data-fk="lv" data-fv="只看有缺口"',st.err?'#f3b5b8':'')
   +num('未挂载的内容',st.un,'进不了完备度检查','data-act="kpJump" data-tab="未挂载内容"')+'</div>'
   +todo+tree+gapCard+'<div class="grid g2">'+dist('按车型',cars,'car',k=>k.car)+dist('按负责人',owners,'owner',k=>k.owner||'(无)')+'</div>'+chg+kpWeakCard()}
A.kpNewTag=el=>{const t=ptagOf(el.dataset.id);KF={id:null,name:'',type:'事实型',car:'通用车型',tags:[t.id],dim:'场景化讲车',syn:'',owner:kpDefOwner()};UI.page='kpform';render()};
function kpStats(){
  const act=S.kps.filter(k=>k.st==='启用');const hs=act.map(k=>kpHealth(k));
  const un=S.contents.filter(c=>visC(c)&&!(c.kps||[]).length&&c.st!=='已归档').length;
  return {act:act.length,ok:hs.filter(h=>h.level==='ok').length,warn:hs.filter(h=>h.level==='warn').length,err:hs.filter(h=>h.level==='err').length,off:S.kps.filter(k=>k.st==='停用').length,un}}
function kpTagSel(f){return '<div class="fi2"><label>标签（含子标签）</label><select data-wc="kpset" data-k="tag"><option value="">全部</option><option value="__none" '+(f.tag==='__none'?'selected':'')+'>未挂标签</option>'+PTAGS.map(t=>'<option value="'+t.id+'" '+(f.tag===t.id?'selected':'')+'>'+'　'.repeat(t.lv-1)+esc(t.name)+'</option>').join('')+'</select></div>'}
function kpBoard(){
  const f=kpFx();const st=kpStats();const T=kp=>kp;
  const cars=[...new Set(S.kps.map(k=>k.car))];
  const rows=S.kps.filter(k=>(!f.tag||(f.tag==='__none'?(k.type==='事实型'&&!(k.tags||[]).length):(k.tags||[]).some(t=>ptagDesc(f.tag).includes(t))))&&(!f.car||k.car===f.car)&&(!f.type||k.type===f.type)&&(!f.dim||k.dim===f.dim)&&(!f.owner||(f.owner==='(无)'?!k.owner:k.owner===f.owner))&&(!f.q||k.name.includes(f.q)||(k.syn||[]).some(w=>w.includes(f.q)))).map(k=>({k,h:kpHealth(k)}))
    .filter(x=>!f.lv||(f.lv==='只看有缺口'?x.h.level==='err':f.lv==='只看待补'?x.h.level!=='ok':x.h.level==='ok'));
  const so=(k,l,o)=>'<div class="fi2"><label>'+l+'</label><select data-wc="kpset" data-k="'+k+'"><option value="">全部</option>'+o.map(x=>'<option '+(f[k]===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div>';
  const fil='<div class="card" style="padding:14px 18px"><div class="filg"><div class="fi2"><label>知识点 / 同义词</label><input data-wc="kpq" value="'+esc(f.q||'')+'" placeholder="如:储物、外放电"></div>'+kpTagSel(f)+so('car','车型',cars)+so('type','类型',KP_TYPES)+so('dim','能力维度',KP_DIMS)+so('owner','负责人',kpOwners().concat(['(无)']))+so('lv','完备度',['只看有缺口','只看待补','只看完备'])+'</div></div>';
  const pend=S.kps.filter(k=>k.st==='停用').length;
  const mini=(l,v,h,c)=>'<div class="stat" style="'+(c?'border-color:'+c:'')+'"><div class="l">'+l+'</div><div class="n">'+v+'</div><div class="hint">'+h+'</div></div>';
  return srcBar('每个知识点一行,4 个点依次是:<b>负责人 · 主讲解 · 考核规格 · 时效</b>。绿 = 满足,黄 = 提醒,红 = 缺口,灰 = 无法判断(鼠标放上去看原因)。「讲解」要求至少 1 条<b>已定稿且已上架</b>的话术或课程;测评题数 = 本系统题库已定稿的题 + 演练、清河考试登记的题数。门槛在「规则」里改。')
   +'<div class="grid g4" style="margin-bottom:16px">'+mini('启用的知识点',st.act,'停用 '+st.off+' 个(没有负责人)')+mini('有缺口(红)',st.err,'缺负责人 / 没有可用讲解',st.err?'#f3b5b8':'')+mini('待补(黄)',st.warn,'缺题 / 缺演练 / 内容快到期')+mini('未挂载的内容',st.un,'还没挂到任何知识点','')+'</div>'
   +kpWeakCard()+fil+(rows.length?'<div class="tw"><table class="t nw stk"><tr><th>知识点</th><th>标签</th><th>车型</th><th>类型</th><th>能力维度</th><th>负责人</th><th>讲解 / 题 / 演练</th><th>完备度</th><th>弱点人数</th><th>被项目引用</th><th>操作</th></tr>'
   +rows.map(x=>{const k=x.k,m=kpMounted(k);return '<tr style="'+(k.st==='停用'?'opacity:.6':'')+'"><td style="white-space:normal;min-width:170px"><a class="link" data-act="kpOpen" data-id="'+k.id+'">'+esc(k.name)+'</a>'+(k.st==='停用'?' <span class="tag">停用</span>':'')+'<div class="hint">'+k.id+'</div></td><td style="white-space:normal;min-width:140px">'+(kpTagTxt(k).map(p=>'<span class="tag" style="margin:0 4px 4px 0">'+esc(p.replace(/^[^_]+_/,''))+'</span>').join('')||'<span class="hint">—</span>')+'</td><td>'+esc(k.car)+'</td><td>'+k.type+'</td><td>'+esc(k.dim)+'</td><td>'+(k.owner?esc(k.owner):'<span class="tag err">无</span>')+'</td><td>'+m.length+' / '+kpQn(k)+' / '+(k.ext||[]).filter(e=>/演练/.test(e.t)).length+'</td><td><span class="kp-dots">'+kpDots(x.h)+'</span> '+kpLv(x.h.level)+'</td><td>'+kpWeakTxt(k)+'</td><td>'+kpUsedBy(k)+' 个</td><td><a class="link" data-act="kpOpen" data-id="'+k.id+'">查看</a></td></tr>'}).join('')+'</table></div>'
   :cta('没有符合条件的知识点','调整上面的筛选条件。','<button class="btn" data-act="kpFclr">清除筛选</button>'))}
A.kpset=el=>{const f=kpFx();if(el.value)f[el.dataset.k]=el.value;else delete f[el.dataset.k];render()};
A.kpq=el=>{const f=kpFx();f.q=el.value.trim();render()};
A.kpFclr=()=>{UI.sel.kpf={};render()};
function kpUnmounted(){
  const rows=S.contents.filter(c=>visC(c)&&!(c.kps||[]).length&&c.st!=='已归档');
  return srcBar('这些内容还没挂到任何知识点,所以进不了完备度检查,诊断出短板时也推荐不到。点「挂载」会按标题、关键词、车型给出最多 3 个推荐,点一下确认即可;也可以一键采纳全部推荐。')
   +'<div class="card"><h3>未挂载的内容 <span class="hint">共 '+rows.length+' 条</span> <button class="btn sm" data-act="kpAcceptAll" style="margin-left:10px">采纳全部首选推荐</button></h3>'+(rows.length?'<table class="t"><tr><th>ID</th><th>标题</th><th>性质</th><th>车型</th><th>状态</th><th>系统推荐(点击挂载)</th><th></th></tr>'+rows.map(c=>{const r=recKps(c);return '<tr><td>'+c.id+'</td><td style="white-space:normal;min-width:200px"><a class="link" data-act="cView" data-id="'+c.id+'">'+esc(c.title)+'</a></td><td>'+kindTag(c.kind)+'</td><td>'+esc(c.car||'-')+'</td><td>'+(typeof cchipRv==='function'?cchipRv(c):cchip(c.st))+'</td><td>'+(r.length?r.map(k=>'<span class="tag blue" style="cursor:pointer;margin:0 6px 4px 0;padding:3px 8px" data-act="kpMount" data-id="'+c.id+'" data-k="'+k.id+'">+ '+esc(kpLabel(k))+'</span>').join(''):'<span class="hint">没有合适的,先新增知识点</span>')+'</td><td><a class="link" data-act="cView" data-id="'+c.id+'">打开</a></td></tr>'}).join('')+'</table>':'<div class="chk ok"><b>✓</b><span>所有内容都已挂载到知识点</span></div>')+'</div>'}
A.kpMount=el=>{const c=content(el.dataset.id);c.kps=c.kps||[];c.kpRole=c.kpRole||{};if(!c.kps.includes(el.dataset.k)){c.kps.push(el.dataset.k);c.kpRole[el.dataset.k]=c.mainKp?'提及':'主讲解';if(!c.mainKp)c.mainKp=el.dataset.k}chist(c,'挂载知识点',kpLabel(kp(el.dataset.k)));toast('已挂载到「'+kp(el.dataset.k).name+'」','ok');render()};
A.kpAcceptAll=()=>{let n=0;S.contents.filter(c=>visC(c)&&!(c.kps||[]).length&&c.st!=='已归档').forEach(c=>{const r=recKps(c);if(r.length){c.kps=[r[0].id];chist(c,'挂载知识点','采纳系统推荐:'+kpLabel(r[0]));n++}});toast(n?'已采纳 '+n+' 条首选推荐':'没有可采纳的推荐',n?'ok':'err');render()};
function kpCands(){
  const candSel=UI.sel.candSel||(UI.sel.candSel=[]);
  const from=UI.sel.kpCandFrom||'';const rows=from?S.kpCand.filter(x=>String(x.from||'').includes(from)):S.kpCand;
  return srcBar('候选知识点由系统从<b>汽车语料 badcase、一线点踩、课题池、课程导入</b>里发现:客户反复在问、但还没有对应的知识点。运营只做三件事:确认新增、并入已有知识点、忽略。从课程导入的候选确认后会回挂到那节课程。')
   +'<div class="card"><h3>候选知识点 <span class="hint">'+esc(from||'AI 提取,人确认;同义词去重沿用语料标签治理的做法(相似度 + 人工确认)')+'</span>'+(from?' <a class="link" data-act="kpCandClearFrom">看全部候选</a>':'')+'</h3>'+(rows.length?'<div class="fil" style="margin-bottom:8px"><label style="display:flex;align-items:center;gap:6px"><input type="checkbox" data-act="candAll" '+(rows.filter(x=>x.st==='待确认').every(x=>candSel.includes(x.id))&&rows.filter(x=>x.st==='待确认').length?'checked':'')+'> 全选待确认</label><span style="flex:1"></span>'+(candSel.length?'<b>已选 '+candSel.length+' 个</b><button class="btn sm pri" data-act="candBulkOk">批量确认新增</button><button class="btn sm" data-act="candBulkIgnore">批量忽略</button>':'<span class="hint">勾选后可批量确认 / 忽略</span>')+'</div>'
   +'<table class="t"><tr><th style="width:30px"></th><th>候选</th><th>类型 / 车型</th><th>来源</th><th>为什么要加</th><th>状态</th><th>操作</th></tr>'+rows.map(x=>'<tr><td>'+(x.st==='待确认'?'<input type="checkbox" data-act="candSel" data-id="'+x.id+'" '+(candSel.includes(x.id)?'checked':'')+'>':'')+'</td><td><b>'+esc(x.name)+'</b></td><td>'+(typeof kpTypeText==='function'?kpTypeText(x):x.type)+' · '+esc(x.car)+'</td><td class="hint" style="white-space:normal">'+esc(x.from)+'</td><td style="white-space:normal;min-width:220px">'+esc(x.why)+(x.sug.length?'<div class="hint">相近的已有知识点:'+x.sug.map(esc).join('、')+'(可能是同义,建议先并入)</div>':'')+'</td><td>'+(x.st==='评审中'?'<span class="tag blue">评审中</span>'+(typeof rvChip==='function'&&rvActive('kp',x.id)?'<div style="margin-top:4px">'+rvChip('kp',x.id)+'</div><div class="hint">期限 '+rvActive('kp',x.id).due+'</div>':''):x.st==='待确认'?'<span class="tag warn">待确认</span>'+(x.rvPass?' <span class="tag ok">评审已通过</span>':'')+(typeof rvChip==='function'&&!x.rvPass?(function(){const c=rvChip('kp',x.id);return c?'<div style="margin-top:4px">'+c+'</div>':''})():''):'<span class="tag '+(x.st==='已新增'?'ok':'')+'">'+x.st+'</span>')+'</td><td>'+(x.st==='待确认'?'<button class="btn sm pri" data-act="kpCandOk" data-id="'+x.id+'">确认新增</button> '+(x.rvPass?'':'<button class="btn sm" data-act="rvStart" data-k="kp" data-id="'+x.id+'">发起评审</button> ')+'<button class="btn sm" data-act="kpCandMerge" data-id="'+x.id+'" '+(x.sug.length?'':'disabled')+'>并入已有</button> <button class="btn sm" data-act="kpCandNo" data-id="'+x.id+'">忽略</button>':'<span class="hint">—</span>')+'</td></tr>').join('')+'</table>':'<div class="hint">暂无候选</div>')+'</div>'}
A.kpCandClearFrom=()=>{UI.sel.kpCandFrom='';render()};
A.kpCandOk=el=>{const x=S.kpCand.find(c=>c.id===el.dataset.id);if(x&&x.st==='评审中')return toast('这个候选正在评审灰度,评审通过后才能确认新增','err');const id=aiNextKpId();S.kps.push({id,name:x.name,type:x.type,tags:[],dim:x.type==='事实型'?'场景化讲车':'探需',car:x.car,syn:[],owner:null,st:'停用',ext:[],created:today,hist:[{t:today,who:meShort(),act:'由候选确认新增',note:x.from}]});x.st='已新增';x.newKpId=id;if(x.contentId){const c=content(x.contentId);if(c){c.kps=c.kps||[];c.kpRole=c.kpRole||{};if(!c.kps.includes(id))c.kps.push(id);if(!c.mainKp){c.mainKp=id;c.kpRole[id]='主讲解'}else c.kpRole[id]=c.kpRole[id]||'提及';chist(c,'确认课程候选知识点',x.name)}}toast('已新增「'+x.name+'」。还没有负责人,先停用状态;指定负责人后才能启用'+(x.contentId?'；已回挂到导入课程':''),'ok');UI.kid=id;UI.page='kp';render()};
A.kpCandMerge=el=>{const x=S.kpCand.find(c=>c.id===el.dataset.id);if(x&&x.st==='评审中')return toast('这个候选正在评审灰度,请先处理评审','err');const k=(typeof kpCandSimilar==='function'?kpCandSimilar(x):null)||S.kps.find(k=>k.name===x.sug[0]);if(k){k.syn=(k.syn||[]).concat([x.name]);x.st='已并入「'+k.name+'」';kpHist(k,'并入候选',x.name);toast('已并入「'+k.name+'」,并加为它的同义词','ok')}else toast('没有找到相近的已有知识点，请用「补全并新增」或忽略','err');render()};
A.kpCandNo=el=>{const x=S.kpCand.find(c=>c.id===el.dataset.id);if(x.st==='评审中')return toast('这个候选正在评审灰度,请先在评审里撤回','err');x.st='已忽略';render()};

/* ---- 脱离清河:登记里来源是清河大学的资源,按知识点列出;有自有题/演练的点可「切换」 ---- */
function kpQh(){
  const ks=S.kps.filter(kpUsesQH);const own=k=>kpOwnQn(k)>=S.cfg.kpQ;const left=ks.filter(k=>!own(k));
  const prog=ks.length?Math.round((ks.length-left.length)/ks.length*100):100;
  return srcBar('清河大学目前承担课程、作业、考试、报名。按"现在不满足的用清河兜底,后续逐步独立"的思路:凡是只靠清河的知识点,自动汇成这份<b>待替换清单</b>。自有题(本系统题库已定稿题 + 情景演练问答)达到 '+S.cfg.kpQ+' 道,即视为可以脱离。证书已决定过渡到资质,不在本清单。')
   +'<div class="grid g3" style="margin-bottom:16px"><div class="stat"><div class="l">仍登记清河资源的知识点</div><div class="n">'+ks.length+'</div></div><div class="stat"><div class="l">已有自有题可替换</div><div class="n">'+(ks.length-left.length)+'</div></div><div class="stat"><div class="l">脱离进度</div><div class="n">'+prog+'%</div><div class="bar" style="margin-top:6px"><i class="ok" style="width:'+prog+'%"></i></div></div></div>'
   +'<div class="card"><h3>待替换清单</h3><table class="t"><tr><th>知识点</th><th>清河资源</th><th>清河题数</th><th>自有题数</th><th>状态</th><th>操作</th></tr>'+(ks.length?ks.map(k=>{const q=(k.ext||[]).filter(e=>e.src==='清河大学');const qn=q.reduce((a,e)=>a+e.n,0);return '<tr><td><a class="link" data-act="kpOpen" data-id="'+k.id+'">'+esc(k.name)+'</a><div class="hint">'+esc(k.car)+' · 负责人 '+esc(k.owner||'无')+'</div></td><td>'+q.map(e=>esc(e.name)).join('、')+'</td><td>'+qn+'</td><td>'+kpOwnQn(k)+'</td><td>'+(own(k)?'<span class="tag ok">可替换</span>':'<span class="tag warn">只靠清河</span>')+'</td><td>'+(own(k)?'<button class="btn sm pri" data-act="kpQhOff" data-id="'+k.id+'">切到自有题</button>':'<a class="link" data-act="kpOpen" data-id="'+k.id+'">去补题</a>')+'</td></tr>'}).join(''):'<tr><td colspan="6"><div class="chk ok"><b>✓</b><span>所有知识点都不再依赖清河</span></div></td></tr>')+'</table><div class="hint" style="margin-top:8px">「切到自有题」= 把清河资源标为"只读保留历史成绩"。新的练习 / 考试只用自有题,清河里已下发的任务照旧跑完。</div></div>'}
A.kpQhOff=el=>{const k=kp(el.dataset.id);k.ext.filter(e=>e.src==='清河大学').forEach(e=>{e.src='清河大学(只读)';e.ro=1});kpHist(k,'切到自有题','清河资源转只读保留历史成绩');toast('「'+k.name+'」已切到自有题;清河成绩只读保留','ok');render()};
const kpHist=(k,act,note)=>k.hist.unshift({t:today+' '+new Date().toTimeString().slice(0,5),who:meShort(),act,note:note||''});

function kpRules(){
  const car=[...new Set(S.kps.map(k=>k.car))].filter(x=>x!=='通用车型');
  const T=(h,r)=>'<table class="t"><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+r.map(x=>'<tr>'+x.map(y=>'<td style="white-space:normal">'+y+'</td>').join('')+'</tr>').join('')+'</table>';
  return srcBar('这页是给运营看的"怎么用":知识点要填什么、怎么算好、新车型怎么起知识点。门槛数值可在本页改,改了完备度立刻变化。(原在知识点页签里,现统一放配置中心)')
   +'<div class="card"><h3>知识点怎么管：平铺 + 引用标签</h3>'+T(['字段','谁填 / 怎么来','用来干什么'],[
    ['名称(必填)','运营。粒度:能单独讲一次、单独出一道题','—'],
    ['车型(必填)','运营选。同一卖点在不同车型上话术不同,拆成不同的点','挂载推荐加分、新车型复制、编辑页预过滤'],
    ['类型(必填)','运营选:产品知识(记没记住)/ 销售动作(练没练到位)','决定怎么测评'],
    ['标签(选填,可多个)','引用「标签树」；标签可在「标签管理」自主维护，可以是车上部位、政策口径、卖点或场景。运营只选，不手填路径','按标签筛选、总览矩阵、挂载推荐'],
    ['能力项','产品知识默认「场景化讲车」，销售动作默认「探需」；与岗位标准共用 4 个能力项','岗位标准、诊断、效果归因'],
    ['负责人','默认创建人,可改。没有负责人不能启用','治理'],
    ['同义词','选填;语料里客户的说法也可加进来','挂载推荐、搜索']])
   +'<div class="hint" style="margin-top:8px;line-height:1.8"><b>为什么用标签</b>：同一个卖点可以同时属于「能源」「露营」「政策」等不同分类，标签支持多选，比单一目录更灵活。标签树由业务自己维护，改名不会让已挂的知识点失效。<br><b>标签和知识点的关系</b>：标签回答“它属于哪一类”，知识点回答“具体要讲什么”。标签可以比知识点粗，不要求一一对应。</div></div>'
   +'<div class="card"><h3>完备度的 5 个点</h3>'+T(['点','满足条件','不满足'],[['负责人','指定了一个具体的人','红:没有负责人,不能启用(自动停用)'],['讲解','至少 1 条「已定稿且已上架且未过期」的话术或课程','红:没挂载 / 没定稿 / 没上架'],['测评题','本系统题库已定稿题 + 演练问答 + 清河考试的题数合计 ≥ <input type="number" id="kp_q" value="'+S.cfg.kpQ+'" style="width:60px"> 道','黄'],['演练','至少 1 个情景演练(话术演练 / 角色演练)','黄'],['新鲜度','挂载内容无过期 / 即将到期 / 待处理一线反馈 / 点踩偏高','黄']])+'<div style="margin-top:10px"><button class="btn pri" data-act="kpCfg">保存门槛</button></div></div>'
   +'<div class="card"><h3>运营怎么用(4 个动作)</h3><div style="line-height:2"><b>① 看全貌</b>:「总览」看覆盖率、哪款车 / 哪个标签 / 谁手里缺口大，点进去就是列表。<br><b>② 看缺口</b>：在「知识点库」左侧选标签，右侧按车型、负责人、完备度筛。<br><b>③ 清未挂载</b>:到「内容中心」筛「知识点 = 未挂载」,点内容详情顶部链路条里的「未挂载 · 去挂」,系统给推荐,点一下确认。新增内容时表单里也能选。<br><b>④ 处理候选</b>:「候选」是系统从语料、反馈、课题池里发现的缺口,确认 / 并入 / 忽略;也会出现在「工作台」待办里。</div></div>'
   +'<div class="card"><h3>新车型怎么起知识点</h3><div class="hint" style="line-height:1.9;margin-bottom:8px">目前在售 10 多个车型。新车型上市时「一键复制」已有车型的卖点模板(含标签):复制出的知识点都是<b>停用 + 无讲解</b>,运营逐个补内容、指定负责人后再启用,不用重搭。</div><div style="display:flex;gap:8px;align-items:center"><select id="kp_cp_from">'+car.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select> → <input type="text" id="kp_cp_to" placeholder="新车型名称,如 YU7 Max" style="width:180px"><button class="btn" data-act="kpCopy">复制卖点模板</button></div></div>'}
A.kpCfg=()=>{const v=+$('#kp_q').value;if(!(v>=1&&v<=50))return toast('请填 1–50','err');S.cfg.kpQ=v;toast('已保存:测评题门槛 '+v+' 道','ok');render()};
A.kpCopy=()=>{const from=$('#kp_cp_from').value,to=($('#kp_cp_to').value||'').trim();if(!to)return toast('请填写新车型名称','err');if(S.kps.some(k=>k.car===to))return toast('这个车型已经有知识点了','err');
  const src=S.kps.filter(k=>k.car===from&&k.type==='事实型');let n=Math.max(...S.kps.map(k=>+k.id.slice(1)));
  src.forEach(k=>S.kps.push({id:'K'+(++n),name:k.name,type:k.type,tags:(k.tags||[]).slice(),dim:k.dim,car:to,syn:(k.syn||[]).slice(),owner:null,st:'停用',ext:[],created:today,hist:[{t:today,who:meShort(),act:'复制自 '+k.id,note:'新车型卖点模板,待补内容和负责人'}]}));
  if(!S.cfg.tax.car.includes(to))S.cfg.tax.car.push(to);toast('已复制 '+src.length+' 个卖点知识点到「'+to+'」,都是停用状态,补内容并指定负责人后启用','ok');UI.page='catalog';UI.tab.catalog='看板';UI.sel.kpf={car:to};render()};
/* ================= 知识点详情 ================= */
function pgKp(){
  const k=kp(UI.kid);if(!k)return crumb('<a data-act="kpBackLib">知识点库</a>')+uxError({title:'找不到这个知识点',desc:'它可能已被删除，或当前身份没有查看权限。',act:'kpBackLib',label:'返回知识点库'});
  const h=kpHealth(k);const m=kpMounted(k);const lst=(UI.kpOrder&&UI.kpOrder.includes(k.id)?UI.kpOrder.map(id=>kp(id)).filter(Boolean):S.kps);const ix=lst.indexOf(k);
  const cellT=KP_CELLS.map(x=>{const c=h.cells[x[0]];return '<div class="kp-cell s-'+c.s+'"><i></i><div><b>'+x[1]+'</b><div class="hint">'+esc(c.t)+'</div></div></div>'}).join('');
  const ext=(k.ext||[]);
  const dimBox=(typeof kpDimsHtml==='function'?kpDimsHtml(k):'');
  const sideInfo=(dimBox?'<div class="card sd"><h3>基本信息</h3>'+dimBox+'<div class="kv-line"><span>同义词</span><b style="font-weight:400;text-align:right">'+((k.syn||[]).map(w=>'<span class="tag" style="margin:0 0 4px 4px">'+esc(w)+'</span>').join('')||'—')+'</b></div></div>':'')+(typeof kpRelHtml==='function'?kpRelHtml(k):'')
   +'<div class="card sd"><h3>管理</h3><dl class="kv sm"><dt>负责人</dt><dd>'+(k.owner?esc(k.owner):'<span class="tag err">无</span>')+'</dd><dt>状态</dt><dd>'+(k.st==='启用'?'<span class="tag ok">启用</span>':'<span class="tag">停用</span>')+'</dd><dt>创建</dt><dd>'+esc(k.created)+'</dd><dt>被项目引用</dt><dd>'+kpUsedBy(k)+' 个学习项目</dd></dl>'
   +'<div style="margin-top:10px"><select data-wc="kpOwner"><option value="">指定负责人…</option>'+kpOwners().map(x=>'<option '+(k.owner===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select> <button class="btn sm" data-act="kpToggle">'+(k.st==='启用'?'停用':'启用')+'</button> <button class="btn sm" data-act="kpEdit">编辑</button></div></div>'
   +'<div class="card sd"><h3>变更记录</h3>'+((k.hist||[]).length?k.hist.slice(0,6).map(x=>'<div style="padding:3px 0;font-size:12.5px"><span class="hint">'+esc(x.t)+'</span> '+esc(x.who)+' '+esc(x.act)+(x.note?'<span class="hint"> · '+esc(x.note)+'</span>':'')+'</div>').join(''):'<div class="hint">无</div>')+'</div>';
  const rvBox=typeof rvKpBox==='function'?rvKpBox(k):'';
  const assess=kpV12Assess(k),needQ=assess.anchorQ||0,needD=['卖点','技能','流程'].includes(kpV12Type(k))?(assess.anchorDrill||0):0;
  const main=rvBox+'<div class="card"><h3>这个点能上课了吗 '+kpLv(h.level)+'</h3>'+kpReadyLine(k,h)+'<div class="hint" style="margin-bottom:8px">核心资源要求：1 条核心讲解、'+needQ+' 道核心测评题'+(needD?'、'+needD+' 场过关情景演练':'；此类型不强制演练')+'。只有已定稿的核心资源计入。</div><div class="kp-cells">'+cellT+'</div>'+kpFix(k,h)+'</div>'
   +'<div class="card"><h3>核心讲解 <span class="hint">行内改核心讲解或补充；编辑正文会再回到这个知识点</span> <button class="btn sm" data-act="kpMountDrawer" style="margin-left:8px">添加已有内容</button> <button class="btn sm" data-act="kpContentNew">新增内容</button></h3>'+(m.length?'<div class="tw"><table class="t stk"><tr><th>ID</th><th>标题</th><th>用途</th><th>性质</th><th>状态</th><th>上架</th><th>有效期</th><th>点赞 / 点踩</th><th>操作</th></tr>'+m.map(c=>'<tr><td>'+c.id+'</td><td style="white-space:normal;min-width:150px;max-width:240px"><a class="link" data-act="cView" data-id="'+c.id+'">'+esc(c.title)+'</a></td><td>'+(function(){const main=kpRoleOf(c,k.id)==='主讲解';const ph=main&&typeof kpIsPlaceholder==='function'&&kpIsPlaceholder(c);return '<span class="tag '+(ph?'warn':main?'pri':'')+'">'+(ph?'合成占位':main?'核心讲解':'补充材料')+'</span>'})()+'</td><td>'+kindTag(c.kind)+'</td><td>'+(typeof cchipRv==='function'?cchipRv(c):cchip(c.st))+'</td><td>'+pubchip(pubOf(c))+'</td><td>'+(c.expire||'长期')+'</td><td>'+c.up+' / '+c.down+'</td><td style="white-space:nowrap"><a class="link" data-act="kpLecRole" data-id="'+c.id+'">'+(kpRoleOf(c,k.id)==='主讲解'?'改为补充':'设为核心讲解')+'</a> <a class="link" data-act="cEdit" data-id="'+c.id+'">编辑正文</a><br><a class="link err" data-act="kpUnmount" data-id="'+c.id+'">解除关联</a></td></tr>').join('')+'</table></div>':'<div class="hint">还没有内容挂在这个知识点上。去「内容中心」筛出「未挂载」的内容挂上来，或新建一条。</div>')+'</div>'
   +'<div class="card"><h3>核心测评题 <span class="hint">已定稿核心 '+kpV12AnchorQn(k)+' / '+needQ+' 道 · 巩固练习 '+kpV12PracticeQn(k)+' 道</span> <button class="btn sm" data-act="kpQuizExisting" style="margin-left:8px">添加已有题目</button> <button class="btn sm" data-act="kpQuizDrawer">新增测评题</button> <a class="link" data-act="qViewFor" style="font-size:12px;margin-left:6px">看全部 ›</a></h3><div class="hint" style="margin-bottom:8px">用途在这一行改。编辑正文会再回到这个知识点。改挂已有题会离开原来的知识点，不会复制。</div>'+(qsOf(k.id).length?'<div class="tw"><table class="t stk"><tr><th>题干</th><th>用途</th><th>题型</th><th>状态</th><th>作答 / 正确率</th><th>操作</th></tr>'+qsOf(k.id).map(q=>'<tr><td style="white-space:normal"><a class="link" data-act="qOpen" data-id="'+q.id+'">'+esc(q.stem)+'</a></td><td><span class="tag '+(q.role==='锚题'?'pri':'')+'">'+(q.role==='锚题'?'核心测评':'巩固练习')+'</span></td><td>'+q.type+'</td><td><span class="tag '+(q.st==='已定稿'?'ok':q.st==='草稿'?'blue':'')+'">'+q.st+'</span></td><td>'+(q.stat.n?q.stat.n+' 次 / '+qAcc(q)+'%':'<span class="hint">未作答</span>')+'</td><td style="white-space:nowrap"><a class="link" data-act="kpQRole" data-id="'+q.id+'">'+(q.role==='锚题'?'改为巩固练习':'设为核心测评')+'</a> <a class="link" data-act="qOpen" data-id="'+q.id+'">编辑正文</a> <a class="link err" data-act="kpQUnlink" data-id="'+q.id+'">解除关联</a></td></tr>').join('')+'</table></div>':'<div class="hint">这个知识点还没有题。</div>')+'</div>'
   +'<div class="card"><h3>过关情景演练 <span class="hint">已定稿过关 '+kpV12AnchorDrillN(k)+' / '+needD+' 场 · 全部 '+drsOf(k.id).length+' 场</span> <button class="btn sm" data-act="kpDrillExisting" style="margin-left:8px">添加已有演练</button> <button class="btn sm" data-act="kpDrillDrawer">新增情景演练</button> <a class="link" data-act="drViewFor" style="font-size:12px;margin-left:6px">看全部 ›</a></h3><div class="hint" style="margin-bottom:8px">用途在这一行改。场景属于演练，不单独维护“核心场景”。编辑正文会再回到这个知识点。</div>'+(drsOf(k.id).length?'<div class="tw"><table class="t stk"><tr><th>名称</th><th>用途</th><th>场景</th><th>回合</th><th>状态</th><th>练习 / 平均分 / 通关率</th><th>操作</th></tr>'+drsOf(k.id).map(d=>'<tr><td style="white-space:normal"><a class="link" data-act="drOpen" data-id="'+d.id+'">'+esc(d.name)+'</a></td><td><span class="tag '+(d.role==='锚定演练'?'pri':'')+'">'+(d.role==='锚定演练'?'过关演练':'巩固演练')+'</span></td><td>'+d.scene+'</td><td>'+d.turns.length+'</td><td><span class="tag '+(d.st==='已定稿'?'ok':d.st==='草稿'?'blue':'')+'">'+d.st+'</span></td><td>'+(d.stat.n?d.stat.n+' 次 / '+drAvg(d)+' / '+drPassRate(d)+'%':'<span class="hint">未练习</span>')+'</td><td style="white-space:nowrap"><a class="link" data-act="kpDRole" data-id="'+d.id+'">'+(d.role==='锚定演练'?'改为巩固演练':'设为过关演练')+'</a> <a class="link" data-act="drOpen" data-id="'+d.id+'">编辑正文</a> <a class="link err" data-act="kpDUnlink" data-id="'+d.id+'">解除关联</a></td></tr>').join('')+'</table></div>':'<div class="hint">这个知识点还没有演练'+(k.type==='技能型'?'（销售动作最适合用演练来测）':'')+'。</div>')+'</div>'+kpMasteryCard(k)+'<div class="card"><h3>其他系统的测评 <span class="hint">不迁移，只登记在哪、有多少题；各系统以后回写</span></h3>'+(ext.length?'<table class="t"><tr><th>类型</th><th>名称</th><th>题数</th><th>来源系统</th><th></th></tr>'+ext.map((e,i)=>'<tr><td><span class="tag '+(/清河/.test(e.src)?'warn':'blue')+'">'+e.t+'</span></td><td>'+esc(e.name)+'</td><td>'+(e.n||'—')+'</td><td>'+esc(e.src)+(e.ro?' <span class="hint">历史只读</span>':'')+'</td><td><a class="link err" data-act="kpExtDel" data-i="'+i+'">移除</a></td></tr>').join('')+'</table>':'<div class="hint">没有登记测评和演练。</div>')
   +'<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center"><select id="kpx_t">'+KP_EXT_T.map(x=>'<option>'+x+'</option>').join('')+'</select><input type="text" id="kpx_n" placeholder="名称" style="width:160px"><input type="number" id="kpx_c" placeholder="题数" style="width:80px"><button class="btn sm" data-act="kpExtAdd">登记</button></div></div>';
  return crumb('<a data-act="kpBackLib">知识点库</a> / '+esc(k.name))
   +linkBar({type:'kp',k})+'<div class="cdh"><div class="cdh-l"><h2>'+esc(k.name)+'</h2><div class="ph-meta"><span class="hint">'+esc(k.code||k.id)+'</span>'+kpLv(h.level)+(k.st==='停用'?'<span class="tag">停用</span>':'')+(typeof rvChip==='function'?rvChip('kp',k.id):'')+'</div></div><div class="cdh-r"><div class="dnav"><button class="btn sm pri" data-act="kpEdit">编辑知识点</button> </div><div class="dnav"><button class="btn sm" data-act="kpNav" data-d="-1" '+(ix<=0?'disabled':'')+'>‹ 上一个</button><span class="hint">'+(ix+1)+' / '+lst.length+'</span><button class="btn sm" data-act="kpNav" data-d="1" '+(ix>=lst.length-1?'disabled':'')+'>下一个 ›</button></div></div></div>'
   +'<div class="dgrid"><div class="dmain">'+(typeof aiKpDetailAdvice==='function'?aiKpDetailAdvice(k):'')+main+'</div><div class="dside">'+sideInfo+'</div></div>'}
A.kpOpen=el=>{closeDlg();UI.kid=el.dataset.id;UI.page='kp';render();$('#main').scrollTop=0};
/* A.kpNav 见 y_kp_ux.js(按列表顺序翻页) */
A.drNewFor=()=>{UI.sel.df={kp:UI.kid};A.drNew()};
A.drViewFor=()=>{const k=kp(UI.kid);const L=drsOf(k.id);drawerOpen('情景演练 · '+k.name,(L.length?'<div class="tw"><table class="t"><tr><th>名称</th><th>回合</th><th>状态</th><th>练习 / 通关率</th></tr>'+L.map(d=>'<tr><td style="white-space:normal">'+esc(d.name)+'</td><td>'+d.turns.length+'</td><td>'+d.st+'</td><td>'+(d.stat.n?d.stat.n+' 次 / '+drPassRate(d)+'%':'未练习')+'</td></tr>').join('')+'</table></div>':'<div class="hint">这个点还没有演练。</div>'),'<button class="btn" data-act="drwClose">关闭</button>')};
A.qNewFor=()=>{UI.sel.qf={kp:UI.kid};A.qNew()};
A.qViewFor=()=>{const k=kp(UI.kid);const L=qsOf(k.id);drawerOpen('测评题 · '+k.name,(L.length?'<div class="tw"><table class="t"><tr><th>题干</th><th>题型</th><th>状态</th><th>作答 / 正确率</th></tr>'+L.map(q=>'<tr><td style="white-space:normal">'+esc(q.stem)+'</td><td>'+q.type+'</td><td>'+q.st+'</td><td>'+(q.stat.n?q.stat.n+' 次 / '+qAcc(q)+'%':'未作答')+'</td></tr>').join('')+'</table></div>':'<div class="hint">这个点还没有题。</div>'),'<button class="btn" data-act="drwClose">关闭</button>')};
A.kpGoMount=()=>{if(UI.page==='kp'&&kp(UI.kid)){return A.kpMountDrawer()}UI.sel.caf={kp:'未挂载'};UI.sel.cadv=false;UI.page='content';UI.tab.content='全部内容';render()};
A.kpContentNew=()=>{const k=kp(UI.kid);if(!k)return;A.cNew();if(UI.page!=='cedit')return;C.kps=[k.id];C.kpRole={[k.id]:'补充材料'};C.mainKp='';if(k.car&&k.car!=='通用车型')C.car=k.car;render()};
A.kpUnmount=el=>{const c=content(el.dataset.id);c.kps=(c.kps||[]).filter(x=>x!==UI.kid);chist(c,'取消挂载知识点',kp(UI.kid).name);toast('已取消挂载','ok');render()};
A.kpOwner=el=>{const k=kp(UI.kid);if(!el.value)return;k.owner=el.value;kpHist(k,'指定负责人',el.value);toast('已指定负责人:'+el.value,'ok');render()};
A.kpToggle=()=>{const k=kp(UI.kid);if(k.st==='停用'){if(!k.owner)return toast('没有负责人不能启用,请先指定负责人','err');k.st='启用';kpHist(k,'启用')}else{k.st='停用';kpHist(k,'停用')}toast('已'+k.st,'ok');render()};
A.kpExtAdd=()=>{const k=kp(UI.kid);const n=($('#kpx_n').value||'').trim(),t=$('#kpx_t').value,c=+$('#kpx_c').value||0;if(!n)return toast('请填写名称','err');k.ext.push({t,name:n,n:c,src:KP_EXT_SRC[t]});kpHist(k,'登记'+t,n+(c?'('+c+' 题)':''));render()};
A.kpExtDel=el=>{const k=kp(UI.kid);const e=k.ext.splice(+el.dataset.i,1)[0];kpHist(k,'移除登记',e.name);render()};
let KF=null;
const kpDefOwner=()=>UI.role.type==='boss'?'':UI.role.name;
const kpDefDim=t=>t==='事实型'?'场景化讲车':'探需';
A.kfset=el=>{KF[el.dataset.k]=el.value;if(el.dataset.k==='dim')KF.dimAuto=false;render()};
A.kfMore=()=>{KF.more=!KF.more;render()};
A.kfTagAdd=el=>{const v=el.value;if(!v)return;if(!KF.tags.includes(v))KF.tags.push(v);render()};
A.kfTagDel=el=>{KF.tags=KF.tags.filter(x=>x!==el.dataset.v);render()};
document.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.kf&&KF){KF[el.dataset.kf]=el.value;if(UI.sel.kfAdvice)UI.sel.kfAdvice.at=0}});
A.kfCancel=()=>{const id=KF&&KF.id;KF=null;UI.page=id?'kp':'catalog';if(id)UI.kid=id;render()};
/* ================= 零售通:自适应学习(诊断 → 提升清单 → 学 → 练 → 过关 → 间隔复测) =================
   演示版:作答由模拟数据代替;正式版题目取自知识点登记的演练问答 / 练习题,掌握度由答题和演练成绩算出 */
const KP_PASS=70;
const mst=(mid,kid)=>((S.mastery[mid]||{})[kid]);
function mstSet(mid,kid,o){(S.mastery[mid]||(S.mastery[mid]={}))[kid]=Object.assign(mst(mid,kid)||{},o)}
const kpPool=()=>S.kps.filter(k=>k.st==='启用'&&kpMounted(k).some(c=>usableC(c)&&isPub(c)));
const adaptTested=mid=>Object.keys(S.mastery[mid]||{}).filter(id=>kp(id));
/* v23:有画像时,排序权重 = 缺口 × 该知识点所在画像项的权重;没有画像(旧学员)退回 v22 的"缺口 × 被引用数" */
function adaptList(mid){
  const l=typeof lrnOf==='function'?lrnOf(mid):null;
  const pf=l&&S.profiles&&S.profiles.length?pfOf(l.tier):null;
  const wOf=k=>{if(!pf)return null;let w=0;pf.items.forEach(it=>{if(pfKps(it).some(x=>x.id===k.id))w=Math.max(w,it.weight)});return w};
  return adaptTested(mid).map(id=>({k:kp(id),m:mst(mid,id)})).filter(x=>x.k&&x.k.st==='启用').map(x=>{const pw=wOf(x.k);return Object.assign(x,{pw,w:pw==null?(100-x.m.v)*(1+Math.min(3,kpUsedBy(x.k)))/2:(100-x.m.v)*(0.4+pw/50)})}).sort((a,b)=>b.w-a.w)}
function rAdapt(){
  const mid=ME.mid;const L=adaptList(mid);const weak=L.filter(x=>x.m.v<KP_PASS),pass=L.filter(x=>x.m.v>=KP_PASS);const pool=kpPool();
  const avg=L.length?Math.round(L.reduce((a,x)=>a+x.m.v,0)/L.length):0;
  let b=rnav('我的提升清单',true);
  if(!L.length){
    const ids=kpDiagSet(mid);
    return b+'<div class="ad-hero"><b>先测一测,再逐项提升</b><p>每个知识点 2 题,答完马上告诉你对错和原因。测完列出你可以提升的点,逐项学、练、过关。</p>'+adDiagCarHtml()+'<div class="ad-n">本次覆盖 <b>'+ids.map(id=>qById(id).kp).filter((v,i,a)=>a.indexOf(v)===i).length+'</b> 个知识点 · <b>'+ids.length+'</b> 题 · 约 5 分钟</div><button class="rb" style="padding:9px 24px;font-size:14px" data-act="adDiag">开始诊断测</button><div class="hint" style="margin-top:8px;color:#999;font-size:11px">只抽当前车系和通用题，不会混入其他车系的专属题</div></div>'+'<div style="height:30px"></div>'}
  b+=rdyCard(mid);
  try{const mo=misOf(mid).filter(m=>m.status!=='closed').length;if(mo)b+='<div class="rx-card" style="cursor:pointer" data-act="rxGoMis"><div class="rx-card-h"><b>错题本</b><span class="rst2 err">'+mo+' 个未巩固</span></div><div class="rx-meta">看看错在哪、金牌话术怎么说</div></div>'}catch(e){}
  b+='<div class="ad-sum"><div><b>'+avg+'</b><small>平均掌握度</small></div><div><b style="color:#e5484d">'+weak.length+'</b><small>待提升</small></div><div><b style="color:#12a36b">'+pass.length+'</b><small>已过关</small></div></div>';
  const row=x=>{const k=x.k,v=x.m.v;const lc=kpMounted(k).filter(c=>usableC(c)&&isPub(c)&&expState(c)!=='已过期');const can=qsOf(k.id,'已定稿').length>0;const hasD=!!drPick(ME.mid,k.id);
    return '<div class="ad-r"><div class="ad-h"><b>'+esc(k.name)+'</b><span class="pill '+(v>=KP_PASS?'g':v>=50?'y':'r')+'">'+(v>=KP_PASS?'已过关':v>=50?'接近':'待提升')+'</span></div><div class="ad-b"><i style="width:'+v+'%;background:'+(v>=KP_PASS?'#12a36b':v>=50?'#e8830c':'#e5484d')+'"></i><u style="left:'+KP_PASS+'%"></u></div><div class="ad-m"><span'+((typeof kpMasteryRuleText==='function')?kpMasteryRuleText(ME.mid,k.id):'')+'>掌握度 '+v+' / 过关线 '+KP_PASS+'</span><span>'+(x.m.tries?'练过 '+x.m.tries+' 次':'未练习')+(x.m.next&&v>=KP_PASS?' · '+x.m.next+' 复测':'')+'</span></div>'+(typeof kpMasteryBadge==='function'?kpMasteryBadge(ME.mid,k.id):'')
      +'<div class="ad-a">'+(lc.length?'<button class="rb gh" data-act="adLearn" data-k="'+k.id+'">学一学('+lc.length+')</button>':'<span class="pill">暂无讲解</span>')+(hasD?'<button class="rb '+(v>=KP_PASS?'gh':'')+'" data-act="adDrill" data-k="'+k.id+'">'+(k.type==='技能型'?'去演练':'演练一下')+'</button>':'')+(can?'<button class="rb gh" data-act="adPractice" data-k="'+k.id+'">'+(v>=KP_PASS?'再做几题':'做几道题')+'</button>':'')+(!can&&!hasD?'<span class="pill">暂无练习</span>':'')+'</div></div>'};
  b+=(weak.length?'<div class="sh0"><div class="sh1"><b>可以提升的点</b><span>按影响排序</span></div></div><div style="background:#fff;padding:2px 14px 8px">'+weak.map(row).join('')+'</div>':'<div style="background:#fff;padding:24px 14px;text-align:center;color:#12a36b;font-size:13px">这一轮的知识点都过关了 🎉</div>')
   +(pass.length?'<div class="sh0"><div class="sh1"><b>已过关</b></div></div><div style="background:#fff;padding:2px 14px 8px">'+pass.map(row).join('')+'</div>':'')
   +'<div style="padding:14px">'+adDiagCarHtml()+'<button class="rb gh" style="width:100%;padding:9px" data-act="adDiag">重新诊断</button></div><div style="height:20px"></div>';
  return b}
function adDiagCarHtml(){
  const cur=typeof kpDiagTarget==='function'?kpDiagTarget():((typeof R!=='undefined'&&R&&R.diagCar)||'SU7');
  const series=typeof KP_SERIES_V12!=='undefined'?KP_SERIES_V12:['SU7','YU7','澎程 N70','澎程 N90'];
  return '<div class="ad-n">诊断车系<br>'+series.map(s=>'<button type="button" class="rb '+(cur===s?'':'gh')+'" data-act="adDiagCar" data-v="'+s+'" style="margin:3px;padding:4px 8px;font-size:12px">'+s+'</button>').join('')+'</div>';
}
A.adDiagCar=el=>{if(typeof R!=='undefined'&&R)R.diagCar=el.dataset.v;renderRN()};
A.adDiag=()=>{const ids=kpDiagSet(ME.mid);if(!ids.length)return toast('当前车系还没有可抽的诊断题','err');qzStart('diag','',ids)};
A.adLearn=el=>{const k=kp(el.dataset.k);const c=kpMounted(k).find(c=>usableC(c)&&isPub(c)&&expState(c)!=='已过期');if(!c)return;c.views=(c.views||0)+1;R.sheet={zone:c.id};R.fb=null;renderRN()};
A.adPractice=el=>{const k=kp(el.dataset.k);qzStart('practice',k.id,qPick(ME.mid,k.id,3,'practice').map(q=>q.id))};
function kpMasteryCard(k){
  const rs=Object.keys(S.mastery).map(mid=>({mid,m:(S.mastery[mid]||{})[k.id]})).filter(x=>x.m);if(!rs.length)return '';
  const avg=Math.round(rs.reduce((a,x)=>a+x.m.v,0)/rs.length),weak=rs.filter(x=>x.m.v<KP_PASS).length;
  return '<div class="card"><h3>学员掌握度 <span class="hint">来自零售通「提升清单」的诊断(演示数据)</span></h3><div class="grid g3"><div class="stat"><div class="l">已测人数</div><div class="n">'+rs.length+'</div></div><div class="stat"><div class="l">平均掌握度</div><div class="n">'+avg+'</div></div><div class="stat"><div class="l">未过关人数</div><div class="n" style="color:'+(weak?'#e5484d':'#12a36b')+'">'+weak+'</div></div></div><div class="hint" style="margin-top:8px">掌握度低且人数多的知识点,就是该补内容 / 开项目的地方。</div></div>'}
function kpSeedMastery(){
  /* 种子:8 位学员各做过若干题(由 hash 决定对错,约 55% 正确率),掌握度由这些作答按真实算法算出 */
  S.mastery={};S.ansLog=[];const ks=S.kps.filter(k=>k.st==='启用'&&qsOf(k.id,'已定稿').length);
  PEOPLE.slice(1,9).forEach(p=>{ks.slice().sort((a,b)=>hsh(p.mid+a.id)-hsh(p.mid+b.id)).slice(0,7).forEach(k=>{
    qsOf(k.id,'已定稿').slice(0,3).forEach((q,i)=>{const ok=hsh(p.mid+q.id+'a')%100<(k.id==='K4'||k.id==='K11'?30:62);S.ansLog.push({mid:p.mid,q:q.id,kp:k.id,ok,pick:[],t:addDays(today,-(i+2)),mode:'diag'});q.stat.n++;if(ok)q.stat.ok++});
    mRefresh(p.mid,k.id)})})}
/* ================= 联动:内容中心 ↔ 知识点 ↔ 零售通发布 ↔ 零售通 ================= */
/* ① 上架弹窗:没挂知识点就提醒(不拦截),给出推荐一键挂载 */
function kpPubHint(c){
  if((c.kps||[]).length)return '<div class="tag blue" style="display:block;margin-bottom:10px;padding:6px 12px;white-space:normal">已挂载知识点:'+(c.kps||[]).map(kp).filter(Boolean).map(k=>esc(kpLabel(k))).join('、')+'。上架后会计入这些知识点的「讲解」,学员的提升清单里也能点到它。</div>';
  const r=recKps(c);
  return '<div class="tag warn" style="display:block;margin-bottom:10px;padding:8px 12px;white-space:normal;line-height:1.8"><b>还没挂知识点</b>:可以正常上架,但不会进入完备度检查,学员的提升清单也推荐不到它。'+(r.length?'<br>系统推荐:'+r.map(k=>'<span class="tag blue" style="cursor:pointer;margin:2px 6px 2px 0;padding:3px 8px" data-act="kpPubMount" data-id="'+c.id+'" data-k="'+k.id+'">+ 挂到「'+esc(kpLabel(k))+'」</span>').join(''):'<br><span class="hint">没有合适的知识点,可先到「知识点」新增。</span>')+'</div>'}
A.kpPubMount=el=>{const c=content(el.dataset.id);c.kps=c.kps||[];c.kpRole=c.kpRole||{};if(!c.kps.includes(el.dataset.k)){c.kps.push(el.dataset.k);c.kpRole[el.dataset.k]=c.mainKp?'提及':'主讲解';if(!c.mainKp)c.mainKp=el.dataset.k}chist(c,'挂载知识点',kpLabel(kp(el.dataset.k))+'(上架时)');toast('已挂载到「'+kp(el.dataset.k).name+'」','ok');A.cPub({dataset:{id:c.id}})};
/* ② 零售通发布列表的「知识点」列 */
const kpCol=c=>{const ks=(c.kps||[]).map(kp).filter(Boolean);return ks.length?ks.map(k=>'<a class="link" data-act="kpOpen" data-id="'+k.id+'">'+esc(k.name)+'</a>').join('、'):'<span class="tag warn" title="没挂知识点:不进完备度检查,也不进提升清单">未挂载</span>'};
/* ② 知识点详情:讲解格红 / 新鲜度黄时,直达修复入口(去审核 / 去上架 / 去续期 / 去处理反馈) */
function kpFix(k,h){
  const m=kpMounted(k);const a=[];
  const tested=kpTested(k),weak=kpWeak(k);
  if(tested>=KP_WEAK_N&&weak/tested>=KP_WEAK_R){
    a.push('<span class="tag kp-lv-err">学员集中薄弱</span> '+weak+'/'+tested+' 人未过关。已有讲解还弱，通常是<b>讲法或练习不够</b>；建议组合：补演练 / 补题 / 指派学习包。'
      +' <a class="link" data-act="kpWeakPack" data-id="'+k.id+'">指派补练包</a>'
      +' · <a class="link" data-act="kpToTopic" data-id="'+k.id+'">生成课题</a>'
      +(drsOf(k.id,'已定稿').length?'':' · <a class="link" data-act="kpWeakDrill" data-id="'+k.id+'">去建演练</a>'));
  }
  if(!k.owner)a.push('<span class="tag err">没有负责人</span> 在右侧「管理」里指定后才能启用');
  if(h.cells.exp.s==='err'&&m.length&&!kpV12AnyMain(k).length)a.push('<span class="tag kp-lv-err">没有核心讲解</span> 已有内容尚未指定用途 <a class="link" data-act="cEdit" data-id="'+m[0].id+'">去设为核心讲解</a>');
  const assess=kpV12Assess(k),aq=kpV12AnchorQn(k),ad=kpV12AnchorDrillN(k),needQ=assess.anchorQ||0;
  const needD=['卖点','技能','流程'].includes(kpV12Type(k))?(assess.anchorDrill||0):0;
  if(h.cells.exp.s==='err'&&m.length){
    m.filter(c=>c.st==='审核中').forEach(c=>a.push('<span class="tag kp-lv-warn">待审核</span> '+esc(c.title)+' <a class="link" data-act="cView" data-id="'+c.id+'">去审核</a>'));
    m.filter(c=>c.st==='草稿').forEach(c=>a.push('<span class="tag">草稿</span> '+esc(c.title)+' <a class="link" data-act="cView" data-id="'+c.id+'">去编辑 / 提交审核</a>'));
    m.filter(c=>usableC(c)&&!isPub(c)&&expState(c)!=='已过期').forEach(c=>a.push('<span class="tag kp-lv-warn">已定稿未上架</span> '+esc(c.title)+' <a class="link" data-act="cView" data-id="'+c.id+'" data-tab="发布到零售通">去上架</a>'));
    m.filter(c=>usableC(c)&&expState(c)==='已过期').forEach(c=>a.push('<span class="tag kp-lv-err">已过期</span> '+esc(c.title)+' <a class="link" data-act="cView" data-id="'+c.id+'">去续期</a>'))}
  m.filter(c=>expState(c)==='即将到期'&&isPub(c)).forEach(c=>a.push('<span class="tag kp-lv-warn">快到期</span> '+esc(c.title)+' <a class="link" data-act="cView" data-id="'+c.id+'">去续期</a>'));
  m.forEach(c=>{const n=fbOf(c.id).filter(f=>f.st==='待处理').length;if(n)a.push('<span class="tag kp-lv-warn">'+n+' 条一线反馈</span> '+esc(c.title)+' <a class="link" data-act="cView" data-id="'+c.id+'" data-tab="使用与反馈">去处理</a>')});
  return a.length?'<div style="margin-top:12px;border-top:1px dashed var(--bd);padding-top:10px"><b style="font-size:13px">怎么补</b>'+a.map(x=>'<div style="padding:4px 0;font-size:13px">'+x+'</div>').join('')+'</div>':''}
/* ③ 学员掌握度 → 知识点 */
const kpWeak=k=>Object.keys(S.mastery).filter(mid=>{const o=(S.mastery[mid]||{})[k.id];return o&&o.v<KP_PASS}).length;
const kpTested=k=>Object.keys(S.mastery).filter(mid=>(S.mastery[mid]||{})[k.id]).length;
const kpWeakTxt=k=>{const t=kpTested(k);if(!t)return '<span class="hint">未测</span>';const w=kpWeak(k);return '<span class="tag '+(w/t>=0.5?'err':w?'warn':'ok')+'" style="padding:0 8px">'+w+' / '+t+'</span>'};
/* ④ 掌握度低且人数多 → 自动生成课题条目(接回「课题→内容→上架→提升」闭环) */
const KP_WEAK_N=3,KP_WEAK_R=0.5;
const kpTopicOf=k=>S.topics.find(t=>t.kpId===k.id);
function kpWeakList(){return S.kps.filter(k=>k.st==='启用').map(k=>({k,t:kpTested(k),w:kpWeak(k)})).filter(x=>x.t>=KP_WEAK_N&&x.w/x.t>=KP_WEAK_R).sort((a,b)=>b.w-a.w)}
function kpWeakCard(){
  const LL=kpWeakList();const L=LL.slice(0,5);
  return '<div class="card"><h3>学员集中薄弱的知识点 <span class="hint">已测 ≥ '+KP_WEAK_N+' 人且未过关占比 ≥ '+Math.round(KP_WEAK_R*100)+'%'+(LL.length>5?';共 '+LL.length+' 个,这里显示最严重的 5 个':'')+'</span></h3>'+(L.length?'<table class="t"><tr><th>知识点</th><th>车型</th><th>未过关 / 已测</th><th>讲解</th><th>建议动作</th></tr>'+L.map(x=>{const t=kpTopicOf(x.k);const h=kpHealth(x.k);const noD=!drsOf(x.k.id,'已定稿').length;return '<tr><td><a class="link" data-act="kpOpen" data-id="'+x.k.id+'">'+esc(x.k.name)+'</a></td><td>'+esc(kpCarText(x.k))+'</td><td><b>'+x.w+'</b> / '+x.t+'</td><td>'+(h.cells.exp.s==='ok'?'<span class="tag ok">有可用讲解</span>':'<span class="tag err">缺讲解</span>')+'</td><td style="white-space:nowrap">'+(h.cells.exp.s==='ok'
    ?'<button class="btn sm pri" data-act="kpWeakPack" data-id="'+x.k.id+'">指派补练包</button> '+(noD?'<a class="link" data-act="kpWeakDrill" data-id="'+x.k.id+'">建演练</a> ':'')+(t?'<a class="link" data-act="topicOpen" data-id="'+t.id+'">'+t.id+'</a>':'<a class="link" data-act="kpToTopic" data-id="'+x.k.id+'">生成课题</a>')
    :'<a class="link" data-act="kpOpen" data-id="'+x.k.id+'">去补讲解</a>')+'</td></tr>'}).join('')+'</table><div style="margin-top:8px"><button class="btn sm" data-act="kpToTopicAll">全部生成课题</button> <span class="hint">已有讲解却仍薄弱时，优先补练/指派学习包；缺讲解才先补内容</span></div>':'<div class="chk ok"><b>✓</b><span>目前没有集中薄弱的知识点</span></div>')+'</div>'}
function kpMkTopic(k){
  if(kpTopicOf(k))return kpTopicOf(k);const t=kpTested(k),w=kpWeak(k);
  const tp=mkTopic({title:'学员在「'+kpLabel(k)+'」上集中薄弱:'+w+'/'+t+' 人未过关',desc:'来自零售通「提升清单」的诊断汇总。'+(kpHealth(k).cells.exp.s==='ok'?'目前已有可用讲解,可能需要补测评或改写讲法。':'目前缺可用讲解,需要先补内容。'),scene:'展厅',obj:k.name,sess:t*30,stores:t*4,prov:Math.max(1,Math.round(t/3)),trend:Math.round(w/t*20),
    sug:{type:'专题训',sub:'短板类',ind:'I5',kw:(k.syn||[]).slice(0,3).join(', '),trig:k.name,base:60,regions:ALLR}},'系统出题','系统(提升清单汇总)','sys',{kpId:k.id});
  kpHist(k,'生成课题',tp.id);return tp}
A.kpToTopic=el=>{const t=kpMkTopic(kp(el.dataset.id));toast('已生成课题 '+t.id+',留在当前页即可,需要时到「课题池」处理','ok');render()};
A.kpToTopicAll=()=>{let n=0;kpWeakList().forEach(x=>{if(!kpTopicOf(x.k)){kpMkTopic(x.k);n++}});toast(n?'已生成 '+n+' 个课题':'没有需要生成的',n?'ok':'err');render()};
/* 从薄弱点直接指派补练包：这是“发现问题 → 让人练起来”的最短路径 */
A.kpWeakPack=el=>{
  const k=kp(el.dataset.id);const tested=kpTested(k),weak=kpWeak(k);
  const tpl=(S.packTpl||[]).find(t=>t.id==='PT1'&&t.on!==false)||(S.packTpl||[]).find(t=>t.on!==false)||{steps:[['学',2],['练题',5],['演练',1],['复测',1]],dueDays:7};
  const mids=Object.keys(S.mastery||{}).filter(mid=>{const o=(S.mastery[mid]||{})[k.id];if(!(o&&o.v<KP_PASS))return false;try{const pp=personOf(mid);if(pp&&pp.group==='对照批')return false}catch(e){}return true});const n=Math.max(1,mids.length||weak);
  S.packs.unshift({id:'PK'+(S.packs.length+1),tpl:tpl.id||'PT1',mid:'',mids,kp:k.id,name:'补练包 · '+k.name,steps:tpl.steps.map(s=>({t:s[0],need:s[1],done:false})),due:addDays(today,tpl.dueDays),status:'进行中',ts:today,audience:n});
  kpHist(k,'指派补练包','覆盖 '+n+' 个未过关学员');toast('已指派补练包给 '+n+' 位薄弱学员：'+tpl.steps.map(s=>s[0]).join(' → ')+'，截止 '+addDays(today,tpl.dueDays),'ok');render()};
A.kpWeakDrill=el=>{UI.kid=el.dataset.id;A.kpDrillDrawer()};

/* ---------- 页内抽屉：在当前页补内容，不切换页面、不丢当前位置 ---------- */
function drawerHtml(){
  const d=UI&&UI.drw;if(!d)return '';
  return '<div class="drw-m" data-act="drwClose"></div><aside class="drw" role="dialog" aria-label="'+esc(d.title)+'"><div class="drw-h"><b>'+esc(d.title)+'</b><span data-act="drwClose" title="关闭,回到原来的位置">✕</span></div><div class="drw-b">'+d.body+'</div>'+(d.foot?'<div class="drw-f">'+d.foot+'</div>':'')+'</aside>';
}
function drawerOpen(title,body,foot){UI.drw={title,body,foot:foot||''};renderDrawer()}
function renderDrawer(){let el=document.getElementById('drw-root');if(!el){el=document.createElement('div');el.id='drw-root';document.body.appendChild(el)}el.innerHTML=drawerHtml()}
A.drwClose=()=>{UI.drw=null;renderDrawer()};

A.kpMountDrawer=()=>{const k=kp(UI.kid);if(!k)return;UI.sel.mountQ=UI.sel.mountQ||{q:'',kind:'',st:''};drawerOpen('挂载已有内容 · '+k.name,'<div id="mount_body"></div>','<button class="btn" data-act="drwClose">完成,回到知识点</button>');renderMountBody()};
function mountCands(){const k=kp(UI.kid);const f=UI.sel.mountQ||{};const q=(f.q||'').trim().toLowerCase();
  return S.contents.filter(c=>visC(c)&&usableC(c)&&!(c.kps||[]).includes(k.id)).filter(c=>!f.kind||c.kind===f.kind).filter(c=>!f.st||pubOf(c)===f.st).filter(c=>!q||String(c.id).toLowerCase().includes(q)||String(c.title||'').toLowerCase().includes(q)||(c.kw||'').toLowerCase().includes(q)||(c.kps||[]).map(x=>(kp(x)||{}).name||'').join(' ').toLowerCase().includes(q));}
function renderMountBody(){const el=document.getElementById('mount_body');if(!el)return;const f=UI.sel.mountQ||{q:'',kind:'',st:''};const all=S.contents.filter(c=>visC(c)&&usableC(c)&&!((c.kps||[]).includes((kp(UI.kid)||{id:''}).id)));const L=mountCands();const shown=L.slice(0,60);
  el.innerHTML='<div class="hint" style="margin-bottom:8px">只列出已定稿、还没挂到这个点的内容。挂上后留在当前页。一门课可以挂多个知识点；请直接选「核心讲解」或「补充」。</div>'
   +'<div class="filg" style="margin-bottom:10px"><div class="fi2"><label>搜索</label><input id="mount_q" value="'+esc(f.q||'')+'" placeholder="ID、标题、关键词或已挂的知识点" style="min-width:240px"></div>'
   +'<div class="fi2"><label>性质</label><select id="mount_kind"><option value="">全部</option>'+['话术','课程'].map(x=>'<option '+(f.kind===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div>'
   +'<div class="fi2"><label>上架</label><select id="mount_st"><option value="">全部</option>'+['未上架','待上架','已上架','已下架'].map(x=>'<option '+(f.st===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div></div>'
   +'<div class="hint" style="margin-bottom:6px">符合条件 '+L.length+' 条'+(all.length!==L.length?'(共 '+all.length+' 条可挂)':'')+(L.length>shown.length?',先显示前 '+shown.length+' 条,请继续缩小搜索':'')+'</div>'
   +(shown.length?'<div class="tw"><table class="t"><tr><th>ID</th><th>标题</th><th>性质</th><th>上架</th><th>已挂在</th><th></th></tr>'+shown.map(c=>'<tr><td>'+c.id+'</td><td style="white-space:normal">'+esc(c.title)+'</td><td>'+kindTag(c.kind)+'</td><td>'+pubchip(pubOf(c))+'</td><td style="white-space:normal">'+((c.kps||[]).map(x=>esc((kp(x)||{}).name||'')).filter(Boolean).join('、')||'<span class="hint">未挂</span>')+'</td><td><button class="btn sm pri" data-act="kpMountOne" data-id="'+c.id+'" data-role="主讲解">挂为核心讲解</button> <button class="btn sm" data-act="kpMountOne" data-id="'+c.id+'" data-role="补充材料">挂为补充</button></td></tr>').join('')+'</table></div>':'<div class="hint">没有符合条件的内容。换个关键词,或到「内容中心」新建。</div>');
  const inp=document.getElementById('mount_q');if(inp){inp.focus();const v=inp.value;inp.setSelectionRange(v.length,v.length)}}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='mount_q'){UI.sel.mountQ=Object.assign(UI.sel.mountQ||{},{q:e.target.value});renderMountBody()}});
document.addEventListener('change',e=>{if(e.target&&(e.target.id==='mount_kind'||e.target.id==='mount_st')){UI.sel.mountQ=Object.assign(UI.sel.mountQ||{},e.target.id==='mount_kind'?{kind:e.target.value}:{st:e.target.value});renderMountBody()}});

A.kpMountOne=el=>{const k=kp(UI.kid);const c=content(el.dataset.id);if(!k||!c)return;c.kps=c.kps||[];c.kpRole=c.kpRole||{};if(!c.kps.includes(k.id))c.kps.push(k.id);const asked=el.dataset.role;const role=asked==='主讲解'?'主讲解':asked==='补充材料'?'补充材料':'提及';if(role==='主讲解'){(S.contents||[]).forEach(x=>{if(x.id===c.id||!(x.kps||[]).includes(k.id))return;x.kpRole=x.kpRole||{};if((x.kpRole[k.id]||'')==='主讲解'||x.mainKp===k.id){x.kpRole[k.id]='补充材料';if(x.mainKp===k.id)x.mainKp=''}});c.kpRole[k.id]='主讲解';c.mainKp=k.id}else{c.kpRole[k.id]=role;if(c.mainKp===k.id)c.mainKp=''}chist(c,'挂载到知识点',k.name+' · '+role);toast('已作为'+role+'挂到「'+k.name+'」','ok');renderMountBody();render()};

/* 题 / 演练仍是单知识点归属：添加已有 = 移入，不复制资产，也不改写作答历史。 */
A.kpQuizExisting=()=>kpAssetDrawer('q');
A.kpDrillExisting=()=>kpAssetDrawer('d');
function kpAssetDrawer(kind){const k=kp(UI.kid);if(!k)return;const isQ=kind==='q';UI.sel.assetFind={kind,q:'',role:'',st:''};drawerOpen('添加已有'+(isQ?'题目':'演练')+' · '+k.name,'<div id="kp_asset_list"></div>','<button class="btn" data-act="drwClose">完成，回到知识点</button>');renderKpAssetList()}
function kpAssetCands(){const k=kp(UI.kid);const f=UI.sel.assetFind||{};if(!k)return[];const isQ=f.kind==='q';const q=(f.q||'').trim().toLowerCase();return (isQ?S.qs:S.drills).filter(x=>x.kp!==k.id&&x.st!=='已停用').filter(x=>!f.role||x.role===f.role).filter(x=>!f.st||x.st===f.st).filter(x=>{const old=kp(x.kp);const txt=[x.id,isQ?x.stem:x.name,old&&old.name,x.kp].join(' ').toLowerCase();return !q||txt.includes(q)})}
function renderKpAssetList(){const el=document.getElementById('kp_asset_list');if(!el)return;const k=kp(UI.kid);const f=UI.sel.assetFind||{};const isQ=f.kind==='q';const pool=(isQ?S.qs:S.drills).filter(x=>x.kp!==k.id&&x.st!=='已停用');const L=kpAssetCands(),shown=L.slice(0,50);const roles=isQ?[['锚题','核心测评'],['练习题','巩固练习']]:[['锚定演练','过关演练'],['练习演练','巩固演练']];const roleName=x=>((roles.find(r=>r[0]===x.role)||[])[1]||roles[1][1]);
  el.innerHTML='<div class="hint" style="margin-bottom:10px;line-height:1.8"><b>题目和演练只能属于一个知识点。</b>移入后会从原知识点移出，不会复制；历史作答和统计保留。若来源讲解不属于这个知识点，会清空来源，请在编辑页重新选择。</div>'
   +'<div class="filg" style="margin-bottom:10px"><div class="fi2"><label>搜索</label><input id="kp_asset_q" value="'+esc(f.q||'')+'" placeholder="ID、'+(isQ?'题干':'名称')+'或原知识点" style="min-width:240px"></div>'
   +'<div class="fi2"><label>用途</label><select id="kp_asset_role"><option value="">全部</option>'+roles.map(r=>'<option value="'+r[0]+'" '+(f.role===r[0]?'selected':'')+'>'+r[1]+'</option>').join('')+'</select></div>'
   +'<div class="fi2"><label>状态</label><select id="kp_asset_st"><option value="">全部</option>'+['草稿','已定稿'].map(x=>'<option '+(f.st===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div></div>'
   +'<div class="hint" style="margin-bottom:6px">符合条件 '+L.length+' 条'+(pool.length!==L.length?'（共 '+pool.length+' 条可移入）':'')+(L.length>shown.length?'，先显示前 '+shown.length+' 条，请继续搜索':'')+'</div>'
   +(shown.length?'<div>'+shown.map(x=>{const old=kp(x.kp);return '<div style="display:flex;gap:10px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--bd)"><div style="flex:1;min-width:0"><div style="line-height:1.55;word-break:break-word">'+esc(isQ?x.stem:x.name)+'</div><div class="hint" style="margin-top:4px">'+esc(x.id)+' · 原知识点：'+(old?esc(old.name)+'（'+esc(old.id)+'）':'未挂载')+'</div><div style="margin-top:6px"><span class="tag '+((isQ?x.role==='锚题':x.role==='锚定演练')?'pri':'')+'">'+roleName(x)+'</span> <span class="tag '+(x.st==='已定稿'?'ok':'blue')+'">'+esc(x.st)+'</span></div></div><button class="btn sm pri" style="flex:none" data-act="kpAssetMove" data-kind="'+f.kind+'" data-id="'+esc(x.id)+'">改挂到这个点</button></div>'}).join('')+'</div>':'<div class="hint">没有符合条件的'+(isQ?'题目':'演练')+'。换个关键词，或使用「新增」。</div>');
  const inp=document.getElementById('kp_asset_q');if(inp){inp.focus();const v=inp.value;inp.setSelectionRange(v.length,v.length)}}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='kp_asset_q'){UI.sel.assetFind=Object.assign(UI.sel.assetFind||{},{q:e.target.value});renderKpAssetList()}});
document.addEventListener('change',e=>{if(e.target&&(e.target.id==='kp_asset_role'||e.target.id==='kp_asset_st')){UI.sel.assetFind=Object.assign(UI.sel.assetFind||{},e.target.id==='kp_asset_role'?{role:e.target.value}:{st:e.target.value});renderKpAssetList()}});
A.kpAssetMove=el=>{const k=kp(UI.kid);if(!k)return;const isQ=el.dataset.kind==='q';const x=isQ?qById(el.dataset.id):drById(el.dataset.id);if(!x||x.kp===k.id||x.st==='已停用')return;const old=kp(x.kp),oldName=old?old.name:(x.kp||'未挂载'),label=isQ?'题目':'演练';const srcCleared=!!(x.src&&!kpMounted(k).some(c=>c.id===x.src));x.kp=k.id;if(srcCleared)x.src='';kpHist(k,'移入'+label,x.id+' · 来自 '+oldName+(srcCleared?'；已清空来源讲解':''));if(old)kpHist(old,'移出'+label,x.id+' · 移至 '+k.name);toast('已将 '+x.id+' 移入「'+k.name+'」，并从「'+oldName+'」移出'+(srcCleared?'；来源讲解已清空，请重新选择':''),'ok');renderKpAssetList();render()};

A.kpQuizDrawer=()=>{const k=kp(UI.kid);if(!k)return;
  const srcs=kpMounted(k).filter(usableC);
  const body='<div class="hint" style="margin-bottom:10px">先存草稿，再点题干进入完整编辑。只有已定稿的核心测评题计入过关与复测。</div>'
   +(srcs.length?'<div class="f"><label>来源讲解</label><select id="dq_src">'+srcs.map(c=>'<option value="'+c.id+'">'+esc(c.title)+'</option>').join('')+'</select></div>':'<div class="chk must"><b>!</b><span>这个点还没有已定稿的讲解,没法出题。先去挂一条讲解。</span></div>')
   +'<div class="f"><label>这道题用于</label><select id="dq_role"><option value="练习题">巩固练习（不计过关）</option><option value="锚题">核心测评（用于过关 / 复测）</option></select></div>'
   +'<div class="f"><label><b>*</b>题干</label><div class="in"><input type="text" id="dq_stem" placeholder="如:N90 Max 外放电功率是多少?" style="width:100%"></div></div>'
   +'<div class="f"><label><b>*</b>选项(每行一个,第一项为正确答案)</label><div class="in"><textarea id="dq_opts" style="width:100%;min-height:90px" placeholder="6.6kW&#10;3.3kW&#10;11kW"></textarea></div></div>'
   +'<div class="f"><label>解析</label><div class="in"><input type="text" id="dq_why" placeholder="答错时给学员看的依据" style="width:100%"></div></div>';
  drawerOpen('为这个点出题 · '+k.name,body,'<button class="btn" data-act="drwClose">取消</button><button class="btn pri" data-act="kpQuizSave">存为草稿</button>')};
A.kpQuizSave=()=>{const k=kp(UI.kid);const stem=(($('#dq_stem')||{}).value||'').trim();const opts=(($('#dq_opts')||{}).value||'').split('\n').map(x=>x.trim()).filter(Boolean);const why=(($('#dq_why')||{}).value||'').trim();const src=($('#dq_src')||{}).value||'';const role=(($('#dq_role')||{}).value)==='锚题'?'锚题':'练习题';
  if(!stem)return toast('请填写题干','err');if(opts.length<2)return toast('至少两个选项','err');
  const id='Q'+(Math.max(0,...S.qs.map(x=>+String(x.id).slice(1)).filter(Number.isFinite))+1);S.qs.push({id,kp:k.id,type:'单选',stem,opts,ans:[0],why:why||'(待补解析)',lv:1,src,st:'草稿',role,owner:k.owner||UI.role.name,created:today,stat:{n:0,ok:0}});
  toast('已存为草稿 '+id+'；点题干可继续编辑','ok');A.drwClose();render()};
A.kpDrillDrawer=()=>{const k=kp(UI.kid);if(!k)return;
  const srcs=kpMounted(k).filter(usableC);
  drawerOpen('为这个点建演练 · '+k.name,'<div class="hint" style="margin-bottom:10px">先存草稿，再点演练名称补客户话、必说点和思路点。只有已定稿的过关演练计入过关。</div>'
   +(srcs.length?'<div class="f"><label>来源讲解</label><select id="dd_src">'+srcs.map(c=>'<option value="'+c.id+'">'+esc(c.title)+'</option>').join('')+'</select></div>':'<div class="chk must"><b>!</b><span>这个点还没有已定稿的讲解,先挂一条再建演练。</span></div>')
   +'<div class="f"><label>这场演练用于</label><select id="dd_role"><option value="练习演练">巩固演练（不计过关）</option><option value="锚定演练">过关情景演练（用于过关 / 复测）</option></select></div>'
   +'<div class="f"><label>场景</label><select id="dd_scene">'+['展厅','试驾','外呼','客服'].map(x=>'<option>'+x+'</option>').join('')+'</select><div class="hint">场景属于这场演练，不单独维护“核心场景”。</div></div>'
   +'<div class="f"><label><b>*</b>演练名称</label><div class="in"><input type="text" id="dd_name" placeholder="如:客户说「你们比 GLC 贵」" style="width:100%"></div></div>','<button class="btn" data-act="drwClose">取消</button><button class="btn pri" data-act="kpDrillSave">存为草稿</button>')};
A.kpDrillSave=()=>{const k=kp(UI.kid);const name=(($('#dd_name')||{}).value||'').trim();const src=($('#dd_src')||{}).value||'';const role=(($('#dd_role')||{}).value)==='锚定演练'?'锚定演练':'练习演练';const scene=(($('#dd_scene')||{}).value)||'展厅';if(!name)return toast('请填写演练名称','err');
  const id='D'+(Math.max(0,...S.drills.map(x=>+String(x.id).slice(1)).filter(Number.isFinite))+1);S.drills.push({id,kp:k.id,name,scene,persona:'',src,turns:[drBlank()],st:'草稿',role,owner:k.owner||UI.role.name,created:today,stat:{n:0,sum:0,pass:0}});
  toast('已存为草稿 '+id+'；点演练名称可继续编辑','ok');A.drwClose();render()};

A.candSel=el=>{const s=UI.sel.candSel||(UI.sel.candSel=[]);const id=el.dataset.id;if(el.checked){if(!s.includes(id))s.push(id)}else UI.sel.candSel=s.filter(x=>x!==id);render()};
A.candAll=el=>{const rows=S.kpCand.filter(x=>x.st==='待确认');UI.sel.candSel=el.checked?rows.map(x=>x.id):[];render()};
A.candBulkOk=()=>{const ids=(UI.sel.candSel||[]).filter(id=>{const x=S.kpCand.find(c=>c.id===id);return x&&x.st==='待确认'});if(!ids.length)return toast('先勾选待确认的候选','err');
  if(typeof rvBatchAsync!=='function')return A.candBulkOkGo({dataset:{}});
  openDlg('批量确认新增 '+ids.length+' 个候选','<div class="hint" style="margin-bottom:8px">批量确认默认直接入库。如果想让评审团事后评估这些新知识点,可以同时发起<b>异步评审</b>:不阻塞入库,评审未通过会出待办提醒你处理,不会自动停用。</div><label style="display:block"><input type="checkbox" id="cbAsync"> 入库后同时发起异步评审(评审团用默认配置)</label>','<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="candBulkOkGo">确认新增</button>')};
A.candBulkOkGo=el=>{const asyncOn=!!($('#cbAsync')&&$('#cbAsync').checked);const ids=UI.sel.candSel||[];const before=S.kps.length;let n=0;const newIds=[];
  ids.forEach(id=>{const x=S.kpCand.find(c=>c.id===id);if(!x||x.st!=='待确认')return;const had=new Set(S.kps.map(k=>k.id));A.kpCandOk({dataset:{id:x.id}});S.kps.forEach(k=>{if(!had.has(k.id))newIds.push(k.id)});n++});
  let nr=0;if(asyncOn&&newIds.length)nr=rvBatchAsync('kpx',newIds,'批量确认候选知识点后补评审');
  closeDlg();UI.sel.candSel=[];toast('已确认新增 '+n+' 个候选知识点'+(nr?',已发起异步评审 '+nr+' 个':''),'ok');render()};
A.candBulkIgnore=()=>{const ids=UI.sel.candSel||[];if(!ids.length)return toast('先勾选候选','err');let n=0;ids.forEach(id=>{const x=S.kpCand.find(c=>c.id===id);if(x&&x.st==='待确认'){x.st='已忽略';n++}});UI.sel.candSel=[];toast('已忽略 '+n+' 个','ok');render()};
