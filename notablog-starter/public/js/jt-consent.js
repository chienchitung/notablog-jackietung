// Loaded by the shared Notablog head. No Google requests until opt-in.
(() => {
  const id = 'G-9H5KF47Y93'
  const key = 'jt.analytics.v1'
  const ttl = 180 * 86400000
  const production = ['www.chienchitung.com', 'chienchitung.com'].includes(location.hostname)
  const adsOff = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }
  let active = false
  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(key))
      if (data && data.until > Date.now() && ['yes','no'].includes(data.value)) return data.value
    } catch {}
    return null
  }
  function gtag() { window.dataLayer.push(arguments) }
  function track(event, params = {}) {
    if (active) gtag('event', event, { ...params, send_to: id })
  }
  function start() {
    if (!production || active) return
    active = true
    window.dataLayer = window.dataLayer || []
    window.gtag = gtag
    gtag('consent', 'default', { ...adsOff, analytics_storage: 'denied' })
    gtag('consent', 'update', { ...adsOff, analytics_storage: 'granted' })
    gtag('js', new Date())
    gtag('config', id, {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_expires: ttl / 1000, cookie_update: false,
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer.split(/[?#]/)[0]
    })
    const slug = location.pathname.split('/').pop().replace(/\.html$/, '')
    if (['appsreviewai','dashboard','data-machi','excel-master-game','ikea-data-helpdesk',
         'mindaitutor','mindmapnote','pulse-crm-ai','roomlist','roomwise','twitter-sentiment-with-netflix-stock'].includes(slug)) {
      track('view_project', { project: slug })
    }
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
    document.head.append(script)
  }
  function stop() {
    if (!production) return
    const wasActive = active
    active = false
    window['ga-disable-' + id] = true
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      for (const domain of ['', '; Domain=chienchitung.com', '; Domain=' + location.hostname]) {
        document.cookie = name + '=; Max-Age=0; Path=/; Secure' + domain
      }
    }
    if (wasActive) location.reload()
    else window['ga-disable-' + id] = false
  }
  const banner = document.createElement('aside')
  banner.id = 'jt-consent'
  banner.setAttribute('aria-labelledby','jt-title')
  banner.innerHTML = `
    <strong id="jt-title">要允許網站分析嗎？</strong>
    <p>同意後，我會使用 Google Analytics 及分析 Cookie，了解哪些作品和文章受到關注，作為改善網站的參考。拒絕也能正常瀏覽，隨時可在頁尾更改選擇。 <a href="/privacy-policy">隱私權政策</a></p>
    <div><button type="button" data-value="no">拒絕分析</button><button type="button" data-value="yes">允許分析</button></div>`
  const style = document.createElement('style')
  style.textContent = `
    #jt-consent{position:fixed;z-index:2147483646;bottom:max(14px,env(safe-area-inset-bottom));right:16px;
      width:min(420px,calc(100% - 32px));max-height:85vh;overflow:auto;box-sizing:border-box;
      color:#172438;background:#fff;padding:20px;border:1px solid #d9e2ec;border-radius:16px;
      box-shadow:0 6px 32px #112a4926;font:15px/1.6 system-ui,sans-serif;text-align:left}
    #jt-consent[hidden]{display:none!important}
    #jt-consent strong{font-size:17px} #jt-consent p{font-size:14px;color:#425269;margin:6px 0 14px}
    #jt-consent a{color:#1554a0;text-decoration:underline}
    #jt-consent div{display:flex;gap:10px}
    #jt-consent button{font:600 15px system-ui;flex:1;background:#eef5ff;color:#124c99;min-height:44px;border:1px solid #b4cdf0;border-radius:9px;cursor:pointer}
    #jt-consent button:hover{background:#dcecff}
    #jt-settings{background:none;border:0;padding:6px;font:inherit;color:inherit;text-decoration:underline;cursor:pointer}
  `
  document.head.append(style)
  const settings = document.createElement('button')
  settings.id = 'jt-settings'
  settings.type = 'button'
  settings.textContent = 'Cookie 設定'
  settings.setAttribute('aria-controls',banner.id)
  function show(open) {
    banner.hidden = !open
    settings.setAttribute('aria-expanded', String(open))
    for (const b of banner.querySelectorAll('button')) {
      b.textContent = (b.dataset.value === 'yes' ? '允許分析' : '拒絕分析') +
        (b.dataset.value === read() ? ' ✓' : '')
    }
  }
  settings.onclick = () => { show(true); banner.querySelector('button').focus() }
  banner.onclick = e => {
    const value = e.target.dataset.value
    if (!value) return
    try { localStorage.setItem(key, JSON.stringify({ value, until: Date.now() + ttl })) } catch {}
    show(false)
    if (value === 'yes') start()
    else stop()
  }
  document.body.append(banner)
  const policy = document.querySelector('.Footer__Meta a[href*="privacy-policy"]')
  if (policy) policy.after(settings)
  else document.body.append(settings)
  function sync() {
    const value = read()
    show(!value)
    if (value === 'yes') start()
    else if (active || value === 'no') stop()
  }
  sync()
  window.addEventListener('storage', e => { if (!e.key || e.key === key) sync() })
  window.addEventListener('pageshow', e => { if (e.persisted) sync() })
  document.addEventListener('jt:contact-success', () => track('generate_lead'))
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]')
    if (!active || !a) return
    const host = a.hostname.replace(/^www\./,'')
    if (a.protocol === 'mailto:') return track('click_email')
    if (a.protocol !== 'https:') return
    if (a.matches('.Works__Action') && host !== 'chienchitung.com') return track('click_project_demo',{ platform: host })
    const events = { 'github.com':'click_github', 'linkedin.com':'click_linkedin',
      'jtdatastoryteller.com':'click_blog', 'books.com.tw':'click_book_purchase',
      'tenlong.com.tw':'click_book_purchase' }
    if (events[host]) track(events[host])
  })
})()
