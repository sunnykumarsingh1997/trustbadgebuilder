import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import {
  Page,
  Layout,
  Text,
  Card,
  BlockStack,
  InlineStack,
  Box,
  Button,
  Divider,
  List,
  Icon,
} from "@shopify/polaris";
import {
  CheckCircleIcon,
  ChevronRightIcon,
} from "@shopify/polaris-icons";
import { TitleBar, useAppBridge } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);

  return json({
    shopDomain: session.shop,
  });
};

interface StepProps {
  number: number;
  title: string;
  description: string;
  children?: React.ReactNode;
}

function Step({ number, title, description, children }: StepProps) {
  return (
    <Box
      padding="400"
      borderWidth="025"
      borderColor="border"
      borderRadius="200"
    >
      <BlockStack gap="300">
        <InlineStack gap="300" blockAlign="center">
          <Box
            padding="200"
            background="bg-fill-info"
            borderRadius="full"
            minWidth="32px"
            minHeight="32px"
          >
            <div
              style={{
                width: 32,
                height: 32,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: "bold",
              }}
            >
              {number}
            </div>
          </Box>
          <BlockStack gap="100">
            <Text as="h3" variant="headingMd">
              {title}
            </Text>
            <Text as="p" variant="bodySm" tone="subdued">
              {description}
            </Text>
          </BlockStack>
        </InlineStack>
        {children && (
          <>
            <Divider />
            {children}
          </>
        )}
      </BlockStack>
    </Box>
  );
}

export default function Instructions() {
  const { shopDomain } = useLoaderData<typeof loader>();
  const shopify = useAppBridge();

  const handleOpenThemeEditor = () => {
    // Open theme editor in a new tab using App Bridge navigation
    const themeEditorUrl = `https://${shopDomain}/admin/themes/current/editor`;
    window.open(themeEditorUrl, "_blank");
  };

  return (
    <Page>
      <TitleBar title="Instructions" />
      <BlockStack gap="500">
        <Layout>
          <Layout.Section>
            <BlockStack gap="400">
              <Card>
                <BlockStack gap="300">
                  <Text as="h2" variant="headingLg">
                    How to Add Trust Badges to Your Store
                  </Text>
                  <Text as="p" variant="bodyMd">
                    Follow these simple steps to display trust badges on your
                    storefront. The process takes just a few minutes!
                  </Text>
                </BlockStack>
              </Card>

              <Step
                number={1}
                title="Configure Your Badges"
                description="Select which badges you want to display"
              >
                <BlockStack gap="200">
                  <List>
                    <List.Item>
                      Go to the <strong>Badges</strong> tab in this app
                    </List.Item>
                    <List.Item>
                      Toggle on the badges you want to show (payment icons,
                      trust seals, guarantees)
                    </List.Item>
                    <List.Item>
                      Click <strong>Save</strong> to save your selection
                    </List.Item>
                  </List>
                </BlockStack>
              </Step>

              <Step
                number={2}
                title="Customize Appearance (Optional)"
                description="Adjust size, alignment, and spacing"
              >
                <BlockStack gap="200">
                  <List>
                    <List.Item>
                      Go to the <strong>Settings</strong> tab
                    </List.Item>
                    <List.Item>
                      Choose your preferred badge size (Small, Medium, or
                      Large)
                    </List.Item>
                    <List.Item>
                      Adjust alignment and spacing (Starter plan and above)
                    </List.Item>
                    <List.Item>
                      Click <strong>Save</strong> to apply your settings
                    </List.Item>
                  </List>
                </BlockStack>
              </Step>

              <Step
                number={3}
                title="Open the Theme Editor"
                description="Access your theme's customization options"
              >
                <BlockStack gap="300">
                  <Text as="p" variant="bodyMd">
                    Click the button below to open your theme editor:
                  </Text>
                  <Button onClick={handleOpenThemeEditor} icon={ChevronRightIcon}>
                    Open Theme Editor
                  </Button>
                </BlockStack>
              </Step>

              <Step
                number={4}
                title="Add the Trust Badges Block"
                description="Place the badge block where you want it"
              >
                <BlockStack gap="200">
                  <List>
                    <List.Item>
                      In the theme editor, navigate to the page where you want
                      badges (e.g., Product page, Cart page)
                    </List.Item>
                    <List.Item>
                      Click <strong>Add section</strong> or{" "}
                      <strong>Add block</strong>
                    </List.Item>
                    <List.Item>
                      Look for <strong>Trust Badge Builder</strong> under
                      &quot;Apps&quot;
                    </List.Item>
                    <List.Item>Click to add the badge block</List.Item>
                    <List.Item>
                      Drag to reposition if needed
                    </List.Item>
                  </List>
                </BlockStack>
              </Step>

              <Step
                number={5}
                title="Save and Publish"
                description="Make your changes live"
              >
                <BlockStack gap="200">
                  <List>
                    <List.Item>
                      Preview your changes in the theme editor
                    </List.Item>
                    <List.Item>
                      Click <strong>Save</strong> in the top right corner
                    </List.Item>
                    <List.Item>
                      Your trust badges are now live on your store!
                    </List.Item>
                  </List>
                  <InlineStack gap="200" blockAlign="center">
                    <Icon source={CheckCircleIcon} tone="success" />
                    <Text as="span" variant="bodyMd" tone="success">
                      That&apos;s it! Your badges are now displayed on your
                      store.
                    </Text>
                  </InlineStack>
                </BlockStack>
              </Step>
            </BlockStack>
          </Layout.Section>

          <Layout.Section variant="oneThird">
            <BlockStack gap="500">
              <Card>
                <BlockStack gap="200">
                  <Text as="h2" variant="headingMd">
                    Quick Actions
                  </Text>
                  <BlockStack gap="200">
                    <Button url="/app" fullWidth>
                      Configure Badges
                    </Button>
                    <Button url="/app/settings" fullWidth>
                      Customize Settings
                    </Button>
                    <Button onClick={handleOpenThemeEditor} fullWidth>
                      Open Theme Editor
                    </Button>
                  </BlockStack>
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="200">
                  <Text as="h2" variant="headingMd">
                    Recommended Placements
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    For maximum impact, add trust badges to these locations:
                  </Text>
                  <List>
                    <List.Item>
                      <strong>Product page</strong> - Below the Add to Cart
                      button
                    </List.Item>
                    <List.Item>
                      <strong>Cart page</strong> - Near the checkout button
                    </List.Item>
                    <List.Item>
                      <strong>Footer</strong> - Visible on all pages
                    </List.Item>
                  </List>
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="200">
                  <Text as="h2" variant="headingMd">
                    Need Help?
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Having trouble? Here are some resources:
                  </Text>
                  <List>
                    <List.Item>
                      Make sure you&apos;ve saved your badge selection first
                    </List.Item>
                    <List.Item>
                      The app block appears under &quot;Apps&quot; in theme
                      editor
                    </List.Item>
                    <List.Item>
                      Contact support if you need assistance
                    </List.Item>
                  </List>
                </BlockStack>
              </Card>
            </BlockStack>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
