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
    document.querySelectorAll('template.jt-embed').forEach(t => {
      t.previousElementSibling.remove()
      t.replaceWith(t.content.cloneNode(true))
    })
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
    <div class="Container jt-bar">
      <div class="jt-copy">
        <strong id="jt-title">Cookie 偏好設定</strong>
        <p>同意後，我會透過 Google Analytics 了解哪些內容最受關注，並載入使用分析 Cookie 的 Substack 訂閱表單。你可以隨時到「<a href="/privacy-policy">隱私權政策</a>」更改選擇。</p>
      </div>
      <div class="jt-actions"><button type="button" data-value="yes">接受</button><button type="button" data-value="no">拒絕</button></div>
    </div>`
  const style = document.createElement('style')
  style.textContent = `
    #jt-consent{position:fixed;z-index:2147483646;inset:auto 0 0;background:#fff;color:#162337;
      border-top:1px solid #dfe5ee;box-shadow:0 -4px 24px #1427460d;font:15px/1.6 system-ui,sans-serif;
      text-align:left;max-height:75vh;overflow:auto;padding:17px 0 calc(17px + env(safe-area-inset-bottom))}
    #jt-consent[hidden]{display:none!important}
    #jt-consent .jt-bar{display:flex;gap:36px;align-items:center;justify-content:space-between}
    #jt-consent strong{font-size:16px;font-weight:650}
    #jt-consent p{font:400 14px/1.65 system-ui,sans-serif;color:#465569;margin:3px 0 0}
    #jt-consent a{color:#185ba9;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}
    #jt-consent .jt-actions{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;flex:none}
    #jt-consent button{cursor:pointer;min-width:128px;padding:0 14px;min-height:44px;white-space:nowrap;
      border:1px solid #a1b4ce;background:#fff;color:#174c93;border-radius:9px;font:600 15px system-ui}
    #jt-consent button:hover,#jt-consent button:focus-visible{background:#edf5ff;border-color:#2368bb}
    #jt-consent button[data-value="yes"]{background:#1764b6;border-color:#1764b6;color:#fff}
    #jt-consent button[data-value="yes"]:hover,#jt-consent button[data-value="yes"]:focus-visible{background:#124f91;border-color:#124f91}
    #jt-settings{background:none;border:0;min-height:44px;padding:6px 0;font:500 16px/1.5 system-ui;color:#185ba9;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
    .jt-subscribe{display:inline-block;background:#1764b6;color:white!important;border-radius:10px;padding:12px 24px;font:600 16px system-ui;text-decoration:none}
    @media(max-width:850px){
      #jt-consent{padding:12px 0 calc(12px + env(safe-area-inset-bottom))}
      #jt-consent .jt-bar{display:grid;grid-template-columns:1fr;gap:12px}
      #jt-consent .jt-actions{gap:8px}
      #jt-consent button{min-width:0;padding:0 4px}
    }
  `
  document.head.append(style)
  const settings = document.createElement('button')
  settings.id = 'jt-settings'
  settings.type = 'button'
  settings.textContent = '管理 Cookie 偏好設定'
  settings.setAttribute('aria-controls',banner.id)
  function show(open) {
    banner.hidden = !open
    settings.setAttribute('aria-expanded', String(open))
    for (const b of banner.querySelectorAll('button')) {
      b.textContent = (b.dataset.value === 'yes' ? '接受' : '拒絕') +
        (b.dataset.value === read() ? ' ✓' : '')
    }
  }
  settings.onclick = () => { show(true); banner.querySelector('[data-value="' + (read() || 'no') + '"]').focus() }
  banner.onclick = e => {
    const value = e.target.dataset.value
    if (!value) return
    try { localStorage.setItem(key, JSON.stringify({ value, until: Date.now() + ttl })) } catch {}
    show(false)
    if (value === 'yes') start()
    else stop()
  }
  const spacer = document.createElement('div')
  spacer.setAttribute('aria-hidden','true')
  document.body.append(banner, spacer)
  if (window.ResizeObserver) new ResizeObserver(() => {
    spacer.style.height = banner.offsetHeight + 'px'
    document.documentElement.style.scrollPaddingBottom = spacer.style.height
  }).observe(banner)
  if (/^\/privacy-policy(?:\.html)?\/?$/.test(location.pathname)) {
    document.querySelector('.Post__Title')?.after(settings)
  }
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
