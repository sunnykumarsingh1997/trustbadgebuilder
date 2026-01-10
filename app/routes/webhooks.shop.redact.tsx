import type { ActionFunctionArgs } from "@remix-run/node";
import { authenticate } from "../shopify.server";

/**
 * GDPR Shop Redact Webhook
 *
 * This webhook is triggered 48 hours after a shop uninstalls the app,
 * signaling that all shop data should be deleted.
 *
 * For Trust Badge Builder, we delete:
 * - App-owned metafields (badge configuration, settings)
 * - Session data (handled by Prisma session storage)
 */
export const action = async ({ request }: ActionFunctionArgs) => {
  const { topic, shop, payload } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);
  console.log("Shop redact payload:", JSON.stringify(payload));

  // At this point, the shop has already uninstalled the app.
  // The app uninstall webhook should have already cleaned up metafields.
  // Session data is automatically cleaned up by Prisma session storage.

  // Since we can't make authenticated API calls after uninstall,
  // any remaining data cleanup should be handled by:
  // 1. The app/uninstalled webhook (for metafields)
  // 2. Session storage expiration (for sessions)

  // Log confirmation that we acknowledge the redact request
  console.log(`Shop redact acknowledged for ${shop}`);

  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
