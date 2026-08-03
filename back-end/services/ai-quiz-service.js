import { ChatGroq } from "@langchain/groq";
import { PromptTemplate } from "@langchain/core/prompts";
import { StateGraph, START, END } from "@langchain/langgraph";

export const generateAIQuiz = async (topic, numQuestions = 5) => {
  if (!topic || typeof topic !== "string" || !topic.trim()) {
    throw new Error("Valid topic string is required for AI quiz generation");
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY environment variable is missing");
  }

  const count = Math.max(1, Math.min(20, Number(numQuestions) || 5));

  const model = new ChatGroq({
    apiKey: apiKey,
    model: "llama-3.3-70b-versatile",
    temperature: 0.7,
  });

  const promptTemplate = PromptTemplate.fromTemplate(
    `You are an expert educator and technical quiz creator.
Generate a high-quality, professional quiz assessment on the topic: "{topic}".
The quiz must contain EXACTLY {count} multiple choice questions.

Requirements:
1. Provide a clear, catchy title for the quiz.
2. Provide a descriptive 1-2 sentence summary of what the quiz covers.
3. Generate exactly {count} distinct questions.
4. Each question MUST have exactly 4 non-empty options.
5. "correctAnswer" MUST be an exact string match to one of the 4 options.

Return ONLY a valid, raw JSON object with NO markdown formatting, NO code ticks (\`\`\`json), NO explanatory text before or after.

JSON Schema format:
{{
  "title": "Quiz Title",
  "description": "Short description of the quiz",
  "questions": [
    {{
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option A"
    }}
  ]
}}`
  );

  // Create LangGraph StateGraph pipeline
  const workflow = new StateGraph({
    channels: {
      topic: null,
      count: null,
      formattedPrompt: null,
      rawOutput: null,
      quizData: null,
    },
  });

  // Node 1: Prompt formatting
  workflow.addNode("formatPrompt", async (state) => {
    const formatted = await promptTemplate.format({
      topic: state.topic,
      count: state.count,
    });
    return { formattedPrompt: formatted };
  });

  // Node 2: LLM invocation via Groq
  workflow.addNode("generateLLM", async (state) => {
    const response = await model.invoke(state.formattedPrompt);
    return { rawOutput: response.content };
  });

  // Node 3: Parse and sanitize JSON output
  workflow.addNode("parseJSON", async (state) => {
    let cleanText = String(state.rawOutput || "").trim();
    cleanText = cleanText.replace(/^```(json)?/i, "").replace(/```$/i, "").trim();

    try {
      const parsed = JSON.parse(cleanText);

      if (!parsed.title || !parsed.questions || !Array.isArray(parsed.questions)) {
        throw new Error("Invalid JSON structure from AI response");
      }

      const sanitizedQuestions = parsed.questions.map((q, idx) => {
        const options = Array.isArray(q.options) && q.options.length === 4
          ? q.options.map(o => String(o).trim())
          : ["Option 1", "Option 2", "Option 3", "Option 4"];
        
        let correctAnswer = String(q.correctAnswer || "").trim();
        if (!options.includes(correctAnswer)) {
          correctAnswer = options[0];
        }

        return {
          question: String(q.question || `Question ${idx + 1}`).trim(),
          options,
          correctAnswer,
        };
      });

      return {
        quizData: {
          title: String(parsed.title).trim(),
          description: String(parsed.description || `AI generated assessment for ${state.topic}`).trim(),
          questions: sanitizedQuestions,
        },
      };
    } catch (parseErr) {
      console.error("Failed to parse Groq AI LLM JSON output:", cleanText);
      throw new Error(`Failed to parse AI generated quiz: ${parseErr.message}`);
    }
  });

  workflow.addEdge(START, "formatPrompt");
  workflow.addEdge("formatPrompt", "generateLLM");
  workflow.addEdge("generateLLM", "parseJSON");
  workflow.addEdge("parseJSON", END);

  const graph = workflow.compile();

  const result = await graph.invoke({
    topic,
    count,
  });

  return result.quizData;
};
