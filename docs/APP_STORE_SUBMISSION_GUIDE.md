# Shopify App Store Submission Guide
## Trust Badge Builder

This guide walks you through publishing Trust Badge Builder to the official Shopify App Store.

---

## Pre-Submission Checklist

### Technical Requirements (Already Complete)

- [x] OAuth 2.0 authentication implemented
- [x] GraphQL Admin API (not REST - required as of April 2025)
- [x] Session token authentication (embedded app)
- [x] Webhook HMAC signature validation
- [x] GDPR webhooks implemented
- [x] Theme App Extension (no manual code changes required)
- [x] Shopify Billing API integration
- [x] PrismaSessionStorage for secure sessions

### Requirements to Verify

- [ ] App icon uploaded (1200×1200px, PNG/JPEG)
- [ ] Privacy policy page created
- [ ] App listing content prepared
- [ ] Demo video/screencast recorded
- [ ] Screenshots captured (1600×900px)
- [ ] Emergency contact added to Partner Dashboard

---

## Step 1: Partner Dashboard Setup

### 1.1 Access Partner Dashboard

1. Go to [partners.shopify.com](https://partners.shopify.com)
2. Log in with your Partner account
3. Navigate to **Apps** in the left sidebar
4. Select **Trust Badge Builder**

### 1.2 Add Emergency Contact

1. Go to **Settings** → **Business details**
2. Add an **Emergency developer contact**
   - Name: [Your name]
   - Email: [Your email]
   - Phone: [Your phone number]
3. This contact receives critical technical notifications

---

## Step 2: App Configuration (shopify.app.toml)

Verify your `shopify.app.toml` has these settings:

```toml
name = "Trust Badge Builder"
client_id = "your_client_id"
application_url = "https://your-app-url.com"
embedded = true

[access_scopes]
scopes = "read_themes,write_own_merchant_installed_app_data"

[auth]
redirect_urls = [
  "https://your-app-url.com/auth/callback",
  "https://your-app-url.com/auth/shopify/callback"
]

[webhooks]
api_version = "2025-01"

[[webhooks.subscriptions]]
topics = ["app/uninstalled"]
uri = "/webhooks/app/uninstalled"

[[webhooks.subscriptions]]
topics = ["app/scopes_update"]
uri = "/webhooks/app/scopes_update"

[pos]
embedded = false

[app_store]
distribution = "public"
```

---

## Step 3: Create App Listing Assets

### 3.1 App Icon

**Requirements:**
- Size: 1200 × 1200 pixels
- Format: PNG or JPEG
- No text overlay
- No pricing information
- Simple, recognizable design

**Upload location:** Partner Dashboard → Apps → Trust Badge Builder → App setup → App icon

### 3.2 App Screenshots

**Requirements:**
- Size: 1600 × 900 pixels (16:9 ratio)
- Format: PNG or JPEG
- Quantity: 3-6 screenshots
- Show actual app functionality
- No promotional text overlays

**Recommended screenshots:**
1. Badge selection interface
2. Settings/customization panel
3. Storefront preview with badges
4. Billing/pricing page
5. Theme editor integration

### 3.3 Demo Video (Recommended)

**Requirements:**
- Length: 2-3 minutes
- Language: English (or English subtitles)
- Resolution: 1080p minimum
- Format: MP4, YouTube, or Vimeo link

**Video content:**
1. App installation process
2. Badge selection walkthrough
3. Customization options
4. Storefront result
5. Theme editor usage

### 3.4 App Listing Content

Prepare the following text:

**App Name:** Trust Badge Builder (max 30 characters)

**Tagline/Subtitle:** (max 100 characters)
```
Add trust badges, payment icons & guarantee seals to boost customer confidence and conversions
```

**Description:** (max 500 characters)
```
Trust Badge Builder helps merchants display professional trust signals on their store. Add payment icons (Visa, Mastercard, PayPal), security badges (SSL Secure, Secure Checkout), and guarantee seals (Money-Back, Free Shipping) without any coding.

Features:
• 25+ pre-designed badges
• Easy drag-and-drop interface
• Customize size, alignment & spacing
• Mobile-responsive design
• Theme App Extension - no code changes
```

**Key Benefits:** (for bullet points)
- Increase customer trust
- Reduce cart abandonment
- No coding required
- Works with all themes

**Search Terms:** (up to 5)
1. trust badges
2. payment icons
3. security seals
4. checkout badges
5. guarantee badges

---

## Step 4: Privacy Policy Page

### 4.1 Create Privacy Policy

Create a privacy policy page accessible at a public URL (e.g., `https://your-domain.com/privacy`)

**Required content:**
- What data you collect (badge configuration only)
- How data is stored (Shopify metafields)
- No customer data collection statement
- Data retention policy
- Contact information

**Note:** You already have `/app/routes/privacy.tsx` - ensure it's publicly accessible.

### 4.2 Additional Links (Optional but Recommended)

- Support/Help page
- FAQ page
- Terms of Service
- Changelog

---

## Step 5: Set Up Pricing

### 5.1 Configure Pricing in Partner Dashboard

1. Go to Partner Dashboard → Apps → Trust Badge Builder
2. Navigate to **Distribution** → **Pricing**
3. Add your pricing tiers:

| Plan | Price | Description |
|------|-------|-------------|
| Free | $0/month | 5 badges, basic options |
| Starter | $1.99/month | All badges, alignment & spacing |
| Pro | $4.99/month | All features + priority support |
| Enterprise | $9.99/month | White-label + custom uploads |

4. Add clear feature descriptions for each tier
5. **Do not** put pricing in screenshots or app icon

---

## Step 6: Deploy Production App

### 6.1 Deploy to Production

```bash
# Build for production
npm run build

# Deploy to your hosting provider (Heroku, Fly.io, Railway, etc.)
npm run deploy
```

### 6.2 Verify Production URLs

Ensure these URLs work:
- `https://your-app.com/` - App home
- `https://your-app.com/auth/login` - Login page
- `https://your-app.com/privacy` - Privacy policy
- All webhook endpoints are accessible

### 6.3 Update App URLs in Partner Dashboard

1. Go to Partner Dashboard → Apps → Trust Badge Builder → App setup
2. Update **App URL** to your production URL
3. Update **Allowed redirection URL(s)**
4. Save changes

---

## Step 7: Run Automated Checks

### 7.1 Access App Store Review Page

1. Partner Dashboard → Apps → Trust Badge Builder
2. Click **Distribution**
3. Click **Shopify App Store**
4. Click **Start App Store review**

### 7.2 Run Automated Checks

Shopify runs these automated checks:
- OAuth flow validation
- Webhook endpoint verification
- API scope validation
- Performance checks
- Security checks

**Fix any issues before proceeding.**

---

## Step 8: Submit for Review

### 8.1 Complete App Listing Form

1. In the App Store review page, click **Create listing**
2. Fill in all required fields:
   - App name
   - Tagline
   - Detailed description
   - Categories (select: Store design, Trust & security)
   - Screenshots
   - Video (optional but recommended)
   - Privacy policy URL
   - Support email/URL

### 8.2 Provide Test Instructions

Write clear testing instructions for reviewers:

```
Testing Instructions for Trust Badge Builder:

1. INSTALLATION
   - Install the app from the provided link
   - App will redirect to OAuth authorization
   - Approve the requested permissions

2. BADGE SELECTION
   - Navigate to the main dashboard
   - Click on badges to enable/disable them
   - Free plan allows up to 5 badges

3. CUSTOMIZATION (Starter+ plans)
   - Go to Settings tab
   - Adjust size (small/medium/large)
   - Change alignment (left/center/right)
   - Modify spacing (0-20px)

4. THEME INTEGRATION
   - Go to Online Store → Themes → Customize
   - Add "Trust Badges" block to any section
   - Badges appear based on saved configuration

5. BILLING (to test paid plans)
   - Click "Upgrade" on any paid plan
   - Complete test billing flow
   - Features unlock after approval

Test Store: [Provide a test store if available]
```

### 8.3 Submit Application

1. Review all information
2. Click **Submit for review**
3. Confirm submission

---

## Step 9: Review Process

### 9.1 Timeline

- **Initial review:** 4-7 business days
- **Resubmission:** 2-4 business days (higher priority)
- **Total time:** Usually 1-3 weeks

### 9.2 Common Rejection Reasons

1. **Missing privacy policy** - Ensure URL is accessible
2. **OAuth issues** - Test full installation flow
3. **Webhook failures** - Verify all endpoints respond correctly
4. **Performance issues** - Lighthouse score drop > 10 points
5. **Incomplete functionality** - All features must work
6. **Pricing confusion** - Clear pricing in designated areas only

### 9.3 Responding to Feedback

1. Check Partner Dashboard for reviewer feedback
2. Address all issues mentioned
3. Update app and listing as needed
4. Resubmit with notes explaining changes

---

## Step 10: Post-Approval

### 10.1 App Goes Live

Once approved:
- App appears in Shopify App Store
- Merchants can discover and install
- You receive notification email

### 10.2 Monitor & Maintain

- Check reviews and ratings regularly
- Respond to merchant support requests
- Monitor webhook delivery in Partner Dashboard
- Keep app updated with API changes

### 10.3 Consider Built for Shopify

After approval, work toward [Built for Shopify](https://shopify.dev/docs/apps/launch/built-for-shopify) status:
- 49% average increase in installs
- Higher visibility in App Store
- Premium badge on listing

---

## Quick Reference: Submission Checklist

```
□ Partner Dashboard
  □ Emergency contact added
  □ App icon uploaded (1200×1200px)
  □ App URLs configured

□ App Listing
  □ App name (max 30 chars)
  □ Tagline (max 100 chars)
  □ Description (max 500 chars)
  □ Screenshots (3-6, 1600×900px)
  □ Demo video (2-3 min, optional)
  □ Privacy policy URL
  □ Support contact

□ Pricing
  □ All tiers configured
  □ Clear feature descriptions
  □ No pricing in screenshots/icon

□ Technical
  □ Production deployment complete
  □ All URLs accessible
  □ OAuth flow working
  □ Webhooks responding
  □ Automated checks passed

□ Testing
  □ Test instructions written
  □ All features functional
  □ Billing flow works

□ Submit
  □ Review all information
  □ Submit for review
  □ Monitor for feedback
```

---

## Helpful Links

- [App Requirements Checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)
- [App Store Requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- [Submit App for Review](https://shopify.dev/docs/apps/launch/app-store-review/submit-app-for-review)
- [Built for Shopify](https://shopify.dev/docs/apps/launch/built-for-shopify)
- [App Design Guidelines](https://shopify.dev/docs/apps/design-guidelines)

---

**Good luck with your submission!**
