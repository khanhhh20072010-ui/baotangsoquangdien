let activeFilter='all', map=null, markers={};
const $=id=>document.getElementById(id);
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

function visibleSites(){
  const input=$('search'), q=input?input.value.trim().toLocaleLowerCase('vi'):'';
  return (window.sites||[]).filter(s=>(activeFilter==='all'||s.type===activeFilter)&&(`${s.name} ${s.address} ${s.category}`).toLocaleLowerCase('vi').includes(q));
}

function updateMarkers(){
  if(!map)return;
  const ids=visibleSites().map(s=>s.id);
  Object.entries(markers).forEach(([id,m])=>m.getElement().style.display=ids.includes(id)?'flex':'none');
}

function navigateToSiteFromMap(id){
  document.querySelectorAll('.page-panel').forEach(p=>p.classList.toggle('is-active',p.dataset.page==='sites'));
  const s=(window.sites||[]).find(x=>x.id===id);
  if(s)showSite(s);
}

function showSite(s){
  const home=$('cards')?.closest('section'), detail=$('detail');
  if(!detail||!s)return;
  if(home)home.style.display='none';
  detail.style.display='block';

  const coords=Number.isFinite(s.lat)&&Number.isFinite(s.lng)
    ? `<div class="coords">Tọa độ: ${s.lat.toFixed(6)}° N, ${s.lng.toFixed(6)}° E</div><a class="detail-map-link" href="https://www.google.com/maps?q=${s.lat},${s.lng}" target="_blank" rel="noopener">Mở vị trí trên Google Maps ↗</a>`
    : `<p class="source-note">Tài liệu được cung cấp chưa nêu tọa độ địa lý của địa điểm này. Vì vậy, website chưa tự đặt ghim trên bản đồ.</p>`;

  const source=(s.sourceText||[]).map((para,i)=>{
    const safe=escapeHTML(para);
    const heading=/^(SỰ KIỆN|SINH HOẠT|KHẢO TẢ|QUÁ TRÌNH|ĐẶC ĐIỂM|DI TÍCH|VÀI NÉT|NGUỒN:|ĐỊA ĐIỂM:)/i.test(para.trim()) || (para.length<100 && para===para.toLocaleUpperCase('vi'));
    return heading?`<h3 class="source-subheading">${safe}</h3>`:`<p class="source-paragraph">${safe}</p>`;
  }).join('');

  // Lấy danh sách ảnh riêng của từng di tích.
  const imageItems=Array.isArray(s.images)?s.images:[];
  const videoItems=Array.isArray(s.videos)?s.videos:[];

  // Hiển thị ảnh và tự động lấy tên file làm chú thích.
  // Hỗ trợ tên thư mục và tên ảnh có dấu tiếng Việt, khoảng trắng.
  const imageMarkup=imageItems.map((item,i)=>{
    const src=typeof item==='string'?item:item?.src;
    if(!src)return '';

    const safeSrc=src.split('/').map(part=>{
      try {
        return encodeURIComponent(decodeURIComponent(part));
      } catch {
        return encodeURIComponent(part);
      }
    }).join('/');
    const videoMarkup = videoItems.map((item, i) => {
    const src = typeof item === 'string' ? item : item?.src;
    const title = typeof item === 'object' && item?.title
        ? item.title
        : src.split('/').pop().replace(/\.[^/.]+$/, '');

    if (!src) return '';

    return `
        <figure class="media-item">
            <video controls preload="metadata">
                <source src="${escapeHTML(src)}" type="video/mp4">
                Trình duyệt không hỗ trợ video.
            </video>
            <figcaption>${escapeHTML(title)}</figcaption>
        </figure>
    `;
}).join('');

    const fileName=src.split('/').pop();
    const title=typeof item==='object'&&item?.title?item.title:fileName;

    return `
      <figure class="media-item">
        <img src="${escapeHTML(safeSrc)}"
             alt="${escapeHTML(title)}"
             loading="lazy"
             onerror="this.closest('figure').classList.add('media-image-error')">
        <figcaption>${escapeHTML(title)}</figcaption>
      </figure>
    `;
  }).join('');

  // Lấy video riêng của từng di tích.
  // Hỗ trợ MP4, YouTube và Vimeo.
  const videoMarkup=videoItems.map((item,i)=>{
    const src=typeof item==='string'?item:item?.src;
    const title=typeof item==='object'&&item?.title?item.title:`Video ${i+1} - ${s.name}`;

    if(!src)return '';

    const safeSrc=escapeHTML(src);

    if (/youtube\.com|youtu\.be|vimeo\.com/i.test(src)) {
    let embedSrc = safeSrc;

    // Chuyển link YouTube thường thành link nhúng
    const youtubeMatch = src.match(
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );

    if (youtubeMatch) {
        embedSrc = `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }

    return `
        <div class="media-video-item">
            <iframe
                src="${escapeHTML(embedSrc)}"
                title="${escapeHTML(title)}"
                loading="lazy"
                referrerpolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen>
            </iframe>
            <p>${escapeHTML(title)}</p>
        </div>
    `;
}

    return `
      <div class="media-video-item">
        <video controls preload="metadata">
          <source src="${safeSrc}" type="video/mp4">
          Trình duyệt không hỗ trợ video.
        </video>
        <p>${escapeHTML(title)}</p>
      </div>
    `;
  }).join('');

  $('detailContent').innerHTML=`
    <div class="detail-hero">
      <span class="eyebrow">HỒ SƠ DI SẢN · ${escapeHTML(s.category)}</span>
      <h1>${escapeHTML(s.name)}</h1>
      <p>${escapeHTML(s.address)}</p>
      ${s.year?`<span class="detail-year">${escapeHTML(s.year)}</span>`:''}
    </div>

    <div class="detail-grid">

      <section class="detail-block">
        <span class="eyebrow">01 · DẤU MỐC</span>
        <h2>Lịch sử hình thành</h2>
        <p>${escapeHTML(s.researchHistory||s.history)}</p>
      </section>

      <section class="detail-block">
        <span class="eyebrow">02 · GIÁ TRỊ</span>
        <h2>Giá trị lịch sử, văn hóa</h2>
        <p>${escapeHTML(s.researchValue||s.value)}</p>
      </section>

      <section class="detail-block wide">
        <span class="eyebrow">03 · ĐỊNH VỊ</span>
        <h2>Vị trí di tích</h2>
        <p>${escapeHTML(s.address)}</p>
        ${coords}
      </section>

      <section class="detail-block wide media-section">
        <span class="eyebrow">04 · HÌNH ẢNH VÀ VIDEO</span>
        <h2>Hình ảnh và video tư liệu</h2>

        <p class="source-intro">
          Hình ảnh và video ghi lại kiến trúc, cảnh quan, hiện trạng
          và những tư liệu liên quan đến di tích.
        </p>

        <div class="media-gallery">
          <h3>Hình ảnh</h3>
          <div class="image-list">
            ${imageMarkup || '<p class="media-empty">Chưa có hình ảnh cho di tích này.</p>'}
          </div>
        </div>

        <div class="media-videos">
          <h3>Video</h3>
          <div class="video-list">
            ${videoMarkup || '<p class="media-empty">Chưa có video cho di tích này.</p>'}
          </div>
        </div>
      </section>

      <section class="detail-block wide detail-placeholder">
        <span class="eyebrow">05 · TRẢI NGHIỆM SỐ</span>
        <h2>Không gian trải nghiệm di tích</h2>
        <div class="detail-feature-row">
          <div class="detail-placeholder-box">
            360°
            <small>KHU VỰC TRẢI NGHIỆM ẢO</small>
          </div>
          <div>
            <h3>Trải nghiệm không gian 360°</h3>
            <p>Khu vực giao diện dành cho hình ảnh toàn cảnh của di tích.</p>
          </div>
        </div>
      </section>

      <section class="detail-block wide detail-placeholder">
        <span class="eyebrow">06 · THUYẾT MINH</span>
        <h2>Thuyết minh tự động bằng AI</h2>
        <div class="audio-placeholder">
          <span class="audio-play">▶</span>
          <div>
            <strong>${escapeHTML(s.name)}</strong>
            <small>KHU VỰC GIAO DIỆN TRÌNH PHÁT THUYẾT MINH</small>
          </div>
          <span class="audio-duration">--:--</span>
        </div>
      </section>

    </div>`;

  window.scrollTo({top:0,behavior:'smooth'});
}

function renderCards(){
  const cards=$('cards');
  if(!cards)return;

  const arr=visibleSites();
  $('count').textContent=`${arr.length}/10 địa điểm`;

  cards.innerHTML=arr.map(s=>`
    <article class="site-card" tabindex="0" data-id="${escapeHTML(s.id)}">
      <div class="card-topline">
        <span>DI TÍCH ${String(window.sites.indexOf(s)+1).padStart(2,'0')}</span>
        <span class="card-arrow">↗</span>
      </div>
      <div class="card-category">${escapeHTML(s.category)}</div>
      <h3>${escapeHTML(s.name)}</h3>
      <p>${escapeHTML(s.value)}</p>
      <div class="card-bottom">
        <span>Khám phá hồ sơ đầy đủ</span>
        <b>→</b>
      </div>
    </article>
  `).join('');

  cards.querySelectorAll('.site-card').forEach(el=>{
    const open=()=>showSite(window.sites.find(s=>s.id===el.dataset.id));
    el.onclick=open;
    el.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){
        e.preventDefault();
        open();
      }
    };
  });

  updateMarkers();
}

if($('search'))$('search').addEventListener('input',renderCards);

document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{
  activeFilter=b.dataset.filter;
  document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));
  renderCards();
}));

if($('back'))$('back').onclick=()=>{
  const detail=$('detail');
  detail.style.display='none';
  const section=$('cards')?.closest('section');
  if(section)section.style.display='block';
  window.scrollTo({top:0,behavior:'smooth'});
};
const streetStyle='https://tiles.openfreemap.org/styles/liberty';

const satelliteStyle={
  version:8,
  sources:{
    imagery:{
      type:'raster',
      tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize:256,
      attribution:'Tiles © Esri'
    },
    transportation:{
      type:'raster',
      tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}'],
      tileSize:256,
      attribution:'Esri World Transportation'
    },
    places:{
      type:'raster',
      tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'],
      tileSize:256,
      attribution:'Esri Boundaries and Places'
    }
  },
  layers:[
    {id:'satellite-imagery',type:'raster',source:'imagery'},
    {id:'satellite-transportation',type:'raster',source:'transportation'},
    {id:'satellite-place-labels',type:'raster',source:'places'}
  ]
};

if($('map')&&window.maplibregl){
  map=new maplibregl.Map({
    container:'map',
    style:streetStyle,
    center:[107.50,16.56],
    zoom:11,
    attributionControl:true
  });

  map.addControl(new maplibregl.NavigationControl(),'top-right');

  map.on('load',()=>{
    (window.sites||[]).forEach(s=>{
      // Chỉ ghim những di tích có tọa độ đã được cung cấp trong dữ liệu hiện tại.
      if(!Number.isFinite(s.lat)||!Number.isFinite(s.lng))return;

      const el=document.createElement('div');
      el.className='heritage-marker-wrap';

      const label=document.createElement('div');
      label.className='heritage-marker-label';
      label.textContent=s.short||s.name;

      const pin=document.createElement('div');
      pin.className='heritage-marker';
      pin.innerHTML='<span></span>';

      el.append(label,pin);

      const popupContent=document.createElement('div');
      popupContent.className='heritage-popup';

      const title=document.createElement('strong');
      title.textContent=s.name;

      const category=document.createElement('p');
      category.textContent=s.category;

      const overview=document.createElement('p');
      overview.className='heritage-overview';
      overview.textContent=s.value;

      const link=document.createElement('a');
      link.className='popup-btn';
      link.textContent='Xem hồ sơ di tích →';
      link.href='#sites';

      link.addEventListener('click',e=>{
        e.preventDefault();
        navigateToSiteFromMap(s.id);
      });

      popupContent.append(title,category,overview,link);

      const popup=new maplibregl.Popup({
        offset:12,
        closeButton:true,
        maxWidth:'340px'
      }).setDOMContent(popupContent);

      markers[s.id]=new maplibregl.Marker({
        element:el,
        anchor:'bottom'
      }).setLngLat([s.lng,s.lat]).setPopup(popup).addTo(map);
    });

    updateMarkers();
  });

  document.querySelectorAll('.map-mode').forEach(b=>b.addEventListener('click',()=>{
    map.setStyle(b.dataset.mapMode==='satellite'?satelliteStyle:streetStyle);

    document.querySelectorAll('.map-mode').forEach(x=>{
      x.classList.toggle('active',x===b);
      x.setAttribute('aria-pressed',x===b?'true':'false');
    });
  }));

}else if($('map')){
  $('map').innerHTML='<p class="map-error">Không tải được thư viện bản đồ. Hãy kiểm tra kết nối Internet.</p>';
}

if($('menuToggle')){
  $('menuToggle').addEventListener('click',()=>$('sidebar').classList.toggle('sidebar-open'));
}

document.querySelectorAll('.side-nav a').forEach(a=>{
  a.addEventListener('click',()=>$('sidebar')?.classList.remove('sidebar-open'));
});

if($('surveyForm')){
  $('surveyForm').addEventListener('submit',e=>{
    e.preventDefault();
    $('surveyNotice').textContent='Đây là giao diện minh họa, chưa gửi dữ liệu khảo sát.';
  });
}

renderCards();

/* SPA menu: giữ nguyên các trang và chức năng điều hướng hiện có. */
(()=>{
  const titles={
    home:"Trang chủ",
    sites:"Danh mục di tích",
    map:"Bản đồ số",
    images:"Thư viện hình ảnh",
    videos:"Video tư liệu",
    audio:"Thuyết minh AI",
    qr:"Mã QR",
    games:"Trò chơi lịch sử",
    survey:"Khảo sát trực tuyến",
    research:"Nội dung nghiên cứu"
  };

  function navigate(key,push=true){
    if(!titles[key])key="home";

    document.querySelectorAll(".page-panel").forEach(p=>
      p.classList.toggle("is-active",p.dataset.page===key)
    );

    document.querySelectorAll(".side-nav a").forEach(a=>
      a.classList.toggle("active",a.getAttribute("href")==="#"+key)
    );

    document.title=titles[key]+" | Bảo tàng lịch sử số Quảng Điền";
    document.getElementById("sidebar")?.classList.remove("sidebar-open");

    if(push&&location.hash!=="#"+key){
      history.pushState({page:key},"","#"+key);
    }

    window.scrollTo(0,0);

    if(key==="map"&&map){
      requestAnimationFrame(()=>{
        map.resize();
        setTimeout(()=>{
          map.resize();
          updateMarkers();
        },250);
      });
    }
  }

  document.addEventListener("click",e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a)return;

    const key=a.getAttribute("href").slice(1);
    if(!Object.prototype.hasOwnProperty.call(titles,key))return;

    e.preventDefault();
    navigate(key);
  });

  window.addEventListener("popstate",()=>navigate(location.hash.slice(1),false));
  window.addEventListener("hashchange",()=>navigate(location.hash.slice(1),false));

  navigate(location.hash.slice(1)||"home",false);
})();