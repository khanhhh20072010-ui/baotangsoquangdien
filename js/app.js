
let activeFilter = 'all';

const $ = id => document.getElementById(id);

const escapeHTML = value =>
  String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));

function visibleSites() {
  const input = $('search');
  const q = input ? input.value.trim().toLocaleLowerCase('vi') : '';

  return (window.sites || []).filter(s =>
    (activeFilter === 'all' || s.type === activeFilter) &&
    (`${s.name} ${s.address} ${s.category}`)
      .toLocaleLowerCase('vi').includes(q)
  );
}

function showSite(s) {
  const home = $('cards')?.closest('section');
  const detail = $('detail');
  const detailContent = $('detailContent');

  if (!detail || !detailContent || !s) return;

  if (home) home.style.display = 'none';
  detail.style.display = 'block';

  const coords = Number.isFinite(s.lat) && Number.isFinite(s.lng)
    ? `
      <div class="coords">
        Tọa độ: ${s.lat.toFixed(6)}° N, ${s.lng.toFixed(6)}° E
      </div>
      <a class="detail-map-link"
         href="https://www.google.com/maps?q=${s.lat},${s.lng}"
         target="_blank" rel="noopener">
        Mở vị trí trên Google Maps ↗
      </a>
    `
    : `
      <p class="source-note">
        Tài liệu được cung cấp chưa nêu tọa độ địa lý của địa điểm này.
        Vì vậy, website chưa tự đặt ghim trên bản đồ.
      </p>
    `;

  // Nội dung tư liệu nghiên cứu
  const source = (s.sourceText || []).map(para => {
    const safe = escapeHTML(para);

    const heading =
      /^(SỰ KIỆN|SINH HOẠT|KHẢO TẢ|QUÁ TRÌNH|ĐẶC ĐIỂM|DI TÍCH|VÀI NÉT|NGUỒN:|ĐỊA ĐIỂM:)/i.test(para.trim()) ||
      (para.length < 100 && para === para.toLocaleUpperCase('vi'));

    return heading
      ? `<h3 class="source-subheading">${safe}</h3>`
      : `<p class="source-paragraph">${safe}</p>`;
  }).join('');

  // Danh sách ảnh riêng của từng di tích
  const imageItems = Array.isArray(s.images) ? s.images : [];

  const imageMarkup = imageItems.map(item => {
    const src = typeof item === 'string' ? item : item?.src;
    if (!src) return '';

    const safeSrc = src.split('/').map(part => {
      try {
        return encodeURIComponent(decodeURIComponent(part));
      } catch {
        return encodeURIComponent(part);
      }
    }).join('/');

    const fileName = src.split('/').pop();
    const title = typeof item === 'object' && item?.title
      ? item.title
      : fileName;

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

  // Danh sách video riêng của từng di tích
  const videoItems = Array.isArray(s.videos) ? s.videos : [];

  const videoMarkup = videoItems.map(video => {
    if (!video || !video.src) return '';

    return `
      <article class="detail-video">
        <h3>${escapeHTML(video.title || 'Video tư liệu')}</h3>
        <div class="detail-video-frame">
          <iframe
            src="${escapeHTML(video.src)}"
            title="${escapeHTML(video.title || 'Video tư liệu')}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
            loading="lazy">
          </iframe>
        </div>
      </article>
    `;
  }).join('');

  detailContent.innerHTML = `
    <div class="detail-hero">
      <span class="eyebrow">HỒ SƠ DI SẢN · ${escapeHTML(s.category)}</span>
      <h1>${escapeHTML(s.name)}</h1>
      <p>${escapeHTML(s.address)}</p>
      ${s.year ? `<span class="detail-year">${escapeHTML(s.year)}</span>` : ''}
    </div>

    <div class="detail-grid">

      <section class="detail-block">
        <span class="eyebrow">01 · DẤU MỐC</span>
        <h2>Lịch sử hình thành</h2>
        <p>${escapeHTML(s.researchHistory || s.history)}</p>
      </section>

      <section class="detail-block">
        <span class="eyebrow">02 · GIÁ TRỊ</span>
        <h2>Giá trị lịch sử, văn hóa</h2>
        <p>${escapeHTML(s.researchValue || s.value)}</p>
      </section>

      <section class="detail-block wide">
  <span class="eyebrow">03 · ĐỊNH VỊ</span>
  <h2>Vị trí di tích</h2>
  <p>${escapeHTML(s.address)}</p>

  <a
    href="${escapeHTML(s.mapLink)}"
    target="_blank"
    rel="noopener noreferrer"
    class="map-link"
  >
    <i class="fa-solid fa-location-dot"></i>
    Xem vị trí trên Google Maps
  </a>
</section>

      <section class="detail-block wide media-section">
        <span class="eyebrow">04 · HÌNH ẢNH</span>
        <h2>Hình ảnh tư liệu</h2>

        <p class="source-intro">
          Hình ảnh ghi lại kiến trúc, cảnh quan, hiện trạng
          và những tư liệu liên quan đến di tích.
        </p>

        <div class="media-gallery">
          <div class="image-list">
            ${imageMarkup || '<p class="media-empty">Chưa có hình ảnh cho di tích này.</p>'}
          </div>
        </div>
      </section>

      <section class="detail-block wide media-section">
        <span class="eyebrow">05 · VIDEO TƯ LIỆU</span>
        <h2>Video về di tích</h2>

        <div class="detail-video-list">
          ${videoMarkup || '<p class="media-empty">Chưa có video cho di tích này.</p>'}
        </div>
      </section>

      <section class="detail-block wide vr360-detail">
  <span class="eyebrow">06 · TRẢI NGHIỆM SỐ</span>
  <h2>Tham quan không gian VR 360°</h2>

  <p class="vr360-description">
    Khám phá không gian di tích qua hình ảnh toàn cảnh 360°.
    Bạn có thể xoay góc nhìn và phóng to, thu nhỏ để quan sát.
  </p>

  <div id="site-panorama" class="site-panorama"></div>

  <p id="site-panorama-notice" class="site-panorama-notice">
    Đang tải không gian 360°...
  </p>

  <div class="vr360-guide">
    Hướng dẫn: Kéo chuột hoặc vuốt màn hình để xoay góc nhìn.
    Sử dụng nút điều khiển để phóng to, thu nhỏ.
  </div>
</section>

      <section class="detail-block wide detail-placeholder">
  <span class="eyebrow">07 · THUYẾT MINH</span>
   
  <h2>Thuyết minh tự động bằng AI</h2>

  <div class="audio-player">
    <div class="audio-player-info">
      <span class="audio-icon">♫</span>
      <div>
        <strong>${escapeHTML(s.name)}</strong>
        <small>THUYẾT MINH DI TÍCH</small>
      </div>
    </div>

    ${
      s.audio
        ? `<audio controls preload="none" class="site-audio">
             <source src="${escapeHTML(s.audio)}" type="audio/mpeg">
             Trình duyệt không hỗ trợ phát âm thanh.
           </audio>`
        : '<p class="media-empty">Chưa có file thuyết minh cho di tích này.</p>'
    }
  </div>
</section>
  `;

    initSitePanorama(s);

  window.scrollTo({ top: 0, behavior: 'smooth' });
}
// Danh sách ảnh VR 360° của 10 di tích
const vr360Images = {
  'Khu lưu niệm Đại tướng Nguyễn Chí Thanh': 'nguyen-chi-thanh.jpg',
  'Đình Thủ Lễ': 'dinh-thu-le.jpg',
  'Mộ và Miếu Đặng Hữu Phổ': 'mo-mieu-dang-huu-pho.jpg',
  'Chùa Thiện Khánh': 'chua-thien-khanh.jpg',
  'Miếu Nguyễn Hữu Dật': 'mieu-nguyen-huu-dat.jpg',
  'Chùa Thủ Lễ': 'chua-thu-le.jpg',
  'Đình Thủy Lập': 'dinh-thuy-lap.jpg',
  'Hội nghị Nam Dương': 'hoi-nghi-nam-duong.jpg',
  'Đình Thạch Bình': 'dinh-thach-binh.jpg',
  'Lăng mộ và nhà thờ Trần Đình Bá': 'lang-mo-tran-dinh-ba.jpg'
};

// Tải thư viện Pannellum
function loadPannellum() {
  if (window.pannellum) return Promise.resolve();

  if (window.pannellumLoading) {
    return window.pannellumLoading;
  }

  if (!document.getElementById('pannellum-css')) {
    const css = document.createElement('link');
    css.id = 'pannellum-css';
    css.rel = 'stylesheet';
    css.href = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css';
    document.head.appendChild(css);
  }

  window.pannellumLoading = new Promise((resolve, reject) => {
    const script = document.createElement('script');

    script.src = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js';
    script.onload = resolve;
    script.onerror = reject;

    document.head.appendChild(script);
  });

  return window.pannellumLoading;
}

// Khởi tạo VR 360° cho từng di tích
function initSitePanorama(site) {
  const container = document.getElementById('site-panorama');
  const notice = document.getElementById('site-panorama-notice');

  if (!container || !notice) return;

  // Hủy trình xem cũ nếu chuyển sang di tích khác
  if (window.sitePanoramaViewer) {
    window.sitePanoramaViewer.destroy();
    window.sitePanoramaViewer = null;
  }

  container.innerHTML = '';

  const imageName = vr360Images[site.name];

  if (!imageName) {
    notice.textContent = 'Chưa có ảnh VR 360° cho di tích này.';
    return;
  }

  const imageUrl = '/images/vr360/' + imageName;
  const testImage = new Image();

  notice.textContent = 'Đang tải không gian 360°...';

  testImage.onload = async () => {
    try {
      await loadPannellum();

      const verticalFov = Math.min(
        360 * testImage.naturalHeight / testImage.naturalWidth,
        180
      );

      window.sitePanoramaViewer = window.pannellum.viewer(
        'site-panorama',
        {
          type: 'equirectangular',
          panorama: imageUrl,
          autoLoad: true,
          showZoomCtrl: true,
          showFullscreenCtrl: true,
          compass: false,
          haov: 360,
          vaov: verticalFov,
          vOffset: 0,
          hotSpots: []
        }
      );

      notice.textContent =
        'Đã tải không gian 360°. Hãy kéo hoặc vuốt để khám phá.';

    } catch (error) {
      console.error(error);
      notice.textContent = 'Không thể khởi tạo trình xem VR 360°.';
    }
  };

  testImage.onerror = () => {
    notice.textContent = 'Chưa tìm thấy ảnh VR 360° của di tích này.';
  };

  testImage.src = imageUrl;
}
function renderCards() {
  const cards = $('cards');
  if (!cards) return;

  const arr = visibleSites();

  if ($('count')) {
    $('count').textContent = `${arr.length}/10 địa điểm`;
  }

  cards.innerHTML = arr.map(s => `
    <article class="site-card"
             tabindex="0"
             data-id="${escapeHTML(s.id)}">

      <div class="card-topline">
        <span>DI TÍCH ${String(window.sites.indexOf(s) + 1).padStart(2, '0')}</span>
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

  cards.querySelectorAll('.site-card').forEach(el => {
    const open = () => {
      window.location.href =
        `di-tich/${encodeURIComponent(el.dataset.id)}.html`;
    };

    el.onclick = open;

    el.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    };
  });
}

if ($('search')) {
  $('search').addEventListener('input', renderCards);
}

document.querySelectorAll('.filter').forEach(b => {
  b.addEventListener('click', () => {
    activeFilter = b.dataset.filter;

    document.querySelectorAll('.filter').forEach(x => {
      x.classList.toggle('active', x === b);
    });

    renderCards();
  });
});

if ($('back') && !document.body.dataset.detailPage) {
  $('back').onclick = () => {
    const detail = $('detail');
    if (detail) detail.style.display = 'none';

    const section = $('cards')?.closest('section');
    if (section) section.style.display = 'block';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
}

if ($('menuToggle')) {
  $('menuToggle').addEventListener('click', () =>
    $('sidebar')?.classList.toggle('sidebar-open')
  );
}

document.querySelectorAll('.side-nav a').forEach(a => {
  a.addEventListener('click', () =>
    $('sidebar')?.classList.remove('sidebar-open')
  );
});

const SURVEY_API = 'https://script.google.com/macros/s/AKfycbxmgXuu0znCzbAZ4rYtjyHRCE0x3Df0F1VU2N2PyULnhCuAQos3t63qzNL-iaJLC4F5hg/exec';

// Tải thống kê khảo sát
function loadSurveyStats() {
  const stats = $('surveyStats');
  if (!stats) return;

  window.surveyStatsCallback = function(data) {
    const escapeHTML = value =>
      String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      })[char]);

    function renderRating(title, ratings) {
      const entries = Object.entries(ratings || {});
      const total = entries.reduce((sum, item) => sum + item[1], 0);

      if (!total) {
        return `<section class="survey-chart">
          <h4>${title}</h4>
          <p>Chưa có dữ liệu.</p>
        </section>`;
      }

      return `
        <section class="survey-chart">
          <h4>${title}</h4>
          ${entries.map(([name, count]) => {
            const percent = Math.round(count / total * 100);

            return `
              <div class="survey-rating">
                <div class="survey-rating-info">
                  <span>${escapeHTML(name)}</span>
                  <strong>${count} lượt · ${percent}%</strong>
                </div>
                <div class="survey-bar">
                  <div class="survey-bar-fill"
                       style="width:${percent}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </section>
      `;
    }

    stats.innerHTML = `
      <div class="survey-stats-heading">
        <span class="survey-stats-label">KẾT QUẢ KHẢO SÁT</span>
        <h3>Ý KIẾN CỘNG ĐỒNG</h3>
        <div class="survey-total">${data.total || 0}</div>
        <p>Tổng số lượt đánh giá</p>
      </div>

      ${renderRating('Đánh giá giao diện', data.interface)}
      ${renderRating('Đánh giá nội dung', data.content)}

      <p class="survey-updated">
        Số liệu được cập nhật tự động mỗi 10 giây.
      </p>
    `;
  };

  const script = document.createElement('script');
  script.src = SURVEY_API +
    '?callback=surveyStatsCallback&t=' + Date.now();

  script.onload = () => script.remove();

  script.onerror = () => {
    script.remove();
    stats.innerHTML = '<p>Không thể tải dữ liệu thống kê.</p>';
  };

  document.body.appendChild(script);
}

// Gửi khảo sát
if ($('surveyForm')) {
  $('surveyForm').addEventListener('submit', async e => {
    e.preventDefault();

    const form = e.target;
    const notice = $('surveyNotice');
    const button = form.querySelector('button[type="submit"]');

    button.disabled = true;
    notice.textContent = 'Đang gửi đánh giá...';

    try {
      await fetch(SURVEY_API, {
        method: 'POST',
        mode: 'no-cors',
        body: new URLSearchParams(new FormData(form))
      });

      notice.textContent = 'Cảm ơn bạn! Đánh giá đã được gửi.';
      form.reset();

      setTimeout(loadSurveyStats, 2000);
    } catch (error) {
      notice.textContent = 'Gửi đánh giá thất bại. Vui lòng thử lại.';
    } finally {
      button.disabled = false;
    }
  });
}

// Tải thống kê khi mở trang
loadSurveyStats();

// Tự động cập nhật mỗi 10 giây
setInterval(loadSurveyStats, 10000);

renderCards();

/* Điều hướng bằng URL sạch, không dùng dấu # */
(() => {
  if (document.body.dataset.detailPage) return;

  const paths = {
    home: '/',
    sites: '/di-tich',
    map: '/ban-do',
    images: '/hinh-anh',
    videos: '/videos',
    audio: '/audio',
    qr: '/qr',
    games: '/games',
    survey: '/survey',
    research: '/research'
  };

  const titles = {
    home: 'Trang chủ',
    sites: 'Danh mục di tích',
    map: 'Bản đồ số',
    images: 'Thư viện hình ảnh',
    videos: 'Video tư liệu',
    audio: 'Thuyết minh AI',
    qr: 'Mã QR',
    games: 'Trò chơi lịch sử',
    survey: 'Khảo sát trực tuyến',
    research: 'Nội dung nghiên cứu'
  };

  const keyByPath = Object.fromEntries(
    Object.entries(paths).map(([key, path]) => [
      path.replace(/\/$/, '') || '/',
      key
    ])
  );

  function currentKey() {
    const path = location.pathname.replace(/\/$/, '') || '/';
    return keyByPath[path] || 'home';
  }

  function navigate(key, push = true) {
    if (!Object.prototype.hasOwnProperty.call(paths, key)) {
      key = 'home';
    }

    document.querySelectorAll('.page-panel').forEach(panel => {
      panel.classList.toggle('is-active', panel.dataset.page === key);
    });

    document.querySelectorAll('.side-nav a').forEach(link => {
      const linkPath =
        new URL(link.href, location.origin).pathname.replace(/\/$/, '') || '/';

      link.classList.toggle(
        'active',
        linkPath === (paths[key].replace(/\/$/, '') || '/')
      );
    });

    document.title =
      titles[key] + ' | Bảo tàng lịch sử số Quảng Điền';

    document.getElementById('sidebar')?.classList.remove('sidebar-open');

    if (
      push &&
      location.pathname.replace(/\/$/, '') !== paths[key].replace(/\/$/, '')
    ) {
      history.pushState({ page: key }, '', paths[key]);
    }

    window.scrollTo(0, 0);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');

    if (
      !link ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) return;

    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;

    const path = url.pathname.replace(/\/$/, '') || '/';
    const key = keyByPath[path];

    if (!key) return;

    event.preventDefault();
    navigate(key);
  });

  window.addEventListener('popstate', () =>
    navigate(currentKey(), false)
  );

  navigate(currentKey(), false);
})();

/* Trang hồ sơ riêng cho từng di tích */
if (document.body.dataset.detailPage) {
  const site = (window.sites || []).find(
    s => s.id === document.body.dataset.detailPage
  );

  if (site) {
    showSite(site);
    document.title =
      site.name + ' | Bảo tàng lịch sử số Quảng Điền';
  } else {
    const target = document.getElementById('detailContent');

    if (target) {
      target.innerHTML =
        '<p class="media-empty">Không tìm thấy hồ sơ di tích.</p>';
    }
  }
}

/* CHỨC NĂNG PHÓNG TO ẢNH */
document.addEventListener('click', function(e) {
    const image = e.target.closest(
    '.media-item img, .photo-gallery img'
);

    if (image) {
        let lightbox = document.querySelector('.image-lightbox');

        if (!lightbox) {
            lightbox = document.createElement('div');
            lightbox.className = 'image-lightbox';
            lightbox.innerHTML = `
                <button type="button" aria-label="Đóng">&times;</button>
                <img src="" alt="">
            `;
            document.body.appendChild(lightbox);
        }

        const preview = lightbox.querySelector('img');
        preview.src = image.src;
        preview.alt = image.alt || 'Ảnh tư liệu';

        lightbox.classList.add('active');
        return;
    }

    const lightbox = document.querySelector('.image-lightbox');

    if (lightbox && (
        e.target === lightbox ||
        e.target.closest('.image-lightbox button')
    )) {
        lightbox.classList.remove('active');
    }
});

/* Đóng bằng phím ESC */
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelector('.image-lightbox')
            ?.classList.remove('active');
    }
});

const qrSites = [
    {
        name: 'Khu lưu niệm Đại tướng Nguyễn Chí Thanh',
        image: 'images/qr/Khu lưu niệm Đại Tướng Nguyễn Chí Thanh.png'
    },
    {
        name: 'Đình Thủ Lễ',
        image: 'images/qr/Đình Thủ Lễ.png'
    },
    {
        name: 'Mộ và miếu Đặng Hữu Phổ',
        image: 'images/qr/Mộ và miếu Đặng Hữu Phổ.png'
    },
    {
        name: 'Chùa Thiện Khánh',
        image: 'images/qr/Chùa Thiện Khánh.png'
    },
    {
        name: 'Miếu thờ Nguyễn Hữu Dật',
        image: 'images/qr/Miếu thờ Nguyễn Hữu Dật.png'
    },
    {
        name: 'Chùa Thủ Lễ',
        image: 'images/qr/Chùa Thủ Lễ.png'
    },
    {
        name: 'Đình Thủy Lập',
        image: 'images/qr/Đình Thủy Lập.png'
    },
    {
        name: 'Di tích Hội nghị Nam Dương',
        image: 'images/qr/Di tích Hội nghị Nam Dương.png'
    },
    {
        name: 'Đình Thạch Bình',
        image: 'images/qr/Đình Thạch Bình.png'
    },
    {
        name: 'Lăng mộ và nhà thờ Trần Đình Bá',
        image: 'images/qr/Lăng mộ và nhà thờ Trần Đình Bá.png'
    }
];

const qrMarkup = qrSites.map(site => `
    <article class="qr-item">
        <img src="${site.image}"
             alt="Mã QR ${site.name}"
             loading="lazy">
        <h3>${site.name}</h3>
        <a href="${site.image}" download>
            Tải mã QR
        </a>
    </article>
`).join('');
(() => {
    const qrPage = document.querySelector(
        '.page-panel[data-page="qr"]'
    );

    if (!qrPage) return;

    const qrSection = document.createElement('section');
    qrSection.className = 'qr-section';

    qrSection.innerHTML = `
        <div class="section-heading">
            <span class="eyebrow">MÃ QR DI TÍCH</span>
            <h2>Quét mã để khám phá di sản</h2>
            <div class="qr-list">
                ${qrMarkup}
            </div>
        </div>
    `;

    qrPage.appendChild(qrSection);
})();
/* SLIDESHOW TRANG CHỦ */
/* SLIDESHOW TRANG CHỦ */
(() => {
    const slide = document.getElementById("heroSlideImage");
    if (!slide) return;

    const images = [
        "images/slideshows/2aOboRGgXkJvkCVd4FY1OfIUzsUxKQIVhkl8q2Wu.jpg",
        "images/slideshows/2aOboRGgXjnzbO33LE4WGISKr0gXpSaa9oNVqGQ4.jpg",
        "images/slideshows/2aOboRGgXjLC4IunsoWIet3MvyzZZOze9t5pAen2.jpg",
        "images/slideshows/2aOboRGgXiq50kEBj9OoFb4SG2L4Hbeauxl8WmSO.jpg",
        "images/slideshows/2aOboRGgXiQUx2J1XlWFrqLzDg54ecJ8Fkv1zCFc.jpg",
        "images/slideshows/2aOboRGgXhTlL2jX1v4HBFjVQBSjv5NIYIar8DiK.jpg",
        "images/slideshows/2aOboRGgXggRYF91JuO95Z41ldloQbRa3l40DnvM.jpg",
        "images/slideshows/2aOboRGgXfv5OWdSmHPZCjCD2HLKhiTqb4EwqDXE.jpg",
        "images/slideshows/2aOboRGgXf2kEYWQdgqz3titpGlFa2kDWNMLMrMu.jpg"
    ];

    let current = 0;
    let busy = false;

    setInterval(() => {
        if (busy) return;
        busy = true;

        const next = (current + 1) % images.length;
        const preload = new Image();

        preload.onload = () => {
            slide.classList.add("is-fading");

            setTimeout(() => {
                slide.src = preload.src;
                current = next;

                requestAnimationFrame(() => {
                    slide.classList.remove("is-fading");
                    busy = false;
                });
            }, 600);
        };

        preload.onerror = () => {
            console.error("Lỗi tải ảnh:", images[next]);
            busy = false;
        };

        preload.src = images[next];

    }, 4500);
})();
/* THỐNG KÊ LƯỢT TRUY CẬP TRÊN SIDEBAR */
(() => {
    const API = "https://baotang-counter.khanhhh20072010.workers.dev";

    const totalElement = document.getElementById("visit-total");
    const onlineElement = document.getElementById("visit-online");

    if (!totalElement || !onlineElement) return;

    let visitorId = sessionStorage.getItem("visitor_id");

    if (!visitorId) {
        visitorId = crypto.randomUUID();
        sessionStorage.setItem("visitor_id", visitorId);
    }

    async function updateStats() {
        try {
            const response = await fetch(`${API}/stats`);
            const data = await response.json();

            totalElement.textContent = data.total;
            onlineElement.textContent = data.online;
        } catch (error) {
            console.error("Lỗi thống kê:", error);
        }
    }

    async function heartbeat() {
        try {
            await fetch(`${API}/heartbeat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: visitorId })
            });

            await updateStats();
        } catch (error) {
            console.error("Lỗi heartbeat:", error);
        }
    }

    if (!sessionStorage.getItem("counted")) {
        fetch(`${API}/visit`, { method: "POST" })
            .then(() => {
                sessionStorage.setItem("counted", "1");
                updateStats();
            });
    }

    heartbeat();
    setInterval(heartbeat, 5000);

    window.addEventListener("pagehide", () => {
        const data = new Blob(
            [JSON.stringify({ id: visitorId })],
            { type: "text/plain" }
        );

        navigator.sendBeacon(`${API}/leave`, data);
    });
})();
// ===============================
// TRÒ CHƠI Ô CHỮ DI SẢN QUẢNG ĐIỀN
// ===============================

const crosswordData = [
  {
    q: 'Kiểu nhà truyền thống là nguyên mẫu ban đầu của Khu lưu niệm Đại tướng Nguyễn Chí Thanh.',
    a: 'NHÀ RƯỜNG',
    n: 8
  },
  {
    q: 'Bến đò bên bờ sông Bồ, nơi lập “Thị độc miếu” tưởng nhớ ông Đặng Hữu Phổ.',
    a: 'QUAI VẠC',
    n: 7
  },
  {
    q: 'Vùng phá ven bờ gắn với lễ hội đua ghe sông nước và địa bàn hoạt động của Đình làng Thủy Lập.',
    a: 'TAM GIANG',
    n: 8
  },
  {
    q: 'Điển tích gồm Long, Ly, Quy, Phụng được chạm khắc tỉ mỉ trên các đường xà mộc tại Đình làng Thủ Lễ.',
    a: 'TỨ LINH',
    n: 6
  },
  {
    q: 'Ngôi đình gắn với các mảng chạm khắc “tứ linh”, “tứ quý” và hội vật truyền thống.',
    a: 'THỦ LỄ',
    n: 5
  },
  {
    q: 'Ngôi làng gắn với quê hương của Đặng Hữu Phổ.',
    a: 'BÁC VỌNG',
    n: 7
  },
  {
    q: 'Dòng sông chảy qua khu vực bến đò Quai Vạc, nơi lập “Thị độc miếu”.',
    a: 'SÔNG BỒ',
    n: 6
  },
  {
    q: 'Đội nghĩa binh do Đặng Hữu Phổ cùng cha chiêu mộ để chống Pháp.',
    a: 'ĐOÀN KIỆT',
    n: 8
  },
  {
    q: 'Tên công chúa (mẹ của Đặng Hữu Phổ) có mộ nằm cạnh lăng mộ ông.',
    a: 'TĨNH HÒA',
    n: 7
  },
  {
    q: 'Tên thôn nơi diễn ra Hội nghị Tỉnh ủy do đồng chí Nguyễn Chí Thanh chủ trì.',
    a: 'NAM DƯƠNG',
    n: 8
  },
  {
    q: 'Xứ đất nơi thi thể ông Đặng Hữu Phổ được nhân dân và gia đình bí mật đưa đi an táng.',
    a: 'CỒN MIẾU',
    n: 7
  },
  {
    q: 'Tên chiến khu tiếp nhận tài liệu, phương tiện máy móc chuyển lên từ Đình làng Thủy Lập.',
    a: 'HÒA MỸ',
    n: 5
  },
  {
    q: 'Ngôi làng gốc của các dòng họ di cư đến lập nên Đình làng Thủy Lập.',
    a: 'BAO LA',
    n: 5
  },
  {
    q: 'Lễ hội truyền thống tổ chức hằng năm vào ngày 2/9 tại Đình làng Thủy Lập.',
    a: 'THU TẾ',
    n: 5
  },
  {
    q: 'Tên thôn cũ gắn với Khu lưu niệm Đại tướng Nguyễn Chí Thanh.',
    a: 'NIÊM PHÒ',
    n: 7
  }
];

let crosswordIndex = -1;
let crosswordScore = 0;
let crosswordFinished = [];
let crosswordLocked = false;
let crosswordSelected = -1;

function normalizeCrosswordAnswer(value) {
  return value.trim().toLocaleUpperCase('vi').replace(/\s+/g, '');
}

function renderCrosswordBoard() {
  const board = document.getElementById('crossword-board');
  if (!board) return;

  board.innerHTML = crosswordData.map((item, index) => {
    const solved = crosswordFinished[index] === true;
    const skipped = crosswordFinished[index] === false;
    const active = crosswordSelected === index;

    const classes = [
      'crossword-row',
      solved ? 'solved' : '',
      skipped ? 'skipped' : '',
      active ? 'active' : ''
    ].filter(Boolean).join(' ');

    const cells = Array.from(
      { length: item.n },
      () => '<span class="crossword-board-cell">&nbsp;</span>'
    ).join('');

    const status = solved
      ? '✓ Đã đúng'
      : skipped
        ? 'Đã bỏ qua'
        : active
          ? 'Đang chọn'
          : '';

    return `
      <button
        type="button"
        class="${classes}"
        data-crossword-row="${index}"
        ${(solved || skipped) ? 'disabled' : ''}
      >
        <span class="crossword-row-number">
          ${String(index + 1).padStart(2, '0')}
        </span>

        <span class="crossword-row-cells">
          ${cells}
        </span>

        <span class="crossword-row-status">
          ${status}
        </span>
      </button>
    `;
  }).join('');

  board.querySelectorAll('[data-crossword-row]').forEach(button => {
    button.addEventListener('click', () => {
      selectCrosswordRow(Number(button.dataset.crosswordRow));
    });
  });
}

function selectCrosswordRow(index) {
  if (
    index < 0 ||
    index >= crosswordData.length ||
    crosswordFinished[index] === true
  ) return;

  crosswordSelected = index;
  crosswordIndex = index;
  crosswordLocked = false;

  document.getElementById('crossword-check').textContent =
    'Kiểm tra đáp án';

  document.getElementById('crossword-feedback').textContent = '';

  renderCrosswordBoard();
  renderCrosswordQuestion();
}

function renderCrosswordQuestion() {
  const area = document.getElementById('crossword-questions');
  const result = document.getElementById('crossword-result');
  const checkButton = document.getElementById('crossword-check');
  const skipButton = document.getElementById('crossword-skip');

  if (!area) return;

  if (result) result.style.display = 'none';

  if (crosswordIndex < 0) {
    area.innerHTML = `
      <div class="crossword-empty">
        ← Hãy chọn một hàng ngang để bắt đầu.
      </div>
    `;

    checkButton.style.display = 'none';
    skipButton.style.display = 'none';
    return;
  }

  const item = crosswordData[crosswordIndex];

  area.innerHTML = `
    <div class="crossword-question">
      <span class="eyebrow">
        HÀNG NGANG ${crosswordIndex + 1} · ${item.n} CHỮ CÁI
      </span>

      <h3>${item.q}</h3>

      <div class="crossword-cells" id="crossword-cells">
        ${Array.from(
          { length: item.n },
          () => '<span class="crossword-cell">_</span>'
        ).join('')}
      </div>

      <input
        type="text"
        id="crossword-answer"
        placeholder="Nhập đáp án có dấu, viết liền..."
        autocomplete="off"
        spellcheck="false"
      >

      <p class="crossword-hint">
        Mỗi câu đúng được cộng 10 điểm.
      </p>
    </div>
  `;

  checkButton.style.display = '';
  skipButton.style.display = '';
  checkButton.textContent = crosswordLocked
    ? 'Chọn hàng khác'
    : 'Kiểm tra đáp án';

  skipButton.textContent = 'Bỏ qua câu này';

  const input = document.getElementById('crossword-answer');

  input.addEventListener('input', () => {
    const letters = normalizeCrosswordAnswer(input.value);

    document.querySelectorAll(
      '#crossword-cells .crossword-cell'
    ).forEach((cell, i) => {
      cell.textContent = letters[i] || '_';
    });
  });

  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') checkCrosswordAnswer();
  });

  input.focus();
}

function checkCrosswordAnswer() {
  if (
    crosswordLocked ||
    crosswordIndex < 0 ||
    crosswordFinished[crosswordIndex] !== undefined
  ) return;

  const input = document.getElementById('crossword-answer');
  const feedback = document.getElementById('crossword-feedback');

  const answer = normalizeCrosswordAnswer(input.value);

  const correct = normalizeCrosswordAnswer(
    crosswordData[crosswordIndex].a
  );

  if (!answer) {
    feedback.textContent = 'Bạn chưa nhập đáp án!';
    return;
  }

  if (answer === correct) {
    crosswordLocked = true;
    crosswordScore += 10;
    crosswordFinished[crosswordIndex] = true;

    feedback.textContent =
      '✓ Chính xác! Bạn được cộng 10 điểm.';

    feedback.style.color = '#39804a';

    input.disabled = true;

    updateCrosswordScore();
    renderCrosswordBoard();

    document.getElementById('crossword-check').textContent =
      'Chọn hàng tiếp theo';

    if (
      crosswordFinished.filter(
        value => value !== undefined
      ).length === crosswordData.length
    ) {
      finishCrossword();
    }

  } else {
    feedback.textContent =
      'Chưa chính xác! Hãy thử lại nhé.';

    feedback.style.color = '#b44f43';
  }
}

function skipCrossword() {
  if (
    crosswordIndex < 0 ||
    crosswordFinished[crosswordIndex] !== undefined
  ) return;

  // Đánh dấu câu đã bỏ qua
  crosswordFinished[crosswordIndex] = false;

  // Bỏ chọn câu hiện tại
  crosswordIndex = -1;
  crosswordSelected = -1;
  crosswordLocked = false;

  // Xóa câu hỏi cũ
  document.getElementById('crossword-questions').innerHTML = `
    <div class="crossword-empty">
      Đã bỏ qua câu này. Hãy chọn một hàng ngang khác.
    </div>
  `;

  document.getElementById('crossword-feedback').textContent = '';

  // Giữ hai nút hiển thị đúng trạng thái
  document.getElementById('crossword-check').style.display = 'none';
  document.getElementById('crossword-skip').style.display = 'none';

  updateCrosswordScore();
  renderCrosswordBoard();

  if (
    crosswordFinished.filter(
      value => value !== undefined
    ).length === crosswordData.length
  ) {
    finishCrossword();
  }
}

function updateCrosswordScore() {
  document.getElementById('crossword-score').textContent =
    crosswordScore;

  const completed = crosswordFinished.filter(
    value => value !== undefined
  ).length;

  document.getElementById('crossword-progress').textContent =
    `${completed}/${crosswordData.length}`;

  document.getElementById('crossword-progress-bar').style.width =
    `${completed / crosswordData.length * 100}%`;
}

function finishCrossword() {
  document.getElementById('crossword-questions').innerHTML =
    '<div class="crossword-empty">Bạn đã hoàn thành tất cả các hàng ngang!</div>';

  document.getElementById('crossword-check').style.display = 'none';
  document.getElementById('crossword-skip').style.display = 'none';

  const result = document.getElementById('crossword-result');
  result.style.display = 'block';

  document.getElementById('crossword-final-score').textContent =
    `Bạn đạt ${crosswordScore}/150 điểm. Trả lời đúng ${crosswordScore / 10}/15 câu.`;

  document.getElementById('crossword-feedback').textContent =
    'Cảm ơn bạn đã tham gia thử thách!';
}

function restartCrossword() {
  crosswordIndex = -1;
  crosswordSelected = -1;
  crosswordScore = 0;
  crosswordFinished = [];
  crosswordLocked = false;

  document.getElementById('crossword-check').style.display = '';
  document.getElementById('crossword-skip').style.display = '';

  document.getElementById('crossword-check').textContent =
    'Kiểm tra đáp án';

  document.getElementById('crossword-questions').innerHTML =
    '<div class="crossword-empty">← Hãy chọn một hàng ngang để bắt đầu.</div>';

  document.getElementById('crossword-feedback').textContent = '';

  document.getElementById('crossword-result').style.display = 'none';

  updateCrosswordScore();
  renderCrosswordBoard();
}

document.getElementById('crossword-check')
  ?.addEventListener('click', () => {

    if (crosswordLocked) {
      crosswordIndex = -1;
      crosswordSelected = -1;
      crosswordLocked = false;

      document.getElementById('crossword-questions').innerHTML =
        '<div class="crossword-empty">Hãy chọn một hàng ngang khác.</div>';

      document.getElementById('crossword-check').textContent =
        'Kiểm tra đáp án';

      document.getElementById('crossword-feedback').textContent = '';

      renderCrosswordBoard();

    } else {
      checkCrosswordAnswer();
    }
  });

document.getElementById('crossword-skip')
  ?.addEventListener('click', skipCrossword);

document.getElementById('crossword-restart')
  ?.addEventListener('click', restartCrossword);

updateCrosswordScore();
renderCrosswordBoard();
// GAME 03: ĐOÁN DI TÍCH QUA HÌNH ẢNH

let guessRelicQuestions = [];
let guessRelicIndex = 0;
let guessRelicScore = 0;
let guessRelicAnswered = false;

function shuffleGuessRelic(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function guessRelicImagePath(path) {
  return path.split('/').map(part => encodeURIComponent(part)).join('/');
}

function startGuessRelicGame() {
  const allImages = [];

  (window.sites || []).forEach(site => {
    (site.images || []).forEach(image => {
      const src = typeof image === 'string' ? image : image?.src;

      if (src && /\.(jpg|jpeg|png|webp)$/i.test(src)) {
        allImages.push({
          src,
          siteId: site.id,
          siteName: site.name
        });
      }
    });
  });

  if (!allImages.length) {
    document.getElementById('guess-relic-content').innerHTML =
      '<p>Không tìm thấy hình ảnh. Hãy kiểm tra dữ liệu thư viện ảnh.</p>';
    return;
  }

guessRelicQuestions = shuffleGuessRelic(allImages).slice(0, 10);
  guessRelicIndex = 0;
  guessRelicScore = 0;

  document.getElementById('guess-relic-score').textContent = 0;
  document.getElementById('guess-relic-next').style.display = 'none';

  showGuessRelicQuestion();
}

function showGuessRelicQuestion() {
  const item = guessRelicQuestions[guessRelicIndex];
  const content = document.getElementById('guess-relic-content');
  const feedback = document.getElementById('guess-relic-feedback');
  const next = document.getElementById('guess-relic-next');

  guessRelicAnswered = false;
  feedback.textContent = '';
  next.style.display = 'none';

  document.getElementById('guess-relic-number').textContent =
    `Câu ${guessRelicIndex + 1}/${guessRelicQuestions.length}`;

  document.getElementById('guess-relic-progress-bar').style.width =
    `${guessRelicIndex / guessRelicQuestions.length * 100}%`;

  const options = shuffleGuessRelic([
    item.siteId,
    ...shuffleGuessRelic(
      (window.sites || [])
        .filter(site => site.id !== item.siteId)
        .map(site => site.id)
    ).slice(0, 3)
  ]);

  content.innerHTML = `
    <div class="guess-relic-image">
      <img
        src="${guessRelicImagePath(item.src)}"
        alt="Hình ảnh câu hỏi ${guessRelicIndex + 1}"
      >
    </div>

    <h3 class="guess-relic-question">
      Bức ảnh này thuộc di tích nào?
    </h3>

    <div class="guess-relic-options">
      ${options.map((id, index) => {
        const site = window.sites.find(s => s.id === id);

        return `
          <button
            type="button"
            class="guess-relic-option"
            onclick="checkGuessRelic('${id}')">
            <span>${String.fromCharCode(65 + index)}</span>
            ${site.name}
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function checkGuessRelic(selectedId) {
  if (guessRelicAnswered) return;

  guessRelicAnswered = true;

  const item = guessRelicQuestions[guessRelicIndex];
  const buttons = document.querySelectorAll('.guess-relic-option');
  const feedback = document.getElementById('guess-relic-feedback');

  buttons.forEach(button => {
    button.disabled = true;

    const siteName = button.textContent.trim().slice(1).trim();
    const site = window.sites.find(s => s.name === siteName);

    if (site?.id === item.siteId) {
      button.classList.add('correct');
    }

    if (site?.id === selectedId && selectedId !== item.siteId) {
      button.classList.add('wrong');
    }
  });

  if (selectedId === item.siteId) {
    guessRelicScore++;
    feedback.textContent = '✓ Chính xác! Bạn được cộng 1 điểm.';
    feedback.style.color = '#39804a';
  } else {
    feedback.textContent = `Chưa chính xác! Đáp án là: ${item.siteName}.`;
    feedback.style.color = '#b44f43';
  }

  document.getElementById('guess-relic-score').textContent =
    guessRelicScore;

  const next = document.getElementById('guess-relic-next');

  next.style.display = 'block';
  next.textContent =
    guessRelicIndex === guessRelicQuestions.length - 1
      ? 'Xem kết quả →'
      : 'Câu tiếp theo →';
}

function nextGuessRelic() {
  guessRelicIndex++;

  if (guessRelicIndex < 10) {
    showGuessRelicQuestion();
    return;
  }

  document.getElementById('guess-relic-progress-bar').style.width = '100%';

  document.getElementById('guess-relic-number').textContent =
    'Đã hoàn thành 10/10 câu';

  document.getElementById('guess-relic-content').innerHTML = `
    <div class="guess-relic-start">
      <div class="quiz-icon">✓</div>

      <span class="quiz-tag">HOÀN THÀNH THỬ THÁCH</span>

      <h3>Kết quả của bạn</h3>

      <div class="guess-relic-final-score">
        ${guessRelicScore}/10 điểm
      </div>

      <p>
        Bạn trả lời đúng ${guessRelicScore} câu
        và sai ${10 - guessRelicScore} câu.
      </p>

      <button class="quiz-btn" onclick="startGuessRelicGame()">
        Chơi lại từ đầu ↻
      </button>
    </div>
  `;

  document.getElementById('guess-relic-feedback').textContent = '';
  document.getElementById('guess-relic-next').style.display = 'none';
}
