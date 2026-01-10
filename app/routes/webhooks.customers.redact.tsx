import type { ActionFunctionArgs } from "@remix-run/node";
import { authenticate } from "../shopify.server";

/**
 * GDPR Customer Redact Webhook
 *
 * This webhook is triggered when a customer requests their data to be deleted.
 * Since Trust Badge Builder does not store any customer data,
 * we simply acknowledge the request.
 */
export const action = async ({ request }: ActionFunctionArgs) => {
  const { topic, shop } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  // Trust Badge Builder does not store any customer data.
  // We only store shop-level configuration (badge settings).
  // Therefore, there is no customer data to delete.

  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
