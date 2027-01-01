import { isWebhookConfigured, SERVICES_CONFIG, type ServiceWebhookKey } from '../services.config';

export class ServiceRequestError extends Error {
  public readonly code: 'UNCONFIGURED' | 'TIMEOUT' | 'HTTP' | 'NETWORK';
  public readonly status?: number;
  public readonly serviceKey: ServiceWebhookKey;

  constructor(
    message: string,
    code: 'UNCONFIGURED' | 'TIMEOUT' | 'HTTP' | 'NETWORK',
    serviceKey: ServiceWebhookKey,
    status?: number,
  ) {
    super(message);
    this.name = 'ServiceRequestError';
    this.code = code;
    this.serviceKey = serviceKey;
    this.status = status;
  }
}

export async function postToService<TResponse = unknown>(
  serviceKey: ServiceWebhookKey,
  payload: Record<string, unknown>,
  timeoutMs = 20000,
): Promise<TResponse> {
  if (!isWebhookConfigured(serviceKey)) {
    throw new ServiceRequestError(
      `This service is not connected yet. Set ${serviceKey} in src/services.config.ts to your live webhook URL.`,
      'UNCONFIGURED',
      serviceKey,
    );
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(SERVICES_CONFIG[serviceKey], {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain;q=0.9',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new ServiceRequestError(
        errorText.trim()
          ? `Service responded with status ${response.status}: ${errorText.slice(0, 180)}`
          : `Service responded with status ${response.status}. Please try again shortly.`,
        'HTTP',
        serviceKey,
        response.status,
      );
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      return (await response.json()) as TResponse;
    }

    const text = await response.text();
    try {
      return JSON.parse(text) as TResponse;
    } catch {
      return { message: text } as TResponse;
    }
  } catch (err) {
    if (err instanceof ServiceRequestError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ServiceRequestError(
        'The request timed out while waiting for the airline service. Please try again.',
        'TIMEOUT',
        serviceKey,
      );
    }
    throw new ServiceRequestError(
      'Unable to reach the airline service right now. Check the endpoint URL and CORS configuration.',
      'NETWORK',
      serviceKey,
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export function extractTextReply(data: unknown, fallback = 'Your request has been received.'): string {
  if (typeof data === 'string') return data;
  if (Array.isArray(data) && data.length > 0) {
    return extractTextReply(data[0], fallback);
  }
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    const candidate =
      obj.reply ?? obj.answer ?? obj.output ?? obj.message ?? obj.text ?? obj.result ?? obj.response;
    if (typeof candidate === 'string' && candidate.trim()) return candidate;
  }
  return fallback;
}
