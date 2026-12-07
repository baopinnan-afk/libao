const fs=require('fs');
const path='app/page.tsx';let p=fs.readFileSync(path,'utf8');
function replace(a,b){if(!p.includes(a))throw new Error('Missing expected fragment: '+a);p=p.replace(a,b)}
replace('className="living-mode"><a','className="living-mode"><a className="living-brand" href="/" aria-label="黎宝首页">LIBAO <small>黎宝</small></a><a');
replace('<p className="living-note">插画导览','<details className="living-provenance"><summary>地图来源与使用说明</summary><p className="living-note">插画导览');
replace('© OpenStreetMap contributors</a></p>','© OpenStreetMap contributors</a></p></details>');
replace('placeholder="中文、English 或 building_id"','placeholder="搜索校园地点 · 名称 / English"');
replace('<div className="living-layerbar">','<details className="living-layer-settings"><summary>地图图层</summary><div className="living-layerbar">');
replace('</label>)}</div>','</label>)}</div></details>');
replace('<h3>空间关系</h3>','<details className="living-spatial-details"><summary>空间关系与道路资料</summary><h3>空间关系</h3>');
replace('尚无经验证的步行路网，不提供路线或步行时间。</p><details>','尚无经验证的步行路网，不提供路线或步行时间。</p></details><details>');
replace('<h3>园区动态</h3>','<details className="living-secondary"><summary>园区动态与接入状态</summary><h3>园区动态</h3>');
replace('不展示模拟实时事件。</p><h3>','不展示模拟实时事件。</p></details><h3>');
replace("import './living.css';","import './living.css';\nimport './living-refinement.css';");
fs.writeFileSync(path,p);
