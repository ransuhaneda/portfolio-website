---
title: "Moving email to a new domain without losing mail"
slug: "moving-email-to-a-new-domain"
date: "2026-12-21"
status: "draft"
category: "frontend-quality"
excerpt: "Websites can redirect. Email cannot. How I set up email on a new domain and keep mail to the old addresses arriving."
---

This is part three of my domain move from `384721.xyz` to `lancecarteciano.com`. Parts one and two covered the portfolio and the projects.

Email is different from a website. You cannot redirect it. People and services will keep sending mail to the old address for years, and some of those messages will be password resets. The plan is simple: new mail uses the new domain, and the old domain keeps receiving mail permanently.

## Step 1: Choose how the new domain handles mail

Option 1: Cloudflare Email Routing. It is free and forwards mail only.

- In the new Cloudflare zone, open Email, then Email Routing, and turn it on. Cloudflare adds the MX and SPF records.
- Create the addresses you need, such as `hello@`, and forward them to your current inbox.
- To send from the new address, connect an SMTP service, such as Resend, Amazon SES, or Brevo, to Gmail with "Send mail as". Add that service's DKIM records in Cloudflare.

Option 2: A mailbox host, such as Google Workspace, Fastmail, Zoho, or Proton.

- Add the domain at the host and verify it with a TXT record.
- Add the host's MX, SPF, and DKIM records in Cloudflare.

For both options, set every mail record to DNS only (grey cloud).

## Step 2: Add the authentication records

A domain can have only one SPF record. Combine all senders in that record:

```text
v=spf1 include:_spf.mx.cloudflare.net include:<smtp-provider> ~all
```

Start DMARC in monitoring mode:

```text
_dmarc  TXT  "v=DMARC1; p=none; rua=mailto:<you>@lancecarteciano.com"
```

Read the DMARC reports for two to four weeks. If all real mail passes, change the policy to `p=quarantine`.

Test the setup. Send a message to mail-tester.com, and open the headers of a received message. Look for `spf=pass`, `dkim=pass`, and `dmarc=pass`.

## Step 3: Keep the old domain receiving mail

- Do not delete the MX, SPF, DKIM, or DMARC records in the old zone.
- Forward every old address to the same inbox as the new address, and turn on a catch-all.
- The web redirect rules from parts one and two do not affect MX records. Do not add a wildcard MX record, and do not delete MX records while you clean up the old zone.

When nothing sends mail from the old domain, change its DMARC policy to `p=reject`. That stops other people from sending mail that claims to come from your old domain.

## Step 4: Move your accounts

- Make a list of every account that uses an old address for login or recovery.
- Change the domain registrar, Cloudflare, Google, and GitHub first. If you lose access to those accounts, you can lose control of the domains.
- Then change banks, payment tools, and other services.
- Update your email signature, resume, and contact page.
- Keep the old addresses forwarding permanently.

## Checklist

- Mail to an old address arrives.
- Mail to a new address arrives.
- Mail sent from the new address passes SPF, DKIM, and DMARC.
- The registrar and Cloudflare accounts use the new address.
- The old domain is set to auto-renew.
