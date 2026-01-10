/**
 * Badge Library Data Structure
 * Trust Badge Builder - Shopify App
 */

export type BadgeCategory = "payment" | "trust" | "guarantee";

export type PlanRestriction = "free" | "starter" | "pro" | "enterprise";

export interface Badge {
  id: string;
  name: string;
  category: BadgeCategory;
  iconPath: string;
  planRestriction: PlanRestriction;
  description?: string;
}

// Payment Icons
export const paymentBadges: Badge[] = [
  {
    id: "visa",
    name: "Visa",
    category: "payment",
    iconPath: "/badge-icons/payment/visa.svg",
    planRestriction: "free",
  },
  {
    id: "mastercard",
    name: "Mastercard",
    category: "payment",
    iconPath: "/badge-icons/payment/mastercard.svg",
    planRestriction: "free",
  },
  {
    id: "amex",
    name: "American Express",
    category: "payment",
    iconPath: "/badge-icons/payment/amex.svg",
    planRestriction: "free",
  },
  {
    id: "discover",
    name: "Discover",
    category: "payment",
    iconPath: "/badge-icons/payment/discover.svg",
    planRestriction: "free",
  },
  {
    id: "paypal",
    name: "PayPal",
    category: "payment",
    iconPath: "/badge-icons/payment/paypal.svg",
    planRestriction: "free",
  },
  {
    id: "apple-pay",
    name: "Apple Pay",
    category: "payment",
    iconPath: "/badge-icons/payment/apple-pay.svg",
    planRestriction: "starter",
  },
  {
    id: "google-pay",
    name: "Google Pay",
    category: "payment",
    iconPath: "/badge-icons/payment/google-pay.svg",
    planRestriction: "starter",
  },
  {
    id: "shop-pay",
    name: "Shop Pay",
    category: "payment",
    iconPath: "/badge-icons/payment/shop-pay.svg",
    planRestriction: "starter",
  },
  {
    id: "klarna",
    name: "Klarna",
    category: "payment",
    iconPath: "/badge-icons/payment/klarna.svg",
    planRestriction: "starter",
  },
  {
    id: "afterpay",
    name: "Afterpay",
    category: "payment",
    iconPath: "/badge-icons/payment/afterpay.svg",
    planRestriction: "starter",
  },
  {
    id: "affirm",
    name: "Affirm",
    category: "payment",
    iconPath: "/badge-icons/payment/affirm.svg",
    planRestriction: "starter",
  },
];

// Trust Seals
export const trustBadges: Badge[] = [
  {
    id: "secure-checkout",
    name: "Secure Checkout",
    category: "trust",
    iconPath: "/badge-icons/trust/secure-checkout.svg",
    planRestriction: "free",
    description: "Shows customers their checkout is secure",
  },
  {
    id: "ssl-secure",
    name: "SSL Secure",
    category: "trust",
    iconPath: "/badge-icons/trust/ssl-secure.svg",
    planRestriction: "free",
    description: "Indicates SSL encryption is active",
  },
  {
    id: "secure-payment",
    name: "100% Secure Payment",
    category: "trust",
    iconPath: "/badge-icons/trust/secure-payment.svg",
    planRestriction: "free",
    description: "Assures customers of payment security",
  },
];

// Guarantee Badges
export const guaranteeBadges: Badge[] = [
  {
    id: "money-back-30",
    name: "30-Day Money Back",
    category: "guarantee",
    iconPath: "/badge-icons/guarantee/money-back-30.svg",
    planRestriction: "free",
    description: "30-day money back guarantee",
  },
  {
    id: "money-back-60",
    name: "60-Day Money Back",
    category: "guarantee",
    iconPath: "/badge-icons/guarantee/money-back-60.svg",
    planRestriction: "starter",
    description: "60-day money back guarantee",
  },
  {
    id: "money-back-90",
    name: "90-Day Money Back",
    category: "guarantee",
    iconPath: "/badge-icons/guarantee/money-back-90.svg",
    planRestriction: "starter",
    description: "90-day money back guarantee",
  },
  {
    id: "free-shipping",
    name: "Free Shipping",
    category: "guarantee",
    iconPath: "/badge-icons/guarantee/free-shipping.svg",
    planRestriction: "free",
    description: "Free shipping on orders",
  },
  {
    id: "free-returns",
    name: "Free Returns",
    category: "guarantee",
    iconPath: "/badge-icons/guarantee/free-returns.svg",
    planRestriction: "free",
    description: "Free and easy returns",
  },
  {
    id: "satisfaction-guaranteed",
    name: "Satisfaction Guaranteed",
    category: "guarantee",
    iconPath: "/badge-icons/guarantee/satisfaction-guaranteed.svg",
    planRestriction: "starter",
    description: "100% satisfaction guaranteed",
  },
];

// All badges combined
export const allBadges: Badge[] = [
  ...paymentBadges,
  ...trustBadges,
  ...guaranteeBadges,
];

// Helper functions
export function getBadgesByCategory(category: BadgeCategory): Badge[] {
  return allBadges.filter((badge) => badge.category === category);
}

export function getBadgeById(id: string): Badge | undefined {
  return allBadges.find((badge) => badge.id === id);
}

export function getFreeBadges(): Badge[] {
  return allBadges.filter((badge) => badge.planRestriction === "free");
}

export function getBadgesForPlan(plan: PlanRestriction): Badge[] {
  const planHierarchy: PlanRestriction[] = [
    "free",
    "starter",
    "pro",
    "enterprise",
  ];
  const planIndex = planHierarchy.indexOf(plan);

  return allBadges.filter((badge) => {
    const badgePlanIndex = planHierarchy.indexOf(badge.planRestriction);
    return badgePlanIndex <= planIndex;
  });
}

// Badge categories metadata
export const badgeCategories = [
  {
    id: "payment" as BadgeCategory,
    name: "Payment Icons",
    description: "Show accepted payment methods",
  },
  {
    id: "trust" as BadgeCategory,
    name: "Trust Seals",
    description: "Build customer confidence with security badges",
  },
  {
    id: "guarantee" as BadgeCategory,
    name: "Guarantee Badges",
    description: "Highlight your store policies and guarantees",
  },
];
