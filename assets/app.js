(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const page = document.body.dataset.page || 'home';
  const navItems = [
    ['home', 'مرکز اصلی', '/'],
    ['guide', 'آشنایی با AI', '/pages/how-it-works.html'],
    ['applications', 'کاربردها', '/pages/applications.html'],
    ['lab', 'آزمایشگاه', '/pages/lab.html'],
    ['studio', 'ابزارها', '/pages/studio.html'],
    ['ethics', 'استفاده مسئولانه', '/pages/responsible-ai.html']
  ];

  const header = $('#siteHeader');
  if (header) {
    const links = navItems.map(item => '<a href="' + item[2] + '" class="' + (page === item[0] ? 'active' : '') + '">' + item[1] + '</a>').join('');
    header.innerHTML = '<header class="site-header"><div class="header-inner">' +
      '<a class="brand" href="/" aria-label="AI CENTER صفحه اصلی"><span class="brand-mark">✳</span><span class="brand-text"><b>AI CENTER</b><small>مرکز فناوری هوش مصنوعی</small></span></a>' +
      '<nav class="main-nav" aria-label="ناوبری اصلی">' + links + '</nav>' +
      '<div class="header-tools"><span class="header-class">طاها حصارکی · ۸.۵</span><button class="theme-toggle" id="themeToggle" aria-label="تغییر پوسته">☼</button><button class="menu-toggle" id="menuToggle" aria-label="باز کردن منو" aria-expanded="false">☰</button></div>' +
      '</div><nav class="mobile-nav" id="mobileNav" aria-label="ناوبری موبایل">' + links + '</nav></header>';
  }
  const footer = $('#siteFooter');
  if (footer) footer.innerHTML = '<footer class="site-footer"><div class="footer-inner"><div class="footer-brand"><span class="brand-mark">✳</span><span><b>AI CENTER</b><small>پروژه کار و فناوری پایه هشتم</small></span></div><div class="footer-copy">یک تجربه آموزشی و تعاملی درباره فناوری هوش مصنوعی</div><div class="footer-credit">طراحی و اجرا: <b>طاها حصارکی</b> · کلاس ۸.۵</div></div></footer>';

  const themeToggle = $('#themeToggle');
  const applyTheme = theme => {
    document.documentElement.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.textContent = theme === 'light' ? '☾' : '☼';
      themeToggle.setAttribute('aria-label', theme === 'light' ? 'فعال‌کردن حالت تاریک' : 'فعال‌کردن حالت روشن');
    }
  };
  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem('ai-center-theme') || 'dark'; } catch (_) {}
  applyTheme(savedTheme);
  if (themeToggle) themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('ai-center-theme', next); } catch (_) {}
  });

  const menuToggle = $('#menuToggle');
  const mobileNav = $('#mobileNav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.textContent = open ? '×' : '☰';
    });
    $$('a', mobileNav).forEach(link => link.addEventListener('click', () => mobileNav.classList.remove('open')));
  }

  const intro = $('#introScreen');
  const enterButton = $('#enterCenter');
  if (intro && enterButton) {
    enterButton.addEventListener('click', () => {
      intro.classList.add('is-leaving');
      try { sessionStorage.setItem('ai-center-entered', 'yes'); } catch (_) {}
      window.setTimeout(() => { intro.remove(); }, 950);
    });
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  let toastTimer;
  function notify(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }
  function copyText(value) {
    if (!value) { notify('اول محتوایی تولید یا وارد کن.'); return Promise.resolve(false); }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(value).then(() => { notify('متن کپی شد.'); return true; }).catch(() => fallbackCopy(value));
    }
    return Promise.resolve(fallbackCopy(value));
  }
  function fallbackCopy(value) {
    const area = document.createElement('textarea');
    area.value = value;
    area.style.position = 'fixed'; area.style.opacity = '0';
    document.body.appendChild(area); area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    area.remove();
    notify(ok ? 'متن کپی شد.' : 'کپی خودکار ممکن نشد؛ متن را دستی انتخاب کن.');
    return ok;
  }

  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -28px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('is-visible'));

  const scrollButton = document.createElement('button');
  scrollButton.className = 'scroll-top';
  scrollButton.type = 'button';
  scrollButton.textContent = '↑';
  scrollButton.setAttribute('aria-label', 'رفتن به بالای صفحه');
  document.body.appendChild(scrollButton);
  const onScroll = () => scrollButton.classList.toggle('visible', window.scrollY > 420);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  scrollButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Prompt builder
  const generatePrompt = $('#generatePrompt');
  if (generatePrompt) {
    const output = $('#promptOutput');
    generatePrompt.addEventListener('click', () => {
      const topic = $('#promptTopic').value.trim();
      if (!topic) { notify('موضوع یا مسئله را وارد کن.'); $('#promptTopic').focus(); return; }
      const audience = $('#promptAudience').value;
      const tone = $('#promptTone').value;
      const format = $('#promptFormat').value;
      const context = $('#promptContext').value.trim();
      const prompt = [
        'نقش: یک راهنمای دقیق و مسئولیت‌پذیر باش.',
        'موضوع: ' + topic,
        'مخاطب: ' + audience,
        'لحن: ' + tone,
        'قالب خروجی: ' + format,
        'دستورالعمل‌ها:',
        '- پاسخ را منظم، روشن و متناسب با مخاطب بنویس.',
        '- اگر اطلاعات کافی نیست، فرض‌های خود را مشخص کن یا سؤال ضروری بپرس.',
        '- واقعیت، تخمین و نظر را از هم جدا کن.',
        '- اطلاعات ساختگی، منبع جعلی یا عدد بدون پشتوانه ارائه نکن.',
        context ? 'زمینه و محدودیت‌ها: ' + context : '',
        'در پایان، یک جمع‌بندی کوتاه و کاربردی ارائه بده.'
      ].filter(Boolean).join('\n');
      output.value = prompt;
      $('#promptStatus').textContent = 'پرامپت ساخته شد';
      notify('پرامپت آماده است.');
    });
    $('#clearPrompt').addEventListener('click', () => {
      ['promptTopic', 'promptContext', 'promptOutput'].forEach(id => { $('#' + id).value = ''; });
      $('#promptStatus').textContent = 'آماده ساخت';
      notify('فرم پاک شد.');
    });
    $('#copyPrompt').addEventListener('click', () => copyText(output.value));
    $('#downloadPrompt').addEventListener('click', () => {
      if (!output.value.trim()) { notify('ابتدا یک پرامپت بساز.'); return; }
      downloadFile('ai-center-prompt.txt', output.value, 'text/plain;charset=utf-8');
    });
  }

  function downloadFile(name, content, type) {
    const blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = name;
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  // Text inspector: statistical analysis only, not semantic AI.
  const textInput = $('#analysisText');
  if (textInput) {
    const analyzeText = () => {
      const value = textInput.value;
      const words = value.trim() ? value.trim().split(/\s+/u).filter(Boolean) : [];
      const sentences = value.trim() ? (value.match(/[.!؟?۔]+(?=\s|$)|\n+/gu) || []).length || 1 : 0;
      const cleaned = value.toLocaleLowerCase('fa').match(/[\p{L}\p{N}]+/gu) || [];
      const ignored = new Set(['برای','این','آن','است','از','به','با','در','که','را','و','یا','the','and','for','with','that','this','are','you']);
      const counts = new Map();
      cleaned.forEach(word => { if (word.length > 2 && !ignored.has(word)) counts.set(word, (counts.get(word) || 0) + 1); });
      const common = Array.from(counts.entries()).filter(entry => entry[1] > 1).sort((a,b) => b[1] - a[1]).slice(0, 8);
      $('#statWords').textContent = words.length.toLocaleString('fa-IR');
      $('#statChars').textContent = value.length.toLocaleString('fa-IR');
      $('#statSentences').textContent = sentences.toLocaleString('fa-IR');
      $('#statReading').textContent = words.length ? Math.max(1, Math.ceil(words.length / 200)).toLocaleString('fa-IR') + ' دقیقه' : '۰ دقیقه';
      const box = $('#frequentWords');
      box.replaceChildren();
      if (!common.length) {
        const hint = document.createElement('span'); hint.className = 'muted'; hint.textContent = 'واژه پرتکرار مشخصی پیدا نشد.'; box.appendChild(hint);
      } else common.forEach(entry => {
        const chip = document.createElement('span');
        chip.textContent = entry[0] + ' · ' + entry[1].toLocaleString('fa-IR');
        box.appendChild(chip);
      });
    };
    textInput.addEventListener('input', analyzeText);
    analyzeText();
  }

  // CSV parser with quoted-cell support.
  function parseCSV(text) {
    const delimiter = (text.split(/\r?\n/, 1)[0].match(/;/g) || []).length > (text.split(/\r?\n/, 1)[0].match(/,/g) || []).length ? ';' : ',';
    const rows = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '"') {
        if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
        else quoted = !quoted;
      } else if (ch === delimiter && !quoted) {
        row.push(cell); cell = '';
      } else if ((ch === '\n' || ch === '\r') && !quoted) {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); cell = '';
        if (row.some(value => value.trim() !== '')) rows.push(row);
        row = [];
      } else cell += ch;
    }
    row.push(cell);
    if (row.some(value => value.trim() !== '')) rows.push(row);
    return rows;
  }
  const csvFile = $('#csvFile');
  if (csvFile) {
    let csvHeaders = [], csvRows = [], numericColumns = [];
    const sampleCsv = 'ماه,مصرف برق,میانگین دما,تعداد دستگاه فعال\nفروردین,120,18,14\nاردیبهشت,145,22,17\nخرداد,190,28,21\nتیر,230,34,25\nمرداد,245,36,26\nشهریور,210,31,23\nمهر,170,25,20\nآبان,150,19,16\nآذر,135,13,15';
    const sampleButton = $('#loadSampleCsv');
    if (sampleButton) sampleButton.addEventListener('click', () => processCsv(sampleCsv));
    csvFile.addEventListener('change', async event => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) { $('#csvStatus').textContent = 'حجم فایل بیشتر از ۲ مگابایت است.'; return; }
      try {
        const content = await file.text();
        processCsv(content.replace(/^\uFEFF/, ''));
        $('#csvStatus').textContent = 'فایل «' + file.name + '» با موفقیت در مرورگر خوانده شد.';
      } catch (_) { $('#csvStatus').textContent = 'خواندن فایل ممکن نشد. ساختار CSV را بررسی کن.'; }
    });
    function processCsv(content) {
      const matrix = parseCSV(content);
      if (matrix.length < 2 || !matrix[0].length) { $('#csvStatus').textContent = 'داده کافی برای تحلیل وجود ندارد.'; return; }
      csvHeaders = matrix[0].map((h, i) => h.trim() || ('ستون ' + (i + 1)));
      csvRows = matrix.slice(1).filter(row => row.some(cell => cell.trim() !== '')).map(row => csvHeaders.map((_, i) => (row[i] || '').trim()));
      if (!csvRows.length) { $('#csvStatus').textContent = 'ردیف داده پیدا نشد.'; return; }
      numericColumns = csvHeaders.map((header, index) => {
        const values = csvRows.map(row => row[index].trim()).filter(value => value !== '').map(value => Number(value.replace(/٬/g, '').replace(/٫/g, '.')));
        return { header, index, values, numeric: values.length > 0 && values.every(Number.isFinite) && values.length >= Math.max(2, Math.ceil(csvRows.length * .5)) };
      }).filter(column => column.numeric);
      const missing = csvRows.reduce((total, row) => total + row.filter(value => !value).length, 0);
      $('#csvRows').textContent = csvRows.length.toLocaleString('fa-IR');
      $('#csvColumns').textContent = csvHeaders.length.toLocaleString('fa-IR');
      $('#csvNumeric').textContent = numericColumns.length.toLocaleString('fa-IR');
      $('#csvMissing').textContent = missing.toLocaleString('fa-IR');
      const select = $('#csvColumnSelect');
      select.replaceChildren();
      numericColumns.forEach((column, i) => {
        const option = document.createElement('option');
        option.value = String(i); option.textContent = column.header; select.appendChild(option);
      });
      const table = $('#csvPreview');
      const thead = $('thead', table), tbody = $('tbody', table);
      thead.replaceChildren(); tbody.replaceChildren();
      const trHead = document.createElement('tr');
      csvHeaders.forEach(header => { const th = document.createElement('th'); th.textContent = header; trHead.appendChild(th); });
      thead.appendChild(trHead);
      csvRows.slice(0, 8).forEach(row => {
        const tr = document.createElement('tr');
        row.forEach(value => { const td = document.createElement('td'); td.textContent = value; tr.appendChild(td); });
        tbody.appendChild(tr);
      });
      $('#csvResults').hidden = false;
      $('#csvStatus').textContent = 'داده‌ها آماده‌اند. همه محاسبه‌ها روی دستگاه انجام می‌شوند.';
      $('#chartSubtitle').textContent = numericColumns.length ? 'یک ستون عددی را انتخاب کن تا نمودار و آمار آن نمایش داده شود.' : 'ستون عددی کافی برای رسم نمودار پیدا نشد.';
      if (numericColumns.length) { select.disabled = false; select.value = '0'; drawCsvColumn(0); }
      else { select.disabled = true; $('#columnStats').textContent = 'در این فایل ستون عددی قابل تحلیل پیدا نشد.'; drawEmptyChart(); }
    }
    $('#csvColumnSelect').addEventListener('change', event => drawCsvColumn(Number(event.target.value)));
    function drawEmptyChart() {
      const canvas = $('#csvChart'), ctx = canvas.getContext('2d');
      const width = Math.max(300, canvas.clientWidth), height = 230, dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr; canvas.height = height * dpr; ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height); ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--muted'); ctx.font = '12px Tahoma'; ctx.textAlign = 'center'; ctx.fillText('برای نمودار، یک فایل دارای ستون عددی انتخاب کن.', width / 2, height / 2);
    }
    function drawCsvColumn(index) {
      const column = numericColumns[index];
      if (!column) { drawEmptyChart(); return; }
      const values = csvRows.map(row => Number((row[column.index] || '').replace(/٬/g, '').replace(/٫/g, '.'))).filter(Number.isFinite);
      if (!values.length) { drawEmptyChart(); return; }
      const sum = values.reduce((a,b) => a+b, 0);
      const min = Math.min(...values), max = Math.max(...values), avg = sum / values.length;
      $('#columnStats').innerHTML = '<span>میانگین <b>' + avg.toLocaleString('fa-IR', { maximumFractionDigits: 2 }) + '</b></span><span>کمترین <b>' + min.toLocaleString('fa-IR') + '</b></span><span>بیشترین <b>' + max.toLocaleString('fa-IR') + '</b></span><span>نمونه‌ها <b>' + values.length.toLocaleString('fa-IR') + '</b></span>';
      const canvas = $('#csvChart'), ctx = canvas.getContext('2d');
      const width = Math.max(300, canvas.clientWidth), height = 230, dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr; canvas.height = height * dpr; ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);
      const styles = getComputedStyle(document.documentElement);
      const muted = styles.getPropertyValue('--muted').trim() || '#91a2ba';
      const accent = styles.getPropertyValue('--cyan').trim() || '#6be4e0';
      const line = styles.getPropertyValue('--line').trim() || 'rgba(255,255,255,.1)';
      const left = 37, right = 12, top = 14, bottom = 36;
      const chartW = width-left-right, chartH = height-top-bottom;
      const low = Math.min(0, min), high = Math.max(0, max), span = high-low || 1;
      ctx.font = '9px Tahoma'; ctx.textAlign = 'right'; ctx.fillStyle = muted;
      for (let tick = 0; tick <= 4; tick++) {
        const y = top + chartH * tick / 4;
        ctx.strokeStyle = line; ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(width-right, y); ctx.stroke();
        const value = high - span * tick / 4;
        ctx.fillText(value.toLocaleString('fa-IR', { maximumFractionDigits: 1 }), left-7, y+3);
      }
      const gap = Math.max(3, chartW * .018), barW = Math.max(5, (chartW - gap*(values.length-1)) / values.length);
      values.forEach((value, i) => {
        const h = Math.max(2, ((value-low) / span) * chartH);
        const x = left + i * (barW+gap), y = top + chartH - h;
        const gradient = ctx.createLinearGradient(0,y,0,top+chartH);
        gradient.addColorStop(0, accent); gradient.addColorStop(1, 'rgba(108,157,255,.28)');
        ctx.fillStyle = gradient;
        const radius = Math.min(5, barW/2);
        ctx.beginPath(); ctx.roundRect(x, y, barW, h, [radius,radius,0,0]); ctx.fill();
        if (values.length <= 12) {
          ctx.fillStyle = muted; ctx.textAlign = 'center'; ctx.font = '8px Tahoma';
          ctx.fillText(String(i+1).toLocaleString('fa-IR'), x+barW/2, height-14);
        }
      });
    }
  }

  // Small 2-2-1 neural network demonstration.
  const networkSvg = $('#networkSvg');
  if (networkSvg) {
    const ids = ['inputA','inputB','weight1','weight2','weight3','weight4'];
    const defaults = { inputA:0.7, inputB:0.3, weight1:1.2, weight2:1, weight3:1.4, weight4:-0.6 };
    const sigmoid = value => 1 / (1 + Math.exp(-Math.max(-18, Math.min(18, value))));
    const coords = { a:[105,105], b:[105,225], h1:[370,105], h2:[370,225], out:[650,165] };
    const edges = [
      ['a','h1','weight1'],['b','h1',null],['a','h2',null],['b','h2','weight2'],['h1','out','weight3'],['h2','out','weight4']
    ];
    function renderNetwork() {
      const values = {};
      ids.forEach(id => { values[id] = Number($('#' + id).value); const output = $('#' + id + 'Value'); if (output) output.textContent = values[id].toFixed(2); });
      const h1 = sigmoid(values.inputA*values.weight1 + values.inputB*.4 - .5);
      const h2 = sigmoid(values.inputA*.3 + values.inputB*values.weight2 - .5);
      const output = sigmoid(h1*values.weight3 + h2*values.weight4);
      const activation = { a:values.inputA, b:values.inputB, h1, h2, out:output };
      let svg = '<defs><filter id="nodeGlow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
      edges.forEach(edge => {
        const from = coords[edge[0]], to = coords[edge[1]];
        const weight = edge[2] ? values[edge[2]] : (edge[0] === 'a' ? .3 : .4);
        const color = weight >= 0 ? '#6be4e0' : '#a18bff';
        const opacity = .35 + Math.min(.55, Math.abs(weight)*.22);
        svg += '<line class="network-connection" x1="' + from[0] + '" y1="' + from[1] + '" x2="' + to[0] + '" y2="' + to[1] + '" stroke="' + color + '" stroke-opacity="' + opacity + '" stroke-width="' + (1.2 + Math.abs(weight)*1.1) + '"/>';
        svg += '<circle cx="' + ((from[0]+to[0])/2) + '" cy="' + ((from[1]+to[1])/2) + '" r="3" fill="' + color + '" opacity=".8"/>';
      });
      const nodeInfo = [
        ['a','A','INPUT'],['b','B','INPUT'],['h1','H1','HIDDEN'],['h2','H2','HIDDEN'],['out','Y','OUTPUT']
      ];
      nodeInfo.forEach(item => {
        const p = coords[item[0]], v = activation[item[0]];
        const fill = item[0] === 'out' ? '#f0c77b' : (item[0].startsWith('h') ? '#a18bff' : '#6be4e0');
        svg += '<circle class="network-node" cx="' + p[0] + '" cy="' + p[1] + '" r="25" fill="' + fill + '" fill-opacity="' + (.12 + v*.3) + '" stroke="' + fill + '" filter="url(#nodeGlow)"/>';
        svg += '<text class="network-node-label" x="' + p[0] + '" y="' + (p[1]+4) + '" text-anchor="middle">' + item[1] + '</text>';
        svg += '<text class="network-value-label" x="' + p[0] + '" y="' + (p[1]+43) + '" text-anchor="middle">' + v.toFixed(2) + '</text>';
      });
      networkSvg.innerHTML = svg;
      $('#outputValue').textContent = (output*100).toFixed(1) + '%';
      $('#outputRing').style.background = 'conic-gradient(var(--cyan) ' + (output*100) + '%, rgba(107,228,224,.09) 0)';
      $('#outputLabel').textContent = output > .65 ? 'فعال‌سازی بالا' : (output < .35 ? 'فعال‌سازی پایین' : 'فعال‌سازی متوسط');
      $('#hiddenValues').textContent = h1.toFixed(2) + ' / ' + h2.toFixed(2);
      $('#calculationNote').textContent = 'خروجی = σ((' + h1.toFixed(2) + ' × ' + values.weight3.toFixed(2) + ') + (' + h2.toFixed(2) + ' × ' + values.weight4.toFixed(2) + ')). این مدل فقط یک نمونه آموزشی کوچک است.';
    }
    ids.forEach(id => $('#' + id).addEventListener('input', renderNetwork));
    $('#resetNetwork').addEventListener('click', () => { ids.forEach(id => { $('#' + id).value = defaults[id]; }); renderNetwork(); notify('مقادیر اولیه برگشتند.'); });
    renderNetwork();
  }

  // Expandable ethics cases.
  $$('.scenario-toggle').forEach(button => button.addEventListener('click', () => {
    const item = button.closest('.scenario-item');
    const open = item.classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
  }));

  // Subtle pointer parallax on the hero sculpture and editorial card highlights.
  const heroVisual = $('.hero-visual');
  if (heroVisual && window.matchMedia('(pointer:fine)').matches) {
    heroVisual.addEventListener('pointermove', event => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      heroVisual.style.setProperty('--pointer-x', (x * 9).toFixed(2) + 'deg');
      heroVisual.style.setProperty('--pointer-y', (y * -7).toFixed(2) + 'deg');
    });
    heroVisual.addEventListener('pointerleave', () => {
      heroVisual.style.setProperty('--pointer-x', '0deg');
      heroVisual.style.setProperty('--pointer-y', '0deg');
    });
  }
  $('.module-card, .application-card, .principle-card, .quick-card, .catalog-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((event.clientX - rect.left) / rect.width * 100).toFixed(1) + '%');
      card.style.setProperty('--my', ((event.clientY - rect.top) / rect.height * 100).toFixed(1) + '%');
    });
  });

  // Register offline cache.
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  }
})();