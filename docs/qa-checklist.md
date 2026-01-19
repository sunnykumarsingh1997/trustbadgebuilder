# Trust Badge Builder - QA Testing Checklist

## Automated Checks
- [x] `npm run typecheck` passes
- [ ] `npm run lint` passes (Note: may fail due to global ESLint config)
- [ ] `npm run build` succeeds

## Installation Tests

### Fresh Install
- [ ] App installs without errors
- [ ] Correct scopes displayed during OAuth (read_themes, write_own_merchant_installed_app_data)
- [ ] App appears in admin Apps section
- [ ] App opens embedded in Shopify admin

### Reinstall
- [ ] Uninstall app completely
- [ ] Reinstall app
- [ ] App works correctly after reinstall
- [ ] Previous settings are cleared (fresh start)

## Dashboard/Badge Selection Tests

### Display
- [ ] All badge categories display correctly (Payment, Trust, Guarantee)
- [ ] All 20 badges are visible with icons
- [ ] Badge icons load correctly
- [ ] Plan badge shows current plan (Free/Starter/Pro/Enterprise)

### Badge Selection
- [ ] Can toggle badges on/off
- [ ] Free users limited to 5 badges
- [ ] Disabled badges show reason (plan restriction or limit reached)
- [ ] Upgrade prompt appears when limit reached
- [ ] "Upgrade Plan" button navigates to billing page

### Saving
- [ ] Save button enabled when changes made
- [ ] Toast notification appears on save
- [ ] Settings persist after page refresh

## Settings Page Tests

### Size Options
- [ ] Small/Medium/Large options available
- [ ] Size change reflects in preview
- [ ] Size setting saves correctly

### Alignment (Starter+)
- [ ] Free users see disabled alignment selector
- [ ] Free users see upgrade prompt
- [ ] Starter+ users can change alignment
- [ ] Alignment setting saves correctly

### Spacing (Starter+)
- [ ] Free users see disabled spacing slider
- [ ] Free users see upgrade prompt
- [ ] Starter+ users can adjust spacing
- [ ] Spacing setting saves correctly

## Instructions Page Tests
- [ ] 5-step guide displays correctly
- [ ] "Open Theme Editor" button works
- [ ] Recommended placements section visible
- [ ] Quick actions sidebar functional

## Billing Page Tests
- [ ] Current plan displays correctly
- [ ] All 4 plans shown (Free, Starter, Pro, Enterprise)
- [ ] Upgrade buttons work for higher plans
- [ ] Downgrade buttons disabled
- [ ] FAQ section displays correctly

### Subscription Flow (Test Mode)
- [ ] Clicking upgrade redirects to Shopify billing page
- [ ] Subscription confirmation returns to app
- [ ] Plan updates after successful subscription

## Theme App Extension Tests

### Theme Editor
- [ ] App block appears under "Apps" section
- [ ] Block can be added to product page
- [ ] Block can be added to cart page
- [ ] Block can be added to footer
- [ ] Block can be removed

### Badge Rendering
- [ ] Enabled badges display on storefront
- [ ] Correct size applied (small/medium/large)
- [ ] Correct alignment applied (left/center/right)
- [ ] Correct spacing between badges
- [ ] Icons load correctly

### Responsive Design
- [ ] Badges display correctly on desktop
- [ ] Badges display correctly on tablet
- [ ] Badges display correctly on mobile
- [ ] Badges wrap properly on small screens

### Theme Compatibility
- [ ] Works on Dawn theme (default OS 2.0)
- [ ] No console errors on storefront

## Webhook Tests

### GDPR Webhooks
- [ ] POST /webhooks/customers/data_request returns 200
- [ ] POST /webhooks/customers/redact returns 200
- [ ] POST /webhooks/shop/redact returns 200

### App Uninstall
- [ ] Uninstall webhook fires
- [ ] Metafields deleted on uninstall
- [ ] Session data deleted on uninstall

## Error Handling
- [ ] Graceful handling when no badges selected
- [ ] Graceful handling when metafields not found
- [ ] Appropriate error messages displayed
- [ ] No console errors in admin interface

## Performance
- [ ] Dashboard loads in under 2 seconds
- [ ] Settings page loads in under 2 seconds
- [ ] Badge saving completes in under 2 seconds
- [ ] Storefront badges load without delay

## Security
- [ ] All API routes require authentication
- [ ] No sensitive data exposed in client
- [ ] Webhook signatures validated
- [ ] CSRF protection in place

## Browser Testing
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

## Test Results Summary

| Category | Status | Notes |
|----------|--------|-------|
| Automated Checks | | |
| Installation | | |
| Dashboard | | |
| Settings | | |
| Instructions | | |
| Billing | | |
| Theme Extension | | |
| Webhooks | | |
| Error Handling | | |
| Performance | | |
| Security | | |
| Browser Testing | | |

## Issues Found

| Issue | Severity | Status | Notes |
|-------|----------|--------|-------|
| | | | |

## Sign-off

- Tested by: _______________
- Date: _______________
- Version: 1.0.0
- Ready for submission: [ ] Yes [ ] No
