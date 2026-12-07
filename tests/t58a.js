const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const tx=()=>document.querySelector('#main').innerText;
/* t58a：HTML 互动课程上传 / 沙箱预览 / 纯正文入库 / 零售通展示 */
try{
A.roleSwitch({value:'hq'});closeDlg();A.reset();
const html='<!DOCTYPE html><html><head><title>应对电车冬季续航焦虑</title><style>.x{color:red}</style><script>window.__bad=1<\/script></head><body>'
  +'<h1>应对电车冬季续航焦虑</h1><h2>客户嘴上问续航，心里装着三件事</h2>'
  +'<button onclick="alert(1)">第一步 · 认同感受</button><p>低温掉电是正常物理现象，不是坏了。</p>'
  +'<img src="https://example.com/a.png"><a href="javascript:alert(1)">危险链接</a>'
  +'</body></html>';
const info=htmlCourseInfo(html,'冬季续航话术.html');
CK('识别 HTML 标题',info.title==='冬季续航话术');
CK('脚本计数',info.scriptTags===1,'实际 '+info.scriptTags);
CK('内联事件计数',info.inlineHandlers===1,'实际 '+info.inlineHandlers);
CK('外链资源计数',info.externalAssets===1,'实际 '+info.externalAssets);
CK('纯正文取到标题和正文',/应对电车冬季续航焦虑/.test(info.plain)&&/低温掉电是正常物理现象/.test(info.plain));
CK('纯正文不含脚本样式标签',!/window\.__bad|\.x\{color/.test(info.plain));
const safe=htmlCourseSafe(html);
CK('外部脚本标签被移除，内联脚本保留',!/<script[^>]+src=/i.test(safe)&&/<script>/.test(safe));
CK('内联事件保留供页内交互',/onclick=/i.test(safe));
CK('清洗移除 javascript href',!/javascript:/i.test(safe));
CK('清洗移除 data:text/html',!/href="data:text\/html/i.test(htmlCourseSafe('<html><head></head><body><a href="data:text/html,alert">x</a></body></html>')));
CK('清洗外链图片地址为占位',!/<img[^>]+https:\/\/example\.com/i.test(safe)&&/about:invalid/.test(safe));
CK('清洗移除 srcset',!/srcset=/i.test(safe));
CK('沙箱 CSP 允许内联交互但禁止外链',/script-src 'unsafe-inline'/.test(safe)&&/connect-src 'none'/.test(safe));
CK('内联脚本保留',/<script>/.test(safe)&&/window\.__bad/.test(safe));
CK('外部脚本被移除',!/<script[^>]+src=/i.test(safe));
CK('沙箱 iframe 允许页内交互但无同源 / 无弹窗',/sandbox="allow-scripts allow-forms"/.test(htmlCourseFrame(html))&&!/allow-same-origin/.test(htmlCourseFrame(html))&&!/allow-modals/.test(htmlCourseFrame(html)));
/* 走真实导入链路：模拟 FileReader 已读结果 */
const st=ciState();st.files=[{name:'冬季续航话术.html',size:'3 KB',html,htmlPlain:info.plain,scripts:info.scriptTags,inlineHandlers:info.inlineHandlers,externalAssets:info.externalAssets}];
A.ciRun();
const b=S.cimps[0];
CK('生成待确认批次',b&&b.st==='待确认');
const item=b.items[0];
CK('导入类型为 HTML课程',item.type==='HTML课程','实际 '+item.type);
CK('标题取自文件名',item.title==='冬季续航话术','实际 '+item.title);
CK('清洗提示不当作失败',b.bad.length===0&&/沙箱中运行/.test(item.secureNote||''),'bad='+b.bad.length);
CK('原文件与纯正文两份素材',(item.assets||[]).some(a=>a.kind===HTML_COURSE_KIND)&&(item.assets||[]).some(a=>a.kind==='文本'));
CK('正文附带纯正文副本',item.body&&item.body.htmlCourse&&/低温掉电/.test(item.body.plain||''));
A.ciConfirm({dataset:{id:b.id}});
const c=S.contents.find(x=>x.title==='冬季续航话术');
CK('确认后生成课程',!!c&&c.kind==='课程');
CK('内容保存 HTML 原文件',!!c.html&&/应对电车冬季续航焦虑/.test(c.html));
CK('内容类型为 HTML课程',c.type==='HTML课程');
CK('知识库保存纯正文字段',c.body&&c.body.htmlCourse&&/低温掉电/.test(c.body.plain||''));
CK('详情页展示沙箱 iframe',(UI.cid=c.id,UI.ctab='内容',UI.page='cdetail',render(),document.querySelectorAll('#main .htmlc-frame').length===1));
CK('详情页有原文件与纯正文素材',/HTML课程/.test(tx())&&/纯正文（入库副本）/.test(tx()));
CK('页面无 undefined / NaN',!/undefined|NaN/.test(tx()));
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n').slice(1,3).join(' | '))}
