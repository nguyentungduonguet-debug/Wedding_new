(() => {
  const cfg = window.WEDDING_CONFIG || {}, grid = document.getElementById("galleryGrid");
  if (!grid) return;
  const files = cfg.images?.gallery || [];
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) grid.classList.add('gallery-animated');
  const box = document.getElementById("lightbox"), image = document.getElementById("lightboxImage");
  let active = 0;
  files.forEach((src,index) => {
    const button = document.createElement("button"); button.className = "gallery-item gallery-item-"+(index%6+1); button.type="button"; button.setAttribute("aria-label","Mở ảnh cưới "+(index+1));
    const img = document.createElement("img"); img.src=src; img.alt="Khoảnh khắc cưới "+(index+1); img.loading="lazy";
    img.onerror=()=>{ button.classList.add("image-missing"); img.remove(); const label=document.createElement("span"); label.textContent="THÊM ẢNH "+String(index+1).padStart(2,"0"); button.append(label); };
    button.append(img); button.addEventListener("click",()=>open(index)); grid.append(button);
  });
  if (grid.classList.contains('gallery-animated')) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        grid.querySelectorAll('.gallery-item').forEach((item, index) => {
          window.setTimeout(() => item.classList.add('gallery-item-visible'), index * 145);
        });
        reveal.disconnect();
      }
    }, { threshold: .08 });
    reveal.observe(grid);
  }
  function open(index){ if(!files.length)return; active=(index+files.length)%files.length; image.src=files[active]; box.classList.add("is-open"); box.setAttribute("aria-hidden","false"); document.body.classList.add("no-scroll"); document.getElementById("lightboxClose").focus(); }
  function close(){ box.classList.remove("is-open"); box.setAttribute("aria-hidden","true"); document.body.classList.remove("no-scroll"); }
  document.getElementById("lightboxClose").addEventListener("click",close);
  document.getElementById("lightboxPrev").addEventListener("click",()=>open(active-1));
  document.getElementById("lightboxNext").addEventListener("click",()=>open(active+1));
  box.addEventListener("click",e=>{if(e.target===box)close();});
  document.addEventListener("keydown",e=>{if(!box.classList.contains("is-open"))return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")open(active-1);if(e.key==="ArrowRight")open(active+1);});
})();