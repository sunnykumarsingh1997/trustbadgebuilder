/**
 * Billing Plans for Trust Badge Builder
 *
 * Uses Shopify's Billing API for subscription management.
 * All prices are in USD.
 */

export type PlanName = "free" | "starter" | "pro" | "enterprise";

export interface Plan {
  name: PlanName;
  displayName: string;
  price: number; // Monthly price in USD
  features: string[];
  badgeLimit: number | null; // null = unlimited
  hasAlignment: boolean;
  hasSpacing: boolean;
  hasCustomColors: boolean;
  hasPrioritySupport: boolean;
}

export const PLANS: Record<PlanName, Plan> = {
  free: {
    name: "free",
    displayName: "Free",
    price: 0,
    features: [
      "Up to 5 badges",
      "3 size options (Small, Medium, Large)",
      "Basic trust badges",
    ],
    badgeLimit: 5,
    hasAlignment: false,
    hasSpacing: false,
    hasCustomColors: false,
    hasPrioritySupport: false,
  },
  starter: {
    name: "starter",
    displayName: "Starter",
    price: 1.99,
    features: [
      "Unlimited badges",
      "All badge categories",
      "Custom alignment",
      "Custom spacing",
    ],
    badgeLimit: null,
    hasAlignment: true,
    hasSpacing: true,
    hasCustomColors: false,
    hasPrioritySupport: false,
  },
  pro: {
    name: "pro",
    displayName: "Pro",
    price: 4.99,
    features: [
      "Everything in Starter",
      "Custom badge colors",
      "Priority email support",
    ],
    badgeLimit: null,
    hasAlignment: true,
    hasSpacing: true,
    hasCustomColors: true,
    hasPrioritySupport: true,
  },
  enterprise: {
    name: "enterprise",
    displayName: "Enterprise",
    price: 9.99,
    features: [
      "Everything in Pro",
      "Early access to new features",
      "Dedicated support",
    ],
    badgeLimit: null,
    hasAlignment: true,
    hasSpacing: true,
    hasCustomColors: true,
    hasPrioritySupport: true,
  },
};

export function getPlan(name: PlanName): Plan {
  return PLANS[name];
}

export function getAllPlans(): Plan[] {
  return Object.values(PLANS);
}

export function getPaidPlans(): Plan[] {
  return Object.values(PLANS).filter((plan) => plan.price > 0);
}

/**
 * Check if a plan has access to a feature
 */
export function planHasFeature(
  planName: PlanName,
  feature: keyof Omit<Plan, "name" | "displayName" | "price" | "features">,
): boolean {
  const plan = PLANS[planName];
  if (feature === "badgeLimit") {
    return plan.badgeLimit === null;
  }
  return plan[feature] as boolean;
}

/**
 * Get the minimum plan required for a feature
 */
export function getMinimumPlanForFeature(
  feature: keyof Omit<Plan, "name" | "displayName" | "price" | "features">,
): PlanName {
  const planOrder: PlanName[] = ["free", "starter", "pro", "enterprise"];
  for (const planName of planOrder) {
    if (planHasFeature(planName, feature)) {
      return planName;
    }
  }
  return "enterprise";
}
