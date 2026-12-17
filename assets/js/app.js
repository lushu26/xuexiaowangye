/* ==========================================================================
   广西体育运动学校官网 · 整改版交互脚本
   纯原生 JS：公共页头/页脚/抽屉、首页轮播、列表分页、正文净化展示、站内搜索
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.__GXSS__;
  if (!DATA) return;
  if (!DATA.site) DATA.site = {};
  if (!DATA.lists) DATA.lists = {};
  if (!DATA.articles) DATA.articles = {};
  document.documentElement.classList.add('js');

  /* ------------------------------ 基础工具 ------------------------------ */
  var qs = new URLSearchParams(location.search);
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function escReg(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  /* 竖版封面（教练名录/名师证件照等）放进宽幅缩略图会被裁掉脸部：加载后识别为竖图并打上 is-portrait 标记 */
  function markPortrait(img) {
    if (!img || img.tagName !== 'IMG' || !img.naturalWidth) return;
    if (img.naturalHeight > img.naturalWidth * 1.08) {
      var box = img.closest ? img.closest('.row-thumb, .news-item-thumb') : null;
      if (box) box.classList.add('is-portrait');
    }
  }
  function sweepPortrait(root) {
    $$('.row-thumb img, .news-item-thumb img', root || document).forEach(markPortrait);
  }
  document.addEventListener('load', function (e) {
    if (e.target && e.target.tagName === 'IMG') markPortrait(e.target);
  }, true);
  window.addEventListener('load', function () { sweepPortrait(); });
  document.addEventListener('DOMContentLoaded', function () { sweepPortrait(); });

  var ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'arrow-up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-right': '<path d="m9 6 6 6-6 6"/>',
    'chevron-left': '<path d="m15 6-6 6 6 6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    pin: '<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-8Z"/>',
    inbox: '<path d="M4 13 6 5h12l2 8v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-5Z"/><path d="M4 13h5l1 2h4l1-2h5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    award: '<circle cx="12" cy="9" r="5"/><path d="m9 13-2 8 5-2.5L17 21l-2-8"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z"/><path d="M10 21h4"/>',
    megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1Z"/><path d="M14 8.5a5 5 0 0 1 0 7M17.5 6a9 9 0 0 1 0 12"/>',
    play: '<path d="M8.5 5.6v12.8a.6.6 0 0 0 .92.5l10.1-6.4a.6.6 0 0 0 0-1L9.42 5.1a.6.6 0 0 0-.92.5Z" fill="currentColor" stroke="none"/>',
    'arrow-up-right': '<path d="M7 17 17 7M9 7h8v8"/>',
    heart: '<path d="M12 20.2S4.6 15.6 4.6 10.1A3.9 3.9 0 0 1 12 7.9a3.9 3.9 0 0 1 7.4 2.2c0 5.5-7.4 10.1-7.4 10.1Z"/>',
    comment: '<path d="M20.5 11.8a8 8 0 0 1-11.4 7.2L4 20.5l1.2-4.6a8 8 0 1 1 15.3-4.1Z"/>',
    share: '<path d="M4 12.5V19a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6.5M12 15V3.5M7.6 7.9 12 3.5l4.4 4.4"/>',
    music: '<path d="M9 18V5.2l10-2v12.6"/><circle cx="6.4" cy="18" r="2.6"/><circle cx="16.4" cy="15.8" r="2.6"/>',
    news: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M7 8.5h6M7 12h10M7 15.5h8"/>',
    trophy: '<path d="M8 4h8v4.5a4 4 0 0 1-8 0V4Z"/><path d="M8 5.5H5.2v1.2A3.3 3.3 0 0 0 8.5 10M16 5.5h2.8v1.2A3.3 3.3 0 0 1 15.5 10"/><path d="M12 12.5v4M8 20.5h8M10 16.5h4v4h-4Z"/>',
    book: '<path d="M12 6.6C10.5 5.4 8.6 4.8 6 4.8H3.5v13.4H6c2.6 0 4.5.6 6 1.8 1.5-1.2 3.4-1.8 6-1.8h2.5V4.8H18c-2.6 0-4.5.6-6 1.8Z"/><path d="M12 6.6V20"/>',
    flag: '<path d="M5 21V4"/><path d="M5 5h13l-2.2 4L18 13H5"/>',
    video: '<rect x="3" y="6" width="12" height="12" rx="2"/><path d="m15 10.3 5.5-3v9.4l-5.5-3"/>',
    'pf-channels': '<path d="M12 12c-1.5-2.7-3.8-4.3-5.8-4.3a4.3 4.3 0 0 0 0 8.6c2 0 4.3-1.6 5.8-4.3Zm0 0c1.5-2.7 3.8-4.3 5.8-4.3a4.3 4.3 0 0 1 0 8.6c-2 0-4.3-1.6-5.8-4.3Z"/>',
    'pf-douyin': '<path d="M14.3 3.5v10.6a3.9 3.9 0 1 1-3-3.8"/><path d="M14.3 3.5c.5 2.7 2.3 4.4 5 4.7"/>',
    'pf-xhs': '<path d="M5.2 5.6A2.6 2.6 0 0 1 7.8 3H19v15.2H7.8a2.6 2.6 0 0 0-2.6 2.6V5.6Z"/><path d="M5.2 18.2A2.6 2.6 0 0 1 7.8 15.6H19"/><path d="M9.2 7.4h5.6M9.2 10.8h3.6"/>',
    'pf-weibo': '<ellipse cx="10.6" cy="13.4" rx="6.8" ry="5"/><circle cx="10.6" cy="13.4" r="2"/><path d="M15.4 6.4a6.4 6.4 0 0 1 3.8 3.1M17.6 3.8a9.4 9.4 0 0 1 2.4 2.3"/>'
  };
  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  var GLYPH = { 12: '新', 13: '告', 14: '党', 15: '赛', 16: '冠', 19: '媒', 20: '学', 95: '荣' };
  var COL_DESC = {
    12: '记录校园动态、训练竞赛与师生活动，讲好广西体校故事。',
    13: '采购公告、人事信息与校务公开，及时发布、公开透明。',
    14: '党建工作动态与党务公开信息，党建引领、凝心聚力。',
    15: '各级赛事战报与参赛资讯，见证拼搏时刻。',
    16: '冠军校友与优秀运动员的风采展示。',
    19: '主流媒体视角下的广西体育运动学校。',
    20: '人才培养方案、教学动态与育人成果。',
    95: '学校及师生获得的荣誉表彰与基地资质。'
  };

  /* 社交媒体平台品牌样式（体校视界卡片 / 关注入口共用） */
  var BRAND = {
    channels: { key: 'channels', name: '微信视频号', glyph: '视', bg: 'linear-gradient(140deg, #ffb347, #ef7a00)' },
    douyin: { key: 'douyin', name: '抖音', glyph: '抖', bg: 'linear-gradient(140deg, #3b3b4a, #0d0d14)' },
    xhs: { key: 'xhs', name: '小红书', glyph: '红', bg: 'linear-gradient(140deg, #ff4d6a, #e8112d)' },
    weibo: { key: 'weibo', name: '微博', glyph: '博', bg: 'linear-gradient(140deg, #ff8a4c, #d61f16)' }
  };
  var PF_ICON = { channels: 'pf-channels', douyin: 'pf-douyin', xhs: 'pf-xhs', weibo: 'pf-weibo' };
  function brandOf(name) {
    var n = String(name || '');
    if (n.indexOf('抖音') > -1) return BRAND.douyin;
    if (n.indexOf('小红书') > -1) return BRAND.xhs;
    if (n.indexOf('微博') > -1) return BRAND.weibo;
    return BRAND.channels;
  }
  function idFromLink(link) {
    var m = /[?&]id=(\d+)/.exec(String(link || ''));
    return m ? Number(m[1]) : 0;
  }

  function listUrl(col) { return 'list.html?column=' + encodeURIComponent(col); }
  function articleUrl(item) {
    var col = item.col != null ? item.col : (item.cols && item.cols[0]);
    return 'article.html?id=' + encodeURIComponent(item.id) + (col != null ? '&col=' + encodeURIComponent(col) : '');
  }
  function searchUrl(q) { return 'search.html' + (q ? '?q=' + encodeURIComponent(q) : ''); }

  function topOf(col) {
    var c = String(col), guard = 0;
    while (DATA.colParent[c] && guard++ < 12) c = String(DATA.colParent[c]);
    return c;
  }
  function colName(col) { return DATA.colName[String(col)] || ''; }

  function dateBits(d) {
    var p = String(d || '').split('-');
    return { y: p[0] || '', m: p[1] || '', d: p[2] || '' };
  }

  /* --------------------------- 正文纯文本 / 摘要 --------------------------- */
  function plainOf(id) {
    var a = DATA.articles[String(id)];
    if (!a) return '';
    if (a._plain == null) {
      var div = document.createElement('div');
      div.innerHTML = a.content || '';
      a._plain = (div.textContent || '').replace(/\s+/g, ' ').trim();
    }
    return a._plain;
  }
  function summaryOf(id, n) {
    var p = plainOf(id).replace(/^[\s\u3000]+/, '');
    n = n || 80;
    return p.length > n ? p.slice(0, n) + '…' : p;
  }
  function brief(text, n) {
    var p = String(text || '').replace(/^[\s\u3000]+/, '');
    n = n || 80;
    return p.length > n ? p.slice(0, n) + '…' : p;
  }

  /* ------------------------------ 按需加载外部脚本 ------------------------------ */
  var SCRIPT_STATE = {};
  function loadScript(src, ok, fail) {
    var st = SCRIPT_STATE[src];
    if (st === 'ok') { if (ok) ok(); return; }
    if (st) { st.push([ok, fail]); return; }
    SCRIPT_STATE[src] = [[ok, fail]];
    var el = document.createElement('script');
    el.src = src;
    el.onload = function () {
      var cbs = SCRIPT_STATE[src]; SCRIPT_STATE[src] = 'ok';
      cbs.forEach(function (cb) { if (cb[0]) cb[0](); });
    };
    el.onerror = function () {
      var cbs = SCRIPT_STATE[src]; delete SCRIPT_STATE[src];
      cbs.forEach(function (cb) { if (cb[1]) cb[1](); });
    };
    document.head.appendChild(el);
  }
  var LIST_PAGE_SIZE = 8;
  var LIST_CHUNK_PAGES = 5;
  function loadListChunk(col, chunk, ok, fail) {
    col = String(col || '');
    var key = col + '-' + chunk;
    var reg = window.__GXSS_LIST_CHUNKS__ || {};
    if (reg[key]) { if (ok) ok(reg[key]); return; }
    loadScript('data/lists/col-' + col + '-c' + chunk + '.js', function () {
      var payload = (window.__GXSS_LIST_CHUNKS__ || {})[key];
      if (payload && ok) ok(payload); else if (fail) fail();
    }, fail);
  }

  function thumbHTML(item, cls) {
    var g = GLYPH[item.col] || GLYPH[item.cols && item.cols[0]] || '体';
    if (item.image) {
      return '<div class="thumb ' + (cls || '') + '"><img src="' + esc(item.image) + '" alt="' + esc(item.title) + '" loading="lazy" decoding="async" data-glyph="' + g + '"></div>';
    }
    return '<div class="thumb thumb--empty ' + (cls || '') + '" aria-hidden="true"><span class="thumb-glyph">' + g + '</span></div>';
  }

  /* ------------------------------ 公共页头 ------------------------------ */
  var NAV = [{ id: 'home', name: '首页', href: 'index.html', children: [] }].concat(
    DATA.nav.map(function (n) {
      var kids = n.children || [];
      var href = kids.length ? listUrl(kids[0].id) : (Number(n.id) === 9 ? 'contact.html' : listUrl(n.id));
      return { id: String(n.id), name: n.name, href: href, children: kids };
    })
  );

  function navHTML(active) {
    return NAV.map(function (item) {
      var on = item.id === String(active);
      var cls = 'nav-link' + (on ? ' is-active' : '');
      var cur = on ? ' aria-current="page"' : '';
      if (!item.children.length) {
        return '<div class="nav-item"><a class="' + cls + '" href="' + item.href + '"' + cur + '>' + esc(item.name) + '</a></div>';
      }
      var drop = item.children.map(function (c) {
        return '<a role="menuitem" href="' + listUrl(c.id) + '">' + esc(c.name) + '</a>';
      }).join('');
      return '<div class="nav-item"><a class="' + cls + '" href="' + item.href + '"' + cur + ' aria-haspopup="true">' + esc(item.name) + icon('chevron-down') + '</a>' +
        '<div class="dropdown" role="menu" aria-label="' + esc(item.name) + '子栏目">' + drop + '</div></div>';
    }).join('');
  }

  function mountHeader(active, searchValue) {
    var s = DATA.site;
    var header = $('#site-header');
    header.innerHTML =
      '<div class="util-bar"><div class="container util-inner">' +
        '<span class="util-item">' + icon('pin') + esc(s.address) + '</span>' +
        '<div class="util-right">' +
          '<a href="tel:' + esc(s.phone) + '">' + icon('phone') + esc(s.phone) + '</a>' +
          '<a href="mailto:' + esc(s.email) + '">' + icon('mail') + esc(s.email) + '</a>' +
        '</div>' +
      '</div></div>' +
      '<div class="header-main"><div class="container header-inner">' +
        '<a class="brand" href="index.html" aria-label="' + esc(s.name) + ' 首页"><img src="' + s.logo + '" alt="' + esc(s.name) + '" width="928" height="204"></a>' +
        '<nav class="nav" aria-label="主导航">' + navHTML(active) + '</nav>' +
        '<form class="header-search" action="search.html" method="get" role="search">' +
          '<input type="search" name="q" value="' + esc(searchValue || '') + '" placeholder="搜新闻 / 公告" aria-label="站内搜索" autocomplete="off">' +
          '<button type="submit" aria-label="搜索">' + icon('search') + '</button>' +
        '</form>' +
        '<a class="icon-btn header-search-link" href="search.html" aria-label="站内搜索">' + icon('search') + '</a>' +
        '<button class="icon-btn menu-btn" type="button" aria-label="打开导航菜单" aria-expanded="false" aria-controls="mobile-drawer">' + icon('menu') + '</button>' +
      '</div></div>';

    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 24); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    $('#site-header .menu-btn').addEventListener('click', openDrawer);
  }

  /* ------------------------------ 移动端抽屉 ------------------------------ */
  function drawerHTML(active) {
    var s = DATA.site;
    var groups = NAV.slice(1).map(function (item) {
      var on = item.id === String(active);
      if (!item.children.length) {
        return '<a class="drawer-home' + (on ? ' is-active' : '') + '" href="' + item.href + '">' + esc(item.name) + '</a>';
      }
      var subs = item.children.map(function (c) {
        return '<a class="' + (String(c.id) === String(active) ? 'is-active' : '') + '" href="' + listUrl(c.id) + '">' + esc(c.name) + '</a>';
      }).join('');
      return '<details class="drawer-group' + (on ? ' is-active' : '') + '"><summary><span class="g-name">' + esc(item.name) + '</span>' + icon('chevron-down') + '</summary>' +
        '<div class="drawer-sub">' + subs + '</div></details>';
    }).join('');

    return '<div class="drawer-overlay" id="drawer-overlay"></div>' +
      '<aside class="drawer" id="mobile-drawer" aria-label="移动端导航" aria-hidden="true">' +
        '<div class="drawer-head"><img src="' + s.logo + '" alt="' + esc(s.name) + '"><button class="drawer-close" type="button" aria-label="关闭菜单">' + icon('close') + '</button></div>' +
        '<div class="drawer-body">' +
          '<form class="drawer-search" action="search.html" method="get" role="search"><input type="search" name="q" placeholder="搜索新闻、公告…" aria-label="站内搜索"><button type="submit" aria-label="搜索">' + icon('search') + '</button></form>' +
          '<nav class="drawer-nav" aria-label="移动端主导航">' +
            '<a class="drawer-home' + (active === 'home' ? ' is-active' : '') + '" href="index.html">' + esc(NAV[0].name) + '</a>' +
            '<a class="drawer-special' + (active === 'shuangyou' ? ' is-active' : '') + '" href="shuangyou.html">' + icon('award', 'xs') + '<span>“双优校”建设专题</span></a>' +
            groups +
          '</nav>' +
          '<div class="drawer-contact">' +
            '<span>' + icon('pin') + esc(s.address) + '（邮编 ' + esc(s.postcode) + '）</span>' +
            '<span>' + icon('phone') + '<a href="tel:' + esc(s.phone) + '">' + esc(s.phone) + '</a></span>' +
            '<span>' + icon('mail') + '<a href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></span>' +
          '</div>' +
          '<div class="drawer-qr"><img src="' + s.qr + '" alt="学校官方微信二维码" loading="lazy"><div><b>学校官方微信</b><span>扫码关注，及时获取校园资讯与招生信息</span></div></div>' +
        '</div>' +
      '</aside>';
  }

  var lastFocus = null;
  function openDrawer() {
    var drawer = $('#mobile-drawer'), overlay = $('#drawer-overlay'), btn = $('#site-header .menu-btn');
    if (!drawer) return;
    lastFocus = document.activeElement;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    overlay.classList.add('is-open');
    document.body.classList.add('is-locked');
    $$('[aria-controls="mobile-drawer"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    var closeBtn = $('.drawer-close', drawer);
    if (closeBtn) closeBtn.focus();
  }
  function closeDrawer() {
    var drawer = $('#mobile-drawer'), overlay = $('#drawer-overlay'), btn = $('#site-header .menu-btn');
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    $$('[aria-controls="mobile-drawer"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  var drawerKeyBound = false;
  function bindDrawer() {
    var overlay = $('#drawer-overlay');
    if (overlay) overlay.addEventListener('click', closeDrawer);
    var closeBtn = $('#mobile-drawer .drawer-close');
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (!drawerKeyBound) {
      drawerKeyBound = true;
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          var drawer = $('#mobile-drawer');
          if (drawer && drawer.classList.contains('is-open')) closeDrawer();
        }
      });
    }
  }

  /* ------------------------------ 公共页脚 ------------------------------ */
  function mountFooter() {
    var s = DATA.site;
    var year = new Date().getFullYear();
    var quick = NAV.map(function (n) { return '<a href="' + n.href + '">' + esc(n.name) + '</a>'; }).join('');
    var cols = [[12, '学校新闻'], [13, '政务公开'], [14, '党务公开'], [15, '赛事播报'], [20, '中职教育'], [95, '荣誉资质']];
    var colLinks = cols.map(function (c) { return '<a href="' + listUrl(c[0]) + '">' + c[1] + '</a>'; }).join('');
    $('#site-footer').innerHTML =
      '<div class="container footer-top">' +
        '<div class="footer-brand">' +
          '<img src="' + s.logo + '" alt="' + esc(s.name) + '" width="928" height="204">' +
          '<p class="footer-tag">' + esc(s.name) + '官方门户网站，发布校园资讯、政务信息与办学成果。</p>' +
          '<ul class="footer-contact">' +
            '<li>' + icon('pin') + '<span>' + esc(s.address) + '（邮编 ' + esc(s.postcode) + '）</span></li>' +
            '<li>' + icon('phone') + '<span><a href="tel:' + esc(s.phone) + '">' + esc(s.phone) + '</a></span></li>' +
            '<li>' + icon('mail') + '<span><a href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></span></li>' +
          '</ul>' +
        '</div>' +
        '<div class="footer-col"><h3>快速导航</h3><div class="footer-links">' + quick + '</div></div>' +
        '<div class="footer-col"><h3>内容栏目</h3><div class="footer-links">' + colLinks + '</div></div>' +
        '<div class="footer-qr"><div class="qr-box"><img src="' + s.qr + '" alt="学校官方微信二维码" loading="lazy"></div><span>扫码关注学校官方微信</span></div>' +
      '</div>' +
      '<div class="footer-bottom"><div class="container">' +
        '<span>© ' + year + ' ' + esc(s.copyright) + '</span>' +
        '<span><a href="' + esc(s.icpUrl) + '" target="_blank" rel="noopener">' + esc(s.icp) + '</a></span>' +
      '</div></div>';
  }

  function mountToTop() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'to-top';
    btn.setAttribute('aria-label', '返回页面顶部');
    btn.innerHTML = icon('arrow-up');
    document.body.appendChild(btn);
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    var onScroll = function () { btn.classList.toggle('is-show', window.scrollY > 420); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function mountChrome(active, searchValue) {
    mountHeader(active, searchValue);
    $$('#mobile-drawer, #drawer-overlay, .to-top').forEach(function (el) {
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });
    document.body.insertAdjacentHTML('beforeend', drawerHTML(active));
    bindDrawer();
    mountFooter();
    mountToTop();
  }

  /* ------------------------------ 图片兜底 ------------------------------ */
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG' || !img.dataset || !img.dataset.glyph) return;
    var hero = img.closest('.hero-slide');
    if (hero) { hero.classList.add('is-fallback'); img.remove(); return; }
    var host = img.closest('.thumb, .honor-img, .champ-media, .side-thumb');
    if (!host) return;
    var glyph = img.dataset.glyph || '体';
    host.classList.add('thumb--empty');
    if (host.classList.contains('honor-img')) host.classList.add('is-empty');
    if (host.classList.contains('champ-media')) host.classList.add('champ-media--empty');
    host.innerHTML = '<span class="thumb-glyph" aria-hidden="true">' + glyph + '</span>';
  }, true);

  /* ------------------------------ 公共组件 ------------------------------ */
  function sectionHead(o) {
    return '<div class="sec-head">' +
      '<div class="sec-title"><span class="sec-no" aria-hidden="true">' + o.no + '</span><div>' +
        '<span class="sec-en">' + o.en + '</span>' +
        '<h2 class="sec-h">' + o.title + '</h2>' +
      '</div></div>' +
      (o.desc ? '<p class="sec-desc">' + o.desc + '</p>' : '') +
      (o.more ? '<a class="sec-more" href="' + o.more + '">查看更多' + icon('arrow-right', 'xs') + '</a>' : '') +
    '</div>';
  }

  function pagerHTML(total, page, size) {
    var pages = Math.ceil(total / size);
    if (pages <= 1) return '';
    var set = {};
    [1, pages, page - 1, page, page + 1].forEach(function (n) { if (n >= 1 && n <= pages) set[n] = 1; });
    var nums = Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
    var html = '<nav class="pager" aria-label="分页导航">';
    html += '<button type="button" data-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + ' aria-label="上一页">' + icon('chevron-left', 'xs') + '<span>上一页</span></button>';
    var prev = 0;
    nums.forEach(function (n) {
      if (n - prev > 1) html += '<span class="ellipsis" aria-hidden="true">…</span>';
      html += '<button type="button" data-page="' + n + '"' + (n === page ? ' class="is-active" aria-current="page"' : '') + ' aria-label="第 ' + n + ' 页">' + n + '</button>';
      prev = n;
    });
    html += '<button type="button" data-page="' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + ' aria-label="下一页"><span>下一页</span>' + icon('chevron-right', 'xs') + '</button>';
    return html + '</nav>';
  }

  function emptyState(o) {
    return '<div class="empty-state">' +
      '<div class="empty-icon">' + icon(o.icon || 'inbox') + '</div>' +
      '<h2 class="empty-title">' + o.title + '</h2>' +
      '<p class="empty-text">' + o.text + '</p>' +
      '<div class="empty-actions">' + (o.actions || '') + '</div>' +
    '</div>';
  }

  function highlight(text, tokens) {
    var out = esc(text);
    tokens.forEach(function (t) {
      if (!t) return;
      try {
        out = out.replace(new RegExp(escReg(t), 'gi'), function (m) { return '<mark>' + m + '</mark>'; });
      } catch (err) { /* ignore */ }
    });
    return out;
  }

  function rowItem(it, opts) {
    opts = opts || {};
    var tokens = opts.tokens || null;
    var glyph = GLYPH[it.col] || '文';
    var title = tokens ? highlight(it.title, tokens) : esc(it.title);
    var sum = it.summary != null && it.summary !== '' ? it.summary : summaryOf(it.id, 92);
    var sumHtml = tokens ? highlight(sum, tokens) : esc(sum);
    var media = it.image
      ? '<div class="thumb row-thumb"><img src="' + esc(it.image) + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async" data-glyph="' + glyph + '"></div>'
      : '<div class="row-icon" aria-hidden="true">' + icon(String(it.col) === '95' ? 'award' : 'file') + '</div>';
    return '<a class="row-item" href="' + articleUrl(it) + '">' + media +
      '<div class="row-main">' +
        '<h2 class="row-title">' + title + '</h2>' +
        (sumHtml ? '<p class="row-sum">' + sumHtml + '</p>' : '') +
        '<div class="row-meta">' +
          '<span class="mi">' + icon('calendar') + esc(it.date) + '</span>' +
          (it.views ? '<span class="mi">' + icon('eye') + '浏览 ' + esc(it.views) + '</span>' : '') +
          (it.tag ? '<span class="row-tag">' + esc(it.tag) + '</span>' : '') +
        '</div>' +
      '</div></a>';
  }

  function sidebarHTML(col, currentId) {
    var parentId = DATA.colParent[col];
    var group = parentId ? ((DATA.nav.filter(function (n) { return String(n.id) === String(parentId); })[0] || {}).children || []) : [];
    if (!group.length) group = [{ id: Number(col), name: colName(col) }];
    var links = group.map(function (g) {
      var on = String(g.id) === String(col);
      return '<a class="' + (on ? 'is-active' : '') + '" href="' + listUrl(g.id) + '"' + (on ? ' aria-current="page"' : '') + '><span>' + esc(g.name) + '</span>' + icon('chevron-right') + '</a>';
    }).join('');
    var recs = DATA.home.newsList.slice(0, 4).map(function (it, i) {
      return '<a href="' + articleUrl(it) + '"><span class="side-num">' + (i + 1) + '</span><span class="side-post-t">' + esc(it.title) + '</span></a>';
    }).join('');
    return '<div class="list-aside">' +
      '<div class="side-card"><h2 class="side-title">栏目导航</h2><div class="side-links">' + links + '</div></div>' +
      '<div class="side-card"><h2 class="side-title">推荐阅读</h2><div class="side-posts">' + recs + '</div></div>' +
    '</div>';
  }

  /* ================================ 首页 ================================ */
  function fmtDate(d) { return String(d || '').replace(/-/g, '.'); }

  function hsHead(o) {
    return '<header class="hs-head">' +
      '<div class="hs-head-main">' +
        (o.en ? '<span class="hs-en">' + o.en + '</span>' : '') +
        '<h2 class="hs-title">' + o.title + '</h2>' +
      '</div>' +
      ((o.desc || o.more)
        ? '<div class="hs-head-side">' +
            (o.desc ? '<p class="hs-desc">' + o.desc + '</p>' : '') +
            (o.more ? '<a class="hs-more" href="' + o.more + '">' + (o.moreText || '查看全部') + icon('arrow-right') + '</a>' : '') +
          '</div>'
        : '') +
    '</header>';
  }

  function renderHome() {
    mountChrome('home');
    document.title = DATA.site.name + ' · 官方网站';
    var root = $('#page-root');
    var hero = DATA.hero, home = DATA.home, vid = DATA.video || {};

    /* 轮播 */
    var isNarrow = window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
    var heroSrc = function (h) {
      var u = (isNarrow && h.image_m) ? h.image_m : h.image;
      return u ? u + (u.indexOf('?') < 0 ? '?v=2' : '') : u;
    };
    var slides = hero.map(function (h, i) {
      var src = h.image ? heroSrc(h) : '';
      var srcAttr = i === 0 ? ' src="' + esc(src) + '" fetchpriority="high"' : ' src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" data-src="' + esc(src) + '"';
      var bgStyle = (i === 0 && src) ? ' style="background-image:url(\'' + esc(src) + '\')"' : '';
      return '<a class="hero-slide' + (i === 0 ? ' is-active' : '') + '" href="' + articleUrl(h) + '"' + bgStyle + (i === 0 ? '' : ' tabindex="-1" aria-hidden="true"') + '>' +
        (h.image ? '<img' + srcAttr + ' alt="' + esc(h.title) + '" style="--pos:' + esc(h.pos || '50% 50%') + ';--mpos:' + esc(h.mpos || h.pos || '50% 50%') + '" decoding="async" data-glyph="赛">' : '') +
        '<span class="hero-scrim" aria-hidden="true"></span>' +
        '<div class="container hero-inner">' +
          '<div class="hero-copy">' +
            '<span class="hero-kicker">' + esc(h.tag || '校园焦点') + '</span>' +
            '<h2 class="hero-title">' + esc(h.title) + '</h2>' +
            '<div class="hero-meta">' +
              '<time class="hero-date">' + esc(fmtDate(h.date)) + '</time>' +
              '<span class="hero-cta">阅读全文' + icon('arrow-right', 'xs') + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</a>';
    }).join('');
    var bars = hero.map(function (h, i) {
      return '<button type="button" aria-label="切换到第 ' + (i + 1) + ' 张：' + esc(h.title) + '"' + (i === 0 ? ' aria-current="true"' : '') + '><span></span></button>';
    }).join('');

    /* 通知条 */
    var ticker = home.noticeList.slice(0, 4).map(function (n) {
      return '<a class="hs-ticker-item" href="' + articleUrl(n) + '"><time>' + esc(fmtDate(String(n.date || '')).slice(5)) + '</time><span>' + esc(n.title) + '</span></a>';
    }).join('');

    /* 学校新闻：左侧大图 + 右侧标题列表 */
    var news = home.newsList;
    var feat = news[0];
    var newsFeature = '<a class="hs-feature" href="' + articleUrl(feat) + '">' +
      '<div class="hs-feature-media">' +
        (feat.image ? '<img src="' + esc(feat.image) + '" alt="' + esc(feat.title) + '" loading="lazy" decoding="async" data-glyph="新">' : '') +
      '</div>' +
      '<div class="hs-feature-body">' +
        '<span class="hs-cat">' + esc(feat.tag || '学校新闻') + '</span>' +
        '<h3 class="hs-feature-title">' + esc(feat.title) + '</h3>' +
        '<p class="hs-feature-sum">' + esc(brief(feat.summary, 64)) + '</p>' +
        '<div class="hs-feature-meta">' +
          '<time>' + esc(fmtDate(feat.date)) + '</time>' +
          '<span class="hs-read">阅读全文' + icon('arrow-right', 'xs') + '</span>' +
        '</div>' +
      '</div></a>';
    var newsRows = news.slice(1).map(function (it) {
      return '<a class="hs-row" href="' + articleUrl(it) + '">' +
        '<span class="hs-row-title">' + esc(it.title) + '</span>' +
        '<time>' + esc(fmtDate(it.date)) + '</time></a>';
    }).join('');

    /* 政务公开 */
    var noticeRows = home.noticeList.map(function (n, i) {
      return '<a class="hs-notice-row" href="' + articleUrl(n) + '">' +
        '<time class="hs-notice-date">' + esc(fmtDate(n.date)) + '</time>' +
        '<span class="hs-notice-title">' + esc(n.title) + '</span>' +
        (i === 0 ? '<span class="hs-new">最新</span>' : '<span></span>') +
        '<span class="hs-notice-arrow" aria-hidden="true">' + icon('chevron-right', 'xs') + '</span>' +
      '</a>';
    }).join('');
    var noticeLatest = home.noticeList[0] ? fmtDate(home.noticeList[0].date) : '';

    /* 荣誉殿堂 */
    var honors = home.honorList.map(function (it, i) {
      var inner = it.image
        ? '<img src="' + esc(it.image) + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async" data-glyph="荣">'
        : '<span class="thumb-glyph" aria-hidden="true">荣</span>';
      var no = (i < 9 ? '0' : '') + (i + 1);
      return '<a class="hs-honor" href="' + articleUrl(it) + '">' +
        '<div class="hs-honor-media">' + inner +
          '<div class="hs-honor-shade" aria-hidden="true"><span>查看详情' + icon('arrow-right', 'xs') + '</span></div>' +
        '</div>' +
        '<div class="hs-honor-body">' +
          '<span class="hs-honor-kicker">荣誉 · ' + no + '</span>' +
          '<h3 class="hs-honor-name">' + esc(it.title) + '</h3>' +
        '</div></a>';
    }).join('');

    /* 冠军之路 */
    var champs = home.championList.map(function (it) {
      var inner = it.image
        ? '<img src="' + esc(it.image) + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async" data-glyph="赛">'
        : '<span class="thumb-glyph" aria-hidden="true">赛</span>';
      return '<a class="hs-champ" href="' + articleUrl(it) + '">' +
        '<div class="hs-champ-media">' + inner + '</div>' +
        '<time class="hs-champ-date">' + esc(fmtDate(it.date)) + '</time>' +
        '<h3 class="hs-champ-title">' + esc(it.title) + '</h3></a>';
    }).join('');

    /* 校园生活：两张图文 + 右侧人才培养方案列表 */
    var camp = home.schLifeList;
    var campPhotos = camp.filter(function (x) { return x.image; }).slice(0, 2);
    var campDocs = camp.filter(function (x) { return !x.image; }).slice(0, 4);
    var campusPhotos = campPhotos.map(function (it) {
      return '<a class="hs-campus-card" href="' + articleUrl(it) + '">' +
        '<div class="hs-campus-card-media"><img src="' + esc(it.image) + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async" data-glyph="学"></div>' +
        '<h3 class="hs-campus-card-title">' + esc(it.title) + '</h3>' +
        '<div class="hs-campus-card-meta"><time>' + esc(fmtDate(it.date)) + '</time><i>·</i><span>' + esc(it.tag || '校园生活') + '</span></div></a>';
    }).join('');
    var campusDocs = campDocs.map(function (it) {
      return '<a class="hs-doc" href="' + articleUrl(it) + '">' +
        '<span class="hs-doc-icon" aria-hidden="true">' + icon('file') + '</span>' +
        '<span class="hs-doc-title">' + esc(it.title) + '</span>' +
        '<span class="hs-doc-arrow" aria-hidden="true">' + icon('chevron-right', 'xs') + '</span></a>';
    }).join('');

    /* 体校视界 · 简约社交媒体墙（居中标题 + 平台图标 + 四张图文卡片） */
    var videoSection = '';
    if (vid.featured) {
      var vf = vid.featured;
      var vi = vid.items || [];
      var vp = vid.platforms || [];
      var qr = vid.qrCard;
      var pfIcon = function (b) { return PF_ICON[b.key] || 'pf-channels'; };
      var iconsRow = vp.map(function (p) {
        return '<a class="sm-ic" href="' + esc(p.url || '#') + '"' + (p.url ? ' target="_blank" rel="noopener"' : '') + ' aria-label="关注' + esc(p.name) + '">' +
          '<span class="sm-ic-ring" style="--bg:' + esc(p.bg || '#b4884b') + '">' + icon(PF_ICON[p.key] || 'pf-channels') + '</span>' +
          '<b>' + esc(p.name) + '</b>' +
        '</a>';
      }).join('');
      var gItems = [{ it: vf, key: 'featured' }];
      vi.forEach(function (it, i) { gItems.push({ it: it, key: String(i) }); });
      var gallery = gItems.map(function (g) {
        var it = g.it;
        var bd = brandOf(it.platform);
        return '<a class="sm-gcard" href="' + esc(it.link || '#') + '" data-video="' + g.key + '" aria-label="' + esc(it.title) + '">' +
          '<div class="sm-gcard-media">' +
            (it.cover ? '<img src="' + esc(it.cover) + '" alt="' + esc(it.title) + '" style="--pos:' + esc(it.pos || '50% 45%') + '" loading="lazy" decoding="async" data-glyph="' + esc(bd.glyph) + '">' : '') +
          '</div>' +
          '<div class="sm-gcard-body">' +
            '<h3 class="sm-gcard-title">' + esc(it.title) + '</h3>' +
            '<p class="sm-gcard-meta"><span class="sm-gbadge" style="background:' + bd.bg + '" aria-hidden="true">' + icon(pfIcon(bd)) + '</span><b>' + esc(bd.name) + '</b><i aria-hidden="true">·</i><time>' + esc(fmtDate(it.date || '')) + '</time></p>' +
          '</div>' +
        '</a>';
      }).join('');

      videoSection = '<section class="sm-sec" id="video" aria-label="体校视界"><div class="container">' +
        '<div class="sm-head2">' +
          '<span class="sm-en">Follow Us · Social Media</span>' +
          '<h2 class="sm-title2">体校视界</h2>' +
          '<p class="sm-sub2">关注广西体育运动学校官方账号，看见赛场内外的更多精彩</p>' +
        '</div>' +
        '<div class="sm-icons">' + iconsRow + '</div>' +
        '<div class="sm-gallery">' + gallery + '</div>' +
        (qr && qr.image
          ? '<div class="sm-foot">' +
              '<img src="' + esc(qr.image) + '" alt="' + esc((qr.title || '官方微信') + '二维码') + '" loading="lazy" decoding="async" width="46" height="46">' +
              '<span><b>' + esc(qr.title || '官方微信') + '</b><i>' + esc(qr.text || '扫码关注') + '</i></span>' +
            '</div>'
          : '') +
      '</div></section>';
    }

    /* 党群建设 */
    var party = home.partyList;
    var pFeat = party[0];
    var partyFeature = '<a class="hs-feature" href="' + articleUrl(pFeat) + '">' +
      '<div class="hs-feature-media">' +
        (pFeat.image ? '<img src="' + esc(pFeat.image) + '" alt="' + esc(pFeat.title) + '" loading="lazy" decoding="async" data-glyph="党">' : '') +
      '</div>' +
      '<div class="hs-feature-body">' +
        '<span class="hs-cat">' + esc(pFeat.tag || '党群建设') + '</span>' +
        '<h3 class="hs-feature-title">' + esc(pFeat.title) + '</h3>' +
        '<p class="hs-feature-sum">' + esc(brief(pFeat.summary, 64)) + '</p>' +
        '<div class="hs-feature-meta">' +
          '<time>' + esc(fmtDate(pFeat.date)) + '</time>' +
          '<span class="hs-read">阅读全文' + icon('arrow-right', 'xs') + '</span>' +
        '</div>' +
      '</div></a>';
    var partyRows = party.slice(1).map(function (it) {
      return '<a class="hs-row" href="' + articleUrl(it) + '">' +
        '<span class="hs-row-title">' + esc(it.title) + '</span>' +
        '<time>' + esc(fmtDate(it.date)) + '</time></a>';
    }).join('');

    /* 移动端快捷栏目入口（仅 ≤768px 显示） */
    var quickItems = [
      { name: '学校新闻', ico: 'news', href: listUrl(12) },
      { name: '通知公告', ico: 'bell', href: listUrl(13) },
      { name: '荣誉殿堂', ico: 'award', href: listUrl(95) },
      { name: '冠军之路', ico: 'trophy', href: listUrl(15) },
      { name: '校园生活', ico: 'book', href: listUrl(20) },
      { name: '体校视界', ico: 'video', href: '#video' },
      { name: '党群建设', ico: 'flag', href: listUrl(14) },
      { name: '联系我们', ico: 'phone', href: 'contact.html' }
    ];
    var mQuick = '<nav class="m-quick" aria-label="快捷栏目">' + quickItems.map(function (q) {
      return '<a class="m-quick-item" href="' + q.href + '"><span class="m-quick-ico" aria-hidden="true">' + icon(q.ico) + '</span><span>' + q.name + '</span></a>';
    }).join('') + '</nav>';

    root.innerHTML =
      '<section class="hero" aria-label="焦点推荐">' +
        '<div class="hero-stage" data-carousel role="region" aria-roledescription="轮播图" aria-label="校园风采与获奖荣誉焦点图">' +
          slides +
          '<button class="car-btn prev" type="button" aria-label="上一张">' + icon('chevron-left') + '</button>' +
          '<button class="car-btn next" type="button" aria-label="下一张">' + icon('chevron-right') + '</button>' +
          '<div class="hero-progress" role="group" aria-label="轮播进度">' + bars + '</div>' +
        '</div>' +
        '<div class="hs-ticker"><div class="container hs-ticker-in">' +
          '<span class="hs-ticker-label">' + icon('bell') + '通知公告</span>' +
          '<div class="hs-ticker-list">' + ticker + '</div>' +
          '<a class="hs-ticker-more" href="' + listUrl(13) + '">全部公告' + icon('arrow-right') + '</a>' +
        '</div></div>' +
      '</section>' +

      '<section class="hs-sec"><div class="container">' +
        hsHead({ en: 'School News', title: '学校新闻', desc: '记录校园动态，传递体校声音', more: listUrl(12) }) +
        '<div class="hs-news">' + newsFeature + '<div class="hs-list">' + newsRows + '</div></div>' +
      '</div></section>' +

      '<section class="hs-sec hs-sec--white"><div class="container">' +
        '<div class="hs-notice">' +
          '<div class="hs-notice-intro">' +
            '<span class="hs-en">Announcements</span>' +
            '<h2 class="hs-title">政务公开</h2>' +
            '<p class="hs-notice-desc">采购公告、人事信息与校务公开，及时发布、公开透明。</p>' +
            '<a class="hs-more" href="' + listUrl(13) + '">查看全部公告' + icon('arrow-right') + '</a>' +
            (noticeLatest ? '<p class="hs-notice-upd">更新至 ' + esc(noticeLatest) + '</p>' : '') +
          '</div>' +
          '<div class="hs-notice-list">' + noticeRows + '</div>' +
        '</div>' +
      '</div></section>' +

      '<section class="hs-sec"><div class="container">' +
        hsHead({ en: 'Honors', title: '荣誉殿堂', desc: '国家级、自治区级荣誉表彰与高水平后备人才基地资质', more: listUrl(95) }) +
        '<div class="hs-honors">' + honors + '</div>' +
      '</div></section>' +

      '<section class="hs-sec hs-sec--white"><div class="container">' +
        hsHead({ en: 'Champions', title: '冠军之路', desc: '赛场争光，为校添彩，记录体校健儿的拼搏与荣光', more: listUrl(15) }) +
        '<div class="hs-champs">' + champs + '</div>' +
      '</div></section>' +

      '<section class="hs-sec"><div class="container">' +
        hsHead({ en: 'Campus Life', title: '校园生活', desc: '人才培养方案、校园活动与师生风采', more: listUrl(20) }) +
        '<div class="hs-campus">' +
          '<div class="hs-campus-photos">' + campusPhotos + '</div>' +
          '<div class="hs-docs">' +
            '<div class="hs-docs-head"><span>人才培养方案</span><em>Talent Training</em></div>' +
            campusDocs +
          '</div>' +
        '</div>' +
      '</div></section>' +

      videoSection +

      '<section class="hs-sec"><div class="container">' +
        hsHead({ en: 'Party Building', title: '党群建设', desc: '党建引领聚合力，凝心铸魂育新人', more: listUrl(14) }) +
        '<div class="hs-party">' + partyFeature + '<div class="hs-list">' + partyRows + '</div></div>' +
      '</div></section>' +
      mQuick;

    armReveal(root, '.hs-head, .hs-news > *, .hs-notice > *, .hs-honors > *, .hs-champs > *, .hs-campus > *, .hs-party > *, .sm-head, .sm-wall > *', 60);
    if (videoSection) {
      $$('[data-video]', root).forEach(function (el) {
        el.addEventListener('click', function (e) {
          var key = el.getAttribute('data-video');
          var item = key === 'featured' ? vid.featured : (vid.items || [])[Number(key)];
          if (item && item.videoUrl) { e.preventDefault(); openVideo(item); }
        });
      });
    }
    observeReveal(root);
    initCarousel($('[data-carousel]', root));
    mountHomeTopic();
  }

  /* ----------------------- “双优校”建设专题：首页入口与飘窗 ----------------------- */
  function syToday() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function mountHomeTopic() {
    var hero = $('.hero');
    if (hero && !$('.sy-entry-sec')) {
      hero.insertAdjacentHTML('afterend',
        '<section class="sy-entry-sec" aria-label="“双优校”建设专题">' +
          '<div class="container">' +
            '<a class="sy-entry" href="shuangyou.html">' +
              '<span class="sy-entry-badge">专题</span>' +
              '<span class="sy-entry-main">' +
                '<strong class="sy-entry-title">“双优校”建设专题</strong>' +
                '<span class="sy-entry-desc">聚焦优质学校与优质专业建设，查看建设动态与成果展示</span>' +
              '</span>' +
              '<span class="sy-entry-go">进入专题' + icon('arrow-right', 'xs') + '</span>' +
            '</a>' +
          '</div>' +
        '</section>');
    }
    mountSyFloat();
  }

  function mountSyFloat() {
    if ($('#sy-float')) return;
    try {
      if (localStorage.getItem('gxss_sy_float_off') === syToday()) return;
    } catch (e) {}
    var box = document.createElement('aside');
    box.id = 'sy-float';
    box.className = 'sy-float';
    box.setAttribute('aria-label', '“双优校”建设专题飘窗');
    box.innerHTML =
      '<div class="sy-float-card">' +
        '<button class="sy-float-close" type="button" aria-label="关闭专题飘窗">' + icon('close', 'xs') + '</button>' +
        '<a class="sy-float-link" href="shuangyou.html">' +
          '<span class="sy-float-top">' +
            '<span class="sy-float-ico" aria-hidden="true">优</span>' +
            '<span class="sy-float-text"><b>“双优校”建设专题</b><i>建设动态 · 专业建设 · 师资队伍 · 成果荣誉</i></span>' +
          '</span>' +
          '<span class="sy-float-go">进入专题查看详情' + icon('arrow-right', 'xs') + '</span>' +
        '</a>' +
      '</div>';
    document.body.appendChild(box);
    var timer = setTimeout(function () { box.classList.add('is-open'); }, 1300);
    function hide(remember) {
      clearTimeout(timer);
      box.classList.remove('is-open');
      if (remember) { try { localStorage.setItem('gxss_sy_float_off', syToday()); } catch (e) {} }
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 320);
    }
    $('.sy-float-close', box).addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      hide(true);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && box.classList.contains('is-open')) hide(true);
    });
  }

  function initCarousel(root) {
    if (!root) return;
    var slides = $$('.hero-slide', root);
    var bars = $$('.hero-progress button', root);
    if (!slides.length) return;
    var idx = 0, timer = null;
    var DUR = 6000;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function paintBars(reset) {
      bars.forEach(function (b, i) {
        var fill = b.firstElementChild;
        b.setAttribute('aria-current', i === idx ? 'true' : 'false');
        if (reset && fill) {
          fill.style.animation = 'none';
          void fill.offsetWidth;
          fill.style.animation = '';
        }
      });
    }
    function ensureSlideImage(i) {
      var s = slides[((i % slides.length) + slides.length) % slides.length];
      if (!s) return;
      var im = s.querySelector('img[data-src]');
      if (im) {
        var u = im.getAttribute('data-src');
        if (u) {
          im.removeAttribute('data-src'); im.setAttribute('src', u);
          s.style.backgroundImage = 'url("' + u + '")';
        }
      }
    }
    var prefetchTimer = null;
    function scheduleNext(i) {
      if (prefetchTimer) clearTimeout(prefetchTimer);
      prefetchTimer = setTimeout(function () { ensureSlideImage(i + 1); }, 1400);
    }
    function go(n, user) {
      idx = (n + slides.length) % slides.length;
      ensureSlideImage(idx);
      scheduleNext(idx);
      slides.forEach(function (s, i) {
        var on = i === idx;
        s.classList.toggle('is-active', on);
        if (on) { s.removeAttribute('aria-hidden'); s.tabIndex = 0; }
        else { s.setAttribute('aria-hidden', 'true'); s.tabIndex = -1; }
      });
      paintBars(true);
      if (user) restart();
    }
    function pause() {
      if (timer) { clearInterval(timer); timer = null; }
      root.classList.add('is-paused');
    }
    function restart() {
      root.classList.remove('is-paused');
      if (timer) { clearInterval(timer); timer = null; }
      if (reduce) return;
      paintBars(true);
      timer = setInterval(function () { go(idx + 1); }, DUR);
    }
    bars.forEach(function (b, i) {
      b.addEventListener('click', function () { go(i, true); });
    });
    var next = $('.car-btn.next', root), prev = $('.car-btn.prev', root);
    if (next) next.addEventListener('click', function () { go(idx + 1, true); });
    if (prev) prev.addEventListener('click', function () { go(idx - 1, true); });
    root.addEventListener('mouseenter', pause);
    root.addEventListener('mouseleave', restart);
    root.addEventListener('focusin', pause);
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) restart(); });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(idx - 1, true);
      if (e.key === 'ArrowRight') go(idx + 1, true);
    });
    var sx = null, sy = null;
    root.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      sx = e.clientX; sy = e.clientY;
    });
    root.addEventListener('pointerup', function (e) {
      if (sx == null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null; sy = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1), true);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) pause(); else restart();
    });
    go(0);
    restart();
  }

  /* ------------------------------ 滚动显现 ------------------------------ */
  function armReveal(scope, sel, step) {
    $$(sel, scope).forEach(function (el, i) {
      if (el.hasAttribute('data-reveal')) return;
      el.setAttribute('data-reveal', '');
      el.style.setProperty('--rv-delay', Math.min(i, 5) * (step || 70) + 'ms');
    });
  }
  function observeReveal(scope) {
    var els = $$('[data-reveal]', scope);
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------ 视频播放弹窗 ------------------------------ */
  function openVideo(item) {
    var modal = $('#video-modal');
    if (!modal) {
      document.body.insertAdjacentHTML('beforeend',
        '<dialog class="vmodal" id="video-modal" aria-label="视频播放">' +
          '<div class="vmodal-box">' +
            '<button class="vmodal-close" type="button" aria-label="关闭视频">' + icon('close') + '</button>' +
            '<video class="vmodal-video" controls playsinline preload="metadata"></video>' +
            '<div class="vmodal-cap"></div>' +
          '</div>' +
        '</dialog>');
      modal = $('#video-modal');
      modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
      modal.addEventListener('close', function () {
        var v = $('video', modal);
        if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
      });
      $('.vmodal-close', modal).addEventListener('click', function () { modal.close(); });
    }
    var video = $('video', modal);
    if (item.cover) video.setAttribute('poster', item.cover);
    video.src = item.videoUrl;
    $('.vmodal-cap', modal).textContent = item.title || '';
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  /* ============================== 栏目列表页 ============================== */
  function renderList() {
    var col = qs.get('column') || '12';
    if (String(col) === '9') { location.replace('contact.html'); return; }
    var name = colName(col) || '栏目列表';
    var parentId = DATA.colParent[String(col)];
    var parentName = parentId ? colName(parentId) : '';
    var PAGE = LIST_PAGE_SIZE;
    var CHUNK_PAGES = LIST_CHUNK_PAGES;
    var page = Math.max(1, parseInt(qs.get('page') || '1', 10) || 1);
    var activeTop = topOf(col);
    var meta = null;

    mountChrome(activeTop);
    document.title = name + ' - ' + DATA.site.name;

    var group = parentId ? ((DATA.nav.filter(function (n) { return String(n.id) === String(parentId); })[0] || {}).children || []) : [];
    var tabs = '';
    if (group.length > 0) {
      tabs = '<div class="tabs-bar"><div class="container"><div class="tabs-wrap" role="tablist" aria-label="子栏目">' +
        group.map(function (g) {
          var on = String(g.id) === String(col);
          return '<a class="tab' + (on ? ' is-active' : '') + '" role="tab" aria-selected="' + on + '" href="' + listUrl(g.id) + '">' + esc(g.name) + '</a>';
        }).join('') + '</div></div></div>';
    }

    var root = $('#page-root');
    root.innerHTML =
      '<section class="page-band"><div class="container">' +
        '<nav class="crumb" aria-label="面包屑"><a href="index.html">首页</a>' + icon('chevron-right') +
          (parentName ? '<span>' + esc(parentName) + '</span>' + icon('chevron-right') : '') +
          '<span aria-current="page">' + esc(name) + '</span></nav>' +
        '<h1 class="page-band-title">' + esc(name) + '</h1>' +
        '<p class="page-band-desc">' + esc(COL_DESC[String(col)] || '查看本栏目最新发布的文章与资讯。') + '</p>' +
      '</div></section>' + tabs +
      '<div class="page-body"><div class="container list-layout">' +
        sidebarHTML(col) +
        '<div class="list-main" id="list-main"><p class="noscript-tip" style="padding:28px 0">栏目内容加载中…</p></div>' +
      '</div></div>';

    armReveal(root, '.page-band .crumb, .page-band-title, .page-band-desc', 60);
    armReveal(root, '.list-aside .side-card', 90);
    observeReveal(root);
    var main = $('#list-main');

    function showEmpty(failed) {
      main.innerHTML = emptyState({
        icon: failed ? 'info' : 'inbox',
        title: failed ? '栏目内容加载失败' : '该栏目内容正在整理中',
        text: failed ? '请检查网络连接后重试，或浏览其他栏目、使用站内搜索查找相关文章。' : '本栏目暂时没有可显示的内容，您可以浏览其他栏目，或使用站内搜索查找相关文章。',
        actions: '<a class="btn btn--primary" href="index.html">返回首页</a><a class="btn btn--ghost" href="search.html">站内搜索</a>'
      });
    }

    function draw(pageNo, payload) {
      var items = payload.items || [];
      var total = payload.total || 0;
      var pages = Math.max(1, payload.pages || Math.ceil(total / PAGE));
      if (pageNo > pages) pageNo = pages;
      page = pageNo;
      if (!total || !items.length) { showEmpty(false); return; }
      var offset = (pageNo - 1) - (payload.chunk * CHUNK_PAGES);
      var slice = items.slice(offset * PAGE, offset * PAGE + PAGE);
      if (!slice.length) { showEmpty(false); return; }
      main.innerHTML = slice.map(function (it) { return rowItem(it); }).join('') + pagerHTML(total, page, PAGE);
      sweepPortrait(main);
      $$('.row-item', main).forEach(function (el, i) { el.setAttribute('data-reveal', ''); el.style.setProperty('--rv-delay', Math.min(i, 5) * 55 + 'ms'); });
      observeReveal(main);
      $$('.pager button[data-page]', main).forEach(function (b) {
        b.addEventListener('click', function () {
          var p = parseInt(b.dataset.page, 10);
          if (!p || p === page) return;
          goPage(p, true);
        });
      });
    }

    function goPage(p, scrollAfter) {
      if (p < 1) p = 1;
      if (meta && p > meta.pages) p = meta.pages;
      var chunk = Math.floor((p - 1) / CHUNK_PAGES);
      if (!meta) main.innerHTML = '<p class="noscript-tip" style="padding:28px 0">栏目内容加载中…</p>';
      loadListChunk(col, chunk, function (payload) {
        meta = { pages: Math.max(1, payload.pages || Math.ceil((payload.total || 0) / PAGE)) };
        if (p > meta.pages) p = meta.pages;
        draw(p, payload);
        if (scrollAfter) {
          try { history.replaceState(null, '', 'list.html?column=' + encodeURIComponent(col) + (p > 1 ? '&page=' + p : '')); } catch (e) {}
          var top = $('.page-body');
          if (top) window.scrollTo({ top: top.offsetTop - 80, behavior: 'smooth' });
        }
      }, function () { showEmpty(true); });
    }

    goPage(page, false);
  }

  /* ============================== 文章详情页 ============================== */
  function renderArticle() {
    var id = qs.get('id');
    var art = DATA.articles[String(id)];
    var root = $('#page-root');
    if (!art) {
      mountChrome('');
      document.title = '文章不存在 - ' + DATA.site.name;
      root.innerHTML = '<div class="page-body"><div class="container">' + emptyState({
        icon: 'file',
        title: '未找到这篇文章',
        text: '链接可能已经失效，或文章已被调整。您可以返回首页，或使用站内搜索查找其他内容。',
        actions: '<a class="btn btn--primary" href="index.html">返回首页</a><a class="btn btn--ghost" href="search.html">站内搜索</a>'
      }) + '</div></div>';
      return;
    }
    var artCols = art.cols || [];
    var colParam = qs.get('col');
    var col = (colParam && artCols.indexOf(Number(colParam)) !== -1) ? String(colParam) : String(artCols[0] || 12);
    var cName = colName(col);
    var parentId = DATA.colParent[col];
    var parentName = parentId ? colName(parentId) : '';
    mountChrome(topOf(col));
    document.title = art.title + ' - ' + DATA.site.name;

    var pack = (DATA.articlePack && String(DATA.articlePack.art && DATA.articlePack.art.id) === String(id)) ? DATA.articlePack : null;
    var newer = pack ? pack.newer : null;
    var older = pack ? pack.older : null;
    var related = pack ? (pack.related || []) : [];
    var relatedHTML = related.map(function (r) {
      return '<a class="side-post-item" href="' + articleUrl(r) + '">' +
        (r.image ? '<div class="side-thumb"><img src="' + esc(r.image) + '" alt="' + esc(r.title) + '" loading="lazy" decoding="async" data-glyph="' + (GLYPH[r.col] || '文') + '"></div>' : '') +
        '<span class="side-post-t">' + esc(r.title) + '</span></a>';
    }).join('');

    root.innerHTML =
      '<div class="article-wrap">' +
        '<div class="container article-head">' +
          '<nav class="crumb" aria-label="面包屑"><a href="index.html">首页</a>' + icon('chevron-right') +
            (parentName ? '<span>' + esc(parentName) + '</span>' + icon('chevron-right') : '') +
            '<a href="' + listUrl(col) + '">' + esc(cName) + '</a>' + icon('chevron-right') +
            '<span aria-current="page">正文</span></nav>' +
          '<span class="chip">' + esc(cName) + '</span>' +
          '<h1 class="article-title">' + esc(art.title) + '</h1>' +
          '<div class="article-meta">' +
            '<span>' + icon('calendar') + '发布时间：' + esc(art.date) + '</span>' +
            (art.author ? '<span>' + icon('user') + '作者：' + esc(art.author) + '</span>' : '') +
            (art.source ? '<span>来源：' + esc(art.source) + '</span>' : '') +
            '<span>' + icon('eye') + '浏览 ' + esc(art.views) + '</span>' +
            '<span class="font-ctrl" role="group" aria-label="正文字号调节">字号' +
              '<button type="button" data-font="dec" aria-label="减小字号">A-</button>' +
              '<button type="button" data-font="reset" aria-label="恢复默认字号">A</button>' +
              '<button type="button" data-font="inc" aria-label="增大字号">A+</button>' +
            '</span>' +
          '</div>' +
        '</div>' +
        '<div class="container article-layout">' +
          '<article class="article-card">' +
            '<div class="article-body" id="article-body">' + (art.content != null ? art.content : '<p>正文加载失败，请刷新页面重试。</p>') + '</div>' +
            '<div class="article-foot">' +
              '<a class="btn btn--ghost" href="' + listUrl(col) + '">' + icon('chevron-left', 'xs') + '返回' + esc(cName) + '</a>' +
              '<span class="article-foot-note">责任编辑：' + esc(art.author || DATA.site.name) + '</span>' +
            '</div>' +
          '</article>' +
          '<aside class="article-aside" aria-label="相关阅读">' +
            '<div class="side-card"><h2 class="side-title">相关阅读</h2>' + (relatedHTML || '<p class="side-post-t">暂无更多内容</p>') + '</div>' +
          '</aside>' +
        '</div>' +
        '<div class="container article-pn">' +
          (newer
            ? '<a class="pn-card" href="' + articleUrl(newer) + '"><span class="pn-label">' + icon('chevron-left', 'xs') + '上一篇</span><span class="pn-title">' + esc(newer.title) + '</span></a>'
            : '<div class="pn-card is-empty"><span class="pn-label">' + icon('chevron-left', 'xs') + '上一篇</span><span>已经是第一篇了</span></div>') +
          (older
            ? '<a class="pn-card next" href="' + articleUrl(older) + '"><span class="pn-label">下一篇' + icon('chevron-right', 'xs') + '</span><span class="pn-title">' + esc(older.title) + '</span></a>'
            : '<div class="pn-card next is-empty"><span class="pn-label">下一篇' + icon('chevron-right', 'xs') + '</span><span>已经是最后一篇了</span></div>') +
        '</div>' +
      '</div>';

    /* 正文后处理：表格包裹、图注判断、字号调节 */
    var body = $('#article-body');

    $$('img', body).forEach(function (im) {
      if (!im.getAttribute('loading')) im.setAttribute('loading', 'lazy');
      im.setAttribute('decoding', 'async');
    });

    $$('table', body).forEach(function (t) {
      if (t.parentElement && t.parentElement.classList.contains('table-wrap')) return;
      var wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', '表格，可左右滑动查看完整内容');
      wrap.tabIndex = 0;
      t.parentNode.insertBefore(wrap, t);
      wrap.appendChild(t);
      var hint = document.createElement('div');
      hint.className = 'table-hint';
      hint.innerHTML = icon('info', 'xs') + '<span>左右滑动查看完整表格</span>';
      wrap.parentNode.insertBefore(hint, wrap);
    });

    $$('p.fig + p', body).forEach(function (p) {
      if (!p.classList.contains('fig') && p.textContent.trim().length > 46) p.classList.add('no-cap');
    });

    armReveal(root, '.article-head > *, .article-card', 70);
    armReveal(root, '.article-aside .side-card, .article-pn .pn-card', 90);
    observeReveal(root);

    var size = 18;
    var setSize = function () {
      size = Math.max(15, Math.min(22, size));
      body.style.setProperty('--art-size', size + 'px');
    };
    $$('.font-ctrl button', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var act = b.dataset.font;
        if (act === 'inc') size += 1; else if (act === 'dec') size -= 1; else size = 18;
        setSize();
      });
    });
  }

  /* ============================== 站内搜索页 ============================== */
  var HOT = ['人才培养方案', '采购公告', '亚运会', '体操', '举重', '游泳'];

  function searchArticles(q) {
    var tokens = String(q || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return { tokens: [], items: [] };
    var idx = window.__GXSS_SEARCH__ || [];
    var out = [];
    idx.forEach(function (r) {
      var title = String(r[1] || '');
      var tl = title.toLowerCase();
      var hay = tl + ' ' + String(r[4] || '').toLowerCase();
      var i;
      for (i = 0; i < tokens.length; i++) { if (hay.indexOf(tokens[i]) === -1) return; }
      var inTitle = true;
      for (i = 0; i < tokens.length; i++) { if (tl.indexOf(tokens[i]) === -1) { inTitle = false; break; } }
      out.push({
        score: inTitle ? 2 : 1,
        a: {
          id: r[0], title: title, date: r[2], col: r[3],
          image: r[5] ? 'assets/img/cover_' + r[0] + '.webp' : '',
          summary: r[4] || '', tag: colName(r[3])
        }
      });
    });
    out.sort(function (x, y) { return (y.score - x.score) || String(y.a.date).localeCompare(String(x.a.date)); });
    return { tokens: tokens, items: out.map(function (r) { return r.a; }) };
  }

  function renderSearch() {
    mountChrome('');
    var q = (qs.get('q') || '').trim();
    var page = Math.max(1, parseInt(qs.get('page') || '1', 10) || 1);
    var PAGE = 6;
    var root = $('#page-root');
    document.title = (q ? '“' + q + '”的搜索结果' : '站内搜索') + ' - ' + DATA.site.name;

    var hotHTML = HOT.map(function (h) { return '<a class="hot-tag" href="' + searchUrl(h) + '">' + esc(h) + '</a>'; }).join('');

    root.innerHTML =
      '<section class="page-band search-band"><div class="container">' +
        '<nav class="crumb" aria-label="面包屑"><a href="index.html">首页</a>' + icon('chevron-right') + '<span aria-current="page">站内搜索</span></nav>' +
        '<h1 class="page-band-title">站内搜索</h1>' +
        '<form class="search-form-lg" action="search.html" method="get" role="search">' +
          '<div class="field">' + icon('search') +
            '<input type="search" name="q" value="' + esc(q) + '" placeholder="输入关键词，如：人才培养方案、采购公告、体操" aria-label="搜索关键词" autocomplete="off">' +
          '</div>' +
          '<button class="btn btn--gold" type="submit">' + icon('search') + '搜索</button>' +
        '</form>' +
      '</div></section>' +
      '<div class="page-body"><div class="container"><div id="search-body"></div></div></div>';

    var box = $('#search-body');

    function drawHome() {
      var latest = DATA.home.newsList.slice(0, 4).map(function (it) {
        return rowItem({
          id: it.id, title: it.title, date: it.date, image: it.image || (DATA.articles[String(it.id)] || {}).image,
          col: it.col, tag: it.tag, summary: brief(it.summary, 84)
        });
      }).join('');
      box.innerHTML =
        '<div class="search-suggest"><h2>热门搜索</h2><div class="hot-list">' + hotHTML + '</div></div>' +
        '<div class="search-summary">最新推荐</div>' +
        '<div class="list-main">' + latest + '</div>';
    }

    if (!q) { drawHome(); return; }

    if (!window.__GXSS_SEARCH__) {
      box.innerHTML = '<div class="empty-state"><div class="empty-icon">' + icon('search') + '</div>' +
        '<h2 class="empty-title">正在加载搜索索引…</h2>' +
        '<p class="empty-text">正在准备站内搜索数据，请稍候。</p></div>';
      loadScript('data/search-index.js', function () { runSearch(); }, function () {
        box.innerHTML = '<div class="empty-state"><div class="empty-icon">' + icon('info') + '</div>' +
          '<h2 class="empty-title">搜索数据加载失败</h2>' +
          '<p class="empty-text">请检查网络连接后刷新重试，或返回首页继续浏览。</p>' +
          '<div class="empty-actions"><a class="btn btn--primary" href="index.html">返回首页</a></div></div>';
      });
      return;
    }
    runSearch();

    function runSearch() {
    var res = searchArticles(q);
    var items = res.items;
    var tokens = res.tokens;

    function draw() {
      if (!items.length) {
        box.innerHTML =
          '<div class="empty-state">' +
            '<div class="empty-icon">' + icon('search') + '</div>' +
            '<h2 class="empty-title">未找到与“' + esc(q) + '”相关的内容</h2>' +
            '<p class="empty-text">请检查关键词是否正确，或尝试减少关键词数量、更换更常见的词语。您也可以试试下面的热门搜索：</p>' +
            '<div class="empty-actions" style="margin-bottom:18px"><div class="hot-list" style="justify-content:center">' + hotHTML + '</div></div>' +
            '<div class="empty-actions"><a class="btn btn--ghost" href="search.html">重新搜索</a><a class="btn btn--primary" href="index.html">返回首页</a></div>' +
          '</div>';
        return;
      }
      var pages = Math.max(1, Math.ceil(items.length / PAGE));
      if (page > pages) page = pages;
      var slice = items.slice((page - 1) * PAGE, page * PAGE);
      box.innerHTML =
        '<div class="search-summary">为您找到与 <b>“' + esc(q) + '”</b> 相关的内容约 <b>' + items.length + '</b> 条</div>' +
        '<div class="list-main">' +
          slice.map(function (a) {
            return rowItem({
              id: a.id, title: a.title, date: String(a.date || '').slice(0, 10), image: a.image,
              col: a.col, tag: a.tag, views: a.views, summary: a.summary
            }, { tokens: tokens });
          }).join('') +
        '</div>' +
        pagerHTML(items.length, page, PAGE);
      $$('.pager button[data-page]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          var p = parseInt(b.dataset.page, 10);
          if (!p || p === page) return;
          page = p;
          draw();
          try { history.replaceState(null, '', 'search.html?q=' + encodeURIComponent(q) + (page > 1 ? '&page=' + page : '')); } catch (e) {}
          window.scrollTo({ top: $('.page-body').offsetTop - 80, behavior: 'smooth' });
        });
      });
    }
    draw();
    }
  }

  /* ============================== 联系我们页 ============================== */
  function renderContact() {
    mountChrome('9');
    document.title = '联系我们 - ' + DATA.site.name;
    var s = DATA.site;
    var root = $('#page-root');
    root.innerHTML =
      '<section class="page-band"><div class="container">' +
        '<nav class="crumb" aria-label="面包屑"><a href="index.html">首页</a>' + icon('chevron-right') + '<span aria-current="page">联系我们</span></nav>' +
        '<h1 class="page-band-title">联系我们</h1>' +
        '<p class="page-band-desc">欢迎来电来函咨询，或到校参观交流。我们期待与您沟通。</p>' +
      '</div></section>' +
      '<div class="page-body"><div class="container">' +
        '<div class="contact-grid">' +
          '<div class="info-card">' +
            '<div class="info-row"><span class="info-ico">' + icon('pin') + '</span><div>' +
              '<div class="info-label">学校地址</div>' +
              '<div class="info-value">' + esc(s.address) + '</div>' +
              '<div class="info-sub">邮政编码：' + esc(s.postcode) + '</div></div></div>' +
            '<div class="info-row"><span class="info-ico">' + icon('phone') + '</span><div>' +
              '<div class="info-label">联系电话</div>' +
              '<div class="info-value"><a href="tel:' + esc(s.phone) + '">' + esc(s.phone) + '</a></div>' +
              '<div class="info-sub">工作日 上午 8:00–12:00，下午 15:00–18:00</div></div></div>' +
            '<div class="info-row"><span class="info-ico">' + icon('mail') + '</span><div>' +
              '<div class="info-label">电子邮箱</div>' +
              '<div class="info-value"><a href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></div>' +
              '<div class="info-sub">建议注明事由与联系方式，便于我们及时回复</div></div></div>' +
            '<div class="info-row"><div class="qr-card"><img src="' + s.qr + '" alt="学校官方微信二维码" loading="lazy">' +
              '<div><b>学校官方微信</b><span>扫描左侧二维码，关注学校官方微信，<br>及时获取校园资讯与招生信息。</span></div></div></div>' +
          '</div>' +
          '<div class="map-card">' +
            '<img src="' + s.map + '" alt="广西体育运动学校位置示意图：位于南宁市中华路7号，紧邻人民公园" loading="lazy">' +
            '<div class="map-cap">' + icon('pin') + '<span>学校位置示意图 · ' + esc(s.address) + '（南宁市人民公园西侧）</span></div>' +
          '</div>' +
        '</div>' +
      '</div></div>';

    armReveal(root, '.page-band > .container > *, .info-card, .map-card', 80);
    observeReveal(root);
  }

  /* ============================== “双优校”建设专题页 ============================== */
  var SY_TOPIC = {
    stats: [
      { k: '“优”等', v: '“双优计划”中期评估结果' },
      { k: 'B 类', v: '自治区“双优计划”立项建设单位' },
      { k: '2 个', v: '自治区优质专业立项（运动训练、休闲体育服务与管理）' },
      { k: '2021—2024', v: '国家高水平体育后备人才基地' }
    ],
    cats: [
      { key: 'news', name: '建设动态', ids: [3381, 2823, 3372] },
      { key: 'major', name: '专业建设', ids: [3485, 3484, 2928, 3044] },
      { key: 'teacher', name: '师资队伍', ids: [3377, 3467, 3279, 3501] },
      { key: 'teaching', name: '教学教研', ids: [3420, 3419, 2891] },
      { key: 'honor', name: '成果荣誉', ids: [2853, 3471, 3511, 3513, 3486] }
    ]
  };

  function syArticle(id) {
    var a = DATA.articles[String(id)];
    if (!a) return null;
    var col = (a.cols && a.cols.length) ? a.cols[0] : a.col;
    return {
      id: a.id, title: a.title, date: String(a.date || '').slice(0, 10),
      image: a.image, col: col,
      href: 'article.html?id=' + encodeURIComponent(a.id) + (col != null ? '&col=' + encodeURIComponent(col) : '')
    };
  }

  function renderShuangyou() {
    mountChrome('shuangyou');
    document.title = '“双优校”建设专题 - ' + DATA.site.name;
    var root = $('#page-root');
    var SY = window.__GXSS_SY__ || null;
    var groups = [];
    var all = [];
    if (SY && SY.cats) {
      SY.cats.forEach(function (c) {
        var items = (c.items || []).map(function (x) {
          var col = x.col;
          return {
            id: x.id, title: x.title, date: String(x.date || '').slice(0, 10), image: x.image || '', col: col,
            sum: x.summary || '', catKey: c.key, catName: c.name,
            href: 'article.html?id=' + encodeURIComponent(x.id) + (col != null ? '&col=' + encodeURIComponent(col) : '')
          };
        }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
        groups.push({ key: c.key, name: c.name, items: items });
        all = all.concat(items);
      });
    } else {
      SY_TOPIC.cats.forEach(function (c) {
        var items = c.ids.map(syArticle).filter(Boolean).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
        items.forEach(function (it) { it.catKey = c.key; it.catName = c.name; it.sum = null; });
        groups.push({ key: c.key, name: c.name, items: items });
        all = all.concat(items);
      });
    }

    function cardsHTML(items) {
      return items.map(function (it) {
        var media = it.image
          ? '<img src="' + esc(it.image) + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async">'
          : '<span class="sy-card-ph" aria-hidden="true">' + esc(it.catName.slice(0, 1)) + '</span>';
        return '<article class="sy-card" data-cat="' + esc(it.catKey) + '">' +
          '<a class="sy-card-link" href="' + it.href + '">' +
            '<div class="sy-card-media' + (it.image ? '' : ' is-ph') + '">' + media + '</div>' +
            '<div class="sy-card-body">' +
              '<div class="sy-card-meta"><span class="sy-card-cat">' + esc(it.catName) + '</span><time>' + esc(fmtDate(it.date)) + '</time></div>' +
              '<h3 class="sy-card-title">' + esc(it.title) + '</h3>' +
              '<p class="sy-card-sum">' + esc(it.sum != null ? brief(it.sum, 66) : summaryOf(it.id, 66)) + '</p>' +
              '<span class="sy-card-more">阅读全文' + icon('arrow-right', 'xs') + '</span>' +
            '</div>' +
          '</a>' +
        '</article>';
      }).join('');
    }

    var statsList = (SY && SY.stats) ? SY.stats : SY_TOPIC.stats;
    var statsHTML = statsList.map(function (s) {
      return '<div class="sy-stat"><b>' + esc(s.k) + '</b><span>' + esc(s.v) + '</span></div>';
    }).join('');

    var tabsHTML = '<button class="sy-tab is-active" type="button" role="tab" aria-selected="true" data-cat="all">全部<span>' + all.length + '</span></button>' +
      groups.map(function (g) {
        return '<button class="sy-tab" type="button" role="tab" aria-selected="false" data-cat="' + esc(g.key) + '">' + esc(g.name) + '<span>' + g.items.length + '</span></button>';
      }).join('');

    root.innerHTML =
      '<section class="page-band sy-band"><div class="container">' +
        '<nav class="crumb" aria-label="面包屑"><a href="index.html">首页</a>' + icon('chevron-right') +
          '<span aria-current="page">“双优校”建设专题</span></nav>' +
        '<span class="chip chip--gold sy-band-chip">专题</span>' +
        '<h1 class="page-band-title">“双优校”建设专题</h1>' +
        '<p class="page-band-desc">聚焦广西优质中职学校和专业建设计划（“双优计划”），集中展示学校在专业建设、师资队伍、教学教研、人才培养与成果荣誉等方面的建设动态与成效。</p>' +
      '</div></section>' +
      '<div class="sy-body"><div class="container">' +
        '<section class="sy-lead" aria-label="专题概览">' +
          '<div class="sy-lead-text">' +
            '<span class="sy-en">Special Topic · Overview</span>' +
            '<h2>专题简介</h2>' +
            '<p>2023年，学校获广西优质中职学校和专业建设计划项目立项，成为自治区“双优计划”B类立项建设单位，运动训练、休闲体育服务与管理两个专业获优质专业立项。学校以“双优计划”建设为契机，围绕立德树人根本任务，统筹推进办学条件达标、专业建设、课程教学改革、教师队伍建设与体教融合，不断提升办学水平和人才培养质量。</p>' +
          '</div>' +
          '<div class="sy-stats">' + statsHTML + '</div>' +
        '</section>' +
        '<section class="sy-topics" aria-label="建设成果分类展示">' +
          '<div class="sy-bar">' +
            '<div class="sy-tabs" role="tablist" aria-label="成果分类">' + tabsHTML + '</div>' +
            '<span class="sy-count" id="sy-count">共 <b>' + all.length + '</b> 项</span>' +
          '</div>' +
          '<div class="sy-grid" id="sy-grid">' + cardsHTML(all) + '</div>' +
          '<p class="sy-note">' + icon('info', 'xs') + '<span>更多建设动态与成果持续更新中，可前往“学校新闻”“中职教育”栏目或使用站内搜索查看更多内容。</span></p>' +
        '</section>' +
      '</div></div>';

    /* 成果分类筛选 */
    var grid = $('#sy-grid'), countEl = $('#sy-count');
    var tabs = $$('.sy-tab', root);
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var cat = tab.getAttribute('data-cat');
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        var shown = 0;
        $$('.sy-card', grid).forEach(function (c) {
          var show = cat === 'all' || c.getAttribute('data-cat') === cat;
          c.classList.toggle('is-hidden', !show);
          if (show) shown++;
        });
        if (countEl) countEl.innerHTML = '共 <b>' + shown + '</b> 项';
      });
    });

    armReveal(root, '.page-band > .container > *, .sy-lead, .sy-topics', 70);
    observeReveal(root);
  }

  /* ================================ 404 页 ================================ */
  function renderNotFound() {
    mountChrome('');
    document.title = '页面未找到 - ' + DATA.site.name;
    $('#page-root').innerHTML =
      '<section class="notfound"><div class="container nf-grid">' +
        '<div class="nf-code" aria-hidden="true">404</div>' +
        '<div>' +
          '<h1 class="nf-title">抱歉，您访问的页面不存在</h1>' +
          '<p class="nf-text">页面可能已被删除、移动或您输入的网址有误，也可能是网站栏目正在调整。您可以返回首页重新浏览，或直接搜索需要的内容。</p>' +
          '<div class="nf-actions">' +
            '<a class="btn btn--primary" href="index.html">' + icon('home', 'xs') + '返回首页</a>' +
            '<a class="btn btn--ghost" href="search.html">' + icon('search', 'xs') + '站内搜索</a>' +
          '</div>' +
          '<div class="nf-links"><span>热门栏目：</span>' +
            '<a href="' + listUrl(12) + '">学校新闻</a>' +
            '<a href="' + listUrl(13) + '">政务公开</a>' +
            '<a href="' + listUrl(15) + '">赛事播报</a>' +
            '<a href="' + listUrl(20) + '">中职教育</a>' +
            '<a href="contact.html">联系我们</a>' +
          '</div>' +
        '</div>' +
      '</div></section>';
  }

  /* ================================ 链接跳转兜底 ================================ */
  /* 部分内嵌预览环境会拦截 a 标签的默认跳转（preventDefault），这里在点击后检查一次，若默认跳转被阻止则主动导航 */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.hasAttribute('data-video') || a.hasAttribute('download')) return;
    if (a.target && a.target !== '_self') return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^(javascript:|mailto:|tel:)/i.test(href)) return;
    setTimeout(function () {
      if (e.defaultPrevented) window.location.href = a.href;
    }, 0);
  }, true);

  /* ================================ 启动 ================================ */
  var page = document.body.dataset.page;
  if (page === 'home') renderHome();
  else if (page === 'list') renderList();
  else if (page === 'article') {
    var aid = qs.get('id') || '';
    if (!/^\d+$/.test(aid)) { renderArticle(); }
    else {
      mountChrome('');
      document.title = '正文加载中… - ' + DATA.site.name;
      $('#page-root').innerHTML = '<div class="page-body"><div class="container"><p class="noscript-tip">正文加载中…</p></div></div>';
      loadScript('data/articles/' + aid + '.js', function () {
        var pack = (window.__GXSS_ARTICLES__ || {})[aid];
        if (pack && pack.art) { DATA.articles[String(aid)] = pack.art; DATA.articlePack = pack; }
        renderArticle();
      }, function () { renderArticle(); });
    }
  }
  else if (page === 'search') renderSearch();
  else if (page === 'contact') renderContact();
  else if (page === 'shuangyou') renderShuangyou();
  else renderNotFound();
})();
