import type { ActionFunctionArgs } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import db from "../db.server";

const METAFIELD_NAMESPACE = "trust-badge-builder";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, session, topic, admin } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  // Webhook requests can trigger multiple times and after an app has already been uninstalled.
  // If this webhook already ran, the session may have been deleted previously.
  if (session) {
    // Try to delete app-owned metafields before losing access
    try {
      // First, get the metafield IDs
      const response = await admin.graphql(
        `#graphql
          query GetAppMetafields {
            currentAppInstallation {
              metafields(first: 100, namespace: "${METAFIELD_NAMESPACE}") {
                edges {
                  node {
                    id
                  }
                }
              }
            }
          }
        `,
      );

      const responseJson = await response.json();
      const metafieldEdges =
        responseJson.data?.currentAppInstallation?.metafields?.edges || [];

      // Delete each metafield
      for (const edge of metafieldEdges) {
        const metafieldId = edge.node.id;
        await admin.graphql(
          `#graphql
            mutation DeleteMetafield($input: MetafieldDeleteInput!) {
              metafieldDelete(input: $input) {
                deletedId
                userErrors {
                  field
                  message
                }
              }
            }
          `,
          {
            variables: {
              input: { id: metafieldId },
            },
          },
        );
      }

      console.log(
        `Deleted ${metafieldEdges.length} metafields for ${shop}`,
      );
    } catch (error) {
      // Metafield deletion may fail if access is already revoked
      console.log(`Could not delete metafields for ${shop}:`, error);
    }

    // Delete session data
    await db.session.deleteMany({ where: { shop } });
    console.log(`Deleted session data for ${shop}`);
  }

  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
