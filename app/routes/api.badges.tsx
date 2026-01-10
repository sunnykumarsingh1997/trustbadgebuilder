import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";

const METAFIELD_NAMESPACE = "trust-badge-builder";
const ENABLED_BADGES_KEY = "enabled_badges";
const SETTINGS_KEY = "settings";

export interface BadgeSettings {
  size: "small" | "medium" | "large";
  alignment: "left" | "center" | "right";
  spacing: number;
}

export interface BadgeConfiguration {
  enabledBadges: string[];
  settings: BadgeSettings;
}

const DEFAULT_SETTINGS: BadgeSettings = {
  size: "medium",
  alignment: "center",
  spacing: 8,
};

// GET /api/badges - Get current badge configuration
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  try {
    // Query app-owned metafields
    const response = await admin.graphql(
      `#graphql
        query GetBadgeConfig {
          currentAppInstallation {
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
      responseJson.data?.currentAppInstallation?.metafields?.edges || [];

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

    const enabledBadges = enabledBadgesRaw
      ? JSON.parse(enabledBadgesRaw)
      : null;
    const settings = settingsRaw ? JSON.parse(settingsRaw) : null;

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

    // Save to app-owned metafields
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
            ownerId: "gid://shopify/CurrentAppInstallation/1",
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
