/* Keep official references visible within the selected case and protocol. */
(()=>{
 'use strict';
 const t=s=>window.BookI18n?.text(s)||s;
 function init(){
  const cloudButton=document.createElement('button');cloudButton.type='button';cloudButton.id='compare-zero-cloud';
  cloudButton.textContent=t('Añadir zero-shot del caso');cloudButton.title=t('Añade la referencia oficial del mismo caso y protocolo.');
  document.getElementById('load-all').before(cloudButton);
  cloudButton.onclick=()=>{
   const ids=BookViewer.snapshot().slots.map(s=>s.id).filter(Boolean),first=BookViewer.registry.get(ids[0]);if(!first)return;
   const group=BookCloudRankings.rows.get(first.id)?.group,scope=document.getElementById('cloud-model').value;
   const refs=[...BookViewer.registry.values()].filter(c=>BookCompareUI.isBaseline(c)&&(!scope||c.model_family===scope)&&
    (group?BookCloudRankings.rows.get(c.id)?.group===group:c.family===first.family&&JSON.stringify(c.frames)===JSON.stringify(first.frames)));
   const next=[...new Set([...refs.map(r=>r.id),...ids])].slice(0,4);
   if(refs.length){BookViewer.configure(next);document.getElementById('cloud-notice').textContent=t('Referencia oficial añadida. Pulsa Cargar selección para abrir todos los puntos.');}
   else document.getElementById('cloud-notice').textContent=t('Este protocolo no tiene una referencia oficial enlazada.');
  };
  const metricButton=document.createElement('button');metricButton.type='button';metricButton.id='compare-zero-metric';
  metricButton.textContent=t('Añadir zero-shot del protocolo');document.getElementById('match-cloud-metrics').before(metricButton);
  metricButton.onclick=()=>{
   const ids=BookMetrics.selected(),first=BookMetrics.records.find(r=>r.id===ids[0]);if(!first)return;
   const scope=document.getElementById('metric-model').value;
   const refs=BookMetrics.records.filter(r=>r.kind==='metrics'&&BookCompareUI.isBaseline(r)&&r.comparison_key===first.comparison_key&&(!scope||r.model_family===scope));
   if(refs.length)BookMetrics.choose([...new Set([...refs.map(r=>r.id),...ids])].slice(0,4));
  };
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
