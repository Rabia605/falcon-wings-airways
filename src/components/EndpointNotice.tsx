import { Info } from 'lucide-react';
import { isWebhookConfigured, type ServiceWebhookKey } from '../services.config';

interface EndpointNoticeProps {
  serviceKey: ServiceWebhookKey;
}

/**
 * Quiet setup hint rendered only when the corresponding webhook URL in
 * src/services.config.ts is still set to its placeholder value.
 */
export function EndpointNotice({ serviceKey }: EndpointNoticeProps) {
  if (isWebhookConfigured(serviceKey)) return null;

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#C9A24B]/35 bg-[#FAF7F0] px-5 py-3.5 text-xs text-[#0A1F44]">
      <Info className="w-4 h-4 text-[#A68232] shrink-0 mt-0.5" aria-hidden="true" />
      <p className="leading-relaxed text-[#5B6478]">
        <span className="font-semibold text-[#0A1F44]">Endpoint configuration required:</span>{' '}
        Add your live POST webhook URL for{' '}
        <code className="font-mono text-[11px] text-[#0A1F44] bg-white px-1.5 py-0.5 rounded border border-[#0A1F44]/10">
          {serviceKey}
        </code>{' '}
        in{' '}
        <code className="font-mono text-[11px] text-[#0A1F44] bg-white px-1.5 py-0.5 rounded border border-[#0A1F44]/10">
          src/services.config.ts
        </code>{' '}
        to connect live responses.
      </p>
    </div>
  );
}
