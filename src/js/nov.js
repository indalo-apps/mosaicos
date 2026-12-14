/* ===== Novedades de Mosaicos: lo pequeño (4.4) =====
   La versión vista se apunta en una sola clave (mosaicos-version), para las cuatro páginas (3.13).
   La lista de novedades va aparte (src/js/novedades.js → comun/novedades.js) y se baja solo cuando hace falta. */
const NOV=(function(){
  const CLAVE='mosaicos-version',VIEJAS=['laceria-version','estrellas-version','rosetas-version'];
  const verCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
  const leer=k=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):null}catch(e){return null}};
  // Devuelve la última versión vista en cualquiera de las páginas (también las claves viejas) y apunta la actual.
  function vistaYApuntar(v){
    let vista=null;for(const k of [CLAVE,...VIEJAS]){const x=leer(k);if(x&&(!vista||verCmp(x,vista)>0))vista=x;}
    if(!vista||verCmp(v,vista)>0)try{localStorage.setItem(CLAVE,JSON.stringify(v))}catch(e){}
    return vista;
  }
  let prom=null;
  function cargar(){
    if(self.NOV_LISTAS)return Promise.resolve(self.NOV_LISTAS);
    if(prom)return prom;
    const ver=(document.querySelector('meta[name="app-version"]')||{}).content||'dev';
    prom=new Promise((ok,mal)=>{const s=document.createElement('script');s.src='comun/novedades.js?r='+encodeURIComponent(ver);
      s.onload=()=>self.NOV_LISTAS?ok(self.NOV_LISTAS):mal(new Error('sin novedades'));s.onerror=()=>{prom=null;mal(new Error('sin conexión'))};document.head.appendChild(s);});
    return prom;
  }
  // lista(): la lista si ya está cargada (si no, vacía); cargar() la trae
  return {lista:en=>self.NOV_LISTAS?(en?self.NOV_LISTAS.en:self.NOV_LISTAS.es):[],cargar,vistaYApuntar,verCmp};
})();
