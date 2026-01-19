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
  Select,
  RangeSlider,
  Banner,
  Box,
  Badge,
  Button,
} from "@shopify/polaris";
import { TitleBar, useAppBridge } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import type { BadgeSettings } from "../data/badges";
import type { action as badgesAction } from "./api.badges";

const DEFAULT_SETTINGS: BadgeSettings = {
  size: "medium",
  alignment: "center",
  spacing: 8,
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  // Fetch current settings and plan from shop metafields
  try {
    const response = await admin.graphql(
      `#graphql
        query GetSettingsAndPlan {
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

    let settings: BadgeSettings = { ...DEFAULT_SETTINGS };

    for (const edge of metafields) {
      const { key, value } = edge.node;
      if (key === "settings") {
        try {
          settings = { ...DEFAULT_SETTINGS, ...JSON.parse(value) };
        } catch {
          settings = { ...DEFAULT_SETTINGS };
        }
      }
    }

    // Determine current plan from active subscription
    const subscriptions =
      responseJson.data?.appInstallation?.activeSubscriptions || [];
    const activeSubscription = subscriptions.find(
      (sub: { status: string }) => sub.status === "ACTIVE",
    );

    let currentPlan = "free";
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
      settings,
      currentPlan,
    });
  } catch (error) {
    console.error("Error loading settings:", error);
    return json({
      settings: DEFAULT_SETTINGS,
      currentPlan: "free",
    });
  }
};

export default function Settings() {
  const { settings: initialSettings, currentPlan } =
    useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof badgesAction>();
  const shopify = useAppBridge();
  const navigate = useNavigate();

  const [settings, setSettings] = useState<BadgeSettings>(initialSettings);
  const [hasChanges, setHasChanges] = useState(false);

  const isLoading = fetcher.state !== "idle";
  const isFreeUser = currentPlan === "free";

  const handleUpgrade = useCallback(() => {
    navigate("/app/billing");
  }, [navigate]);

  // Show toast on successful save
  useEffect(() => {
    if (fetcher.data && "success" in fetcher.data && fetcher.data.success) {
      shopify.toast.show("Settings saved");
      setHasChanges(false);
    }
  }, [fetcher.data, shopify]);

  const handleSizeChange = useCallback((value: string) => {
    setSettings((prev) => ({
      ...prev,
      size: value as BadgeSettings["size"],
    }));
    setHasChanges(true);
  }, []);

  const handleAlignmentChange = useCallback(
    (value: string) => {
      if (isFreeUser) {
        shopify.toast.show("Upgrade to Starter plan for alignment options", {
          isError: true,
        });
        return;
      }
      setSettings((prev) => ({
        ...prev,
        alignment: value as BadgeSettings["alignment"],
      }));
      setHasChanges(true);
    },
    [isFreeUser, shopify],
  );

  const handleSpacingChange = useCallback(
    (value: number) => {
      if (isFreeUser) {
        shopify.toast.show("Upgrade to Starter plan for spacing options", {
          isError: true,
        });
        return;
      }
      setSettings((prev) => ({
        ...prev,
        spacing: value,
      }));
      setHasChanges(true);
    },
    [isFreeUser, shopify],
  );

  const handleSave = useCallback(() => {
    fetcher.submit(
      { settings: JSON.stringify(settings) },
      { method: "POST", action: "/api/badges" },
    );
  }, [fetcher, settings]);

  const sizeOptions = [
    { label: "Small (32px)", value: "small" },
    { label: "Medium (48px)", value: "medium" },
    { label: "Large (64px)", value: "large" },
  ];

  const alignmentOptions = [
    { label: "Left", value: "left" },
    { label: "Center", value: "center" },
    { label: "Right", value: "right" },
  ];

  return (
    <Page>
      <TitleBar title="Settings">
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
              {hasChanges && (
                <Banner tone="warning">
                  <InlineStack align="space-between" blockAlign="center">
                    <p>You have unsaved changes.</p>
                    <Button
                      variant="primary"
                      onClick={handleSave}
                      disabled={isLoading}
                      loading={isLoading}
                    >
                      Save
                    </Button>
                  </InlineStack>
                </Banner>
              )}

              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    Badge Size
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Choose the size for your trust badges on the storefront.
                  </Text>
                  <Select
                    label="Size"
                    labelHidden
                    options={sizeOptions}
                    value={settings.size}
                    onChange={handleSizeChange}
                  />
                  <Box
                    padding="400"
                    background="bg-surface-secondary"
                    borderRadius="200"
                  >
                    <InlineStack align="center" gap="200">
                      <div
                        style={{
                          width:
                            settings.size === "small"
                              ? 32
                              : settings.size === "medium"
                                ? 48
                                : 64,
                          height:
                            settings.size === "small"
                              ? 32
                              : settings.size === "medium"
                                ? 48
                                : 64,
                          backgroundColor: "#e5e7eb",
                          borderRadius: 8,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Text as="span" variant="bodySm" tone="subdued">
                          {settings.size === "small"
                            ? "32"
                            : settings.size === "medium"
                              ? "48"
                              : "64"}
                        </Text>
                      </div>
                      <Text as="span" variant="bodySm">
                        Preview size
                      </Text>
                    </InlineStack>
                  </Box>
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="400">
                  <InlineStack align="space-between">
                    <Text as="h2" variant="headingMd">
                      Alignment
                    </Text>
                    {isFreeUser && <Badge tone="warning">Starter Plan</Badge>}
                  </InlineStack>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Choose how badges are aligned in the badge block.
                  </Text>
                  <Select
                    label="Alignment"
                    labelHidden
                    options={alignmentOptions}
                    value={settings.alignment}
                    onChange={handleAlignmentChange}
                    disabled={isFreeUser}
                  />
                  {isFreeUser && (
                    <Banner tone="info">
                      <p>
                        Upgrade to the Starter plan to customize badge
                        alignment.
                      </p>
                    </Banner>
                  )}
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="400">
                  <InlineStack align="space-between">
                    <Text as="h2" variant="headingMd">
                      Spacing
                    </Text>
                    {isFreeUser && <Badge tone="warning">Starter Plan</Badge>}
                  </InlineStack>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Adjust the spacing between badges (in pixels).
                  </Text>
                  <RangeSlider
                    label="Spacing"
                    labelHidden
                    value={settings.spacing}
                    min={0}
                    max={32}
                    step={4}
                    onChange={handleSpacingChange}
                    output
                    disabled={isFreeUser}
                    suffix={
                      <Text as="span" variant="bodySm">
                        {settings.spacing}px
                      </Text>
                    }
                  />
                  {isFreeUser && (
                    <Banner tone="info">
                      <p>
                        Upgrade to the Starter plan to customize badge spacing.
                      </p>
                    </Banner>
                  )}
                </BlockStack>
              </Card>
            </BlockStack>
          </Layout.Section>

          <Layout.Section variant="oneThird">
            <BlockStack gap="500">
              <Card>
                <BlockStack gap="200">
                  <Text as="h2" variant="headingMd">
                    Current Plan
                  </Text>
                  <InlineStack gap="200">
                    <Badge
                      tone={currentPlan === "free" ? "info" : "success"}
                    >
                      {currentPlan.charAt(0).toUpperCase() +
                        currentPlan.slice(1)}
                    </Badge>
                  </InlineStack>
                  {isFreeUser && (
                    <BlockStack gap="300">
                      <Text as="p" variant="bodySm" tone="subdued">
                        Upgrade to unlock all customization options.
                      </Text>
                      <Text as="p" variant="bodySm">
                        Starter: $1.99/month
                      </Text>
                      <Button onClick={handleUpgrade} variant="primary">
                        View Plans
                      </Button>
                    </BlockStack>
                  )}
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="200">
                  <Text as="h2" variant="headingMd">
                    Settings Summary
                  </Text>
                  <BlockStack gap="100">
                    <InlineStack align="space-between">
                      <Text as="span" variant="bodyMd">
                        Size
                      </Text>
                      <Text as="span" variant="bodyMd" fontWeight="bold">
                        {settings.size.charAt(0).toUpperCase() +
                          settings.size.slice(1)}
                      </Text>
                    </InlineStack>
                    <InlineStack align="space-between">
                      <Text as="span" variant="bodyMd">
                        Alignment
                      </Text>
                      <Text as="span" variant="bodyMd" fontWeight="bold">
                        {settings.alignment.charAt(0).toUpperCase() +
                          settings.alignment.slice(1)}
                      </Text>
                    </InlineStack>
                    <InlineStack align="space-between">
                      <Text as="span" variant="bodyMd">
                        Spacing
                      </Text>
                      <Text as="span" variant="bodyMd" fontWeight="bold">
                        {settings.spacing}px
                      </Text>
                    </InlineStack>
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
