import { useEffect, useState } from "react";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData, useFetcher } from "@remix-run/react";
import {
  Page,
  Layout,
  Card,
  Text,
  BlockStack,
  InlineStack,
  Button,
  Badge,
  List,
  Banner,
  Box,
  Divider,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import { PLANS, type PlanName } from "../data/billing";
import type { action as planAction } from "./api.plan";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  // Get current subscription
  try {
    const response = await admin.graphql(
      `#graphql
        query GetActiveSubscription {
          appInstallation {
            activeSubscriptions {
              id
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

    return json({ currentPlan });
  } catch (error) {
    console.error("Error fetching subscription:", error);
    return json({ currentPlan: "free" as PlanName });
  }
};

export default function BillingPage() {
  const { currentPlan } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof planAction>();
  const [selectedPlan, setSelectedPlan] = useState<PlanName | null>(null);

  const isLoading = fetcher.state !== "idle";

  // Handle subscription redirect
  useEffect(() => {
    if (fetcher.data && "confirmationUrl" in fetcher.data && fetcher.data.confirmationUrl) {
      // Redirect to Shopify's billing confirmation page
      window.top!.location.href = fetcher.data.confirmationUrl;
    }
  }, [fetcher.data]);

  const handleUpgrade = (planName: PlanName) => {
    setSelectedPlan(planName);
    fetcher.submit(
      { plan: planName },
      { method: "POST", action: "/api/plan" },
    );
  };

  const planOrder: PlanName[] = ["free", "starter", "pro", "enterprise"];
  const currentPlanIndex = planOrder.indexOf(currentPlan);

  return (
    <Page
      title="Billing & Plans"
      backAction={{ content: "Dashboard", url: "/app" }}
    >
      <Layout>
        {fetcher.data && "error" in fetcher.data && (
          <Layout.Section>
            <Banner tone="critical">
              <p>{fetcher.data.error}</p>
            </Banner>
          </Layout.Section>
        )}

        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text variant="headingMd" as="h2">
                Current Plan
              </Text>
              <InlineStack gap="200" align="start">
                <Text variant="headingLg" as="p">
                  {PLANS[currentPlan].displayName}
                </Text>
                {currentPlan === "free" ? (
                  <Badge>Free</Badge>
                ) : (
                  <Badge tone="success">Active</Badge>
                )}
              </InlineStack>
              <Text as="p" tone="subdued">
                {currentPlan === "free"
                  ? "Upgrade to unlock more features and badges."
                  : `You have access to all ${PLANS[currentPlan].displayName} plan features.`}
              </Text>
            </BlockStack>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Text variant="headingMd" as="h2">
            Available Plans
          </Text>
        </Layout.Section>

        <Layout.Section>
          <InlineStack gap="400" align="start" wrap={true}>
            {planOrder.map((planName, index) => {
              const plan = PLANS[planName];
              const isCurrent = planName === currentPlan;
              const isDowngrade = index < currentPlanIndex;
              const isUpgrade = index > currentPlanIndex;

              return (
                <Box key={planName} minWidth="240px" maxWidth="280px">
                  <Card>
                    <BlockStack gap="400">
                      <InlineStack align="space-between">
                        <Text variant="headingMd" as="h3">
                          {plan.displayName}
                        </Text>
                        {isCurrent && <Badge tone="info">Current</Badge>}
                      </InlineStack>

                      <BlockStack gap="100">
                        <InlineStack align="start" gap="100">
                          <Text variant="heading2xl" as="p">
                            ${plan.price.toFixed(2)}
                          </Text>
                          {plan.price > 0 && (
                            <Text as="span" tone="subdued">
                              /month
                            </Text>
                          )}
                        </InlineStack>
                      </BlockStack>

                      <Divider />

                      <List>
                        {plan.features.map((feature, i) => (
                          <List.Item key={i}>{feature}</List.Item>
                        ))}
                      </List>

                      <Box paddingBlockStart="200">
                        {isCurrent ? (
                          <Button disabled fullWidth>
                            Current Plan
                          </Button>
                        ) : isDowngrade ? (
                          <Button disabled fullWidth>
                            Downgrade
                          </Button>
                        ) : isUpgrade ? (
                          <Button
                            variant="primary"
                            fullWidth
                            loading={isLoading && selectedPlan === planName}
                            onClick={() => handleUpgrade(planName)}
                          >
                            Upgrade to {plan.displayName}
                          </Button>
                        ) : null}
                      </Box>
                    </BlockStack>
                  </Card>
                </Box>
              );
            })}
          </InlineStack>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <BlockStack gap="200">
              <Text variant="headingMd" as="h2">
                Frequently Asked Questions
              </Text>
              <BlockStack gap="400">
                <BlockStack gap="100">
                  <Text variant="headingSm" as="h3">
                    Can I cancel anytime?
                  </Text>
                  <Text as="p" tone="subdued">
                    Yes, you can cancel your subscription at any time from your
                    Shopify admin. You'll continue to have access until the end
                    of your billing period.
                  </Text>
                </BlockStack>
                <BlockStack gap="100">
                  <Text variant="headingSm" as="h3">
                    What happens if I downgrade?
                  </Text>
                  <Text as="p" tone="subdued">
                    If you downgrade, you'll keep access to premium features
                    until the end of your current billing period. After that,
                    your settings will be preserved but premium features will
                    be disabled.
                  </Text>
                </BlockStack>
                <BlockStack gap="100">
                  <Text variant="headingSm" as="h3">
                    Is there a free trial?
                  </Text>
                  <Text as="p" tone="subdued">
                    The free plan gives you access to basic features forever.
                    Upgrade anytime to unlock additional badges and
                    customization options.
                  </Text>
                </BlockStack>
              </BlockStack>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
