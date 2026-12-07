const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const tx=()=>document.querySelector('#main').innerText;
/* t59a：2027 底座模型（kp_baseline 通配与禁旧款兜底、克隆年款、kp_asset_binding 多点主讲解与排期接任、drill_kp_rubric、S.obs 独立表） */
try{
A.reset();A.roleSwitch({value:'hq'});closeDlg();
/* 1. kp_baseline */
const genBl=S.baselines.filter(b=>b.kpId==='XM-B01');
CK('通用知识点只生成 1 条 (ALL, ALL) 通配基线，防笛卡尔积爆炸',genBl.length===1&&genBl[0].car==='ALL'&&genBl[0].year==='ALL',genBl.length);
const prodBl=S.baselines.filter(b=>b.kpId==='XM-P02');
CK('多车型产品知识点按车系×年款展开，且 P0 产品事实禁止旧款兜底',prodBl.length>=4&&prodBl.every(b=>b.car!=='ALL'&&b.allowFallback===false),prodBl.length);
const beforeBl=S.baselines.length;
const cl=p27CloneYearBaseline('演示年款A','演示年款C(2027)');
CK('克隆新年款基线生成对应行且继承绑定标 needConfirm=true',cl.added>0&&S.baselines.length===beforeBl+cl.added&&S.bindings.some(b=>b.year==='演示年款C(2027)'&&b.needConfirm===true));
/* 2. kp_asset_binding：一课多主讲解 + 同车系年款唯一主讲解 + 排期接任 */
const c1=S.contents.find(c=>c.st==='已定稿');
p27SetPrimary('XM-B01','SU7','演示年款A',c1.id);
p27SetPrimary('XM-B02','SU7','演示年款A',c1.id);
CK('允许 1 门综合课同时担任多个知识点的主讲解',S.bindings.some(b=>b.kpId==='XM-B01'&&b.assetId===c1.id&&b.role==='primary')&&S.bindings.some(b=>b.kpId==='XM-B02'&&b.assetId===c1.id&&b.role==='primary'));
const c2=S.contents.find(c=>c.st==='已定稿'&&c.id!==c1.id);
p27SetPrimary('XM-B01','SU7','演示年款A',c2.id);
const activePrim=S.bindings.filter(b=>b.kpId==='XM-B01'&&b.car==='SU7'&&b.year==='演示年款A'&&b.role==='primary'&&b.status==='active');
CK('同一 (kp, car, year) 下仅允许 1 条 active 主讲解',activePrim.length===1&&activePrim[0].assetId===c2.id);
p27SchedulePrimary('XM-B01','ALL','ALL',c2.id,today);
const activeAll=S.bindings.filter(b=>b.kpId==='XM-B01'&&b.car==='ALL'&&b.year==='ALL'&&b.role==='primary'&&b.status==='active');
CK('过期排期接任到期自动切换为 active 主讲解',activeAll.some(b=>b.assetId===c2.id));
/* 3. drill_kp_rubric 多点计分 */
const rbs=p27DrillsForKp('XM-S06');
CK('演练多点 Rubric 允许 D_R01 同时关联并按权重评分 XM-S06',rbs.some(d=>d.id==='D_R01'&&d.rubricWeight>0&&d.rubricWeight<1));
/* 4. 独立实操观察表 S.obs 硬校验 */
const selfRes=p27AddObs({mid:'2025001',kpId:'XM-S03',observerId:'2025001',observerName:'自录',source:'主管现场观察',grade:'独立完成'});
CK('S.obs 服务端规则拦截学员本人自录',!!selfRes.error);
const aiRes=p27AddObs({mid:'2025001',kpId:'XM-S03',observerName:'AI',source:'AI对话（不计入）',grade:'独立完成'});
CK('AI 对话强制 counted=false 不计入合格',aiRes.ok&&aiRes.rec.counted===false);
const okRes=p27AddObs({mid:'2025001',kpId:'XM-S03',observerId:'hq:liuxiang',observerName:'周丽',source:'主管现场观察',grade:'独立完成',voiceNote:'探需清晰'});
CK('有效现场观察写入 S.obs 且 counted=true',okRes.ok&&okRes.rec.counted===true&&S.obs.some(o=>o.id===okRes.rec.id));
/* 5. 总览与详情展示 */
UI.page='catalog';UI.tab.catalog='总览';render();
CK('知识点总览渲染车型与年款覆盖规则与克隆按钮',/车型与年款覆盖规则/.test(tx())&&/复制配置到新年款/.test(tx()));
UI.page='kp';UI.kid='XM-B01';render();
CK('知识点详情展示主讲解覆盖与到期接任卡片',/主讲解覆盖与到期接任/.test(tx())&&/预约主讲解接任/.test(tx()));
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n')[1])}
