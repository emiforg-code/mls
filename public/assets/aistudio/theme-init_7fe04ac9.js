// Applies the visitor's saved theme before first paint. A file, not an
// inline script: the CSP allows scripts from our own origin only.
try {
  if (localStorage.getItem('propsplit_theme') === 'dark') document.documentElement.setAttribute('data-theme', 'dark')
} catch (e) {}
