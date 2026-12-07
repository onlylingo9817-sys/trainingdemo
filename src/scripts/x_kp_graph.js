/* 知识图谱 v2：可交互画布。接管「全貌」视图，「单点关系」视图仍用 u_product.js 的四栏。
 * 交互：拖动平移、滚轮缩放、拖节点、悬停聚焦邻居、点击打开详情面板、图例开关领域、关系层开关、搜索、小地图。
 * 数据：先学 / 相关取自知识点的 pre / rel；「同源」关系取自旧目录拆分合并（KP_V13_DATA.mig）和共用讲解，只是演示用的关联，不是业务确认的依赖。
 * 布局是确定性的（同一份数据每次一样），不跑实时物理；拖动只在当前页面内生效，刷新后回到默认布局。
 */
const KGX={W:1100,H:640,minZ:.45,maxZ:3.2};
const kgxState=()=>UI.sel.kgx||(UI.sel.kgx={z:1,x:0,y:0,off:{},layers:{pre:true,src:true},focus:'',hover:'',only:'',scope:'all',pos:{}});

/* ---------- 数据 ---------- */
function kgxData(){
  const act=S.kps.filter(k=>k.st==='启用');const ids=new Set(act.map(k=>k.id));
  const pairs={};const add=(a,b,type,why)=>{if(a===b||!ids.has(a)||!ids.has(b))return;const key=[a,b].sort().join('~');if(pairs[key]){if(why&&pairs[key].why.indexOf(why)<0)pairs[key].why.push(why);return}pairs[key]={a,b,type,why:why?[why]:[]}};
  act.forEach(k=>(k.pre||[]).forEach(p=>add(p,k.id,'pre','先学')));
  act.forEach(k=>(k.rel||[]).forEach(r=>add(k.id,r,'pre','')));
  /* 同源：旧目录里同一条被拆进多个新点，说明这几个点讲的是同一件事的不同侧面 */
  if(typeof KP_V13_DATA!=='undefined'&&typeof kpV13Ids==='function')KP_V13_DATA.mig.forEach(m=>{const a=kpV13Ids(m);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)add(a[i],a[j],'src','旧「'+m.name+'」拆分')});
  (S.contents||[]).forEach(c=>{if(c.kpMap==='待整理')return;const a=(c.kps||[]).filter(x=>ids.has(x));for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)add(a[i],a[j],'src','共用讲解「'+c.title+'」')});
  const edges=Object.values(pairs);
  const deg={};edges.forEach(e=>{deg[e.a]=(deg[e.a]||0)+1;deg[e.b]=(deg[e.b]||0)+1});
  return {act,edges,deg};
}
function kgxStatus(k){
  const s=kpRowStatus(k);
  return {teach:!s.missTeach,exam:!s.missQ,drill:!s.missD,level:s.missTeach?'err':s.gap?'warn':'ok',gap:s.gap,s};
}

/* ---------- 布局：八个领域各占一个扇区；扇区内按数量选形状（≤3 成弧，其余围成一圈或双圈），先学链沿圈顺序走 ---------- */
function kgxLayout(D){
  const order=kpGroupOrder();const n=order.length;const cx=KGX.W/2,cy=KGX.H/2;
  const groups={};order.forEach(g=>groups[g]=[]);D.act.forEach(k=>groups[kgGroupOf(k)].push(k));
  /* 领域半径随点数增长，大领域在左右两侧给更多空间（画布是横向的） */
  const sizeOf=g=>{const m=groups[g].length;return m<=3?40:m<=8?64:112};
  const hub={};const pos={};
  /* 把领域均匀放在椭圆上，大领域错开排，避免相邻两个都很大时互相压住 */
  const sorted=order.slice();
  const seq=[];const big=sorted.filter(g=>groups[g].length>8),small=sorted.filter(g=>groups[g].length<=8);
  let bi=0,si=0;for(let i=0;i<n;i++){if(i%3===0&&bi<big.length)seq.push(big[bi++]);else if(si<small.length)seq.push(small[si++]);else if(bi<big.length)seq.push(big[bi++])}
  const rx=KGX.W*.38,ry=KGX.H*.36;
  /* 保持原领域顺序在圆周上（图例顺序 = 圆周顺序），只在需要时微调角度 */
  order.forEach((g,gi)=>{
    const ang=-Math.PI/2+gi/n*Math.PI*2;
    hub[g]={x:cx+Math.cos(ang)*rx,y:cy+Math.sin(ang)*ry,ang,r:sizeOf(g)};
  });
  order.forEach(g=>{
    const list=groups[g].slice().sort((a,b)=>String(a.code).localeCompare(String(b.code)));
    const h=hub[g];const m=list.length;
    if(m===1){pos[list[0].id]={x:h.x,y:h.y};return}
    if(m<=3){
      const tang=h.ang+Math.PI/2;
      list.forEach((k,i)=>{const t=(i-(m-1)/2)*54;pos[k.id]={x:h.x+Math.cos(tang)*t,y:h.y+Math.sin(tang)*t}});
      return;
    }
    /* 围成一圈（多于 9 个时内外两圈），按编号顺序绕圈，所以先学链是一条连续的环 */
    const rings=m>9?[Math.ceil(m*.62),m-Math.ceil(m*.62)]:[m];
    let idx=0;
    rings.forEach((cnt,ri)=>{
      const rad=ri===0?h.r*(rings.length>1?1:.82):h.r*.46;
      for(let i=0;i<cnt;i++){
        const a=h.ang+Math.PI+(i/cnt)*Math.PI*2+ri*.3;
        pos[list[idx++].id]={x:h.x+Math.cos(a)*rad*1.12,y:h.y+Math.sin(a)*rad*.9};
      }
    });
  });
  return {order,hub,pos,groups};
}
function kgxPos(L,id){const st=kgxState();return st.pos[id]||L.pos[id]}
function kgxRadius(k,deg){return Math.min(24,9+Math.sqrt(kpWeak(k))*1.35+(deg||0)*.45)}

/* ---------- 渲染 ---------- */
const KGX_LEVEL={ok:'#12a36b',warn:'#e8830c',err:'#e5484d'};
function kgxVisible(k,st){
  if(st.only&&kgGroupOf(k)!==st.only)return false;
  if(st.scope==='gap'&&!kgxStatus(k).gap)return false;
  if(st.scope==='p0'&&k.pri!=='P0')return false;
  return true;
}
function kgxNeighbors(D,id){
  const s=new Set([id]);D.edges.forEach(e=>{if(e.a===id)s.add(e.b);if(e.b===id)s.add(e.a)});return s;
}
function kgxCurve(p,q,cx,cy,bow){
  const mx=(p.x+q.x)/2,my=(p.y+q.y)/2;
  const dx=q.x-p.x,dy=q.y-p.y;const len=Math.sqrt(dx*dx+dy*dy)||1;
  /* 弧线朝画布外侧弯，跨领域的线不会压在节点上 */
  const nx=-dy/len,ny=dx/len;const sign=((mx-cx)*nx+(my-cy)*ny)>=0?1:-1;
  const off=Math.min(90,len*bow)*sign;
  return 'M'+p.x.toFixed(1)+' '+p.y.toFixed(1)+' Q'+(mx+nx*off).toFixed(1)+' '+(my+ny*off).toFixed(1)+' '+q.x.toFixed(1)+' '+q.y.toFixed(1);
}
function kgxSvg(D,L,st){
  const q=(UI.sel.kgQ||'').trim().toLowerCase();
  const focus=st.hover||st.focus;const nb=focus?kgxNeighbors(D,focus):null;
  const byId={};D.act.forEach(k=>byId[k.id]=k);
  const cx=KGX.W/2,cy=KGX.H/2;
  /* 领域底色：每个领域一个柔和的色块 + 标题，一眼看清分区 */
  const hubs=L.order.map(g=>{
    const members=L.groups[g].filter(k=>kgxVisible(k,st));const h=L.hub[g];
    const col=KG_COLORS[g]||KG_COLORS['其他'];
    const off=st.only&&st.only!==g;
    const total=L.groups[g].length,gaps=L.groups[g].filter(k=>kgxStatus(k).gap).length;
    const ps=L.groups[g].map(k=>kgxPos(L,k.id));const mx=ps.reduce((a,p)=>a+p.x,0)/ps.length,my=ps.reduce((a,p)=>a+p.y,0)/ps.length;
    const rr=Math.max(...ps.map(p=>Math.hypot(p.x-mx,p.y-my)))+44;
    return '<g class="kgx-zone'+(off?' off':'')+'" data-g="'+esc(g)+'"><circle cx="'+mx.toFixed(1)+'" cy="'+my.toFixed(1)+'" r="'+rr.toFixed(1)+'" fill="'+col+'" fill-opacity=".055" stroke="'+col+'" stroke-opacity=".22" stroke-dasharray="3 5"/>'
      +'<text class="kgx-zt" x="'+mx.toFixed(1)+'" y="'+(my-rr-9).toFixed(1)+'" text-anchor="middle" fill="'+col+'">'+esc(g)+' · '+total+(gaps?'<tspan class="kgx-zg"> 缺口 '+gaps+'</tspan>':'')+'</text></g>';
  }).join('');
  const edgeSvg=D.edges.filter(e=>st.layers[e.type]).map(e=>{
    const A_=byId[e.a],B_=byId[e.b];if(!A_||!B_||!kgxVisible(A_,st)||!kgxVisible(B_,st))return '';
    const p=kgxPos(L,e.a),r=kgxPos(L,e.b);
    const cross=kgGroupOf(A_)!==kgGroupOf(B_);
    const hot=nb&&nb.has(e.a)&&nb.has(e.b)&&(e.a===focus||e.b===focus);
    const dim=nb&&!hot;
    const ca=KG_COLORS[kgGroupOf(A_)]||'#98a2b3',cb=KG_COLORS[kgGroupOf(B_)]||'#98a2b3';
    const stroke=hot?(cross?cb:ca):(e.type==='src'?'#c3b8f5':'#b4bcc9');
    const d=cross||e.type==='src'?kgxCurve(p,r,cx,cy,.22):'M'+p.x.toFixed(1)+' '+p.y.toFixed(1)+' L'+r.x.toFixed(1)+' '+r.y.toFixed(1);
    return '<path class="kgx-e'+(hot?' hot':'')+(dim?' dim':'')+(e.type==='src'?' src':'')+'" d="'+d+'" stroke="'+stroke+'" fill="none" stroke-width="'+(hot?2.2:e.type==='src'?1:1.3)+'"'+(e.type==='src'?' stroke-dasharray="4 4"':'')+'/>';
  }).join('');
  const topW=new Set(st.z>=1.5?D.act.map(k=>k.id):D.act.slice().sort((a,b)=>kpWeak(b)-kpWeak(a)).slice(0,3).map(k=>k.id));
  const nodeSvg=D.act.map(k=>{
    const p=kgxPos(L,k.id);const deg=D.deg[k.id]||0;const r=kgxRadius(k,deg);const s=kgxStatus(k);
    const col=KG_COLORS[kgGroupOf(k)]||KG_COLORS['其他'];
    const vis=kgxVisible(k,st);const hit=q&&(k.name.toLowerCase().includes(q)||String(k.code).toLowerCase().includes(q));
    const dim=!vis||(q&&!hit)||(nb&&!nb.has(k.id));
    const on=st.focus===k.id;
    const label=on||hit||st.hover===k.id||(nb&&nb.has(k.id)&&vis)||(!focus&&!q&&topW.has(k.id));
    const nm=k.name.length>12?k.name.slice(0,12)+'…':k.name;
    /* 外环 = 是否齐备：绿 齐 / 橙 缺题或演练 / 红 缺讲解；内圆 = 领域色；P0 加一圈虚线 */
    return '<g class="kgx-n'+(dim?' dim':'')+(on?' on':'')+(hit?' hit':'')+'" data-id="'+esc(k.id)+'" tabindex="0" role="button" aria-label="'+esc(k.name+'，'+kgGroupOf(k)+'，'+(s.level==='ok'?'已齐备':s.level==='warn'?'缺题或演练':'缺讲解'))+'">'
      +(k.pri==='P0'?'<circle class="kgx-p0" cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="'+(r+8).toFixed(1)+'" fill="none" stroke="'+col+'" stroke-opacity=".35" stroke-dasharray="2 3"/>':'')
      +'<circle class="kgx-ring" cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="'+(r+3.2).toFixed(1)+'" fill="#fff" stroke="'+KGX_LEVEL[s.level]+'" stroke-width="2.6"/>'
      +'<circle class="kgx-core" cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="'+r.toFixed(1)+'" fill="'+col+'" fill-opacity=".9"/>'
      +(label?'<text class="kgx-lb" x="'+p.x.toFixed(1)+'" y="'+(p.y+r+17).toFixed(1)+'" text-anchor="middle">'+esc(nm)+'</text>':'')
      +'</g>';
  }).join('');
  return '<g class="kgx-world" transform="translate('+st.x.toFixed(1)+' '+st.y.toFixed(1)+') scale('+st.z.toFixed(3)+')">'+hubs+edgeSvg+nodeSvg+'</g>';
}
function kgxMini(D,L,st){
  const dots=D.act.map(k=>{const p=kgxPos(L,k.id);return '<circle cx="'+(p.x/KGX.W*100).toFixed(1)+'" cy="'+(p.y/KGX.H*63).toFixed(1)+'" r="1.7" fill="'+(KG_COLORS[kgGroupOf(k)]||'#98a2b3')+'"/>'}).join('');
  const vw=KGX.W/st.z,vh=KGX.H/st.z;
  const vx=Math.max(0,Math.min(100,-st.x/st.z/KGX.W*100)),vy=Math.max(0,Math.min(63,-st.y/st.z/KGX.H*63));
  return '<svg class="kgx-mini" viewBox="0 0 100 63" aria-hidden="true"><rect x="0" y="0" width="100" height="63" fill="#f7f8fb"/>'+dots+'<rect class="kgx-vp" x="'+vx.toFixed(1)+'" y="'+vy.toFixed(1)+'" width="'+Math.min(100-vx,vw/KGX.W*100).toFixed(1)+'" height="'+Math.min(63-vy,vh/KGX.H*63).toFixed(1)+'"/></svg>';
}
function kgxPanel(D,L,st){
  const id=st.focus;const k=id&&D.act.find(x=>x.id===id);
  if(!k){
    const g=L.order.map(n=>{const m=L.groups[n];const gap=m.filter(x=>kgxStatus(x).gap).length;const col=KG_COLORS[n]||KG_COLORS['其他'];
      return '<div class="kgx-pg" data-act="kgxOnly" data-g="'+esc(n)+'"><i style="background:'+col+'"></i><b>'+esc(n)+'</b><span>'+m.length+' 个</span><em class="'+(gap?'warn':'ok')+'">'+(gap?'缺口 '+gap:'齐备')+'</em></div>'}).join('');
    return '<div class="kgx-ph"><b>怎么看这张图</b></div><ul class="kgx-how"><li>外环颜色：<span class="kgx-d" style="background:#12a36b"></span>讲解题演练齐 <span class="kgx-d" style="background:#e8830c"></span>缺题或演练 <span class="kgx-d" style="background:#e5484d"></span>缺讲解</li><li>圆越大 = 薄弱人数越多、关系越多</li><li>虚线外圈 = P0 知识点</li><li>实线 = 先学后学；紫色虚线 = 同源（旧目录拆分、共用讲解，演示关联）</li><li>悬停看它的邻居，点击看详情，拖动节点或空白处，滚轮缩放</li></ul>'
      +'<div class="kgx-ph" style="margin-top:12px"><b>领域</b><span class="hint">点一个领域只看它</span></div>'+g;
  }
  const s=kgxStatus(k);const rel=kgRelations(k.id);const nbs=D.edges.filter(e=>e.a===k.id||e.b===k.id).map(e=>({k:D.act.find(x=>x.id===(e.a===k.id?e.b:e.a)),e})).filter(x=>x.k);
  const src=nbs.filter(x=>x.e.type==='src');
  const col=KG_COLORS[kgGroupOf(k)]||KG_COLORS['其他'];
  const chip=(ok,t)=>'<span class="kgx-chip '+(ok?'ok':'gap')+'">'+(ok?'✓ ':'✗ ')+t+'</span>';
  const link=(x,tag)=>'<a class="kgx-lk" data-act="kgxFocus" data-id="'+esc(x.id)+'"><i style="background:'+(KG_COLORS[kgGroupOf(x)]||'#98a2b3')+'"></i>'+esc(x.name)+(tag?'<em>'+tag+'</em>':'')+'</a>';
  const gaps=kpGapList(k);
  return '<div class="kgx-ph"><span class="kgx-badge" style="background:'+col+'">'+esc(kgGroupOf(k))+'</span><button type="button" class="kgx-x" data-act="kgxClear" aria-label="关闭详情">×</button></div>'
   +'<h4 class="kgx-t">'+esc(k.name)+'</h4><div class="hint">'+esc(k.code)+' · '+esc(k.pri)+' · 负责人 '+(k.owner?esc(k.owner):'<span class="tag err">未指定</span>')+'</div>'
   +(k.out?'<p class="kgx-out">'+esc(k.out)+'</p>':'')
   +'<div class="kgx-chips">'+chip(s.teach,'能讲')+chip(s.exam,'能考')+chip(s.drill,'能练')+'</div>'
   +'<div class="hint" style="margin:2px 0 8px">薄弱 '+kpWeak(k)+' 人 · '+esc(s.s.teach)+' · '+esc(s.s.exam)+'</div>'
   +(gaps.length?'<div class="kgx-gaps">'+gaps.map(g=>'<span class="tag '+g[0]+'">'+esc(g[1])+'</span>').join('')+'</div>':'<div class="chk ok" style="margin:0 0 8px"><b>✓</b><span>已完备</span></div>')
   +'<div class="kgx-sec">先学</div>'+(rel.pre.length?rel.pre.map(x=>link(x)).join(''):'<div class="kg-empty">没有前置</div>')
   +'<div class="kgx-sec">学完可接</div>'+(rel.next.length?rel.next.map(x=>link(x)).join(''):'<div class="kg-empty">没有后续</div>')
   +(src.length?'<div class="kgx-sec">同源 <span class="hint">演示关联，不是业务确认的依赖</span></div>'+src.map(x=>link(x.k,x.e.why[0]&&x.e.why[0].length<14?x.e.why[0]:'')).join(''):'')
   +'<div class="kgx-act"><button class="btn sm pri" data-act="kpOpen" data-id="'+esc(k.id)+'">看详情</button>'+(gaps.length?'<button class="btn sm" data-act="kpOpen" data-id="'+esc(k.id)+'">去补</button>':'')+'<button class="btn sm" data-act="kgEditRel" data-id="'+esc(k.id)+'">维护关系</button></div>';
}
function kgxHtml(){
  const D=kgxData();const L=kgxLayout(D);L.D=D;const st=kgxState();
  Object.keys(L.pos).forEach(()=>{});
  const vis=D.act.filter(k=>kgxVisible(k,st)).length;
  const gap=D.act.filter(k=>kgxStatus(k).gap).length;
  const cross=D.edges.filter(e=>{const a=D.act.find(k=>k.id===e.a),b=D.act.find(k=>k.id===e.b);return a&&b&&kgGroupOf(a)!==kgGroupOf(b)}).length;
  const kpi=(l,v,h)=>'<div class="kgx-kpi"><span>'+l+'</span><b>'+v+'</b>'+(h?'<em>'+h+'</em>':'')+'</div>';
  const legend=L.order.map(g=>{const col=KG_COLORS[g]||KG_COLORS['其他'];const off=st.only&&st.only!==g;
    return '<button type="button" class="kgx-lg'+(st.only===g?' on':'')+(off?' off':'')+'" data-act="kgxOnly" data-g="'+esc(g)+'" aria-pressed="'+(st.only===g)+'"><i style="background:'+col+'"></i>'+esc(g)+'<span>'+L.groups[g].length+'</span></button>'}).join('');
  const seg=(k,arr)=>'<div class="kgx-seg" role="group">'+arr.map(a=>'<button type="button" class="'+(st.scope===a[0]?'on':'')+'" data-act="kgxScope" data-v="'+a[0]+'" aria-pressed="'+(st.scope===a[0])+'">'+a[1]+'</button>').join('')+'</div>';
  const lay=(k,t)=>'<label class="kgx-sw"><input type="checkbox" data-wc="kgxLayer" data-k="'+k+'" '+(st.layers[k]?'checked':'')+'> '+t+'</label>';
  return '<div class="kgx" id="kgx_root">'
   +'<div class="kgx-kpis">'+kpi('知识点',D.act.length,'8 领域缺口总览')+kpi('安全硬前置',D.edges.filter(e=>e.type==='pre').length,'≤10 条合规硬前置')+kpi('同源关联',D.edges.filter(e=>e.type==='src').length,'跨领域 '+cross+' 条')+kpi('有缺口',gap,'占 '+Math.round(gap/Math.max(1,D.act.length)*100)+'%')+'</div>'
   +'<div class="kgx-bar"><input id="kg_q" value="'+esc(UI.sel.kgQ||'')+'" placeholder="搜索名称或编号，命中高亮…" oninput="A.kgQ(this)" aria-label="搜索知识点">'
   +seg('scope',[['all','全部'],['gap','只看缺口'],['p0','只看 P0']])+lay('pre','安全硬前置')+lay('src','同源')
   +'<span class="kgx-sp"></span><button type="button" class="btn sm" data-act="kgxZoom" data-v="1.25" aria-label="放大">＋</button><button type="button" class="btn sm" data-act="kgxZoom" data-v="0.8" aria-label="缩小">－</button><button type="button" class="btn sm" data-act="kgxReset">重置视图</button></div>'
   +'<div class="kgx-legend" role="group" aria-label="领域筛选">'+legend+(st.only?'<button type="button" class="kgx-lg clr" data-act="kgxOnly" data-g="">显示全部领域</button>':'')+'</div>'
   +'<div class="kgx-main"><div class="kgx-stage" id="kgx_stage"><svg id="kgx_svg" class="kgx-svg" viewBox="0 0 '+KGX.W+' '+KGX.H+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="知识点关系图，共 '+D.act.length+' 个知识点">'+kgxSvg(D,L,st)+'</svg>'
   +'<div class="kgx-hud">'+Math.round(st.z*100)+'% · 显示 '+vis+' / '+D.act.length+'</div><div class="kgx-mm">'+kgxMini(D,L,st)+'</div></div>'
   +'<aside class="kgx-side" id="kgx_side" aria-live="polite">'+kgxPanel(D,L,st)+'</aside></div>'
   +'<div class="hint" style="margin-top:8px">键盘：Tab 选中节点，回车打开详情，Esc 关闭。已砍掉全量占位先学链，仅保留 '+D.edges.filter(e=>e.type==='pre').length+' 条安全合规硬前置。</div></div>';
}

/* ---------- 交互 ---------- */
const kgxRefresh=()=>{const D=kgxData();const L=kgxLayout(D);const st=kgxState();const svg=document.getElementById('kgx_svg');if(!svg)return render();
  svg.innerHTML=kgxSvg(D,L,st);const side=document.getElementById('kgx_side');if(side)side.innerHTML=kgxPanel(D,L,st);
  const h=document.querySelector('.kgx-hud');if(h)h.textContent=Math.round(st.z*100)+'% · 显示 '+D.act.filter(k=>kgxVisible(k,st)).length+' / '+D.act.length;
  const m=document.querySelector('.kgx-mm');if(m)m.innerHTML=kgxMini(D,L,st)};
const kgxFull=()=>{const st=kgxState();const D=kgxData();const L=kgxLayout(D);const svg=document.getElementById('kgx_svg');if(!svg)return render();
  svg.innerHTML=kgxSvg(D,L,st);const h=document.querySelector('.kgx-hud');if(h)h.textContent=Math.round(st.z*100)+'% · 显示 '+D.act.filter(k=>kgxVisible(k,st)).length+' / '+D.act.length;const m=document.querySelector('.kgx-mm');if(m)m.innerHTML=kgxMini(D,L,st)};
function kgxClampPan(st){
  const lim=KGX.W*.6*st.z;st.x=Math.max(-lim,Math.min(KGX.W*.6,st.x));st.y=Math.max(-KGX.H*st.z*.6,Math.min(KGX.H*.6,st.y));
}
function kgxToWorld(svg,ev){
  const r=svg.getBoundingClientRect();const sc=Math.min(r.width/KGX.W,r.height/KGX.H);
  const ox=(r.width-KGX.W*sc)/2,oy=(r.height-KGX.H*sc)/2;
  const st=kgxState();
  return {sx:(ev.clientX-r.left-ox)/sc,sy:(ev.clientY-r.top-oy)/sc,sc,wx:((ev.clientX-r.left-ox)/sc-st.x)/st.z,wy:((ev.clientY-r.top-oy)/sc-st.y)/st.z};
}
A.kgxZoom=el=>{const st=kgxState();const f=+el.dataset.v||1;zoomAt(st,f,KGX.W/2,KGX.H/2);kgxFull()};
function zoomAt(st,f,sx,sy){const nz=Math.max(KGX.minZ,Math.min(KGX.maxZ,st.z*f));const k=nz/st.z;st.x=sx-(sx-st.x)*k;st.y=sy-(sy-st.y)*k;st.z=nz;kgxClampPan(st)}
A.kgxReset=()=>{const st=kgxState();st.z=1;st.x=0;st.y=0;st.pos={};st.focus='';st.hover='';render()};
A.kgxOnly=el=>{const st=kgxState();const g=el.dataset.g||'';st.only=st.only===g?'':g;st.focus='';render()};
A.kgxScope=el=>{const st=kgxState();st.scope=el.dataset.v||'all';render()};
A.kgxLayer=el=>{const st=kgxState();st.layers[el.dataset.k]=!!el.checked;render()};
A.kgxFocus=el=>{const st=kgxState();st.focus=el.dataset.id||'';st.hover='';kgxRefresh()};
A.kgxClear=()=>{const st=kgxState();st.focus='';st.hover='';kgxRefresh()};
A.kgQ=el=>{const v=(el.value||'').trim();UI.sel.kgQ=v;const st=kgxState();if(document.getElementById('kgx_svg'))kgxFull();else{const q=v.toLowerCase();document.querySelectorAll('.kg-net .kg-node').forEach(g=>{const t=(g.querySelector('title')||{}).textContent||'';const hit=!!q&&t.toLowerCase().includes(q);g.classList.toggle('hit',hit);g.classList.toggle('dim',!!q&&!hit)})}};

/* 指针：空白处拖动平移，节点上拖动移动节点，点击打开详情；悬停聚焦邻居 */
(function(){
  let drag=null;
  const svgOf=t=>t&&t.closest&&t.closest('#kgx_svg');
  document.addEventListener('pointerdown',e=>{
    const svg=svgOf(e.target);if(!svg||e.button!==0)return;
    const n=e.target.closest('.kgx-n');const st=kgxState();const w=kgxToWorld(svg,e);
    drag={mode:n?'node':'pan',id:n&&n.dataset.id,x0:e.clientX,y0:e.clientY,moved:false,sx:w.sx,sy:w.sy,px:st.x,py:st.y};
    if(n){const D=kgxData();const L=kgxLayout(D);const p=kgxPos(L,n.dataset.id);drag.ox=p.x-w.wx;drag.oy=p.y-w.wy}
    try{svg.setPointerCapture(e.pointerId)}catch(_){}
  });
  document.addEventListener('pointermove',e=>{
    const svg=document.getElementById('kgx_svg');if(!svg)return;const st=kgxState();
    if(drag){
      if(Math.abs(e.clientX-drag.x0)+Math.abs(e.clientY-drag.y0)>4)drag.moved=true;
      if(!drag.moved)return;
      const w=kgxToWorld(svg,e);
      if(drag.mode==='pan'){st.x=drag.px+(w.sx-drag.sx);st.y=drag.py+(w.sy-drag.sy);kgxClampPan(st);svg.querySelector('.kgx-world').setAttribute('transform','translate('+st.x.toFixed(1)+' '+st.y.toFixed(1)+') scale('+st.z.toFixed(3)+')');const m=document.querySelector('.kgx-mm');if(m)m.innerHTML=kgxMini(kgxData(),kgxLayout(kgxData()),st)}
      else{st.pos[drag.id]={x:w.wx+drag.ox,y:w.wy+drag.oy};kgxFull()}
      return;
    }
    const n=e.target.closest&&e.target.closest('.kgx-n');const id=n?n.dataset.id:'';
    if(id!==st.hover&&!st.focus){st.hover=id;kgxFull()}
    else if(id!==st.hover&&st.focus&&st.hover){st.hover='';kgxFull()}
  });
  const end=e=>{
    if(!drag)return;const d=drag;drag=null;const svg=document.getElementById('kgx_svg');
    try{svg&&svg.releasePointerCapture(e.pointerId)}catch(_){}
    if(!d.moved){const st=kgxState();if(d.mode==='node'){st.focus=st.focus===d.id?'':d.id;st.hover='';kgxRefresh()}else if(st.focus){st.focus='';kgxRefresh()}}
  };
  document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
  document.addEventListener('pointerleave',e=>{const st=UI&&UI.sel&&UI.sel.kgx;if(st&&st.hover&&!st.focus&&e.target===document){st.hover='';kgxFull()}},true);
  document.addEventListener('wheel',e=>{
    const svg=svgOf(e.target);if(!svg)return;e.preventDefault();
    const st=kgxState();const w=kgxToWorld(svg,e);zoomAt(st,e.deltaY<0?1.12:1/1.12,w.sx,w.sy);kgxFull();
  },{passive:false});
  document.addEventListener('keydown',e=>{
    const n=e.target.closest&&e.target.closest('.kgx-n');
    if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const st=kgxState();st.focus=n.dataset.id;kgxRefresh();return}
    if(e.key==='Escape'&&document.getElementById('kgx_svg')){const st=kgxState();if(st.focus||st.hover){st.focus='';st.hover='';kgxRefresh()}}
  });
})();

/* 接管「全貌」：外壳保留页签、统计、单点关系；全貌画布换成 kgxHtml */
const __kpGraphOverviewV2=kpGraphOverview;
kpGraphOverview=function(){return kgxHtml()};
