const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const html=()=>document.querySelector('#main').innerHTML;
const tx=()=>document.querySelector('#main').innerText;
/* t59f：全站概念收敛（菜单 ≤7 项、左知识点右内容、学习项目统一补学、效果大盘合流、手机端收口） */
try{
A.reset();A.roleSwitch({value:'hq'});closeDlg();
/* 1. 左侧菜单收敛与 t193 禁词校验 */
const menuItems=document.querySelectorAll('#menu .mi:not(.gray)').length;
const menuTxt=document.querySelector('#menu').innerText;
CK('左侧菜单收敛为 ≤7 个主入口',menuItems<=7&&/知识点与内容/.test(menuTxt)&&!/上架到零售通/.test(menuTxt)&&!/培训总览/.test(menuTxt)&&!/报名审批/.test(menuTxt),menuItems+' 项');
CK('菜单不含"目录"字样',!/目录/.test(menuTxt));
/* 2. 知识点与内容：左树右表、三段联动、上下文新建与回流、待归类素材 */
UI.page='kc';render();
CK('进入知识点与内容渲染左树右表结构',!!document.querySelector('.kc-left')&&!!document.querySelector('.kc-right')&&/待归类素材/.test(tx())&&!/目录/.test(tx()));
const secondKp=S.kps.find(k=>k.st==='启用'&&k.id!==kcState().kid);
if(secondKp){A.kcPick({dataset:{id:secondKp.id}});CK('点击左侧知识点实时切换右侧内容区',tx().includes(secondKp.name))}
const curKid=kcState().kid;
A.kcNewQ({dataset:{id:curKid,src:(kpMounted(kp(curKid))[0]||{}).id||''}});
CK('从右侧点+出考题自动预填知识点并记录回流上下文',UI.page==='qform'&&QF.kp===curKid&&UI.sel.fromKc===curKid);
A.qCancel();
CK('考题编辑取消后自动回到原知识点',UI.page==='kc'&&kcState().kid===curKid);
A.kcPick({dataset:{id:'__UNMOUNTED__'}});
CK('支持查看未挂知识点的待归类素材桶',/待归类素材/.test(tx()));
/* 3. 话术表单与课程详情瘦身 */
A.cNew({dataset:{}});C.kind='话术';render();
CK('话术编辑页已移除重复旧单选「车型」',!document.querySelector('select[data-wc="cset"][data-k="car"]'));
A.go({dataset:{p:'kc'}});
/* 4. 学习项目：4 页签 + 一键发起定向补学 */
UI.page='projects';UI.tab.projects='自动与定向补学';render();
CK('学习项目统一承载自动与定向补学（含人×知识点核销与一键发起）',/自动与定向补学/.test(tx())&&/人 × 知识点/.test(tx())&&!!document.querySelector('[data-act="kcQuickRemOpen"]'));
UI.tab.projects='报名审批';render();
CK('报名审批已并入学习项目页签',/报名审批/.test(tx()));
/* 5. 效果与大盘 + 配置中心瘦身 + 老板端视角 */
UI.page='effect';UI.tab.effect='全局大盘';render();
CK('效果与大盘合并全局大盘页签',/全局大盘/.test(tx())&&/效果与大盘/.test(tx()));
UI.page='config';UI.tab.config='学习包模板';render();
CK('配置中心收敛为3组，且把日常已下发补学引导至学习项目',document.querySelectorAll('#main .wb-tabs span').length===3&&/学习项目 → 自动与定向补学/.test(tx()));
A.roleSwitch({value:'boss'});
CK('老板身份仅保留 1 个主菜单「效果与大盘」',document.querySelectorAll('#menu .mi').length===1&&!/知识点/.test(document.querySelector('#menu').innerText));
/* 6. 手机端首屏收敛 */
A.roleSwitch({value:'hq'});document.body.dataset.end='rn';ME=PEOPLE[0];R.page='school';renderRN();
const rt=document.querySelector('#rscr').innerText;
CK('手机端首屏收口为统一我的待办与4宫格不重复工具栏',/我的待办/.test(rt)&&document.querySelectorAll('.p27-rn-tools > div').length===4&&!/今日待学习/.test(rt)&&!/学习包 ·/.test(rt));
document.body.dataset.end='pc';
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n')[1])}
