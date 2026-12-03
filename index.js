export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    const url = new URL(request.url);
    if (url.pathname !== "/api/questions" || request.method !== "POST")
      return json({ error: "Rota não encontrada." }, 404, cors);
    try {
      const body = await request.json();
      const { subject, count, level, materials } = body;
      if (!subject || !Array.isArray(materials) || !materials.length)
        return json({ error: "Disciplina e conteúdos são obrigatórios." }, 400, cors);
      const safeCount = Math.min(Math.max(Number(count) || 5, 1), 15);
      const source = materials.slice(0, 12).map(m =>
        `TÍTULO: ${String(m.title || "").slice(0,200)}\nCONTEÚDO: ${String(m.content || "").slice(0,12000)}`
      ).join("\n\n---\n\n");
      const prompt = `Você é um professor especialista em avaliação escolar. Crie ${safeCount} questões originais de múltipla escolha sobre a disciplina ${subject}, nível ${level}. Use EXCLUSIVAMENTE o conteúdo fornecido como base; não invente informações fora dele. Distribua as respostas corretas entre A, B, C e D. Evite ambiguidades e faça distratores plausíveis. Responda somente JSON válido no formato: {"questions":[{"question":"enunciado","options":["A","B","C","D"],"answer":0,"explanation":"explicação breve baseada no material"}]}. O campo answer é o índice numérico de 0 a 3.\n\nMATERIAL:\n${source}`;
      const ai = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Authorization": `Bearer ${env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-4.1-mini",
          input: prompt,
          temperature: 0.4
        })
      });
      if (!ai.ok) {
        const detail = await ai.text();
        return json({ error: `Falha no provedor de IA: ${detail.slice(0,500)}` }, 502, cors);
      }
      const result = await ai.json();
      const output = (result.output || []).flatMap(item => item.content || [])
        .filter(c => c.type === "output_text").map(c => c.text).join("\n");
      const cleaned = output.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
      const parsed = JSON.parse(cleaned);
      if (!Array.isArray(parsed.questions)) throw new Error("Formato inesperado da IA.");
      const questions = parsed.questions.filter(q =>
        typeof q.question === "string" && Array.isArray(q.options) &&
        q.options.length === 4 && Number.isInteger(Number(q.answer)) &&
        Number(q.answer) >= 0 && Number(q.answer) <= 3
      ).slice(0, safeCount);
      return json({ questions }, 200, cors);
    } catch (error) {
      return json({ error: error.message || "Erro interno." }, 500, cors);
    }
  }
};
function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}
