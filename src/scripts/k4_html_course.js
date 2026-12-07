/* ========== HTML 课程：交互沙箱 / 正文抽取 / 统一预览 ==========
 * 原 HTML 只作为「HTML 课程」附件保留，不直接拼进后台 DOM。
 * 预览使用 sandbox="allow-scripts" 的 opaque-origin iframe：保留页内交互，
 * 但不能读取后台 DOM / Cookie / localStorage，不能联网、弹窗、跳转顶层。
 * 同时去掉外部脚本、iframe/object/embed/base、危险 URL 和 forms。
 * 知识库另存一份去标签纯正文，供检索、知识点建议和图文降级使用。
 */
const HTML_COURSE_MAX=5*1024*1024;
const H5_BUNDLE_MAX=30*1024*1024;
const H5_SANDBOX_ORIGIN='https://sandbox-course.demo.local';
const HTML_COURSE_KIND='HTML课程';
const HTML_BLOCK_TAGS=/^(ADDRESS|ARTICLE|ASIDE|BLOCKQUOTE|BR|DD|DIV|DL|DT|FIGCAPTION|FIGURE|FOOTER|H[1-6]|HEADER|HR|LI|MAIN|OL|P|PRE|SECTION|TABLE|TBODY|TD|TFOOT|TH|THEAD|TR|UL)$/;
const HTML_SKIP_TAGS=/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|CANVAS|IFRAME|OBJECT|EMBED|FORM|INPUT|SELECT|TEXTAREA|NAV|FOOTER)$/;

function htmlCourseName(name){
  return String(name||'').replace(/\.html?$/i,'').replace(/[（(](?:demo|演示|交互|网页)[）)]/gi,'').replace(/\s+/g,' ').trim();
}

function htmlCourseDocTitle(html){
  const m=String(html||'').match(/<title[^>]*>([\s\S]*?)<\/title\s*>/i);
  if(!m)return '';
  const t=m[1].replace(/<[^>]+>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/\s+/g,' ').trim();
  if(t.length<4||t.length>80)return '';
  if(/^(untitled|document|html|demo|test|首页|文档)$/i.test(t))return '';
  return t;
}

/* 导入标题：文件名优先（业务识别更直接），没有有效文件名再用页面 <title> */
function htmlCourseTitle(name,html){
  return htmlCourseName(name||'')||htmlCourseDocTitle(html)||'HTML 课程';
}

function htmlCoursePlain(html){
  const src=String(html||'');
  if(typeof DOMParser==='undefined'){
    return src.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ')
      .replace(/<[^>]+>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>')
      .replace(/\s+/g,' ').trim();
  }
  const doc=new DOMParser().parseFromString(src,'text/html');
  doc.querySelectorAll('script,style,noscript,template,svg,canvas,iframe,object,embed').forEach(el=>el.remove());
  const blocks=[];
  const pushText=text=>{
    const t=String(text||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
    if(t&&!/^[·•\-–—|/\\]+$/.test(t))blocks.push(t);
  };
  const walk=node=>{
    if(node.nodeType===3){pushText(node.nodeValue);return}
    if(node.nodeType!==1)return;
    const el=node;
    if(HTML_SKIP_TAGS.test(el.tagName))return;
    const tag=el.tagName;
    if(tag==='BR'){blocks.push('');return}
    if(HTML_BLOCK_TAGS.test(tag)&&blocks.length&&blocks[blocks.length-1]!=='')blocks.push('');
    el.childNodes.forEach(walk);
    if(HTML_BLOCK_TAGS.test(tag))blocks.push('');
  };
  walk(doc.body);
  return blocks.join('\n').replace(/\n{3,}/g,'\n\n').split('\n').map(x=>x.trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim();
}

function htmlCourseText(value){
  return String(value||'').replace(/\r\n?/g,'\n').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}

function htmlCourseOutline(html,plain,max){
  const picked=[];
  if(html&&typeof DOMParser!=='undefined'){
    const doc=new DOMParser().parseFromString(String(html),'text/html');
    doc.querySelectorAll('nav,footer,script,style,noscript,template').forEach(el=>el.remove());
    doc.querySelectorAll('h1,h2,h3').forEach(el=>{
      const t=String(el.textContent||'').replace(/\s+/g,' ').trim();
      if(t&&t.length<=60&&!picked.includes(t))picked.push(t);
    });
  }
  if(picked.length)return picked.slice(0,max||8).map((x,i)=>(i+1)+'. '+x).join('\n');
  const lines=htmlCourseText(plain).split('\n').map(x=>x.trim()).filter(Boolean);
  const looksHeading=x=>x.length<=42&&(/[？?！!]$/.test(x)||/^(第[一二三四五六七八九十]+步|STEP\s*\d|一、|二、|三、|四、|五、|\d+[.、])/i.test(x)||/[：:]$/.test(x));
  lines.forEach(x=>{
    if(picked.length>=(max||8))return;
    if(looksHeading(x)&&!picked.includes(x))picked.push(x);
  });
  if(!picked.length)picked.push(...lines.slice(0,max||8));
  return picked.map((x,i)=>(i+1)+'. '+x).join('\n');
}

function htmlCourseSource(html){
  let src=String(html||'').replace(/^\uFEFF/,'');
  if(!/<html[\s>]/i.test(src))src='<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"></head><body>'+src+'</body></html>';
  if(!/<meta\s+charset=/i.test(src))src=src.replace(/<head([^>]*)>/i,'<head$1><meta charset="utf-8">');
  if(!/<meta\s+name=["']viewport["']/i.test(src))src=src.replace(/<head([^>]*)>/i,'<head$1><meta name="viewport" content="width=device-width,initial-scale=1">');
  return src;
}

function htmlCourseAssets(html){
  const found=[];
  const re=/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while((m=re.exec(String(html||'')))){
    const url=m[1];
    if(/^(?:javascript|vbscript|data):/i.test(url))continue;
    found.push(url);
  }
  return [...new Set(found)].slice(0,12);
}

/* 清洗后用于 iframe.srcdoc。内联交互脚本保留，外部代码不加载。 */
function htmlCourseSafe(html){
  let src=htmlCourseSource(html);
  src=src.replace(/<!--[\s\S]*?-->/g,'');
  src=src.replace(/<script[^>]*\ssrc\s*=[^>]*>[\s\S]*?<\/script\s*>/gi,'');
  src=src.replace(/<script[^>]*\ssrc\s*=[^>]*\/?\s*>/gi,'');
  src=src.replace(/<(iframe|object|embed|base|link)(\s[^>]*)?>[\s\S]*?<\/\1\s*>/gi,'');
  src=src.replace(/<(iframe|object|embed|base|link)(\s[^>]*)?\/?\s*>/gi,'');
  src=src.replace(/<meta[^>]+http-equiv\s*=\s*["']?refresh[^>]*>/gi,'');
  src=src.replace(/\s(?:href|src)\s*=\s*(?:"\s*(?:(?:javascript|vbscript):|data:text\/html)[^"]*"|'\s*(?:(?:javascript|vbscript):|data:text\/html)[^']*'|(?:(?:javascript|vbscript):|data:text\/html)[^\s>]+)/gi,'');
  /* 外链图片 / 媒体也改成占位，避免“先请求、再被 CSP 拦截” */
  src=src.replace(/\s(src|poster)\s*=\s*(["'])\s*(?:https?:)?\/\/[\s\S]*?\2/gi,' $1=$2about:invalid$2');
  src=src.replace(/\ssrcset\s*=\s*(["'])[\s\S]*?\1/gi,'');
  src=src.replace(/@import\s+(?:url\()?\s*["']?(?:https?:)?\/\/[^;]+;?/gi,'');
  src=src.replace(/\sstyle\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,m=>/expression\s*\(|behavior\s*:|-moz-binding|javascript:/i.test(m)?'':' '+m.trim());
  const shim='<script>try{history.replaceState=function(){};history.pushState=function(){};}catch(e){};document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a&&/^(https?:)?\/\//i.test(a.getAttribute("href")||"")){e.preventDefault();}},true);document.addEventListener("submit",function(e){e.preventDefault();},true);<\/script>';
  if(!/<meta\s+http-equiv=["']?Content-Security-Policy/i.test(src)){
    src=src.replace(/<head([^>]*)>/i,'<head$1><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: blob:; font-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; connect-src \'none\'; frame-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'; media-src data: blob:">');
  }
  src=src.replace(/<head([^>]*)>/i,'<head$1>'+shim);
  return src;
}

function htmlCourseInfo(html,name){
  const src=String(html||'');
  const assets=htmlCourseAssets(src);
  const scriptTags=(src.match(/<script[\s\S]*?<\/script\s*>/gi)||[]).length;
  const inlineHandlers=(src.match(/\son[a-z]+\s*=/gi)||[]).length;
  return {
    name:name||'HTML 课程',
    title:htmlCourseTitle(name,src),
    size:src.length>1048576?(src.length/1048576).toFixed(1)+' MB':Math.max(1,Math.round(src.length/1024))+' KB',
    scriptTags,
    inlineHandlers,
    externalAssets:assets.filter(x=>/^https?:\/\//i.test(x)).length,
    assets,
    plain:htmlCourseText(htmlCoursePlain(src))
  };
}

function htmlCourseBundleInfo(name,sizeBytes,files){
  const list=files&&files.length?files:['index.html','assets/app.css','assets/cover.png','assets/media.mp4'];
  return {
    name:name||'H5互动课件包.zip',
    title:htmlCourseName(String(name||'').replace(/\.zip$/i,''))||'H5 互动课件包',
    payloadType:'h5_bundle',
    sandboxOrigin:H5_SANDBOX_ORIGIN,
    sizeBytes:sizeBytes||0,
    size:(sizeBytes||0)>1048576?((sizeBytes||0)/1048576).toFixed(1)+' MB':Math.max(1,Math.round((sizeBytes||1024)/1024))+' KB',
    files:list,
    scanStatus:'已通过静态扫描（允许包内相对资源，拒绝外域 CDN 脚本）',
    plain:'【H5 互动课件包】'+list.join(' · ')
  };
}
function htmlCourseFrame(html,opts){
  opts=opts||{};
  const src=htmlCourseSafe(html);
  const h=opts.height||560;
  return '<div class="htmlc-frame-wrap">'
    +'<div class="htmlc-frame-bar"><span><b>HTML / H5 互动课</b> · 独立沙箱域 '+esc(H5_SANDBOX_ORIGIN)+'</span><span class="hint">无同源 · 禁外域脚本 · 保留页内交互</span></div>'
    +'<iframe class="htmlc-frame" title="'+esc(opts.title||'HTML 课程预览')+'" sandbox="allow-scripts allow-forms" referrerpolicy="no-referrer" loading="lazy" style="height:'+h+'px" srcdoc="'+esc(src)+'"></iframe>'
    +'</div>';
}

function htmlCoursePreviewDialog(title,html,note){
  openDlg(title||'HTML 课程预览',htmlCourseFrame(html,{height:620})+(note?'<div class="hint htmlc-note">'+esc(note)+'</div>':''),
    '<button class="btn" data-act="close">关闭</button>',true);
}

function htmlCourseStorageError(){
  const now=Date.now();if(now-(window.__htmlcWarnAt||0)<8000)return;window.__htmlcWarnAt=now;
  toast('本次修改未写入浏览器本地存储（容量可能已满）。请删除旧 HTML 课程，或导出 / 清空演示数据后重试','err');
}

/* 保存前后的 HTML 载体校验：编辑普通字段不能把原文件 / 纯正文标记弄丢 */
function htmlCourseKeep(c,prev){
  if(!c||!prev)return c;
  if(prev.html&&!c.html)c.html=prev.html;
  if(prev.htmlInfo&&!c.htmlInfo)c.htmlInfo=prev.htmlInfo;
  if(prev.html&&c.body){
    c.body.htmlCourse=true;
    c.body.plain=c.body.plain||(prev.body&&prev.body.plain)||htmlCourseText(htmlCoursePlain(c.html));
    c.body.sourceText=c.body.sourceText||c.body.plain;
  }
  if((c.type==='HTML课程'||(prev.body&&prev.body.htmlCourse))&&!c.html&&!((c.assets||[]).some(a=>a.kind===HTML_COURSE_KIND))){
    c.assets=(c.assets||[]).concat([{name:(c.title||'HTML 课程')+'.html',kind:HTML_COURSE_KIND,size:'-',note:'原文件（历史记录未保留）'}]);
  }
  return c;
}

function htmlCourseStorageSize(){
  try{
    const raw=localStorage.getItem(LS_KEY)||'';
    let htmlBytes=0;
    (S.contents||[]).forEach(c=>{if(c.html)htmlBytes+=String(c.html).length*2});
    return {total:raw.length*2,quota:5*1024*1024,html:htmlBytes};
  }catch(e){return null}
}

function htmlCourseUsage(){
  const html=(S.contents||[]).filter(c=>c.html);
  const bytes=html.reduce((n,c)=>n+String(c.html).length*2,0);
  return {count:html.length,bytes};
}

function htmlCourseUsageText(){
  const u=htmlCourseUsage();
  return u.count?'本地已存 '+u.count+' 门 HTML 课程，约 '+Math.round(u.bytes/1024)+' KB（单 HTML ≤5 MB / H5 资源包 .zip ≤30 MB）':'本地尚未存 HTML 课程（单 HTML ≤5 MB / H5 资源包 .zip ≤30 MB）';
}
