---
title: "Moving project subdomains to a new domain"
slug: "moving-project-subdomains-to-a-new-domain"
date: "2026-12-21"
status: "draft"
category: "frontend-quality"
excerpt: "One Cloudflare wildcard redirect for every old subdomain, plus the auth, API, and webhook settings that break during a domain move."
---

This is part two of my domain move from `384721.xyz` to `lancecarteciano.com`. Part one covered the portfolio. This part covers the projects that run on subdomains, such as `app.384721.xyz`.

The redirect for a project is the easy part. The settings that do not mention the domain in your code are what break: OAuth callbacks, CORS lists, cookies, and webhooks.

## Step 1: Make each project work on the new hostname

Do this for one project at a time. In these examples, `<p>` is the project subdomain.

- Add `<p>.lancecarteciano.com` as a custom domain on the project host, such as Cloudflare Pages, Workers, or Vercel.
- Change the base URL, canonical tags, sitemap, `robots.txt`, Open Graph tags, and environment variables such as `SITE_URL`.
- Deploy and test the full project on the new hostname before you redirect anything.

## Step 2: Update the settings that break silently

These settings are stored outside the repository, so a code search does not find them:

- OAuth and auth callback URLs in Google, GitHub, Supabase, Clerk, or your auth provider.
- CORS allow-lists for any API that the project calls.
- API base URLs in other apps that call this project.
- Webhook endpoints in Stripe, GitHub, form services, and similar tools.
- The `domain` value on cookies.
- Allowed hostnames for Turnstile or reCAPTCHA.
- Content Security Policy headers.

Test login and every form on the new hostname. These failures often show only as a generic error.

## Step 3: Redirect all old subdomains with one rule

Remove `<p>.384721.xyz` from the project host. Then add one proxied wildcard record in the old zone:

```text
AAAA  *  100::
```

A record that exists for a specific name has priority over the wildcard. Delete the old record for each project after you move it, so the wildcard takes over.

Then add one Redirect Rule in the old zone:

- When: a wildcard pattern matches `https://*.384721.xyz/*`.
- Then: redirect to `https://${1}.lancecarteciano.com/${2}`.
- Status: 301.
- Preserve query string: on.

Put the portfolio rule for the apex and `www` above this rule. That way, `www.384721.xyz` does not become `www.lancecarteciano.com` and then go through a second redirect.

Test it:

```bash
curl -sI "https://app.384721.xyz/some/path?x=1"
```

## Step 4: Be careful with APIs

Many HTTP clients change a `POST` request to a `GET` request when they follow a 301. If old clients still send `POST` requests to an API on the old subdomain, use a 308 redirect for that hostname. A 308 keeps the method and the body. Another option is to keep the old endpoint running until no clients use it.

## Step 5: Search Console and GA4

- A Domain property for `lancecarteciano.com` covers all subdomains, so you do not need to verify each one.
- Change of Address works for one pair of properties at a time. If you had a URL-prefix property for a project, add a matching property for the new hostname and run Change of Address for that pair.
- Submit each project sitemap in the new property.
- In GA4, change each stream URL and add `384721.xyz` to its unwanted referrals.

## Step 6: Update the repositories

Change the README links, the website field on the GitHub repository, and the `homepage` field in `package.json`.

## Checklist

- Each old subdomain returns one redirect to the same path on the new subdomain.
- Login, forms, and webhooks work on the new hostname.
- API clients that send `POST` requests use 308 redirects or the new URL.
- Each project sitemap is submitted in Search Console.
