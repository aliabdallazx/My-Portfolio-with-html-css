import OpenAI from 'openai';
import {
  buildAssistantInstructions,
  buildPortfolioContext,
  buildPortfolioFallbackResponse
} from '../services/assistant.service.js';

let openAIClient;
let configuredApiKey;

const getOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!openAIClient || configuredApiKey !== apiKey) {
    openAIClient = new OpenAI({ apiKey });
    configuredApiKey = apiKey;
  }
  return openAIClient;
};

const getPublicProviderError = (error) => {
  const errorCode = error.code || error.error?.code;
  if (error instanceof OpenAI.APIError && error.status === 429
    && ['insufficient_quota', 'credit_balance_exhausted'].includes(errorCode)) {
    return { status: 503, message: "General AI replies are temporarily unavailable. You can still ask about Ali's services, skills, or projects, or use the contact link below." };
  }
  if (error instanceof OpenAI.APIError && error.status === 429) {
    return { status: 429, message: 'The assistant is busy right now. Please wait a moment and try again.' };
  }
  if (error instanceof OpenAI.APIError && [401, 403].includes(error.status)) {
    return { status: 503, message: 'The AI service configuration needs attention. Please contact Ali directly.' };
  }
  return { status: 502, message: 'The assistant could not reach the AI service. Please try again shortly.' };
};

const writeStreamError = (res, message) => {
  if (!res.destroyed && !res.writableEnded) {
    res.write(`data: ${JSON.stringify({ type: 'error', message })}\n\n`);
    res.end();
  }
};

export const chatWithAssistant = async (req, res, next) => {
  const messages = req.body.messages;
  if (messages.at(-1)?.role !== 'user') {
    return res.status(400).json({ success: false, message: 'The latest chat message must be from the visitor.' });
  }

  try {
    const portfolioContext = await buildPortfolioContext();
    const portfolioAnswer = buildPortfolioFallbackResponse(messages.at(-1).content, portfolioContext);
    if (portfolioAnswer) {
      res.status(200).set({
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no'
      });
      res.flushHeaders();
      res.write(`data: ${JSON.stringify({ type: 'delta', text: portfolioAnswer })}\n\n`);
      res.write('data: {"type":"done"}\n\n');
      return res.end();
    }

    const client = getOpenAIClient();
    if (!client) {
      return res.status(503).json({
        success: false,
        message: "General AI replies are temporarily unavailable. You can still ask about Ali's services, skills, or projects, or use the contact link below."
      });
    }

    const controller = new AbortController();
    const abortOnClose = () => {
      if (!res.writableEnded) controller.abort();
    };
    res.on('close', abortOnClose);

    try {
      const stream = await client.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: buildAssistantInstructions(portfolioContext) },
          ...messages.slice(-11).map(({ role, content }) => ({ role, content }))
        ],
        max_tokens: 500,
        stream: true
      }, { signal: controller.signal });

      res.status(200).set({
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no'
      });
      res.flushHeaders();

      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content;
        if (typeof text === 'string' && text && !res.destroyed) {
          res.write(`data: ${JSON.stringify({ type: 'delta', text })}\n\n`);
        }
      }

      if (!res.destroyed && !res.writableEnded) {
        res.write('data: {"type":"done"}\n\n');
        res.end();
      }
    } catch (error) {
      if (controller.signal.aborted || res.destroyed) return;
      console.error('OpenAI assistant request failed:', {
        status: error.status || 'unknown',
        code: error.code || error.error?.code || 'unknown',
        requestId: error.request_id || 'unavailable'
      });
      const publicError = getPublicProviderError(error);
      if (res.headersSent) {
        writeStreamError(res, publicError.message);
      } else {
        res.status(publicError.status).json({ success: false, message: publicError.message });
      }
    } finally {
      res.off('close', abortOnClose);
    }
  } catch (error) {
    next(error);
  }
};
