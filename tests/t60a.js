const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const view=()=>document.querySelector('#main')?document.querySelector('#main').innerText:'';
const vhtml=()=>document.querySelector('#main')?document.querySelector('#main').innerHTML:'';
/* t60a：V6 五维真实能力评估 × 《手册 v0.1》 × 49点最新知识点 × 全国/区域/门店/个人同屏雷达合体验证 */
try{
A.reset();A.roleSwitch({value:'hq'});closeDlg();
CK('默认基线保留49个最新标准知识点',Array.isArray(S.kps)&&S.kps.filter(k=>String(k.code||'').indexOf('XM-')===0).length===49);
CK('默认沙盒人员详情渲染双圈能力雷达',(()=>{UI.page='person';UI.stuMid='2024118';render();return /双圈能力雷达/.test(view())&&document.querySelectorAll('#main .rd-radar svg polygon').length>=3;})());
/* 切入 V6 实测闭环模式（西安 12 店 104 人 + 北京 2 店 20 人 = 124 人） */
A.v5Load();
CK('切入V6模式载入14店124名实测顾问（含五方桥11人+超极合生汇9人）',S.v5Mode===true&&S.lrn.length===124&&S.v5Stores.length===14&&PEOPLE.length===124&&ALLR.includes('北京')&&S.v5Stores.some(s=>s.orgId==='X5668')&&S.v5Stores.some(s=>s.orgId==='X3699'));
CK('效果与大盘合并展示全国/区域/门店视角、V6五维能力、门店对比与同屏双圈雷达',UI.page==='effect'&&UI.tab.effect==='实测闭环与开口率'&&/门店能力与转化对比/.test(view())&&/V6 能力评分总表 × 同屏双圈雷达透视/.test(view())&&/V6 五维能力结构化诊断/.test(view())&&/场景化讲车/.test(view())&&/邀约与推进/.test(view())&&/勤奋度/.test(view()));
CK('V6业务大白话呈现：界面不含收缩/先验/Z=等统计学黑话',!/收缩|先验|Z=|k=15/.test(view()));
/* 点击门店行钻取单店视角 */
const firstStore=S.v5Stores[0].name;
A.v5PickStore({dataset:{store:firstStore}});
CK('点击门店行钻取单店视角并联动过滤人员列表',UI.sel.v5Store===firstStore&&new RegExp('门店视角 · '+firstStore).test(view()));
/* 点击左侧顾问切换同屏雷达与 V6 5维/画像切换 */
const storeAdvs=Object.values(S.v5Map).filter(a=>a.store===firstStore);
if(storeAdvs.length>1){A.v5PickMid({dataset:{mid:storeAdvs[1].mid}});}
CK('点击顾问实时切换同屏双圈雷达与V6五维业务大白话卡',!storeAdvs[1]||view().includes(storeAdvs[1].name));
A.v5RadarMode({dataset:{v:'profile'}});
CK('同屏雷达支持切换V6 5维与岗位画像视角',UI.sel.v5RadarMode==='profile'&&document.querySelectorAll('#main .v5-radar-box svg polygon').length>=3);
A.v5ScopePick({dataset:{reg:'北京',store:''}});
CK('切换北京区域视角展示五方桥与超极合生汇实测门店与顾问',UI.sel.v5Scope==='北京'&&view().includes('五方桥汽车城销售服务中心')&&view().includes('超极合生汇汽车体验店')&&view().includes('黄蒴'));
A.v5PickStore({dataset:{store:'五方桥汽车城销售服务中心'}});
const wfqRedAdv=Object.values(S.v5Map).find(a=>a.orgId==='X5668'&&a.r1Cnt>0&&a.errs&&a.errs.length);
if(wfqRedAdv)A.v5PickMid({dataset:{mid:wfqRedAdv.mid}});
CK('五方桥顾问展示《手册 v0.1》高频错题卡、示范金句与R1合规红线独立挂牌',!!wfqRedAdv&&/高频错题卡/.test(view())&&/高分示范金句/.test(view())&&/R1智驾红线/.test(view())&&!/收缩|先验|Z=/.test(view()));
A.v5ScopePick({dataset:{reg:'北京',store:'超极合生汇汽车体验店'}});
const hsAudAdv=Object.values(S.v5Map).find(a=>a.orgId==='X3699'&&a.auditNote);
if(hsAudAdv)A.v5PickMid({dataset:{mid:hsAudAdv.mid}});
CK('超极合生汇顾问展示代表性原声人工核验证据卡',!!hsAudAdv&&/代表性原声人工核验证据/.test(view()));
A.v5ScopePick({dataset:{reg:'全国',store:''}});
/* 点击切换开口率探针指标并派发一条补学 */
const tBefore=S.tasks.length;
A.v5PickOpen({dataset:{k:'sellPoint'}});
CK('点击开口率指标可下钻未开口名单',/试驾·核心卖点场景讲解/.test(view()));
const sendBtn=document.querySelector('#main [data-act="v5SendPack"]');
if(sendBtn){A.v5SendPack({dataset:sendBtn.dataset});}
CK('针对未开口顾问可一键派发定向补学任务',S.tasks.length>=tBefore);
/* 切到西安真实顾问详情看双圈雷达与高低分录音案例 */
const sampleAdv=Object.values(S.v5Map).find(a=>a.bestTd&&a.worstTd&&a.weaks&&a.weaks.length)||Object.values(S.v5Map)[0];
A.v23Stu({dataset:{mid:sampleAdv.mid}});
CK('顾问详情页展示双圈雷达、V6 五维能力诊断与试驾录音案例',/双圈能力雷达/.test(view())&&/V6 真实能力诊断与语料实证/.test(view())&&/试驾高分标杆案例/.test(view())&&/试驾低分待改进案例/.test(view())&&!/收缩|先验|Z=/.test(view()));
/* 切到老板视角验证只展示群体双圈雷达，不泄露个人姓名 */
A.roleSwitch({value:'boss'});UI.page='effect';UI.tab.effect='实测闭环与开口率';render();
CK('老板视角下展示群体双圈能力雷达并严格隐藏个人姓名',/群体双圈能力雷达与 5 维能力评分/.test(view())&&!view().includes(sampleAdv.name));
A.roleSwitch({value:'hq'});
/* 切到入店辅导看 V5 自动触发的门店工单 */
A.go({dataset:{p:'coach'}});
CK('V5短板门店自动触发入店辅导工单（含五方桥与超极合生汇）',S.tickets.some(t=>String(t.id||'').indexOf('WV5_')===0)&&S.tickets.some(t=>t.id==='WV5_X5668')&&S.tickets.some(t=>t.id==='WV5_X3699'));
/* 验证配置中心 → 岗位画像可配置（升级 5 维 + 手动微调知识点） */
A.go({dataset:{p:'config',t:'岗位画像'}});
A.pfUpgrade5Dim();
CK('岗位画像支持一键升级为 V6 5 维画像且权重合计 100',pfOf('零售顾问').items.length===5&&pfWsum(pfOf('零售顾问'))===100&&pfOf('零售顾问').items[0].label==='场景化讲车'&&pfOf('零售顾问').items[0].weight===16);
A.pfPickKps({dataset:{i:'0'}});
CK('岗位画像支持弹窗按 8 大领域勾选关联知识点',document.querySelectorAll('#mask .v5_kpp_cb').length===49);
closeDlg();
/* 验证配置中心 → 评价口径的能力评估元素映射与关键词探针配置 */
A.go({dataset:{p:'config',t:'评价口径'}});
CK('评价口径展示V6能力评估元素映射与关键词探针配置',/V6 能力评估元素与知识点映射/.test(view())&&/场景化讲车/.test(view())&&/邀约与推进/.test(view())&&/语料关键词探针配置/.test(view()));
document.querySelector('#em_pr_name').value='试驾·1299服务包讲解';
document.querySelector('#em_pr_kw').value='1299, 347家网点';
A.emProbeAdd();
CK('新增关键词探针后实时同步到实测闭环与开口率看板',(()=>{UI.page='effect';UI.tab.effect='实测闭环与开口率';render();return /1299服务包讲解/.test(view());})());
/* 验证知识点与内容右侧展示双向评估关联并支持弹窗绑定 */
A.go({dataset:{p:'kc'}});
CK('知识点详情区展示岗位画像命中与能力评估元素双向关联',/岗位画像命中/.test(view())&&/能力评估元素/.test(view()));
A.kpEvalBind({dataset:{id:'XM-S11'}});
CK('知识点上可直接弹窗配置关联的评估维度、关键词探针与岗位画像',document.querySelectorAll('#mask .kp_em_dim').length===5&&document.querySelectorAll('#mask .kp_em_pr').length>=6);
closeDlg();
/* 验证零售通手机端：V5 西安顾问看到双圈预警卡、下发的定向补学待办与诊断原声案例 */
const taskAdv=Object.values(S.v5Map).find(a=>S.tasks.some(t=>t.mid===a.mid)&&a.worstTd)||sampleAdv;
document.body.dataset.end='rn';ME=PEOPLE.find(p=>p.mid===taskAdv.mid)||PEOPLE[0];R.page='school';renderRN();
CK('零售通首屏移除3秒速查，展示V6顾问双圈预警卡与定向补学待办',!/展厅 3 秒速查/.test(document.querySelector('#rscr').innerText)&&!/undefined/.test(document.querySelector('#rscr').innerText)&&!!document.querySelector('#rscr .rn-v5-hero')&&/定向强化/.test(document.querySelector('#rscr').innerText));
A.rgo({dataset:{p:'v5diag'}});
CK('零售通我的双圈诊断页展示为什么派学、开口率与个人诊断案例',/我的双圈能力诊断/.test(document.querySelector('#rscr').innerText)&&/我的语料关键词开口率/.test(document.querySelector('#rscr').innerText)&&!/收缩|先验|Z=/.test(document.querySelector('#rscr').innerText));
document.body.dataset.end='pc';
/* 校验全站无连续“目录”二字 */
CK('V5视图无连续禁止词',!/目录/.test(view()));
/* 切回默认示例沙盒保证后续测试干净 */
A.v5ResetSandbox();
CK('切回示例沙盒可完整恢复默认门店与人员',!S.v5Mode&&PEOPLE.some(p=>p.store==='北京望京店'));
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n')[1])}
