import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import { PLANS, type PlanName } from "../data/billing";

/**
 * GET /api/plan
 * Returns the current subscription plan for the shop
 */
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  try {
    const response = await admin.graphql(
      `#graphql
        query GetActiveSubscription {
          appInstallation {
            activeSubscriptions {
              id
              name
              status
              lineItems {
                plan {
                  pricingDetails {
                    ... on AppRecurringPricing {
                      price {
                        amount
                        currencyCode
                      }
                      interval
                    }
                  }
                }
              }
            }
          }
        }
      `,
    );

    const responseJson = await response.json();
    const subscriptions =
      responseJson.data?.appInstallation?.activeSubscriptions || [];

    // Find active subscription
    const activeSubscription = subscriptions.find(
      (sub: { status: string }) => sub.status === "ACTIVE",
    );

    if (!activeSubscription) {
      return json({
        plan: "free" as PlanName,
        subscription: null,
        planDetails: PLANS.free,
      });
    }

    // Determine plan from subscription name
    const subscriptionName = activeSubscription.name.toLowerCase();
    let planName: PlanName = "free";

    if (subscriptionName.includes("enterprise")) {
      planName = "enterprise";
    } else if (subscriptionName.includes("pro")) {
      planName = "pro";
    } else if (subscriptionName.includes("starter")) {
      planName = "starter";
    }

    return json({
      plan: planName,
      subscription: {
        id: activeSubscription.id,
        name: activeSubscription.name,
        status: activeSubscription.status,
      },
      planDetails: PLANS[planName],
    });
  } catch (error) {
    console.error("Error fetching subscription:", error);
    return json({
      plan: "free" as PlanName,
      subscription: null,
      planDetails: PLANS.free,
    });
  }
};

/**
 * POST /api/plan
 * Creates a subscription charge and returns the confirmation URL
 */
export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const planName = formData.get("plan") as PlanName;

  if (!planName || !PLANS[planName]) {
    return json({ error: "Invalid plan" }, { status: 400 });
  }

  const plan = PLANS[planName];

  if (plan.price === 0) {
    return json({ error: "Cannot subscribe to free plan" }, { status: 400 });
  }

  try {
    // Create the subscription using Shopify Billing API
    const response = await admin.graphql(
      `#graphql
        mutation CreateSubscription($name: String!, $lineItems: [AppSubscriptionLineItemInput!]!, $returnUrl: URL!, $test: Boolean) {
          appSubscriptionCreate(
            name: $name
            returnUrl: $returnUrl
            lineItems: $lineItems
            test: $test
          ) {
            appSubscription {
              id
              status
            }
            confirmationUrl
            userErrors {
              field
              message
            }
          }
        }
      `,
      {
        variables: {
          name: `Trust Badge Builder - ${plan.displayName}`,
          returnUrl: `${process.env.SHOPIFY_APP_URL || "https://localhost"}/app?subscription=success`,
          test: process.env.NODE_ENV !== "production",
          lineItems: [
            {
              plan: {
                appRecurringPricingDetails: {
                  price: {
                    amount: plan.price,
                    currencyCode: "USD",
                  },
                  interval: "EVERY_30_DAYS",
                },
              },
            },
          ],
        },
      },
    );

    const responseJson = await response.json();
    const result = responseJson.data?.appSubscriptionCreate;

    if (result?.userErrors?.length > 0) {
      console.error("Subscription errors:", result.userErrors);
      return json(
        { error: result.userErrors[0].message },
        { status: 400 },
      );
    }

    if (!result?.confirmationUrl) {
      return json(
        { error: "Failed to create subscription" },
        { status: 500 },
      );
    }

    return json({
      success: true,
      confirmationUrl: result.confirmationUrl,
      subscriptionId: result.appSubscription?.id,
    });
  } catch (error) {
    console.error("Error creating subscription:", error);
    return json(
      { error: "Failed to create subscription" },
      { status: 500 },
    );
  }
};
