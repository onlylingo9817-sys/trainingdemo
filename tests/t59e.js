const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const html=()=>document.querySelector('#main').innerHTML;
const tx=()=>document.querySelector('#main').innerText;
const dlg=()=>document.querySelector('#dlg')?document.querySelector('#dlg').innerText:'';
/* t59e：人性化操作流顺序 & 业务大白话验证 */
try{
A.reset();A.roleSwitch({value:'hq'});closeDlg();
/* 1. 内容新增/编辑：先写标题正文，再挂知识点与 AI 推荐；无重复内容属性行；空正文给引导提示 */
A.cNew({dataset:{}});
const h1=html();
const iTitle=h1.indexOf('课程标题'),iBody=h1.indexOf('话术(SPIN)'),iKp=h1.indexOf('覆盖哪些知识点'),iAi=h1.indexOf('cKpAdv'),iStep1=h1.indexOf('第 1 步'),iStep2=h1.indexOf('第 2 步'),iStep3=h1.indexOf('第 3 步');
CK('内容表单分 3 步清晰引导',iStep1>=0&&iStep2>iStep1&&iStep3>iStep2);
CK('先填标题和正文，再选知识点与 AI 推荐（顺序合理）',iTitle>=0&&iBody>iTitle&&iKp>iBody&&iAi>iKp,[iTitle,iBody,iKp,iAi].join(','));
CK('空正文时不提前硬推荐，先提示第 1 步填写标题和正文',/先在「第 1 步」填写标题和正文/.test(document.querySelector('#cKpAdv').innerText));
CK('去掉重复冗余的内容属性提示行',!/v1\.2 已取消“标签”/.test(tx()));
CK('x_kp_v14 适用车系/年款注入到第 2 步内',h1.indexOf('适用车系')>iStep2&&h1.indexOf('适用年款')>iStep2);
/* 2. 题与演练表单：先选知识点与来源话术，再写题干/回合 */
A.qNew();const hq=html();
CK('题表单先定考点与来源话术，再写题干',hq.indexOf('第 1 步')<hq.indexOf('来源话术（出题依据）')&&hq.indexOf('来源话术（出题依据）')<hq.indexOf('第 2 步')&&hq.indexOf('第 2 步')<hq.indexOf('data-qf="stem"')&&hq.indexOf('适用年款')<hq.indexOf('第 2 步'));
A.drNew();const hd=html();
CK('演练表单先选来源话术与车系年款，再写对话回合',hd.indexOf('第 1 步')<hd.indexOf('来源话术（评分依据）')&&hd.indexOf('来源话术（评分依据）')<hd.indexOf('第 2 步')&&hd.indexOf('第 2 步')<hd.indexOf('回合')&&hd.indexOf('适用年款')<hd.indexOf('第 2 步'));
/* 3. 内容详情操作栏收拢，不平铺 8 个以上按钮 */
const pubC=S.contents.find(c=>c.st==='已定稿'&&isPub(c));
UI.page='cdetail';UI.cid=pubC.id;UI.ctab='内容';render();
const topBtns=document.querySelectorAll('.cdh-r .dacts > button.btn').length;
CK('详情页顶部只展示核心按钮(≤3)，其余收进「更多操作 ▾」',topBtns>=1&&topBtns<=3&&!!document.querySelector('.p27-more-acts'),topBtns+' 个直接按钮');
/* 4. 业务大白话检查 */
A.cPubChange({dataset:{id:pubC.id}});
CK('发布弹窗用大白话表达修改程度与受众',/这次改了多大/.test(dlg())&&/小改错别字/.test(dlg())&&/谁能看到/.test(dlg()));
closeDlg();
const anyAllB=(S.bindings||[]).find(b=>b.role==='primary'&&b.car==='ALL'&&b.status==='active');
UI.page='kp';UI.kid=anyAllB?anyAllB.kpId:'XM-S04';render();
const kpTbl=document.querySelector('.p27-kp-card')?document.querySelector('.p27-kp-card').innerText:'';
CK('知识点详情主讲解绑定用大白话（全车系/全年款/生效中），不露 ALL/active 英文码',/全车系/.test(kpTbl)&&/生效中/.test(kpTbl)&&!/\bALL\b/.test(kpTbl)&&!/\bactive\b/.test(kpTbl));
UI.page='workbench';render();
CK('工作台提供「第一次用？按你想做的事直接点」场景导引',/第一次用？按你想做的事直接点/.test(tx())&&document.querySelectorAll('.p27-qs').length===4);
UI.page='student';UI.stuMid=S.lrn[0].mid;render();
CK('学员详情用中文完整度表达置信度',/完整 \(HIGH\)|部分 \(MEDIUM\)|仅线上测评 \(LOW\)/.test(tx()));
document.body.dataset.end='rn';ME=PEOPLE[0];A.p27ObsOpen();
CK('手机端 30 秒实操打卡展示 3 步流程条与结果说明',/1 选学员/.test(document.querySelector('#rscr').innerText)&&/系统将自动/.test(document.querySelector('#rscr').innerText));
document.body.dataset.end='pc';
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n')[1])}
