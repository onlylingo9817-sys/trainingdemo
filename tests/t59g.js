const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const view=()=>document.querySelector('#main')?document.querySelector('#main').innerText:'';
const vhtml=()=>document.querySelector('#main')?document.querySelector('#main').innerHTML:'';
/* t59g：入店辅导 V5实测直驱默认方案 + 极简3步详情页闭环验证 */
try{
A.reset();A.roleSwitch({value:'hq'});closeDlg();UI.page='coach';render();
const retestTk=S.tickets.find(t=>t.st==='复测')||S.tickets[0];
retestTk.st='复测';
A.coachTab({dataset:{id:retestTk.id,v:'结案'}});
A.ticketOpen({dataset:{id:retestTk.id}});
CK('点击卡片进入极简3步详情页（左摘要栏 + 右3步导航，无弹窗且自动定位复测）',UI.page==='coachDetail'&&UI.sel.coachTab==='复测'&&!document.querySelector('#mask.show')&&!!document.querySelector('#main .coach-page-grid .coach-side')&&document.querySelectorAll('#main .coach-nav-steps .coach-step[data-act="coachTab"]').length===3);

/* Step 1：进店任务单（首屏 1 卡 + 微调折叠 + 行内改日期 + 关联 KP + 防状态倒退） */
A.coachTab({dataset:{id:retestTk.id,v:'任务单'}});
const dh=vhtml();
CK('任务单首屏展示 1 张靶向方案卡，且可选微调默认折叠',!!document.querySelector('#main .coach-quick-card')&&/进店任务单/.test(view())&&document.querySelectorAll('#main details.coach-fold:not([open])').length===1);
document.querySelectorAll('#main details.coach-fold').forEach(d=>{d.open=true});
CK('展开微调区含 3 大里程碑且复测阶段自动达成、备注先于按钮',!/到店前准备[\s\S]{0,120}未记录/.test(view())&&dh.indexOf('sop_note_'+retestTk.id)>=0&&dh.indexOf('sop_note_'+retestTk.id)<dh.indexOf('coachSopLog'));
A.coachVisitEdit({dataset:{id:retestTk.id}});
CK('改到店日期在当前详情页内行内展开，不套娃弹弹窗',!!document.querySelector('#main .coach-visit-inline #cv_date')&&/保存日期/.test(view())&&!document.querySelector('#mask.show'));
A.coachVisitCancel({dataset:{id:retestTk.id}});
CK('取消改到店日期后仍在当前任务单页',!document.querySelector('#main #cv_date')&&UI.page==='coachDetail'&&UI.sel.coachTab==='任务单');
CK('任务单关联标准知识点（x.kps）与全量搜索和重点顾问',Array.isArray(retestTk.kps)&&retestTk.kps.length>=1&&!!document.querySelector('#main #coach_kp_q')&&/调整重点辅导顾问/.test(vhtml()));
const t0=(S.tasks||[]).length;
A.coachQuickStart({dataset:{id:retestTk.id}});
CK('一键确认方案同步派发定向补学且不使复测阶段倒退',retestTk.st==='复测'&&(S.tasks||[]).length>=t0&&/一键确认辅导方案/.test(retestTk.log[0].act));

/* Step 2：在店陪跑（顾问实操点检打分卡 + 手机30秒打卡 + 轻动态流 + 默认折叠传统11项表） */
const storePerson=PEOPLE.find(p=>p.store===retestTk.store)||PEOPLE[0];
const origStore=retestTk.store;
retestTk.store=storePerson.store;
retestTk.targetMids=[storePerson.mid];
p27AddObs({mid:storePerson.mid,kpId:retestTk.kps[0]||'XM-S03',dim:'到店接待',observerId:'2023201',observerName:'马俊',source:'主管现场观察',grade:'提示后完成',voiceNote:'试点复核'});
A.coachTab({dataset:{id:retestTk.id,v:'陪跑'}});
CK('陪跑页合并点检与打卡且传统 11 项检核清单默认折叠',/在店重点顾问实操点检/.test(view())&&view().includes(storePerson.name)&&/试点复核/.test(view())&&document.querySelectorAll('#main details.coach-fold:not([open])').length===1);
A.coachSpotMark({dataset:{id:retestTk.id,mid:storePerson.mid,v:'已开口过关'}});
CK('点击顾问「已开口过关」直接写入点检结果与时间轴且不倒退复测阶段',retestTk.spotChecks[storePerson.mid].status==='已开口过关'&&retestTk.st==='复测');
const fb0=(retestTk.feedback||[]).length;
document.querySelector('#main #coach_quick_fb').value='早会已复盘试驾报价异议';
A.coachQuickFb({dataset:{id:retestTk.id}});
CK('陪跑页支持 1 行轻备注直接记录进动态流',(retestTk.feedback||[]).length===fb0+1&&/早会已复盘/.test(retestTk.feedback[retestTk.feedback.length-1].title));

/* Step 3：自动复测与结案（三层证据 + 无虚假预填 + 一页收口） */
const origPost=retestTk.post;
retestTk.post=null;
A.coachTab({dataset:{id:retestTk.id,v:'复测'}});
const postInp=document.querySelector('#main #coach_post');
CK('复测页展示三层证据与自动归因，未复测时不预填虚假改善值',/三层证据与自动归因/.test(view())&&/知识层/.test(view())&&/实战层/.test(view())&&postInp&&postInp.value==='');
postInp.value=String((retestTk.pre||40)+3);
document.querySelector('#main #coach_fast_res').value='暂不结案';
document.querySelector('#main #coach_next').value='样本偏少，延长一周观察';
A.coachRetestAndClose({dataset:{id:retestTk.id}});
CK('一页收口选「暂不结案」保存复测且保留当前阶段，不强行结案',!!retestTk.post&&retestTk.st==='复测',retestTk.st);
retestTk.post=origPost;

/* 手机端 30 秒打卡预填 + 满 2 条自动推进到陪跑 + 返回极简详情页（陪跑） */
ME=PEOPLE[0];
const yzStore='北京亦庄店';
const yzStaff=PEOPLE.filter(p=>p.store===yzStore&&p.mid!==ME.mid);
const goTk=coachNewTicket({store:yzStore,proj:null,src:'测试自动推进',goal:'留资率 40% → 45%',pre:40,st:'到店',kps:[retestTk.kps[0]||'XM-S03'],targetMids:yzStaff.map(p=>p.mid)});
p27AddObs({mid:yzStaff[0].mid,kpId:goTk.kps[0],dim:'到店接待',observerId:ME.mid,observerName:ME.name,source:'主管现场观察',grade:'独立完成',voiceNote:'第1条打卡'});
A.coachGoObs({dataset:{id:goTk.id,store:goTk.store}});
const rscrText=(document.querySelector('#rscr')||{}).innerText||'';
CK('从辅导页跳手机端 30 秒打卡预填目标 KP 并显示本店正在辅导卡',R.page==='obs30'&&R.obs30.kpId===goTk.kps[0]&&/本店正在辅导/.test(rscrText));
A.p27ObsSubmit();
CK('手机端实操打卡满 2 条自动把「到店」工单推进到「陪跑」',goTk.st==='陪跑',goTk.st);
A.p27ObsBackCoach({dataset:{id:retestTk.id}});
CK('从手机端返回 PC 直达入店辅导极简详情页（陪跑）',document.body.dataset.end==='pc'&&UI.page==='coachDetail'&&UI.sel.coachTab==='陪跑');
A.coachBack();
CK('点返回按钮回到入店辅导总览页',UI.page==='coach');
retestTk.store=origStore;

/* V5 实测直驱验证：V5 门店自动配齐同店导师、低分录音证据、同城标尺与一键拉取实测值 */
A.v5Load();
const v5Tk=S.tickets.find(t=>String(t.id||'').indexOf('WV5_')===0);
const v5Diag=v5Tk?coachDiagnosis(v5Tk):null;
A.ticketOpen({dataset:{id:v5Tk.id}});
A.coachTab({dataset:{id:v5Tk.id,v:'任务单'}});
CK('V5 辅导工单自动配出最弱维度、同店导师、坏录音案例与同城标尺',!!v5Tk&&!!v5Tk.storeMentor&&v5Diag&&v5Diag.evidences.length>=1&&/坏录音/.test(view())&&/同城中位/.test(view()));
A.coachTab({dataset:{id:v5Tk.id,v:'复测'}});
A.coachPullPost({dataset:{id:v5Tk.id}});
const pulled=document.querySelector('#main #coach_post')?document.querySelector('#main #coach_post').value:'';
CK('V5 辅导工单支持复测页一键拉取周期实测值',!!pulled&&!isNaN(parseFloat(pulled)),pulled);

A.v5ResetSandbox();
closeDlg();
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n')[1])}