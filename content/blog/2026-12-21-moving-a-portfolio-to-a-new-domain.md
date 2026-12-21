---
title: "Moving a portfolio to a new domain without losing search history"
slug: "moving-a-portfolio-to-a-new-domain"
date: "2026-12-21"
status: "draft"
category: "frontend-quality"
excerpt: "How I plan to move my portfolio from 384721.xyz to lancecarteciano.com with Cloudflare, 301 redirects, Search Console, and GA4."
---

My portfolio lives on `384721.xyz`. I am moving it to `lancecarteciano.com`. The old domain stays registered, but nothing will be served from it. Every request will redirect to the new domain.

A domain move can lose search rankings, analytics history, and backlinks if the steps happen in the wrong order. This is the checklist I use. Both domains are registered at Porkbun, and their nameservers point to Cloudflare.

This is part one of three. Part two covers project subdomains, and part three covers email.

## The order matters

- Make the new domain work first.
- Turn on redirects second.
- Tell Google and GA4 last.

If the redirects go live before the new site works, visitors and crawlers land on errors. If Google hears about the move before the redirects work, the Change of Address tool rejects it.

## Before you touch anything

- Set the old domain to auto-renew. If it expires, the redirects stop, and so does the search value that moves through them.
- Export the old DNS zone from Cloudflare (DNS, then Export).
- Export the Search Console Performance data for the full 16 months. Search Console does not copy history to a new property.
- Export any GA4 reports you want to keep as files.

## Step 1: Add the new domain to Cloudflare

- In Porkbun, turn off parking and URL forwarding for the new domain.
- In Cloudflare, add `lancecarteciano.com` as a new site on the Free plan.
- In Porkbun, set the nameservers to the two that Cloudflare assigns.
- Wait until the Cloudflare zone shows Active.
- Under SSL/TLS, set Full (strict) and turn on Always Use HTTPS. Add HSTS only after the site works.

## Step 2: Change the canonical domain in the code

Search the repository for the old domain:

```bash
grep -rn "384721.xyz" --exclude-dir=node_modules --exclude-dir=dist .
```

Change the source files, not the generated output. In my site, the canonical URL comes from `siteUrl` in `content/site-content.json`. The build regenerates the sitemap, `robots.txt`, `llms.txt`, and the Markdown mirrors from that value. I also check for hard-coded origins in metadata code, such as Open Graph image URLs, and for a fallback URL in build scripts.

After the build, check the output:

- Canonical tags use the new domain.
- `og:url` and `og:image` use the new domain.
- JSON-LD uses the new domain.
- The `Sitemap:` line in `robots.txt` uses the new domain.

## Step 3: Serve the site on the new domain

- In the Cloudflare Pages project, add `lancecarteciano.com` and `www.lancecarteciano.com` as custom domains.
- Choose one canonical host. I use the apex domain.
- Add a Redirect Rule that sends `www.lancecarteciano.com/*` to `https://lancecarteciano.com/${1}` with a 301 status.
- Deploy, and confirm that the live pages show the new canonical URLs.

## Step 4: Redirect the old domain

Remove `384721.xyz` and `www.384721.xyz` from the Pages project. Cloudflare must still answer requests for the old hostnames, so I add placeholder records in the old zone. Both records must be proxied (orange cloud):

```text
AAAA  @    100::
AAAA  www  100::
```

Then add a Redirect Rule in the old zone:

- When: the hostname is `384721.xyz` or `www.384721.xyz`.
- Then: a dynamic redirect to `concat("https://lancecarteciano.com", http.request.uri.path)`.
- Status: 301.
- Preserve query string: on.

Test it:

```bash
curl -sI "https://384721.xyz/projects/debase?ref=test"
curl -sI "http://www.384721.xyz/blog"
```

Each response must be one `301` with a `location` header that keeps the same path and query. Do not chain redirects, such as old domain to new `www` to new apex. Each redirect in a chain costs crawl time.

## Step 5: Tell Search Console

- Add a Domain property for `lancecarteciano.com`. Verify it with a DNS TXT record, which Cloudflare can add for you.
- Submit `https://lancecarteciano.com/sitemap.xml` in the new property.
- In the old property, open Settings, then Change of Address, and select the new property.
- Keep the old property and its sitemap for about 180 days. Google uses the old sitemap to find the old URLs and follow their redirects.

Expect a ranking dip for a few weeks while Google moves its index.

## Step 6: Keep GA4 history

Do not create a new GA4 property. A new property starts with no history.

- Under Admin, Data streams, change the web stream URL to the new domain. The Measurement ID stays the same, so the tracking code does not change.
- In the tag settings, add `384721.xyz` to the unwanted referrals list.
- Add an annotation on the migration date.
- Unlink the old Search Console property and link the new one.

## Step 7: Update the links you control

Redirects pass search value, but direct links are better. Update your LinkedIn profile, GitHub profile, repository website fields, resume PDF, and email signature.

## Checklist

- Old URLs return one 301 to the same path on the new domain.
- The new HTML, sitemap, and metadata do not contain the old domain.
- Search Console shows the Change of Address as active.
- The new sitemap has the status Success.
- GA4 Realtime shows the new hostname.
- The old domain is set to auto-renew.
