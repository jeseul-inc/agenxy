// www.agenxy.app has no pages of its own: every request goes on to the apex, path and query kept.
const APEX = 'agenxy.app';

export default {
  fetch(req) {
    const url = new URL(req.url);
    url.hostname = APEX;
    url.protocol = 'https:';
    url.port = '';
    return Response.redirect(url.toString(), 301);
  },
};
