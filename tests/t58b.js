const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const tx=()=>document.querySelector('#main').innerText;
try{
A.roleSwitch({value:'hq'});closeDlg();A.reset();
UI.page='content';UI.tab.content='导入';render();
CK('导入页文件选择含 html',/accept="[^"]*\.html/.test(document.querySelector('[data-wc="ciFile"]').outerHTML));
A.ciSample();A.ciRun();
const b=S.cimps[0];
CK('示例批次不含 HTML 时不受影响',b&&b.st==='待确认'&&b.items.every(x=>x.type!=='HTML课程'));
A.cNew({dataset:{}});C.kind='课程';C.type='图文';C.title='测试 HTML 课程';C.cover='示例封面.png';
const html='<html><head><title>测试</title></head><body><h1>测试 HTML 课程</h1><p>正文一句话。</p><script>window.__x=1<\/script></body></html>';
const info=htmlCourseInfo(html,'测试.html');C.html=html;C.htmlInfo={name:'测试.html',title:info.title,size:info.size,scripts:info.scriptTags,inlineHandlers:info.inlineHandlers,externalAssets:info.externalAssets,plain:info.plain};C.intro='1. 正文一句话';C.type='HTML课程';
render();CK('编辑页出现 HTML 预览',document.querySelectorAll('#main .htmlc-frame').length===1);
A.cSave({dataset:{s:'0'}});
const c=S.contents[0];CK('保存后原文件在',!!c.html);CK('保存后纯正文在',c.body.htmlCourse&&/正文一句话/.test(c.body.plain||''));CK('类型为 HTML课程',c.type==='HTML课程');
UI.page='content';UI.tab.content='全部内容';UI.sel.cq={type:'HTML课程'};render();
CK('内容列表可按 HTML课程 筛出',/测试 HTML 课程/.test(tx()));
A.cPvRn({dataset:{id:c.id}});CK('零售通效果弹窗含 iframe',document.querySelectorAll('#dlg .htmlc-frame').length===1);closeDlg();
A.cHtmlPreview({dataset:{id:c.id}});CK('全屏预览为交互沙箱',/allow-scripts/.test(document.querySelector('#dlg iframe').getAttribute('sandbox'))&&!/allow-same-origin/.test(document.querySelector('#dlg iframe').getAttribute('sandbox')));closeDlg();
CK('页面无 undefined / NaN',!/undefined|NaN/.test(tx()));
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n').slice(1,3).join(' | '))}
