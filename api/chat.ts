/**
 * Vercel Edge Function: /api/chat
 * Secure server-side proxy for Google Gemini API calls.
 * 
 * The GEMINI_API_KEY environment variable is set in Vercel dashboard (server-only).
 * It is NEVER exposed to the client/browser bundle.
 * 
 * Rate limiting: 20 requests per user per minute (enforced via simple sliding window).
 * 
 * Request body: { contents: GeminiContent[], systemPrompt: string, model?: string }
 * Response: { text: string } on success, { error: string } on failure.
 */

export const config = { runtime: 'edge' };

// Simple in-memory rate limit store (resets per Edge Function instance)
// For production, use Upstash Redis or Vercel KV for distributed rate limiting
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 20;      // max requests
const RATE_WINDOW_MS = 60 * 1000;  // per 60 seconds

function getRateLimitKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';
  return ip;
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(key);
  
  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  
  if (entry.count >= RATE_LIMIT) {
    return false;
  }
  
  entry.count++;
  return true;
}

export default async function handler(request: Request): Promise<Response> {
  // Only allow POST
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // CORS headers — restrict to your domain in production
  const origin = request.headers.get('Origin') || '';
  const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:4173',
    // Add your Vercel deployment URL here, e.g.:
    // 'https://your-project.vercel.app',
    // 'https://www.yourdomain.com',
  ];
  
  const corsOrigin = allowedOrigins.includes(origin) ? origin : allowedOrigins[0];
  
  const corsHeaders = {
    'Access-Control-Allow-Origin': corsOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json',
  };

  // Handle CORS preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  // Rate limit check
  const rateLimitKey = getRateLimitKey(request);
  if (!checkRateLimit(rateLimitKey)) {
    return new Response(
      JSON.stringify({ error: 'Rate limit exceeded. Please wait before sending more messages.' }),
      { status: 429, headers: corsHeaders }
    );
  }

  // Get Gemini API key from server environment (never exposed to client)
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_API_KEY) {
    console.error('[API/chat] GEMINI_API_KEY environment variable not configured');
    return new Response(
      JSON.stringify({ error: 'AI service is not configured. Please contact support.' }),
      { status: 503, headers: corsHeaders }
    );
  }

  let body: { contents: unknown[]; systemPrompt?: string; model?: string };
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ error: 'Invalid request body' }),
      { status: 400, headers: corsHeaders }
    );
  }

  const { contents, systemPrompt, model = 'gemini-1.5-flash' } = body;

  if (!contents || !Array.isArray(contents) || contents.length === 0) {
    return new Response(
      JSON.stringify({ error: 'contents array is required' }),
      { status: 400, headers: corsHeaders }
    );
  }

  // Sanitize model name to prevent injection — only allow known safe Gemini models
  const allowedModels = [
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-1.5-flash-8b',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
  ];
  const safeModel = allowedModels.includes(model) ? model : 'gemini-1.5-flash';

  try {
    const geminiPayload: Record<string, unknown> = { contents };
    if (systemPrompt && typeof systemPrompt === 'string') {
      geminiPayload.systemInstruction = {
        parts: [{ text: systemPrompt }]
      };
    }

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${safeModel}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(geminiPayload),
      }
    );

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error(`[API/chat] Gemini API error ${geminiResponse.status}:`, errorText);
      
      if (geminiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: 'AI service is temporarily busy. Please try again in a moment.' }),
          { status: 429, headers: corsHeaders }
        );
      }
      
      return new Response(
        JSON.stringify({ error: 'AI service returned an error. Please try again.' }),
        { status: 502, headers: corsHeaders }
      );
    }

    const data = await geminiResponse.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) {
      console.error('[API/chat] No text in Gemini response:', JSON.stringify(data));
      return new Response(
        JSON.stringify({ error: 'AI returned an empty response. Please try again.' }),
        { status: 502, headers: corsHeaders }
      );
    }

    return new Response(
      JSON.stringify({ text }),
      { status: 200, headers: corsHeaders }
    );

  } catch (err) {
    console.error('[API/chat] Unexpected error:', err);
    return new Response(
      JSON.stringify({ error: 'An unexpected error occurred. Please try again.' }),
      { status: 500, headers: corsHeaders }
    );
  }
}
