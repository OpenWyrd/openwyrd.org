// openwyrd.org Worker.
//
// Two responsibilities:
//   1. Serve the static site (env.ASSETS) for openwyrd.org / www.openwyrd.org
//   2. 301-redirect openwyrd.com (and www) to the same path on openwyrd.org
//
// The defensive .com domain has no separate site — its only job is to
// reroute traffic to the canonical .org. Done in-Worker to avoid needing
// account-level Bulk Redirect scope.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();

    if (host === "openwyrd.com" || host === "www.openwyrd.com") {
      const target = new URL(url.pathname + url.search, "https://openwyrd.org");
      return Response.redirect(target.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
