import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const N8N_CHAT_URL =
  process.env.N8N_CHAT_URL?.trim() ||
  'https://automation095.app.n8n.cloud/webhook/1d10e0f5-86a4-4626-b621-b1ee01e99aeb/chat';

const N8N_MCP_URL =
  process.env.N8N_MCP_URL?.trim() ||
  'https://automation095.app.n8n.cloud/mcp/fd0aca32-6ae6-4c34-9bb0-eeba4121a46a';

const BOOKING_MANAGER_EMAIL = process.env.BOOKING_MANAGER_EMAIL?.trim() || '';

let mcpSessionId: string | null = null;
let mcpInitPromise: Promise<string> | null = null;

function parseSseOrJson(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('{')) {
    try {
      return JSON.parse(trimmed) as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  const dataLines = trimmed
    .split('\n')
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trim())
    .filter(Boolean);

  for (let i = dataLines.length - 1; i >= 0; i -= 1) {
    try {
      return JSON.parse(dataLines[i]) as Record<string, unknown>;
    } catch {
      // continue scanning earlier event frames
    }
  }

  return null;
}

async function initMcpSession(force = false): Promise<string> {
  if (mcpSessionId && !force) return mcpSessionId;
  if (mcpInitPromise && !force) return mcpInitPromise;

  mcpInitPromise = (async () => {
    const response = await fetch(N8N_MCP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: Date.now(),
        method: 'initialize',
        params: {
          protocolVersion: '2024-11-05',
          capabilities: {},
          clientInfo: {
            name: 'falcon-wings-airways',
            version: '1.0.0',
          },
        },
      }),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      throw new Error(`MCP initialize failed (${response.status}): ${errBody.slice(0, 180)}`);
    }

    const sid = response.headers.get('mcp-session-id');
    if (!sid) {
      throw new Error('MCP server did not return an mcp-session-id header.');
    }

    mcpSessionId = sid;
    return sid;
  })();

  try {
    return await mcpInitPromise;
  } finally {
    mcpInitPromise = null;
  }
}

async function callMcpTool(
  toolName: string,
  args: Record<string, unknown>,
  allowRetry = true,
): Promise<string> {
  const sid = await initMcpSession();

  const response = await fetch(N8N_MCP_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'Mcp-Session-Id': sid,
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: {
        name: toolName,
        arguments: args,
      },
    }),
  });

  const raw = await response.text();

  if ((response.status === 400 || response.status === 404) && allowRetry) {
    mcpSessionId = null;
    if (raw.toLowerCase().includes('not initialized') || raw.toLowerCase().includes('session')) {
      await initMcpSession(true);
      return callMcpTool(toolName, args, false);
    }
  }

  if (!response.ok) {
    throw new Error(`MCP tool "${toolName}" failed (${response.status}): ${raw.slice(0, 220)}`);
  }

  const parsed = parseSseOrJson(raw);
  if (!parsed) {
    return raw;
  }

  if (parsed.error && typeof parsed.error === 'object') {
    const errObj = parsed.error as { message?: string };
    if (allowRetry && errObj.message?.toLowerCase().includes('not initialized')) {
      mcpSessionId = null;
      await initMcpSession(true);
      return callMcpTool(toolName, args, false);
    }
    throw new Error(errObj.message || `MCP tool "${toolName}" returned an error.`);
  }

  const result = parsed.result as
    | { content?: Array<{ type?: string; text?: string }>; isError?: boolean }
    | undefined;
  const textContent = result?.content
    ?.filter((c) => typeof c.text === 'string')
    .map((c) => c.text as string)
    .join('\n\n');

  if (result?.isError) {
    throw new Error(textContent || `MCP tool "${toolName}" reported an error.`);
  }

  return textContent ?? '';
}

function extractVectorChunks(raw: string): string[] {
  const unique = new Set<string>();

  const pushChunk = (value: string) => {
    const clean = value.trim();
    if (clean) unique.add(clean);
  };

  try {
    const outer = JSON.parse(raw) as unknown;
    if (Array.isArray(outer)) {
      for (const item of outer) {
        if (item && typeof item === 'object' && 'text' in item && typeof item.text === 'string') {
          try {
            const inner = JSON.parse(item.text) as { pageContent?: string };
            pushChunk(inner.pageContent ?? item.text);
          } catch {
            pushChunk(item.text);
          }
        } else if (typeof item === 'string') {
          pushChunk(item);
        }
      }
      return Array.from(unique);
    }
  } catch {
    // Plain text fallback
  }

  pushChunk(raw);
  return Array.from(unique);
}

function parseChatResponse(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'Thank you for your message. Our concierge service received your request.';

  // Standard JSON response from n8n Chat Trigger
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      const item = Array.isArray(parsed) ? parsed[0] : parsed;
      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        const candidate = obj.output ?? obj.text ?? obj.reply ?? obj.message ?? obj.answer;
        if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
      }
    } catch {
      // May be NDJSON streaming output from n8n Chat Trigger
    }
  }

  // Handle n8n streaming NDJSON chunks: {"type":"item","content":"..."}
  const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
  const streamedParts: string[] = [];
  for (const line of lines) {
    try {
      const frame = JSON.parse(line) as { type?: string; content?: string; output?: string; text?: string };
      if (frame.type === 'item' && typeof frame.content === 'string') {
        streamedParts.push(frame.content);
      } else if (typeof frame.output === 'string') {
        streamedParts.push(frame.output);
      } else if (typeof frame.text === 'string') {
        streamedParts.push(frame.text);
      }
    } catch {
      // ignore non-JSON framing lines
    }
  }

  if (streamedParts.length > 0) {
    return streamedParts.join('').trim();
  }

  return trimmed;
}

function parseTavilyResults(raw: string): Array<{
  title: string;
  summary: string;
  category: string;
  url?: string;
  source?: string;
}> {
  try {
    const parsed = JSON.parse(raw) as {
      results?: Array<{ title?: string; content?: string; url?: string }>;
      answer?: string;
    };
    if (Array.isArray(parsed.results) && parsed.results.length > 0) {
      return parsed.results.map((r) => {
        let host: string | undefined;
        if (r.url) {
          try {
            host = new URL(r.url).hostname.replace(/^www\./, '');
          } catch {
            host = undefined;
          }
        }
        return {
          title: r.title ?? 'Travel Result',
          summary: (r.content ?? '').slice(0, 420),
          category: 'Web Search',
          url: r.url,
          source: host ?? 'Tavily Search',
        };
      });
    }
    if (parsed.answer) {
      return [
        {
          title: 'Travel Summary',
          summary: parsed.answer,
          category: 'Summary',
          source: 'Tavily Search',
        },
      ];
    }
  } catch {
    // Plain text fallback below
  }

  if (raw.trim()) {
    return [
      {
        title: 'Travel Reference',
        summary: raw.trim().slice(0, 600),
        category: 'Reference',
        source: 'Explorer Service',
      },
    ];
  }

  return [];
}

function sendError(res: Response, err: unknown, fallbackStatus = 502) {
  const message = err instanceof Error ? err.message : 'Service request failed.';
  res.status(fallbackStatus).json({ error: message, message });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, chatConfigured: Boolean(N8N_CHAT_URL), mcpConfigured: Boolean(N8N_MCP_URL) });
  });

  // 1. SkyAssist Chat -> n8n Chat Trigger Webhook
  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const sessionId = typeof body.sessionId === 'string' && body.sessionId.trim()
        ? body.sessionId.trim()
        : `fw-${Date.now()}`;
      const chatInput = String(body.chatInput ?? body.message ?? '').trim();

      if (!chatInput) {
        res.status(400).json({ message: 'Please enter a message before sending.' });
        return;
      }

      const upstream = await fetch(N8N_CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/plain;q=0.9',
        },
        body: JSON.stringify({
          action: 'sendMessage',
          sessionId,
          chatInput,
          message: chatInput,
        }),
      });

      const raw = await upstream.text();
      if (!upstream.ok) {
        throw new Error(`SkyAssist workflow returned ${upstream.status}: ${raw.slice(0, 200)}`);
      }

      const output = parseChatResponse(raw);
      res.json({ output, reply: output, sessionId });
    } catch (err) {
      sendError(res, err);
    }
  });

  // 2. Airline Information Center -> MCP Simple_Vector_Store1
  app.post('/api/knowledge', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const query = String(body.query ?? '').trim();
      const category = typeof body.category === 'string' ? body.category.trim() : '';

      if (!query) {
        res.status(400).json({ message: 'Please enter a question to search.' });
        return;
      }

      const searchInput = category ? `${category}: ${query}` : query;
      const raw = await callMcpTool('Simple_Vector_Store1', { input: searchInput });
      const chunks = extractVectorChunks(raw);

      if (chunks.length === 0) {
        res.json({ answer: 'No matching policy documents were found for your question.' });
        return;
      }

      res.json({
        answer: chunks.slice(0, 3).join('\n\n---\n\n'),
        sections: chunks.slice(0, 3),
      });
    } catch (err) {
      sendError(res, err);
    }
  });

  // 3. Customer Registration -> MCP Append_row_in_sheet_in_Google_Sheets
  app.post('/api/register', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const name = String(body.name ?? body.Name ?? '').trim();
      const email = String(body.email ?? body.Email ?? '').trim();
      const address = String(body.address ?? body.Address ?? '').trim();
      const contact = String(body.contact ?? body.Contact ?? '').trim();
      const preferredSeat = String(body.preferredSeat ?? body.Prefered_Seat ?? 'No Preference').trim();

      if (!name || !email || !address || !contact) {
        res.status(400).json({
          message: 'Name, email, contact phone number, and mailing address are all required.',
        });
        return;
      }

      await callMcpTool('Append_row_in_sheet_in_Google_Sheets', {
        Name: name,
        Email: email,
        Address: address,
        Contact: contact,
        Prefered_Seat: preferredSeat,
      });

      res.json({
        ok: true,
        message: `Thank you, ${name}. Your passenger profile (preferred seat: ${preferredSeat}) has been saved to our Google Sheet.`,
      });
    } catch (err) {
      sendError(res, err);
    }
  });

  // 4. Baggage Fee Calculator -> MCP Calculator
  app.post('/api/calculator', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const cabinClass = String(body.cabinClass ?? 'Economy');
      const tripType = String(body.tripType ?? 'One-way');
      const routeScope = String(body.routeScope ?? 'International');
      const extraKg = Number(body.extraKg ?? 0);

      if (Number.isNaN(extraKg) || extraKg < 0 || extraKg > 200) {
        res.status(400).json({ message: 'Extra weight must be between 0 and 200 kg.' });
        return;
      }

      const ratePerKg = routeScope === 'Domestic' ? 40 : 60;
      const multiplier = tripType === 'Round-trip' ? 2 : 1;
      const expression = `${extraKg} * ${ratePerKg} * ${multiplier}`;

      const calcResult = await callMcpTool('Calculator', { input: expression });
      const total = calcResult.trim() || String(extraKg * ratePerKg * multiplier);

      res.json({
        totalFee: total,
        currency: 'SAR',
        ratePerKg: String(ratePerKg),
        expression,
        message: `**Calculation:** \`${extraKg} kg × SAR ${ratePerKg}/kg (${routeScope}) × ${multiplier} (${tripType}) = SAR ${total}\`\n\nStandard Falcon Wings excess baggage rates apply for **${cabinClass}** passengers (SAR 40/kg domestic, SAR 60/kg international).`,
      });
    } catch (err) {
      sendError(res, err);
    }
  });

  // 5. Booking Confirmation Email -> MCP Send_a_message_in_Gmail
  app.post('/api/booking-email', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const fullName = String(body.fullName ?? '').trim();
      const email = String(body.email ?? '').trim();
      const phone = String(body.phone ?? '').trim();
      const route = String(body.route ?? '').trim();
      const flightNumber = String(body.flightNumber ?? '').trim().toUpperCase();
      const travelDate = String(body.travelDate ?? '').trim();
      const seatNumber = String(body.seatNumber ?? '').trim();
      const cabinClass = String(body.cabinClass ?? '').trim();
      const seatPosition = String(body.seatPosition ?? '').trim();
      const preferredMeetingSlot = String(body.preferredMeetingSlot ?? '').trim();
      const notes = String(body.notes ?? '').trim();
      const acknowledged = Boolean(body.acknowledged);

      if (!fullName || !email || !flightNumber || !seatNumber || !acknowledged) {
        res.status(400).json({
          message: 'Passenger details, seat selection, and acknowledgement are required.',
        });
        return;
      }

      const recipient = BOOKING_MANAGER_EMAIL || email;
      const subject = `Falcon Wings Seat Reservation Request — ${flightNumber} · Seat ${seatNumber}`;
      const messageBody = [
        `Dear ${fullName},`,
        '',
        'Thank you for requesting a seat reservation with Falcon Wings Airways.',
        'Our reservation team has received the following request to verify live seat availability and arrange a confirmation meeting with the Manager:',
        '',
        `- Passenger: ${fullName}`,
        `- Email: ${email}`,
        `- Phone: ${phone || 'Not provided'}`,
        `- Flight: ${flightNumber} (${route || 'Route to be confirmed'})`,
        `- Departure Date: ${travelDate}`,
        `- Requested Seat: ${seatNumber} (${cabinClass}${seatPosition ? ` · ${seatPosition}` : ''})`,
        `- Preferred Meeting Window: ${preferredMeetingSlot}`,
        `- Notes: ${notes || 'None'}`,
        '',
        'Fly with Pride, Arrive with Joy.',
        'Falcon Wings Airways Reservation Desk',
      ].join('\n');

      await callMcpTool('Send_a_message_in_Gmail', {
        To: recipient,
        Subject: subject,
        Message: messageBody,
      });

      res.json({
        ok: true,
        message: `Confirmation email sent to ${recipient} for seat ${seatNumber} (${cabinClass}) on flight ${flightNumber}. Our reservation manager will follow up for your ${preferredMeetingSlot} meeting.`,
      });
    } catch (err) {
      sendError(res, err);
    }
  });

  // 6. Travel Explorer -> MCP Tavily Search with Wikipedia fallback
  app.post('/api/explore', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const query = String(body.query ?? '').trim();
      const type = String(body.type ?? 'all');

      if (!query) {
        res.status(400).json({ message: 'Please enter a destination or airline to search.' });
        return;
      }

      const fullQuery =
        type === 'airline'
          ? `${query} airline overview routes fleet`
          : type === 'destination'
            ? `${query} travel destination airport guide`
            : query;

      try {
        const tavilyRaw = await callMcpTool('Tavily_MCP_tavily_search', {
          query: fullQuery,
          max_results: 6,
          search_depth: 'basic',
        });
        const results = parseTavilyResults(tavilyRaw);
        if (results.length > 0) {
          res.json({ results });
          return;
        }
      } catch {
        // Fallback to Wikipedia tool below
      }

      const wikiRaw = await callMcpTool('Wikipedia', { input: query });
      res.json({
        results: wikiRaw.trim()
          ? [
              {
                title: query,
                summary: wikiRaw.trim().slice(0, 700),
                category: 'Encyclopedia',
                source: 'Wikipedia',
              },
            ]
          : [],
      });
    } catch (err) {
      sendError(res, err);
    }
  });

  // 7. Flight Status -> MCP Simple_Vector_Store1 + Tavily live lookup
  app.post('/api/flight-status', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const flightNumber = String(body.flightNumber ?? '').trim().toUpperCase();
      const from = String(body.from ?? '').trim().toUpperCase();
      const to = String(body.to ?? '').trim().toUpperCase();

      if (!flightNumber && (!from || !to)) {
        res.status(400).json({
          message: 'Enter a flight number or both origin and destination airport codes.',
        });
        return;
      }

      const vectorQuery = [flightNumber, from && to ? `${from} to ${to}` : '', 'flight schedule route']
        .filter(Boolean)
        .join(' ');

      const raw = await callMcpTool('Simple_Vector_Store1', { input: vectorQuery });
      const chunks = extractVectorChunks(raw);

      // Parse matching popular route lines if present in vector store
      const routeMatches: Array<{
        flightNumber: string;
        from: string;
        to: string;
        departureTime: string;
        arrivalTime: string;
        status: string;
        duration?: string;
        aircraft?: string;
        date?: string;
      }> = [];

      const routeLineRegex =
        /\((?<orig>[A-Z]{3})\)\s+to\s+[^(]+\((?<dest>[A-Z]{3})\)\s*-\s*from\s*(?<fare>SAR\s*[\d,]+)\s*\((?<dur>[^,)]+)(?:,\s*(?<freq>[^)]+))?\)/gi;

      for (const chunk of chunks) {
        let match: RegExpExecArray | null;
        while ((match = routeLineRegex.exec(chunk)) !== null) {
          const orig = match.groups?.orig?.toUpperCase() ?? '';
          const dest = match.groups?.dest?.toUpperCase() ?? '';
          const dur = match.groups?.dur?.trim() ?? '';
          const freq = match.groups?.freq?.trim() ?? '';
          const matchesRoute =
            (!from || orig === from) && (!to || dest === to);
          if (matchesRoute) {
            routeMatches.push({
              flightNumber: flightNumber || `FW-${orig}${dest}`,
              from: orig,
              to: dest,
              departureTime: freq || 'Daily',
              arrivalTime: dur || 'Direct',
              duration: dur || undefined,
              status: 'Scheduled',
              aircraft: match.groups?.fare ? `Indicative from ${match.groups.fare}` : undefined,
              date: 'Published Schedule',
            });
          }
        }
      }

      if (routeMatches.length > 0) {
        res.json({ flights: routeMatches, note: chunks[0] });
        return;
      }

      // If no Falcon Wings route line matched directly, check web search via Tavily
      const searchQuery = flightNumber
        ? `flight status ${flightNumber} ${from} ${to}`.trim()
        : `flights from ${from} to ${to} schedule`;
      const tavilyRaw = await callMcpTool('Tavily_MCP_tavily_search', {
        query: searchQuery,
        max_results: 3,
        search_depth: 'basic',
      });
      const parsedWeb = parseTavilyResults(tavilyRaw);

      res.json({
        flights: parsedWeb.map((item, idx) => ({
          flightNumber: flightNumber || `${from}-${to}-${idx + 1}`,
          from: from || '—',
          to: to || '—',
          departureTime: 'Check carrier',
          arrivalTime: 'Live lookup',
          status: 'Info Retrieved',
          aircraft: item.title,
          date: item.source ?? 'Live Search',
          summary: item.summary,
          url: item.url,
        })),
        note: chunks[0],
      });
    } catch (err) {
      sendError(res, err);
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Falcon Wings Airways server running on http://localhost:${PORT}`);
  });
}

void createServer();
