/* ==========================================================================
   首页「体校视界」社交媒体板块 · 内容配置
   --------------------------------------------------------------------------
   维护说明：
   1. featured：首张卡片（微信视频号），items：其余 3 张卡片（抖音 / 小红书 / 微博）。
      - cover：封面图路径（建议 WebP 横图，卡片按 4:3 裁切显示）
      - pos：封面裁切焦点，如 '50% 45%'（对应 CSS object-position）
      - videoUrl：视频地址（本地 mp4/webm 或平台视频直链）；留空时点击卡片
        跳转到 link 对应的图文详情页，填写后自动改为页内弹窗播放
      - link：图文详情页地址
      - platform：决定卡片样式与平台标识（微信视频号 / 抖音 / 小红书 / 微博）
   2. platforms：四个平台的图标关注入口（key 对应 app.js 中的平台图标：channels / douyin / xhs / weibo）。
      - url：官方主页链接（目前为各平台官网占位，请替换为学校官方主页地址）
      - bg：图标悬停底色（CSS 背景值）
   3. qrCard：底部官方微信二维码（使用站点现有 qr.png，可替换）
   ========================================================================== */
window.__GXSS__.video = {
  featured: {
    title: '摘金夺银创佳绩！广西体校闪耀2026年全国少年（U18）田径锦标赛',
    cover: 'assets/img/cover_3447.webp',
    pos: '50% 38%',
    platform: '微信视频号',
    date: '2026-07-13',
    videoUrl: '',
    link: 'article.html?id=3447&col=15'
  },
  items: [
    {
      title: '广西体校艺体队在全国青少年艺术体操冠军赛取得佳绩',
      cover: 'assets/img/hero_3511.webp',
      pos: '62% 46%',
      platform: '抖音',
      date: '2026-11-06',
      videoUrl: '',
      link: 'article.html?id=3511&col=12'
    },
    {
      title: '广西体校射箭队征战全国U16锦标赛斩获多项佳绩',
      cover: 'assets/img/cover_3459.webp',
      pos: '50% 40%',
      platform: '小红书',
      date: '2026-08-06',
      videoUrl: '',
      link: 'article.html?id=3459&col=15'
    },
    {
      title: '广西体校韦昌志斩获全国U16拳击锦标赛冠军',
      cover: 'assets/img/cover_3404.webp',
      pos: '50% 34%',
      platform: '微博',
      date: '2026-04-30',
      videoUrl: '',
      link: 'article.html?id=3404&col=16'
    }
  ],
  platforms: [
    {
      key: 'channels',
      name: '微信视频号',
      handle: '广西体育运动学校',
      glyph: '视',
      bg: 'linear-gradient(140deg, #ffb347, #ef7a00)',
      url: 'https://channels.weixin.qq.com/'
    },
    {
      key: 'douyin',
      name: '抖音',
      handle: '广西体育运动学校',
      glyph: '抖',
      bg: 'linear-gradient(140deg, #3b3b4a, #0d0d14)',
      url: 'https://www.douyin.com/'
    },
    {
      key: 'xhs',
      name: '小红书',
      handle: '广西体育运动学校',
      glyph: '红',
      bg: 'linear-gradient(140deg, #ff4d6a, #e8112d)',
      url: 'https://www.xiaohongshu.com/'
    },
    {
      key: 'weibo',
      name: '微博',
      handle: '广西体育运动学校',
      glyph: '博',
      bg: 'linear-gradient(140deg, #ff8a4c, #d61f16)',
      url: 'https://weibo.com/'
    }
  ],
  qrCard: {
    image: 'assets/img/qr.webp',
    title: '官方微信',
    text: '扫码关注学校官方微信'
  }
};
