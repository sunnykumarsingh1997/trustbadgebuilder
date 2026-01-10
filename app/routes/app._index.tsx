import { useCallback, useEffect, useState } from "react";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useFetcher, useLoaderData } from "@remix-run/react";
import {
  Page,
  Layout,
  Text,
  Card,
  BlockStack,
  InlineStack,
  InlineGrid,
  Checkbox,
  Box,
  Divider,
  Banner,
} from "@shopify/polaris";
import { TitleBar, useAppBridge } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import {
  allBadges,
  badgeCategories,
  getBadgesByCategory,
  type Badge,
} from "../data/badges";
import type { BadgeConfiguration } from "./api.badges";
import type { action as badgesAction } from "./api.badges";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  // Fetch configuration from metafields via GraphQL
  try {
    const response = await admin.graphql(
      `#graphql
        query GetBadgeConfig {
          currentAppInstallation {
            metafields(first: 10, namespace: "trust-badge-builder") {
              edges {
                node {
                  key
                  value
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

    for (const edge of metafields) {
      const { key, value } = edge.node;
      if (key === "enabled_badges") {
        try {
          enabledBadges = JSON.parse(value);
        } catch {
          enabledBadges = [];
        }
      }
    }

    return json({
      badges: allBadges,
      categories: badgeCategories,
      config: { enabledBadges },
    });
  } catch (error) {
    console.error("Error loading config:", error);
    return json({
      badges: allBadges,
      categories: badgeCategories,
      config: { enabledBadges: [] },
    });
  }
};

function BadgeItem({
  badge,
  isEnabled,
  onToggle,
}: {
  badge: Badge;
  isEnabled: boolean;
  onToggle: (id: string, enabled: boolean) => void;
}) {
  const handleChange = useCallback(
    (checked: boolean) => {
      onToggle(badge.id, checked);
    },
    [badge.id, onToggle],
  );

  return (
    <Box
      padding="300"
      borderWidth="025"
      borderColor="border"
      borderRadius="200"
      background={isEnabled ? "bg-surface-success" : "bg-surface"}
    >
      <InlineStack align="space-between" blockAlign="center">
        <InlineStack gap="300" blockAlign="center">
          <Box
            padding="200"
            background="bg-surface-secondary"
            borderRadius="200"
            minWidth="48px"
            minHeight="48px"
          >
            <div
              style={{
                width: 48,
                height: 48,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={badge.iconPath}
                alt={badge.name}
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                }}
                onError={(e) => {
                  // Fallback if image fails to load
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
          </Box>
          <BlockStack gap="100">
            <Text as="span" variant="bodyMd" fontWeight="semibold">
              {badge.name}
            </Text>
            {badge.description && (
              <Text as="span" variant="bodySm" tone="subdued">
                {badge.description}
              </Text>
            )}
            {badge.planRestriction !== "free" && (
              <Text as="span" variant="bodySm" tone="caution">
                {badge.planRestriction.charAt(0).toUpperCase() +
                  badge.planRestriction.slice(1)}{" "}
                plan
              </Text>
            )}
          </BlockStack>
        </InlineStack>
        <Checkbox
          label=""
          labelHidden
          checked={isEnabled}
          onChange={handleChange}
        />
      </InlineStack>
    </Box>
  );
}

function BadgeCategory({
  categoryId,
  categoryName,
  categoryDescription,
  badges,
  enabledBadges,
  onToggle,
}: {
  categoryId: string;
  categoryName: string;
  categoryDescription: string;
  badges: Badge[];
  enabledBadges: string[];
  onToggle: (id: string, enabled: boolean) => void;
}) {
  return (
    <Card>
      <BlockStack gap="400">
        <BlockStack gap="100">
          <Text as="h2" variant="headingMd">
            {categoryName}
          </Text>
          <Text as="p" variant="bodySm" tone="subdued">
            {categoryDescription}
          </Text>
        </BlockStack>
        <Divider />
        <InlineGrid columns={{ xs: 1, sm: 2, lg: 3 }} gap="300">
          {badges.map((badge) => (
            <BadgeItem
              key={badge.id}
              badge={badge}
              isEnabled={enabledBadges.includes(badge.id)}
              onToggle={onToggle}
            />
          ))}
        </InlineGrid>
      </BlockStack>
    </Card>
  );
}

export default function Index() {
  const { badges, categories, config } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof badgesAction>();
  const shopify = useAppBridge();

  const [enabledBadges, setEnabledBadges] = useState<string[]>(
    config.enabledBadges,
  );
  const [hasChanges, setHasChanges] = useState(false);

  const isLoading = fetcher.state !== "idle";

  // Show toast on successful save
  useEffect(() => {
    if (fetcher.data && "success" in fetcher.data && fetcher.data.success) {
      shopify.toast.show("Badge settings saved");
      setHasChanges(false);
    }
  }, [fetcher.data, shopify]);

  const handleToggle = useCallback((badgeId: string, enabled: boolean) => {
    setEnabledBadges((prev) => {
      if (enabled) {
        return [...prev, badgeId];
      } else {
        return prev.filter((id) => id !== badgeId);
      }
    });
    setHasChanges(true);
  }, []);

  const handleSave = useCallback(() => {
    fetcher.submit(
      { enabledBadges: JSON.stringify(enabledBadges) },
      { method: "POST", action: "/api/badges" },
    );
  }, [fetcher, enabledBadges]);

  const enabledCount = enabledBadges.length;
  const totalCount = badges.length;

  return (
    <Page>
      <TitleBar title="Trust Badge Builder">
        <button
          variant="primary"
          onClick={handleSave}
          disabled={!hasChanges || isLoading}
        >
          Save
        </button>
      </TitleBar>
      <BlockStack gap="500">
        <Layout>
          <Layout.Section>
            <BlockStack gap="400">
              <Card>
                <BlockStack gap="200">
                  <Text as="h2" variant="headingMd">
                    Badge Selection
                  </Text>
                  <Text as="p" variant="bodyMd">
                    Select the trust badges you want to display on your store.
                    You have{" "}
                    <Text as="span" fontWeight="bold">
                      {enabledCount} of {totalCount}
                    </Text>{" "}
                    badges enabled.
                  </Text>
                </BlockStack>
              </Card>

              {hasChanges && (
                <Banner tone="warning">
                  <p>You have unsaved changes.</p>
                </Banner>
              )}

              {categories.map((category) => (
                <BadgeCategory
                  key={category.id}
                  categoryId={category.id}
                  categoryName={category.name}
                  categoryDescription={category.description}
                  badges={getBadgesByCategory(category.id)}
                  enabledBadges={enabledBadges}
                  onToggle={handleToggle}
                />
              ))}
            </BlockStack>
          </Layout.Section>

          <Layout.Section variant="oneThird">
            <BlockStack gap="500">
              <Card>
                <BlockStack gap="200">
                  <Text as="h2" variant="headingMd">
                    Quick Stats
                  </Text>
                  <BlockStack gap="100">
                    <InlineStack align="space-between">
                      <Text as="span" variant="bodyMd">
                        Enabled Badges
                      </Text>
                      <Text as="span" variant="bodyMd" fontWeight="bold">
                        {enabledCount}
                      </Text>
                    </InlineStack>
                    <InlineStack align="space-between">
                      <Text as="span" variant="bodyMd">
                        Total Available
                      </Text>
                      <Text as="span" variant="bodyMd" fontWeight="bold">
                        {totalCount}
                      </Text>
                    </InlineStack>
                  </BlockStack>
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="200">
                  <Text as="h2" variant="headingMd">
                    Next Steps
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    After selecting your badges:
                  </Text>
                  <BlockStack gap="100">
                    <Text as="p" variant="bodySm">
                      1. Click Save to save your selection
                    </Text>
                    <Text as="p" variant="bodySm">
                      2. Go to Settings to customize size and alignment
                    </Text>
                    <Text as="p" variant="bodySm">
                      3. Follow the Instructions to add badges to your theme
                    </Text>
                  </BlockStack>
                </BlockStack>
              </Card>
            </BlockStack>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
