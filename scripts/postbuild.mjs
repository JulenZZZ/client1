// Post-procesa el index.html generado por `ng build`:
// retrasa la descarga del JS de Angular hasta que la imagen de portada (#hero-static) haya llegado,
// para que en conexiones lentas la portada (LCP) no comparta ancho de banda con ~100 KB de JS.
// Si la portada no está visible (otras rutas) o ya está en caché, el JS se carga inmediatamente.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const file = 'dist/tailwind-project/browser/index.html';
let html = readFileSync(file, 'utf8');

const preloads = [...html.matchAll(/<link rel="modulepreload" href="([^"]+)">\s*/g)];
const scripts = [...html.matchAll(/<script src="([^"]+)" type="module"><\/script>\s*/g)];

if (!scripts.length) {
  console.log('postbuild: no hay scripts de módulo; nada que hacer');
  process.exit(0);
}

for (const m of [...preloads, ...scripts]) html = html.replace(m[0], '');

const chunks = JSON.stringify(preloads.map(m => m[1]));
const entries = JSON.stringify(scripts.map(m => m[1])); // [polyfills, main] en orden

const loader = `<script>
(function () {
  var chunks = ${chunks}, entries = ${entries}, started = false;
  function start() {
    if (started) return;
    started = true;
    chunks.forEach(function (href) {
      var l = document.createElement('link');
      l.rel = 'modulepreload';
      l.href = href;
      document.head.appendChild(l);
    });
    // Ejecuta polyfills y main en orden
    var s = document.createElement('script');
    s.type = 'module';
    s.textContent = entries.map(function (e) { return 'await import("./' + e + '");'; }).join('');
    document.body.appendChild(s);
  }
  // Espera a que la portada esté PINTADA (no solo descargada): si el JS empieza antes del pintado,
  // Lighthouse lo cuenta como parte del LCP y en móvil lo infla en más de 1 s.
  var wrap = document.getElementById('hero-static');
  var img = wrap && wrap.style.display !== 'none' && wrap.querySelector('img');
  if (!img) return start();
  img.addEventListener('error', start);
  setTimeout(start, 2500);
  var types = window.PerformanceObserver && PerformanceObserver.supportedEntryTypes;
  if (types && types.indexOf('largest-contentful-paint') !== -1) {
    // Chrome/Edge/Firefox: el navegador avisa cuando la portada se ha pintado como elemento LCP
    new PerformanceObserver(function (list) {
      if (list.getEntries().some(function (e) { return e.element === img; })) start();
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    // Si otro elemento fuera el LCP, no esperar más de 1 s tras la descarga
    if (img.complete) setTimeout(start, 1000); else img.addEventListener('load', function () { setTimeout(start, 1000); });
  } else {
    // Safari: doble rAF tras decodificar (el segundo llega cuando la imagen ya se ha pintado)
    var go = function () { requestAnimationFrame(function () { requestAnimationFrame(start); }); setTimeout(start, 400); };
    var afterLoad = function () { img.decode ? img.decode().then(go, go) : go(); };
    if (img.complete) afterLoad(); else img.addEventListener('load', afterLoad);
  }
})();
</script>
`;

html = html.replace('</body>', loader + '</body>');
writeFileSync(file, html);

// Un HTML estático por página de servicio con su título, descripción y canonical,
// para que los buscadores los vean sin ejecutar JavaScript.
const SITE = 'https://www.choreografkrakow.pl';
const seo = JSON.parse(readFileSync('src/app/seo.json', 'utf8'));

function replaceOnce(source, pattern, value) {
  if (!pattern.test(source)) throw new Error(`postbuild: no se encontró ${pattern}`);
  return source.replace(pattern, () => value);
}

for (const [route, { title, description }] of Object.entries(seo)) {
  if (route === '/') continue;
  let page = html;
  page = replaceOnce(page, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
  page = replaceOnce(page, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${description}">`);
  page = replaceOnce(page, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}${route}">`);
  mkdirSync(`dist/tailwind-project/browser${route}`, { recursive: true });
  writeFileSync(`dist/tailwind-project/browser${route}/index.html`, page);
}
console.log(`postbuild: ${scripts.length} scripts y ${preloads.length} modulepreload diferidos hasta la portada`);
