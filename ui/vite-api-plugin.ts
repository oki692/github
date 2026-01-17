import type { Plugin } from 'vite';

const NVIDIA_API_KEY = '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';
const NVIDIA_BASE_URL = 'https://integrate.api.nvidia.com/v1';
const MISTRAL_API_KEY = 'l4SM3AHho5xqhuUhTZ8x6i8DJxTpROIw';
const MISTRAL_BASE_URL = 'https://api.mistral.ai/v1';
const GATEWAY_API_KEY = 'connectkey';

const MODEL_MAPPING: Record<string, string> = {
  'deepseek-r1-0528': 'deepseek-ai/deepseek-r1-0528',
  'deepseek-v3.1': 'deepseek-ai/deepseek-v3.1',
  'qwen-3-coder': 'qwen/qwen3-coder-480b-a35b-instruct',
  'kimi-k2-instruct': 'moonshotai/kimi-k2-instruct-0905',
  'kimi-k2-thinking': 'moonshotai/kimi-k2-thinking',
  'mistral-large': 'mistral-large-2512',
};

const DEFAULT_MODEL = 'mistral-large';
const MISTRAL_MODELS = ['mistral-large'];

function isMistralModel(model: string): boolean {
  return MISTRAL_MODELS.includes(model);
}

function getProviderConfig(model: string) {
  if (isMistralModel(model)) {
    return { apiKey: MISTRAL_API_KEY, baseUrl: MISTRAL_BASE_URL };
  }
  return { apiKey: NVIDIA_API_KEY, baseUrl: NVIDIA_BASE_URL };
}

function validateApiKey(authHeader: string | undefined): boolean {
  if (!authHeader) return false;
  const token = authHeader.replace('Bearer ', '');
  return token === GATEWAY_API_KEY;
}

function setNoCacheHeaders(res: any) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
}

export function apiPlugin(): Plugin {
  return {
    name: 'ai-gateway-api',
    configureServer(server) {
      server.middlewares.use((_req, res, next) => {
        setNoCacheHeaders(res);
        next();
      });

      server.middlewares.use('/api/health', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({
          status: 'ok',
          timestamp: new Date().toISOString(),
          default_model: DEFAULT_MODEL,
          available_models: Object.keys(MODEL_MAPPING),
        }));
      });

      server.middlewares.use('/api/v1/models', (_req, res) => {
        const models = Object.keys(MODEL_MAPPING).map((id) => ({
          id,
          object: 'model',
          created: Date.now(),
          owned_by: isMistralModel(id) ? 'mistral' : 'nvidia',
        }));
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ object: 'list', data: models }));
      });

      server.middlewares.use('/api/v1/chat/completions', async (req, res) => {
        if (req.method === 'OPTIONS') {
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
          res.statusCode = 204;
          res.end();
          return;
        }

        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        const authHeader = req.headers['authorization'] as string | undefined;
        if (!validateApiKey(authHeader)) {
          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 401;
          res.end(JSON.stringify({ error: { message: 'Invalid API key', type: 'invalid_request_error' } }));
          return;
        }

        let bodyStr = '';
        for await (const chunk of req) {
          bodyStr += chunk;
        }

        let body: any;
        try {
          body = JSON.parse(bodyStr);
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: { message: 'Invalid JSON' } }));
          return;
        }

        const requestedModel = body.model || DEFAULT_MODEL;
        const mappedModel = MODEL_MAPPING[requestedModel];

        if (!mappedModel) {
          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 400;
          res.end(JSON.stringify({
            error: {
              message: `Model '${requestedModel}' not found. Available: ${Object.keys(MODEL_MAPPING).join(', ')}`,
              type: 'invalid_request_error'
            }
          }));
          return;
        }

        const provider = getProviderConfig(requestedModel);
        const isStreaming = body.stream === true;

        // Filter out messages with empty content (required by some providers)
        const filteredMessages = (body.messages || []).filter((msg: any) => {
          if (msg.role === 'assistant') {
            return msg.content && msg.content.trim().length > 0;
          }
          return true;
        });

        const requestBody: Record<string, any> = {
          model: mappedModel,
          messages: filteredMessages,
          stream: isStreaming,
        };
        if (body.temperature !== undefined) requestBody.temperature = body.temperature;
        // Add default max_tokens for NVIDIA models if not specified
        if (body.max_tokens !== undefined) {
          requestBody.max_tokens = body.max_tokens;
        } else if (!isMistralModel(requestedModel)) {
          requestBody.max_tokens = 8192;
        }
        if (body.top_p !== undefined) requestBody.top_p = body.top_p;
        if (body.frequency_penalty !== undefined) requestBody.frequency_penalty = body.frequency_penalty;
        if (body.presence_penalty !== undefined) requestBody.presence_penalty = body.presence_penalty;

        try {
          const response = await fetch(`${provider.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${provider.apiKey}`,
            },
            body: JSON.stringify(requestBody),
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error('Provider error:', errorText);
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = response.status;
            res.end(JSON.stringify({ error: { message: errorText, type: 'provider_error' } }));
            return;
          }

          if (isStreaming) {
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache, no-transform');
            res.setHeader('Connection', 'keep-alive');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('X-Accel-Buffering', 'no');
            res.setHeader('Transfer-Encoding', 'chunked');
            res.flushHeaders();

            const reader = response.body?.getReader();
            if (!reader) {
              res.end('data: {"error": {"message": "No response body"}}\n\n');
              return;
            }

            const decoder = new TextDecoder();
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              const chunk = decoder.decode(value, { stream: true });
              res.write(chunk);
            }
            res.end();
          } else {
            const data = await response.json();
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.end(JSON.stringify(data));
          }
        } catch (error) {
          console.error('Request error:', error);
          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 500;
          res.end(JSON.stringify({ error: { message: String(error), type: 'internal_error' } }));
        }
      });
    },
  };
}
