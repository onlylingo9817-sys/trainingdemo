const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const dlg=()=>document.querySelector('#dlg')?document.querySelector('#dlg').innerText:'';
/* t59b：内容简化状态机 + 双轨修订 + L0/L1/L2发布与锚题门禁 + 4类红线 + H5资源包 + AI变更包 */
try{
A.reset();A.roleSwitch({value:'hq'});closeDlg();
/* 1. 双轨修订 + 3档发布 + L2 锚题前置硬门禁 */
const qRef=S.qs.find(q=>q.role==='锚题'&&q.st==='已定稿'&&q.src&&content(q.src)&&content(q.src).st==='已定稿');
const c=qRef?content(qRef.src):S.contents.find(x=>x.st==='已定稿'&&x.pubSt==='已上架');
if(c&&!S.qs.some(q=>q.src===c.id&&q.role==='锚题'&&q.st==='已定稿')){
  S.qs.unshift({id:'Q_L2_GATE',kp:(c.kps&&c.kps[0])||'XM-P02',type:'单选',role:'锚题',stem:'测试门禁锚题',opts:['A','B'],ans:[0],why:'核对',lv:1,src:c.id,st:'已定稿',owner:'刘翔',created:today,stat:{n:0,ok:0}});
}
CK('存在关联已定稿锚题的生效中内容',!!c,c&&c.id);
const oldPubVer=c.pubVer||c.ver;
A.cEdit({dataset:{id:c.id}});
C.title=c.title+'（修订）';
A.cSave({dataset:{s:'0'}});
CK('编辑生效中内容只产生草稿修订版本，保留原线上版本标识',c.st==='草稿'&&c.draftVer>oldPubVer&&c.pubSt==='已上架');
c.st='已定稿';
const blockRes=p27PublishVersion(c.id,'L2',{visibility:'RETAIL_LIVE'});
CK('L2 口径大改在旧锚题未核对时被前置硬门禁拦截',blockRes.blocked===true&&blockRes.anchors.length>=1);
const syncN=p27SyncAnchorsForL2(c.id);
CK('核对同步受影响锚题后门禁解除',syncN>=1&&p27AffectedAnchors(c.id).length===0);
const t0=S.tasks.length;
const okRes=p27PublishVersion(c.id,'L2',{visibility:'RETAIL_LIVE',anchorsConfirmed:true});
CK('L2 发布成功并生成精准补学任务',okRes.ok&&okRes.tasksAdded>=1&&S.tasks.length===t0+okRes.tasksAdded);
/* L0 静默修正不增加补学任务 */
const t1=S.tasks.length;
const l0Res=p27PublishVersion(c.id,'L0',{visibility:'PROJECT_ONLY'});
CK('L0 静默修正不打扰一线且可切换为仅项目可用',l0Res.ok&&l0Res.tasksAdded===0&&S.tasks.length===t1&&c.visibility==='PROJECT_ONLY');
/* 2. 4 类红线门禁 */
const adasC=C0({id:'N_TEST_ADAS',title:'SU7 辅助驾驶边界与 AEB 说明',kind:'话术',type:'图文',st:'审核中',pubSt:'未上架',kps:['XM-P08'],mainKp:'XM-P08'});
CK('辅助驾驶与安全边界命中红线并被强制门禁',rvTriggers(adasC).includes('辅助驾驶与安全边界红线')&&rvNeedsGate(adasC));
const finC=C0({id:'N_TEST_FIN',title:'限时首付金融贴息方案',kind:'话术',type:'图文',st:'审核中',pubSt:'未上架',kps:['XM-O04'],mainKp:'XM-O04'});
CK('金融价格命中红线并被强制门禁',rvTriggers(finC).includes('金融价格红线')&&rvNeedsGate(finC));
/* 3. H5 资源包(.zip)校验信息与 AI 变更包 */
const binfo=htmlCourseBundleInfo('YU7互动展厅.zip',12*1024*1024);
CK('H5 .zip 资源包支持 30MB 规格与独立沙箱域声明',binfo.payloadType==='h5_bundle'&&binfo.sandboxOrigin===H5_SANDBOX_ORIGIN&&H5_BUNDLE_MAX===30*1024*1024);
const cLen=S.contents.length,qLen=S.qs.length,dLen=S.drills.length;
const pkg=p27AiChangePack('2027 款续航口径与国补置换政策更新','SU7','演示年款A');
const cm=p27CommitChangePack(pkg);
CK('AI 变更包一次生成 1 条讲解草稿 + 3 道锚题草稿 + 1 个演练草稿',!!cm&&S.contents.length===cLen+1&&S.qs.length===qLen+3&&S.drills.length===dLen+1);
A.p27AiPackOpen();
CK('工作台新品/政策更新助手弹窗可打开',/新品 \/ 政策更新助手/.test(dlg()));
closeDlg();
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n')[1])}
