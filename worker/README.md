# Core Values submit proxy

The page posts here, and this Cloudflare Worker forwards to Zapier. The Zapier address is a Worker secret named `ZAPIER_HOOK_URL`. Never put it in this repository: everything here is public.

Deploy, from this folder:

    npx wrangler@latest deploy
    npx wrangler@latest secret put ZAPIER_HOOK_URL

The second command asks for the address, so it stays out of your shell history.

`ENDPOINT` in `index.html`, `v1.html` and `v2.html` must match the workers.dev address that `deploy` prints. If the page moves to another domain, change `PAGE_ORIGIN` in `index.js`.
