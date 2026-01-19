import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import {
  allBadges,
  type Badge,
  type BadgeSettings,
  type BadgeConfiguration,
} from "../data/badges";
import type { PlanName } from "../data/billing";

const METAFIELD_NAMESPACE = "trust-badge-builder";
const ENABLED_BADGES_KEY = "enabled_badges";
const SETTINGS_KEY = "settings";
const FREE_BADGE_LIMIT = 5;

const DEFAULT_SETTINGS: BadgeSettings = {
  size: "medium",
  alignment: "center",
  spacing: 8,
};

// GET /api/badges - Get current badge configuration
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  try {
    // Query shop metafields (accessible in Liquid templates)
    const response = await admin.graphql(
      `#graphql
        query GetBadgeConfig {
          shop {
            metafields(first: 10, namespace: "${METAFIELD_NAMESPACE}") {
              edges {
                node {
                  key
                  value
                  type
                }
              }
            }
          }
        }
      `,
    );

    const responseJson = await response.json();
    const metafields =
      responseJson.data?.shop?.metafields?.edges || [];

    let enabledBadges: string[] = [];
    let settings: BadgeSettings = { ...DEFAULT_SETTINGS };

    for (const edge of metafields) {
      const { key, value } = edge.node;
      if (key === ENABLED_BADGES_KEY) {
        try {
          enabledBadges = JSON.parse(value);
        } catch {
          enabledBadges = [];
        }
      } else if (key === SETTINGS_KEY) {
        try {
          settings = { ...DEFAULT_SETTINGS, ...JSON.parse(value) };
        } catch {
          settings = { ...DEFAULT_SETTINGS };
        }
      }
    }

    return json<BadgeConfiguration>({
      enabledBadges,
      settings,
    });
  } catch (error) {
    console.error("Error fetching badge config:", error);
    return json<BadgeConfiguration>({
      enabledBadges: [],
      settings: DEFAULT_SETTINGS,
    });
  }
};

// Helper to get current plan from subscription
async function getCurrentPlan(admin: { graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response> }): Promise<PlanName> {
  try {
    const response = await admin.graphql(
      `#graphql
        query GetActiveSubscription {
          appInstallation {
            activeSubscriptions {
              name
              status
            }
          }
        }
      `,
    );

    const responseJson = await response.json();
    const subscriptions =
      responseJson.data?.appInstallation?.activeSubscriptions || [];

    const activeSubscription = subscriptions.find(
      (sub: { status: string }) => sub.status === "ACTIVE",
    );

    if (!activeSubscription) {
      return "free";
    }

    const name = activeSubscription.name.toLowerCase();
    if (name.includes("enterprise")) return "enterprise";
    if (name.includes("pro")) return "pro";
    if (name.includes("starter")) return "starter";
    return "free";
  } catch {
    return "free";
  }
}

// POST /api/badges - Save badge configuration
export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const formData = await request.formData();
    const enabledBadgesRaw = formData.get("enabledBadges") as string;
    const settingsRaw = formData.get("settings") as string;

    let enabledBadges: string[] | null = enabledBadgesRaw
      ? JSON.parse(enabledBadgesRaw)
      : null;
    const settings = settingsRaw ? JSON.parse(settingsRaw) : null;

    // Get current plan and enforce restrictions
    const currentPlan = await getCurrentPlan(admin);
    const planOrder: PlanName[] = ["free", "starter", "pro", "enterprise"];
    const userPlanIndex = planOrder.indexOf(currentPlan);

    if (enabledBadges !== null) {
      // Filter out badges that require a higher plan
      enabledBadges = enabledBadges.filter((badgeId: string) => {
        const badge = allBadges.find((b: Badge) => b.id === badgeId);
        if (!badge) return false;
        const badgePlanIndex = planOrder.indexOf(badge.planRestriction);
        return badgePlanIndex <= userPlanIndex;
      });

      // Enforce badge limit for free users
      if (currentPlan === "free" && enabledBadges.length > FREE_BADGE_LIMIT) {
        enabledBadges = enabledBadges.slice(0, FREE_BADGE_LIMIT);
      }
    }

    // Enforce settings restrictions for free users
    if (settings !== null && currentPlan === "free") {
      // Free users cannot customize alignment or spacing
      settings.alignment = "center";
      settings.spacing = 8;
    }

    // Build metafield inputs
    const metafieldsInput = [];

    if (enabledBadges !== null) {
      metafieldsInput.push({
        namespace: METAFIELD_NAMESPACE,
        key: ENABLED_BADGES_KEY,
        value: JSON.stringify(enabledBadges),
        type: "json",
      });
    }

    if (settings !== null) {
      metafieldsInput.push({
        namespace: METAFIELD_NAMESPACE,
        key: SETTINGS_KEY,
        value: JSON.stringify(settings),
        type: "json",
      });
    }

    if (metafieldsInput.length === 0) {
      return json({ success: false, error: "No data to save" });
    }

    // Get the shop ID to store metafields on the shop (accessible in Liquid)
    const shopResponse = await admin.graphql(
      `#graphql
        query GetShopId {
          shop {
            id
          }
        }
      `,
    );
    const shopJson = await shopResponse.json();
    const shopId = shopJson.data?.shop?.id;

    if (!shopId) {
      return json({ success: false, error: "Could not get shop ID" });
    }

    // Save metafields to the shop (accessible via shop.metafields in Liquid)
    const response = await admin.graphql(
      `#graphql
        mutation SetBadgeConfig($metafields: [MetafieldsSetInput!]!) {
          metafieldsSet(metafields: $metafields) {
            metafields {
              key
              value
            }
            userErrors {
              field
              message
            }
          }
        }
      `,
      {
        variables: {
          metafields: metafieldsInput.map((mf) => ({
            ...mf,
            ownerId: shopId,
          })),
        },
      },
    );

    const responseJson = await response.json();

    if (responseJson.data?.metafieldsSet?.userErrors?.length > 0) {
      return json({
        success: false,
        errors: responseJson.data.metafieldsSet.userErrors,
      });
    }

    return json({
      success: true,
      enabledBadges: enabledBadges || [],
      settings: settings || DEFAULT_SETTINGS,
    });
  } catch (error) {
    console.error("Error saving badge config:", error);
    return json({ success: false, error: "Failed to save configuration" });
  }
};
