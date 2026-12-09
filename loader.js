'use strict';
// Lädt Bibliotheken bevorzugt lokal (vendor/). Fallback auf CDN nur, falls vendor/ noch fehlt.
(function(){const V='11';
const steps=[['vendor/maplibre-gl.js','https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js'],['vendor/supabase.js','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'],['config.js?v='+V],['app.js?v='+V]];
const css=document.getElementById('mlcss');if(css)css.addEventListener('error',()=>{const l=document.createElement('link');l.rel='stylesheet';l.href='https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css';document.head.appendChild(l)});
function load(list,i){if(i>=list.length)return Promise.reject(new Error('load failed'));return new Promise((res,rej)=>{const s=document.createElement('script');s.src=list[i];s.onload=res;s.onerror=()=>{s.remove();load(list,i+1).then(res,rej)};document.body.appendChild(s)})}
(async()=>{for(const st of steps){await load(st,0)}})().catch(e=>{document.body.insertAdjacentHTML('beforeend','<p style="position:fixed;inset:auto 0 0 0;background:#ff6b6b;color:#000;padding:12px;margin:0;font:16px sans-serif">Laden fehlgeschlagen. Bitte Verbindung prüfen.</p>')});
})();
