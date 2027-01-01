/**
 * ============================================================================
 * Falcon Wings Airways — Service Endpoint Configuration
 * ============================================================================
 *
 * README:
 * All passenger services are connected through our Express server proxy
 * (server.ts) to your live n8n Cloud workflows so browser CORS restrictions
 * on the MCP session header are handled cleanly:
 *
 *   - Chat Trigger URL (SkyAssist):
 *       https://automation095.app.n8n.cloud/webhook/1d10e0f5-86a4-4626-b621-b1ee01e99aeb/chat
 *   - Production MCP Server URL (Vector Store, Sheets, Calculator, Gmail, Tavily, Wikipedia):
 *       https://automation095.app.n8n.cloud/mcp/fd0aca32-6ae6-4c34-9bb0-eeba4121a46a
 *
 * To point at a different environment, set N8N_CHAT_URL, N8N_MCP_URL, or
 * BOOKING_MANAGER_EMAIL in your server environment variables, or override any
 * client route below with VITE_*_WEBHOOK_URL.
 */

export const SERVICES_CONFIG = {
  CHAT_WEBHOOK_URL:
    (import.meta.env.VITE_CHAT_WEBHOOK_URL as string | undefined) ?? '/api/chat',

  KNOWLEDGE_WEBHOOK_URL:
    (import.meta.env.VITE_KNOWLEDGE_WEBHOOK_URL as string | undefined) ?? '/api/knowledge',

  REGISTER_WEBHOOK_URL:
    (import.meta.env.VITE_REGISTER_WEBHOOK_URL as string | undefined) ?? '/api/register',

  CALCULATOR_WEBHOOK_URL:
    (import.meta.env.VITE_CALCULATOR_WEBHOOK_URL as string | undefined) ?? '/api/calculator',

  BOOKING_EMAIL_WEBHOOK_URL:
    (import.meta.env.VITE_BOOKING_EMAIL_WEBHOOK_URL as string | undefined) ?? '/api/booking-email',

  EXPLORE_WEBHOOK_URL:
    (import.meta.env.VITE_EXPLORE_WEBHOOK_URL as string | undefined) ?? '/api/explore',

  FLIGHT_STATUS_WEBHOOK_URL:
    (import.meta.env.VITE_FLIGHT_STATUS_WEBHOOK_URL as string | undefined) ?? '/api/flight-status',
} as const;

export type ServiceWebhookKey = keyof typeof SERVICES_CONFIG;

export function isWebhookConfigured(key: ServiceWebhookKey): boolean {
  const url = SERVICES_CONFIG[key]?.trim() ?? '';
  if (!url) return false;
  if (url.includes('YOUR_HOST') || url.includes(key)) return false;
  return url.startsWith('https://') || url.startsWith('http://') || url.startsWith('/');
}
