const app = require('../server');

module.exports = (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/index') {
    const route = url.searchParams.get('__atmosRoute');
    url.searchParams.delete('__atmosRoute');
    if (route) req.url = '/api/' + route + url.search;
  }
  return app(req, res);
};
