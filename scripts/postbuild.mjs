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
  var wrap = document.getElementById('hero-static');
  var img = wrap && wrap.style.display !== 'none' && wrap.querySelector('img');
  if (!img || img.complete) return start();
  img.addEventListener('load', start);
  img.addEventListener('error', start);
  setTimeout(start, 2500);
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
