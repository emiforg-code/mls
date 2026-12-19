// Runs before the app's bundle, so a bundle that fails to load (a deploy
// switching over mid-reload can answer the new page's script request from
// the old server) or that dies before React renders still leaves a page
// with a Reload button, never a blank screen. Plain script, no build step:
// the CSP allows scripts from our own origin only, never inline.
(function () {
  var RELOAD_KEY = 'propsplit_auto_reload_at' // shared with src/lib/clientErrors.ts
  var RELOAD_GAP_MS = 5 * 60 * 1000
  var handled = false

  function apiBase() {
    var meta = document.querySelector('meta[name="propsplit-api"]')
    var value = (meta && meta.getAttribute('content')) || ''
    // Unset in dev: Vite leaves the placeholder as it is.
    return value.charAt(0) === '%' ? '' : value.replace(/\/+$/, '')
  }

  function report(message, bundle) {
    try {
      fetch(apiBase() + '/api/client-errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          kind: 'load',
          message: message,
          path: location.pathname,
          bundle: bundle,
          user_agent: navigator.userAgent.slice(0, 300),
        }),
      }).catch(function () {})
    } catch {}
  }

  // One automatic reload, then not again for a while: no loops.
  function mayReload() {
    try {
      var last = Number(sessionStorage.getItem(RELOAD_KEY)) || 0
      if (Date.now() - last < RELOAD_GAP_MS) return false
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
      return true
    } catch {
      return false
    }
  }

  function el(tag, styles, text) {
    var node = document.createElement(tag)
    for (var key in styles) node.style[key] = styles[key]
    if (text) node.textContent = text
    return node
  }

  // The stylesheet may not have loaded either, so the page styles itself,
  // in the app's own colours for light and dark.
  function showMessage() {
    var root = document.getElementById('root')
    if (!root) return
    var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    var c = dark
      ? { ground: '#130e1e', ink: '#f5f1fa', soft: '#a89dbd', accent: '#ff6b5e', accentInk: '#1b0705' }
      : { ground: '#ffffff', ink: '#181423', soft: '#6a6178', accent: '#ff4438', accentInk: '#ffffff' }
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
    document.body.style.margin = '0'
    document.body.style.background = c.ground

    var page = el('main', {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 20px',
      boxSizing: 'border-box',
      background: c.ground,
      color: c.ink,
      fontFamily:
        '"Public Sans", -apple-system, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif',
      WebkitFontSmoothing: 'antialiased',
    })
    var box = el('div', { maxWidth: '520px', textAlign: 'center' })
    box.setAttribute('role', 'alert')
    box.appendChild(
      el(
        'h1',
        {
          fontSize: 'clamp(2rem, 3.4vw, 2.6rem)',
          lineHeight: '1.12',
          letterSpacing: '-0.025em',
          fontWeight: '800',
          margin: '0 0 0.5em',
          textWrap: 'balance',
        },
        'Something went wrong on this page',
      ),
    )
    box.appendChild(
      el(
        'p',
        { color: c.soft, fontSize: '1rem', lineHeight: '1.55', margin: '0 auto 24px', maxWidth: '46ch' },
        'Reload the page to carry on. Anything you\'d already saved is safe.',
      ),
    )
    var button = el(
      'button',
      {
        background: c.accent,
        color: c.accentInk,
        border: '1px solid ' + c.accent,
        borderRadius: '999px',
        padding: '9px 18px',
        font: 'inherit',
        fontWeight: '700',
        fontSize: '0.92rem',
        lineHeight: '1.2',
        cursor: 'pointer',
      },
      'Reload',
    )
    button.type = 'button'
    button.addEventListener('click', function () {
      freshReload()
    })
    box.appendChild(button)
    page.appendChild(box)
    root.replaceChildren(page)
  }

  // A failed asset can sit in the browser cache (a 404 inherits the assets'
  // year-long caching), and an ordinary reload reuses it. Fetch the page's
  // own bundle and stylesheet past the cache first, so the reload gets them.
  function freshReload() {
    var urls = []
    var script = document.querySelector('script[type="module"][src*="/assets/"]')
    var sheet = document.querySelector('link[rel="stylesheet"][href*="/assets/"]')
    if (script) urls.push(script.getAttribute('src'))
    if (sheet) urls.push(sheet.getAttribute('href'))
    var fetches = urls.map(function (u) {
      return fetch(u, { cache: 'reload' }).catch(function () {})
    })
    Promise.all(fetches).then(function () { location.reload() })
  }

  function recover(message, bundle) {
    if (handled) return
    handled = true
    report(message, bundle)
    showMessage()
    // A deploy switching over usually settles within a second or two.
    if (mayReload()) setTimeout(freshReload, 1500)
  }

  function appBundle() {
    var script = document.querySelector('script[type="module"][src*="/assets/"]')
    return script ? script.getAttribute('src') : null
  }

  function rootIsEmpty() {
    var root = document.getElementById('root')
    return !!root && root.childNodes.length === 0
  }

  window.addEventListener(
    'error',
    function (event) {
      var target = event.target
      if (target && target.tagName === 'SCRIPT') {
        // The app's script failed to load (a network error, a 404, or an
        // HTML page where the script should be).
        var src = target.getAttribute('src') || ''
        if (src.indexOf('/assets/') !== -1) recover('The app failed to load: ' + src, src)
      } else if (
        target === window &&
        String(event.filename).indexOf('/assets/') !== -1 &&
        rootIsEmpty()
      ) {
        // It loaded but threw before anything rendered.
        recover('The app failed to start: ' + String(event.message).slice(0, 500), appBundle())
      }
    },
    true,
  )

  // Anything else that leaves the page empty once everything has loaded.
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (rootIsEmpty()) recover('The app loaded but showed nothing', appBundle())
    }, 1500)
  })
})()
