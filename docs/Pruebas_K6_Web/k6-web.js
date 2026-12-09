import http from 'k6/http';
import { check, sleep } from 'k6';

const baseUrl = (__ENV.BASE_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const mode = __ENV.TEST_MODE || 'smoke';

export const options =
  mode === 'load'
    ? {
        vus: 2,
        duration: '20s',
        thresholds: {
          checks: ['rate==1'],
          http_req_duration: ['p(95)<2000'],
          http_req_failed: ['rate<0.01'],
        },
      }
    : {
        vus: 1,
        iterations: 1,
        thresholds: {
          checks: ['rate==1'],
        },
      };

export default function () {
  const home = http.get(`${baseUrl}/`);
  const catalog = http.get(`${baseUrl}/catalogo`);
  const html = home.body || '';
  const jsPath = html.match(/<script[^>]+src="([^"]+)"/)?.[1];
  const cssPath = html.match(/<link[^>]+href="([^"]+\.css)"/)?.[1];

  check(home, {
    'web home returns HTTP 200': (res) => res.status === 200,
    'web home returns HTML': (res) =>
      res.headers['Content-Type']?.includes('text/html'),
    'home references built JavaScript and CSS': () => Boolean(jsPath && cssPath),
  });

  check(catalog, {
    'catalog SPA route returns HTTP 200': (res) => res.status === 200,
    'catalog SPA route returns HTML': (res) =>
      res.headers['Content-Type']?.includes('text/html'),
  });

  if (jsPath && cssPath) {
    const assets = http.batch([
      ['GET', `${baseUrl}${jsPath}`],
      ['GET', `${baseUrl}${cssPath}`],
    ]);

    check(assets[0], {
      'built JavaScript asset returns HTTP 200': (res) => res.status === 200,
      'built JavaScript asset is non-empty': (res) => res.body.length > 0,
    });
    check(assets[1], {
      'built CSS asset returns HTTP 200': (res) => res.status === 200,
      'built CSS asset is non-empty': (res) => res.body.length > 0,
    });
  }

  if (mode === 'load') {
    sleep(2);
  }
}
