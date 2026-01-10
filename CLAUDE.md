# Trust Badge Builder - Claude Code Instructions

## Project Overview

Trust Badge Builder is a Shopify app that enables merchants to add trust badges, payment icons, guarantee seals, and security signals to their stores without coding.

**Target Launch:** January 13, 2026

## Tech Stack

- **Framework:** Remix (Shopify App Template)
- **Admin UI:** React + Shopify Polaris + App Bridge
- **Storefront:** Theme App Extension (Liquid + CSS)
- **Data Storage:** App-owned Metafields
- **Authentication:** OAuth 2.0 + Session Tokens
- **Billing:** Shopify Billing API

## Key Directories

```
/
├── app/                    # Remix app (admin panel)
│   ├── routes/            # Page routes
│   └── components/        # React components
├── extensions/
│   └── trust-badges/      # Theme App Extension
│       ├── blocks/        # Liquid blocks
│       ├── assets/        # CSS and badge icons
│       └── locales/       # Translations
├── scripts/
│   └── ralph/             # Autonomous agent files
│       ├── prd.json       # Task list
│       ├── progress.txt   # Learnings log
│       └── prompt.md      # Agent instructions
└── prisma/                # Database (if using Prisma)
```

## API Scopes Required

- `read_themes` - Detect theme compatibility
- `write_own_merchant_installed_app_data` - Store badge config in metafields

## Development Commands

```bash
npm run dev              # Start local dev server
npm run shopify app dev  # Start with Shopify CLI (preferred)
npm run typecheck        # TypeScript check
npm run lint             # ESLint
npm run build            # Production build
npm run deploy           # Deploy to Shopify
```

## Ralph Autonomous Agent

This project uses Ralph for autonomous implementation. See `scripts/ralph/` for:
- `prd.json` - User stories with pass/fail status
- `progress.txt` - Learnings from previous iterations
- `prompt.md` - Instructions for each iteration

Run Ralph: `./scripts/ralph/ralph.sh [max_iterations]`

## Badge Categories

1. **Payment Icons:** Visa, Mastercard, Amex, PayPal, Apple Pay, etc.
2. **Trust Seals:** Secure Checkout, SSL Secure, 100% Secure Payment
3. **Guarantee Badges:** Money-Back (30/60/90 day), Free Shipping, Free Returns

## Pricing Tiers

| Plan | Price | Features |
|------|-------|----------|
| Free | $0 | 5 badges, basic size options |
| Starter | $1.99/mo | All badges, alignment, spacing |
| Pro | $4.99/mo | + custom colors, priority support |
| Enterprise | $9.99/mo | + custom uploads (future), white-label |

## Conventions

- Use Polaris components for all admin UI
- Use App Bridge for navigation and toasts
- Store all config in app-owned metafields (namespace: `trust-badge-builder`)
- SVG icons for all badges (scalable, consistent)
- Mobile-first responsive design

## GDPR Compliance

The app stores NO customer data. GDPR webhooks return 200 confirming no data stored.
