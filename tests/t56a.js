const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const tx=()=>document.querySelector('#main').innerText;
const ev=(type,t,o)=>t.dispatchEvent(new PointerEvent(type,Object.assign({bubbles:true,cancelable:true,pointerId:1,button:0,clientX:0,clientY:0},o||{})));
/* t56a：知识图谱可交互画布 */
try{
A.roleSwitch({value:'hq'});closeDlg();A.reset();
UI.page='catalog';UI.tab.catalog='知识图谱';UI.sel.kgView='overview';render();
const act=S.kps.filter(k=>k.st==='启用');const st=kgxState();
CK('画布渲染 49 个节点和 8 个领域分区',document.querySelectorAll('.kgx-n').length===49&&document.querySelectorAll('.kgx-zone').length===8);
const D=kgxData();
CK('关系分两层：安全硬前置 8、同源来自旧目录拆分',D.edges.filter(e=>e.type==='pre').length===P27_HARD_PREREQS.length&&D.edges.filter(e=>e.type==='src').length>=30);
CK('同一对点只画一条线',new Set(D.edges.map(e=>[e.a,e.b].sort().join('~'))).size===D.edges.length&&document.querySelectorAll('.kgx-e').length===D.edges.length);
CK('同源有跨领域关联',D.edges.some(e=>e.type==='src'&&kp(e.a).group!==kp(e.b).group));
CK('节点都在画布内',[...document.querySelectorAll('.kgx-core')].every(c=>{const x=+c.getAttribute('cx'),y=+c.getAttribute('cy');return x>0&&x<KGX.W&&y>0&&y<KGX.H}));
CK('外环颜色与知识点库缺口判定一致',act.every(k=>{const r=document.querySelector('.kgx-n[data-id="'+k.id+'"] .kgx-ring');const s=kpRowStatus(k);const want=s.missTeach?'#e5484d':s.gap?'#e8830c':'#12a36b';return r&&r.getAttribute('stroke')===want}));
CK('P0 点有虚线外圈',document.querySelectorAll('.kgx-p0').length===act.filter(k=>k.pri==='P0').length);
CK('统计条：知识点 / 安全硬前置 / 同源 / 缺口',[...document.querySelectorAll('.kgx-kpi b')].map(x=>+x.textContent).join()===[49,P27_HARD_PREREQS.length,D.edges.filter(e=>e.type==='src').length,act.filter(k=>kpRowStatus(k).gap).length].join());
CK('图例 8 个领域且每个可点',document.querySelectorAll('.kgx-legend .kgx-lg[data-g]').length>=8);
CK('节点可聚焦且有无障碍名称',[...document.querySelectorAll('.kgx-n')].every(n=>n.getAttribute('tabindex')==='0'&&/缺|齐备/.test(n.getAttribute('aria-label'))));
/* 悬停 / 点击 */
const core=id=>document.querySelector('.kgx-n[data-id="'+id+'"] .kgx-core');
const r0=core('XM-S07').getBoundingClientRect();const cx=r0.left+r0.width/2,cy=r0.top+r0.height/2;
ev('pointermove',core('XM-S07'),{clientX:cx,clientY:cy});
CK('悬停聚焦邻居：其余节点变淡、相关线高亮',st.hover==='XM-S07'&&document.querySelectorAll('.kgx-n.dim').length>=30&&document.querySelectorAll('.kgx-e.hot').length>=5);
ev('pointerdown',core('XM-S07'),{clientX:cx,clientY:cy});ev('pointerup',core('XM-S07'),{clientX:cx,clientY:cy});
CK('点击打开详情面板',st.focus==='XM-S07'&&/同条件竞品比较/.test(document.querySelector('#kgx_side').innerText)&&/先学/.test(document.querySelector('#kgx_side').innerText)&&/同源/.test(document.querySelector('#kgx_side').innerText));
CK('详情面板有能讲能考能练和缺口',document.querySelectorAll('.kgx-chip').length===3&&document.querySelector('.kgx-gaps,.chk.ok'));
A.kgxFocus({dataset:{id:'XM-S06'}});CK('面板里的关联可跳转',st.focus==='XM-S06'&&/XM-S06/.test(document.querySelector('#kgx_side').innerText));
A.kgxClear();CK('关闭详情回到说明',!st.focus&&/怎么看这张图/.test(document.querySelector('#kgx_side').innerText));
/* 拖节点 / 平移 / 缩放 */
const c2=core('XM-S07');const x0=+c2.getAttribute('cx');
const r1=c2.getBoundingClientRect();const px=r1.left+r1.width/2,py=r1.top+r1.height/2;
ev('pointerdown',c2,{clientX:px,clientY:py});ev('pointermove',c2,{clientX:px+50,clientY:py+30});ev('pointerup',c2,{clientX:px+50,clientY:py+30});
CK('拖动节点会移动它，且不触发打开详情',+core('XM-S07').getAttribute('cx')!==x0&&!st.focus);
const svg=document.getElementById('kgx_svg');
ev('pointerdown',svg,{clientX:300,clientY:300});ev('pointermove',svg,{clientX:350,clientY:320});ev('pointerup',svg,{clientX:350,clientY:320});
CK('拖动空白处平移',st.x!==0||st.y!==0);
const z0=st.z;svg.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:-120,clientX:300,clientY:300}));
CK('滚轮缩放且有上下限',st.z>z0&&(()=>{for(let i=0;i<40;i++)svg.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:-120,clientX:300,clientY:300}));const hi=st.z;for(let i=0;i<80;i++)svg.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:120,clientX:300,clientY:300}));return hi<=KGX.maxZ+1e-6&&st.z>=KGX.minZ-1e-6})());
CK('缩放后小地图和比例显示同步',/%/.test(document.querySelector('.kgx-hud').textContent)&&!!document.querySelector('.kgx-vp'));
A.kgxReset();CK('重置视图回到默认位置并清掉拖动',st.z===1&&st.x===0&&st.y===0&&Object.keys(st.pos).length===0);
/* 筛选 */
A.kgxOnly({dataset:{g:'销售旅程'}});CK('点图例只看一个领域',st.only==='销售旅程'&&document.querySelectorAll('.kgx-n:not(.dim)').length===12);
A.kgxOnly({dataset:{g:'销售旅程'}});CK('再点一次取消',!st.only);
A.kgxScope({dataset:{v:'p0'}});CK('只看 P0',document.querySelectorAll('.kgx-n:not(.dim)').length===act.filter(k=>k.pri==='P0').length);
A.kgxScope({dataset:{v:'gap'}});CK('只看缺口，口径同知识点库',document.querySelectorAll('.kgx-n:not(.dim)').length===act.filter(k=>kpRowStatus(k).gap).length);
A.kgxScope({dataset:{v:'all'}});
A.kgxLayer({dataset:{k:'src'},checked:false});CK('关掉同源只剩安全硬前置',document.querySelectorAll('.kgx-e').length===P27_HARD_PREREQS.length&&document.querySelectorAll('.kgx-e.src').length===0);
A.kgxLayer({dataset:{k:'src'},checked:true});
A.kgQ({value:'充电'});CK('搜索命中高亮',document.querySelectorAll('.kgx-n.hit').length>=1);A.kgQ({value:'XM-S07'});CK('也能按编号搜',document.querySelectorAll('.kgx-n.hit').length===1);A.kgQ({value:''});
/* 键盘 */
const n=document.querySelector('.kgx-n[data-id="XM-P06"]');n.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
CK('键盘回车打开详情',st.focus==='XM-P06');
document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));CK('Esc 关闭详情',!st.focus);
/* 与单点视图共存 */
A.kgView({dataset:{v:'focus'}});CK('单点关系视图仍可用',document.querySelectorAll('.kg-col').length===4);
A.kgView({dataset:{v:'overview'}});
CK('页面无 undefined / NaN',!/undefined|NaN/.test(document.querySelector('#main').innerHTML));
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n').slice(1,3).join(' | '))}
