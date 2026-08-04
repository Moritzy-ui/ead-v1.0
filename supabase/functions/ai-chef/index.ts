import 'jsr:@supabase/functions-js/edge-runtime.d.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface RecipeContext {
  name: string;
  category?: string;
  area?: string;
  ingredients?: string[];
}

interface RequestBody {
  message?: string;
  selectedIngredients?: string[];
  dishes?: RecipeContext[];
  currentDish?: RecipeContext | null;
  locale?: string;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const apiKey = Deno.env.get('OPENAI_API_KEY');
  if (!apiKey) return json({ error: 'AI service is not configured' }, 503);

  let body: RequestBody;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const message = body.message?.trim().slice(0, 1200);
  if (!message) return json({ error: 'Message is required' }, 400);

  const dishes = (body.dishes ?? []).slice(0, 12).map(dish => ({
    name: dish.name,
    category: dish.category,
    cuisine: dish.area,
    ingredients: dish.ingredients?.slice(0, 20),
  }));

  const context = {
    selectedIngredients: (body.selectedIngredients ?? []).slice(0, 30),
    currentDish: body.currentDish ?? null,
    availableRecipes: dishes,
  };

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: Deno.env.get('OPENAI_MODEL') ?? 'gpt-5.6-luna',
      instructions: [
        'You are Forkful AI Chef, a concise and practical cooking assistant.',
        'Use only the recipe context when you claim that a recipe exists in the catalogue.',
        'Clearly label creative suggestions that are not in the catalogue.',
        'Respect the requested language. Keep the answer under 220 words.',
        'Do not provide medical or allergy guarantees.',
      ].join(' '),
      input: `Language: ${body.locale ?? 'en'}\nRecipe context: ${JSON.stringify(context)}\nUser: ${message}`,
      text: { verbosity: 'low' },
      max_output_tokens: 500,
    }),
  });

  if (!response.ok) {
    console.error('OpenAI error', response.status, await response.text());
    return json({ error: 'AI request failed' }, 502);
  }

  const data = await response.json();
  const reply = (data.output ?? [])
    .filter((item: { type?: string }) => item.type === 'message')
    .flatMap((item: { content?: Array<{ type?: string; text?: string }> }) => item.content ?? [])
    .filter((content: { type?: string }) => content.type === 'output_text')
    .map((content: { text?: string }) => content.text ?? '')
    .join('\n')
    .trim();

  return json({ reply: reply || 'I could not create a useful answer this time.' });
});
