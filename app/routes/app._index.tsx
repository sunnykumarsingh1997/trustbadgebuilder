import { useCallback, useEffect, useState } from "react";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useFetcher, useLoaderData, useNavigate } from "@remix-run/react";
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
  Badge as PolarisBadge,
  Button,
} from "@shopify/polaris";
import { TitleBar, useAppBridge } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import {
  allBadges,
  badgeCategories,
  getBadgesByCategory,
  type Badge,
} from "../data/badges";
import type { action as badgesAction } from "./api.badges";
import type { PlanName } from "../data/billing";

const FREE_BADGE_LIMIT = 5;

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  // Fetch configuration from shop metafields and subscription via GraphQL
  try {
    const response = await admin.graphql(
      `#graphql
        query GetBadgeConfigAndPlan {
          shop {
            metafields(first: 10, namespace: "trust-badge-builder") {
              edges {
                node {
                  key
                  value
                }
              }
            }
          }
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
    const metafields =
      responseJson.data?.shop?.metafields?.edges || [];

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

    // Determine current plan from active subscription
    const subscriptions =
      responseJson.data?.appInstallation?.activeSubscriptions || [];
    const activeSubscription = subscriptions.find(
      (sub: { status: string }) => sub.status === "ACTIVE",
    );

    let currentPlan: PlanName = "free";
    if (activeSubscription) {
      const name = activeSubscription.name.toLowerCase();
      if (name.includes("enterprise")) {
        currentPlan = "enterprise";
      } else if (name.includes("pro")) {
        currentPlan = "pro";
      } else if (name.includes("starter")) {
        currentPlan = "starter";
      }
    }

    return json({
      badges: allBadges,
      categories: badgeCategories,
      config: { enabledBadges },
      currentPlan,
    });
  } catch (error) {
    console.error("Error loading config:", error);
    return json({
      badges: allBadges,
      categories: badgeCategories,
      config: { enabledBadges: [] },
      currentPlan: "free" as PlanName,
    });
  }
};

function BadgeItem({
  badge,
  isEnabled,
  onToggle,
  isDisabled,
  disabledReason,
}: {
  badge: Badge;
  isEnabled: boolean;
  onToggle: (id: string, enabled: boolean) => void;
  isDisabled?: boolean;
  disabledReason?: string;
}) {
  const handleChange = useCallback(
    (checked: boolean) => {
      if (!isDisabled) {
        onToggle(badge.id, checked);
      }
    },
    [badge.id, onToggle, isDisabled],
  );

  return (
    <Box
      padding="300"
      borderWidth="025"
      borderColor="border"
      borderRadius="200"
      background={isEnabled ? "bg-surface-success" : isDisabled ? "bg-surface-secondary" : "bg-surface"}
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
                opacity: isDisabled ? 0.5 : 1,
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
            {disabledReason && (
              <Text as="span" variant="bodySm" tone="caution">
                {disabledReason}
              </Text>
            )}
          </BlockStack>
        </InlineStack>
        <Checkbox
          label=""
          labelHidden
          checked={isEnabled}
          onChange={handleChange}
          disabled={isDisabled}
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
  isBadgeDisabled,
  getBadgeDisabledReason,
}: {
  categoryId: string;
  categoryName: string;
  categoryDescription: string;
  badges: Badge[];
  enabledBadges: string[];
  onToggle: (id: string, enabled: boolean) => void;
  isBadgeDisabled: (badgeId: string) => boolean;
  getBadgeDisabledReason: (badgeId: string) => string | undefined;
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
              isDisabled={isBadgeDisabled(badge.id)}
              disabledReason={getBadgeDisabledReason(badge.id)}
            />
          ))}
        </InlineGrid>
      </BlockStack>
    </Card>
  );
}

export default function Index() {
  const { badges, categories, config, currentPlan } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof badgesAction>();
  const shopify = useAppBridge();
  const navigate = useNavigate();

  const [enabledBadges, setEnabledBadges] = useState<string[]>(
    config.enabledBadges,
  );
  const [hasChanges, setHasChanges] = useState(false);

  const isLoading = fetcher.state !== "idle";
  const isFreeUser = currentPlan === "free";
  const badgeLimit = isFreeUser ? FREE_BADGE_LIMIT : null;

  // Show toast on successful save
  useEffect(() => {
    if (fetcher.data && "success" in fetcher.data && fetcher.data.success) {
      shopify.toast.show("Badge settings saved");
      setHasChanges(false);
    }
  }, [fetcher.data, shopify]);

  // Check if a badge is disabled based on plan restrictions
  const isBadgeDisabled = useCallback(
    (badgeId: string): boolean => {
      const badge = badges.find((b: Badge) => b.id === badgeId);
      if (!badge) return false;

      // If already enabled, never disable it
      if (enabledBadges.includes(badgeId)) return false;

      // Check plan restriction
      const planOrder = ["free", "starter", "pro", "enterprise"];
      const badgePlanIndex = planOrder.indexOf(badge.planRestriction);
      const userPlanIndex = planOrder.indexOf(currentPlan);
      if (badgePlanIndex > userPlanIndex) {
        return true;
      }

      // Check badge limit for free users
      if (isFreeUser && enabledBadges.length >= FREE_BADGE_LIMIT) {
        return true;
      }

      return false;
    },
    [badges, enabledBadges, currentPlan, isFreeUser],
  );

  // Get the reason why a badge is disabled
  const getBadgeDisabledReason = useCallback(
    (badgeId: string): string | undefined => {
      const badge = badges.find((b: Badge) => b.id === badgeId);
      if (!badge) return undefined;

      // If already enabled, no reason
      if (enabledBadges.includes(badgeId)) return undefined;

      // Check plan restriction
      const planOrder = ["free", "starter", "pro", "enterprise"];
      const badgePlanIndex = planOrder.indexOf(badge.planRestriction);
      const userPlanIndex = planOrder.indexOf(currentPlan);
      if (badgePlanIndex > userPlanIndex) {
        return `Requires ${badge.planRestriction.charAt(0).toUpperCase() + badge.planRestriction.slice(1)} plan`;
      }

      // Check badge limit for free users
      if (isFreeUser && enabledBadges.length >= FREE_BADGE_LIMIT) {
        return `Free plan limited to ${FREE_BADGE_LIMIT} badges`;
      }

      return undefined;
    },
    [badges, enabledBadges, currentPlan, isFreeUser],
  );

  const handleToggle = useCallback(
    (badgeId: string, enabled: boolean) => {
      // Check if trying to enable but disabled
      if (enabled && isBadgeDisabled(badgeId)) {
        const reason = getBadgeDisabledReason(badgeId);
        shopify.toast.show(reason || "Cannot enable this badge", { isError: true });
        return;
      }

      setEnabledBadges((prev) => {
        if (enabled) {
          return [...prev, badgeId];
        } else {
          return prev.filter((id) => id !== badgeId);
        }
      });
      setHasChanges(true);
    },
    [isBadgeDisabled, getBadgeDisabledReason, shopify],
  );

  const handleSave = useCallback(() => {
    fetcher.submit(
      { enabledBadges: JSON.stringify(enabledBadges) },
      { method: "POST", action: "/api/badges" },
    );
  }, [fetcher, enabledBadges]);

  const handleUpgrade = useCallback(() => {
    navigate("/app/billing");
  }, [navigate]);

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
                  <InlineStack align="space-between">
                    <Text as="h2" variant="headingMd">
                      Badge Selection
                    </Text>
                    <InlineStack gap="200">
                      <PolarisBadge tone={isFreeUser ? "info" : "success"}>
                        {`${currentPlan.charAt(0).toUpperCase()}${currentPlan.slice(1)} Plan`}
                      </PolarisBadge>
                      <Button
                        variant="primary"
                        onClick={handleSave}
                        disabled={!hasChanges || isLoading}
                        loading={isLoading}
                      >
                        Save
                      </Button>
                    </InlineStack>
                  </InlineStack>
                  <Text as="p" variant="bodyMd">
                    Select the trust badges you want to display on your store.
                    You have{" "}
                    <Text as="span" fontWeight="bold">
                      {enabledCount}{badgeLimit ? ` of ${badgeLimit}` : ""}
                    </Text>{" "}
                    badges enabled.
                    {badgeLimit && enabledCount >= badgeLimit && (
                      <Text as="span" tone="caution">
                        {" "}(Limit reached)
                      </Text>
                    )}
                  </Text>
                </BlockStack>
              </Card>

              {isFreeUser && enabledCount >= FREE_BADGE_LIMIT && (
                <Banner
                  title="Badge limit reached"
                  tone="warning"
                  action={{ content: "View Plans", onAction: handleUpgrade }}
                >
                  <p>
                    Free plan is limited to {FREE_BADGE_LIMIT} badges. Upgrade to
                    Starter ($1.99/month) for unlimited badges.
                  </p>
                </Banner>
              )}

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
                  isBadgeDisabled={isBadgeDisabled}
                  getBadgeDisabledReason={getBadgeDisabledReason}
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
                        Current Plan
                      </Text>
                      <PolarisBadge tone={isFreeUser ? "info" : "success"}>
                        {`${currentPlan.charAt(0).toUpperCase()}${currentPlan.slice(1)}`}
                      </PolarisBadge>
                    </InlineStack>
                    <InlineStack align="space-between">
                      <Text as="span" variant="bodyMd">
                        Enabled Badges
                      </Text>
                      <Text as="span" variant="bodyMd" fontWeight="bold">
                        {enabledCount}{badgeLimit ? ` / ${badgeLimit}` : ""}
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
                  {isFreeUser && (
                    <Box paddingBlockStart="200">
                      <Button onClick={handleUpgrade} fullWidth>
                        Upgrade Plan
                      </Button>
                    </Box>
                  )}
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
