# Trust Badge Builder - Icon Generation Prompts

Use these prompts with an AI image generator (DALL-E, Midjourney, Ideogram, etc.) to create professional badge icons.

---

## Style Guidelines (Use for ALL icons)

**Add this to every prompt for consistency:**
```
Flat design icon, minimalist style, clean vector look, solid colors, no gradients, no shadows, no 3D effects, transparent background, centered composition, professional corporate style, high contrast
```

---

## Technical Specifications

| Type | Size | Format | Background |
|------|------|--------|------------|
| App Icon | 1200x1200px | PNG | Solid color (not transparent) |
| Badge Icons | 512x512px | PNG (convert to SVG later) | Transparent |

---

## App Icon (1)

### app-icon.png
```
A shield icon with a checkmark inside, representing trust and security. Purple and indigo color scheme. Modern flat design, minimalist, clean lines. The shield should be bold and recognizable at small sizes. Solid white or light gray background. Professional app icon style suitable for an app store listing. 1200x1200 pixels, square format.
```

---

## Payment Icons (11)

> **Note:** For payment brand icons, AI models may not accurately recreate trademarked logos. Consider using official brand assets from each company's brand guidelines instead, or create generic representations.

### visa.svg
```
A flat design payment card icon representing Visa. Blue and gold/yellow color scheme. Simple rectangular card shape with horizontal stripes. Minimalist corporate style, clean vector look, transparent background, 512x512 pixels.
```

### mastercard.svg
```
A flat design payment icon with two overlapping circles, one red and one orange/yellow. Simple geometric design representing a credit card brand. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### amex.svg
```
A flat design payment card icon in blue color. Simple rectangular shape with clean lines. Represents American Express style. Minimalist corporate design, transparent background, 512x512 pixels.
```

### discover.svg
```
A flat design payment card icon in orange color. Simple rectangular card shape with a circular element. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### paypal.svg
```
A flat design icon with two overlapping letter P shapes in blue. Simple geometric design representing digital payment. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### apple-pay.svg
```
A flat design icon showing a stylized apple silhouette next to the word "Pay". Black and white color scheme. Minimalist corporate style, clean lines, transparent background, 512x512 pixels.
```

### google-pay.svg
```
A flat design icon with four colors (blue, red, yellow, green) in a stylized G shape with "Pay" text. Simple geometric design. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### shop-pay.svg
```
A flat design icon with a shopping bag and the letter S. Purple color scheme. Simple geometric design representing Shopify payments. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### klarna.svg
```
A flat design icon in pink/salmon color. Simple oval or rounded rectangle shape with a dot. Represents buy-now-pay-later service. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### afterpay.svg
```
A flat design icon in mint green/teal color. Simple geometric triangular or arrow shapes. Represents buy-now-pay-later service. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### affirm.svg
```
A flat design icon in blue color. Simple checkmark or swoosh shape. Represents buy-now-pay-later service. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

---

## Trust Badges (3)

### secure-checkout.svg
```
A flat design icon of a shopping cart with a shield or lock overlay. Green and white color scheme representing security. The cart should be simple and the shield/lock prominent. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### ssl-secure.svg
```
A flat design icon of a padlock with "SSL" text or a certificate ribbon. Green color scheme representing encryption and security. Simple bold padlock shape. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### secure-payment.svg
```
A flat design icon of a credit card with a shield or checkmark overlay. Blue and green color scheme representing payment security. Simple card shape with security symbol. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

---

## Guarantee Badges (6)

### money-back-30.svg
```
A flat design circular badge icon with "30" prominently displayed and a money/dollar symbol or arrow indicating return. Green color scheme representing money-back guarantee. Text "30 DAY" should be readable. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### money-back-60.svg
```
A flat design circular badge icon with "60" prominently displayed and a money/dollar symbol or arrow indicating return. Green color scheme representing money-back guarantee. Text "60 DAY" should be readable. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### money-back-90.svg
```
A flat design circular badge icon with "90" prominently displayed and a money/dollar symbol or arrow indicating return. Green color scheme representing money-back guarantee. Text "90 DAY" should be readable. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### free-shipping.svg
```
A flat design icon of a delivery truck or package with wings/speed lines. Blue color scheme representing fast free shipping. Simple bold truck silhouette. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### free-returns.svg
```
A flat design icon of a package box with a circular return arrow. Orange or blue color scheme representing easy returns. Simple box with curved arrow. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

### satisfaction-guaranteed.svg
```
A flat design circular badge icon with a thumbs up or star and checkmark. Gold/yellow and green color scheme representing customer satisfaction. Bold circular seal design. Minimalist style, clean vector look, transparent background, 512x512 pixels.
```

---

## Post-Processing Tips

1. **Remove backgrounds** - Use remove.bg or similar to ensure transparent backgrounds
2. **Convert to SVG** - Use vectorizer.ai or Adobe Illustrator to convert PNG to SVG
3. **Optimize SVGs** - Use SVGO or svgomg.net to reduce file size
4. **Consistent sizing** - Ensure all badge icons are exactly 512x512 before converting
5. **Test at small sizes** - Icons should be recognizable at 32x32 and 48x48 pixels

---

## File Naming Convention

Save files with these exact names:

```
app-icon.png

payment/
  visa.svg
  mastercard.svg
  amex.svg
  discover.svg
  paypal.svg
  apple-pay.svg
  google-pay.svg
  shop-pay.svg
  klarna.svg
  afterpay.svg
  affirm.svg

trust/
  secure-checkout.svg
  ssl-secure.svg
  secure-payment.svg

guarantee/
  money-back-30.svg
  money-back-60.svg
  money-back-90.svg
  free-shipping.svg
  free-returns.svg
  satisfaction-guaranteed.svg
```

---

## Alternative: Use Icon Libraries

Instead of generating, you can also source icons from:

- **Payment logos**: Official brand asset pages (Visa, Mastercard, etc.)
- **Trust/Guarantee icons**:
  - [Heroicons](https://heroicons.com/) - Free MIT licensed
  - [Lucide](https://lucide.dev/) - Free open source
  - [Tabler Icons](https://tabler-icons.io/) - Free MIT licensed
  - [Font Awesome](https://fontawesome.com/) - Some free options

These libraries provide professional, consistent SVG icons that work well at any size.
