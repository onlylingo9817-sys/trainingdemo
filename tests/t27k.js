const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
try{
A.roleSwitch({value:'hq'});closeDlg();
UI.page='tagmanage';render();
CK('废弃标签管理已收口至配置中心维度体系',UI.page==='config'&&UI.tab.config==='维度体系'&&!/标签治理：只提示/.test(document.querySelector('#main').innerText));
UI.page='content';UI.tab.content='题';render();
CK('题库不再常驻“推荐出题来源”',!/推荐出题来源/.test(document.querySelector('#main').innerText));
UI.page='content';UI.tab.content='演练';render();
CK('演练不再常驻“推荐演练来源”',!/推荐演练来源|按技能型知识点推荐/.test(document.querySelector('#main').innerText));
UI.page='catalog';UI.tab.catalog=KP_TAB_LIB;render();
CK('知识点页不再有“AI 找缺口”按钮',!/AI 找缺口/.test(document.querySelector('#main').innerText));
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n')[1])}
