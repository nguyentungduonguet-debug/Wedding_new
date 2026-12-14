(() => {
  const cfg = window.WEDDING_CONFIG || {};
  const target = new Date(cfg.weddingDate || "2026-12-27T00:00:00+07:00").getTime();
  const ids = ["days","hours","minutes","seconds"];
  function tick() {
    let diff = Math.max(0, target - Date.now());
    const values = [Math.floor(diff/86400000),Math.floor(diff%86400000/3600000),Math.floor(diff%3600000/60000),Math.floor(diff%60000/1000)];
    ids.forEach((id,i) => { const el=document.getElementById(id); if(el) el.textContent=i===0?String(values[i]):String(values[i]).padStart(2,"0"); });
  }
  tick(); window.setInterval(tick,1000);
})();