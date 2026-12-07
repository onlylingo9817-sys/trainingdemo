const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const tx=()=>document.querySelector('#main').innerText;
const rtx=()=>document.querySelector('#rscr').innerText;
/* t59d：图谱安全硬前置 + 工作台红黄灰3级 + 辅导3大里程碑 + 零售通展厅速查/30秒实操打卡/销冠轻反馈 */
try{
A.reset();A.roleSwitch({value:'hq'});closeDlg();
/* 1. 图谱安全硬前置 ≤10 */
const preEdges=kgxData().edges.filter(e=>e.type==='pre');
CK('知识图谱保留 ≤10 条安全硬前置（砍掉全量占位链）',preEdges.length===8&&preEdges.length<=10,preEdges.length);
/* 2. 工作台红黄灰三级待办 */
UI.page='workbench';render();
CK('工作台使用红灯/黄灯/灰灯三级优先级',/红灯/.test(tx())&&/黄灯/.test(tx())&&!!document.querySelector('[data-wc="wbOwnerF"]'));
/* 3. 线下辅导 3 大核心里程碑 */
const tck=S.tickets[0];
const sop=coachSopDates(tck);
CK('线下辅导精简为 3 大核心里程碑',sop.length===3&&sop.map(x=>x.stage).join('/')==='到店前准备/现场实操/复盘跟踪');
/* 4. 零售通展厅 3 秒速查 + 搜不到一键回流课题池 */
document.body.dataset.end='rn';ME=PEOPLE[0];R.page='school';R.q='';renderRN();
CK('零售通首页顶部展示展厅 3 秒速查武器库与 30 秒实操入口',/展厅 3 秒速查武器库/.test(rtx())&&/30 秒极简实操打卡/.test(rtx()));
A.p27SearchTag({dataset:{v:'GLC'}});
CK('快捷词筛选出实时实战话术',/命中 \d+ 条实战素材/.test(rtx()));
const tp0=S.topics.length;
A.p27Search({value:'不存在的2027新政策词',selectionStart:5});
CK('搜不到时提示一键回流总部课题池',/没搜到/.test(rtx())&&!!document.querySelector('[data-act="p27MissTopic"]'));
A.p27MissTopic({dataset:{v:'不存在的2027新政策词'}});
CK('搜不到一键回流真实写入 S.topics',S.topics.length===tp0+1&&S.topics[0].title.includes('一线速查缺口'));
/* 5. 30 秒极简实操打卡 */
A.p27ObsOpen();
CK('30 秒实操打卡页包含 3 步流程',R.page==='obs30'&&/极简 3 步实操观察/.test(rtx()));
const obs0=S.obs.length;
A.p27ObsGrade({dataset:{v:'提示后完成'}});
document.getElementById('p27_ob_note').value='语音备注：试驾前忘记提醒边界';
A.p27ObsSubmit();
CK('30 秒打卡写入 S.obs 且生成巩固补学',S.obs.length===obs0+1&&S.obs[S.obs.length-1].grade==='提示后完成');
/* 6. 销冠轻反馈卡 */
R.page='rv';R.rvId=null;renderRN();
CK('销冠手机评审页改为轻反馈卡（一线好用 / 不接地气）',/销冠轻反馈卡/.test(rtx())&&/一线好用/.test(rtx()));
const cf0=S.champFb.length;
const firstBtn=document.querySelector('[data-act="p27ChampFb"][data-v="一线好用"]');
if(firstBtn)A.p27ChampFb({dataset:firstBtn.dataset});
CK('销冠轻反馈写入 S.champFb 并计积分',S.champFb.length===cf0+1&&/15 积分/.test(rtx()));
document.body.dataset.end='pc';
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n')[1])}
