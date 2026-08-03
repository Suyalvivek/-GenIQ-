import { ChatGroq } from "@langchain/groq";
import { PromptTemplate } from "@langchain/core/prompts";
import { StateGraph, START, END } from "@langchain/langgraph";

export const explainIncorrectQuestion = async ({
  question,
  userAnswer,
  correctAnswer,
  quizTitle = "Assessment",
}) => {
  if (!question || !userAnswer || !correctAnswer) {
    throw new Error("Question, userAnswer, and correctAnswer are required");
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY environment variable is missing");
  }

  const model = new ChatGroq({
    apiKey: apiKey,
    model: "llama-3.3-70b-versatile",
    temperature: 0.5,
  });

  const promptTemplate = PromptTemplate.fromTemplate(
    `You are an encouraging, expert technical tutor in a quiz application.
A student took a quiz titled "{quizTitle}" and answered a question incorrectly.

Question: "{question}"
Student's Chosen Answer (INCORRECT): "{userAnswer}"
Correct Answer: "{correctAnswer}"

Provide a structured, helpful explanation to help the student understand their mistake and master the topic.

Return ONLY a valid, raw JSON object with NO markdown ticks (\`\`\`json), NO preamble, NO postscript.

JSON Schema format:
{{
  "whyWrong": "Clear 1-2 sentence explanation of why '{userAnswer}' is incorrect in this context.",
  "whyCorrect": "Clear 1-2 sentence explanation of why '{correctAnswer}' is the right answer.",
  "keyTakeaway": "A concise 1-sentence mental model or rule to remember for future tests.",
  "conceptTitle": "Short 2-4 word concept title (e.g. React Hook Dependency Rules)"
}}`
  );

  // Build LangGraph StateGraph pipeline
  const workflow = new StateGraph({
    channels: {
      question: null,
      userAnswer: null,
      correctAnswer: null,
      quizTitle: null,
      formattedPrompt: null,
      rawOutput: null,
      explanationData: null,
    },
  });

  // Node 1: Prompt formatting
  workflow.addNode("formatPrompt", async (state) => {
    const formatted = await promptTemplate.format({
      question: state.question,
      userAnswer: state.userAnswer,
      correctAnswer: state.correctAnswer,
      quizTitle: state.quizTitle,
    });
    return { formattedPrompt: formatted };
  });

  // Node 2: Groq LLM Invocation
  workflow.addNode("generateLLM", async (state) => {
    const response = await model.invoke(state.formattedPrompt);
    return { rawOutput: response.content };
  });

  // Node 3: JSON Parsing & Sanitization
  workflow.addNode("parseJSON", async (state) => {
    let cleanText = String(state.rawOutput || "").trim();
    cleanText = cleanText.replace(/^```(json)?/i, "").replace(/```$/i, "").trim();

    try {
      const parsed = JSON.parse(cleanText);
      return {
        explanationData: {
          conceptTitle: String(parsed.conceptTitle || "Concept Clarification").trim(),
          whyWrong: String(parsed.whyWrong || `The selected answer "${state.userAnswer}" is incorrect for this question.`).trim(),
          whyCorrect: String(parsed.whyCorrect || `"${state.correctAnswer}" is the accurate choice based on core principles.`).trim(),
          keyTakeaway: String(parsed.keyTakeaway || "Review core fundamentals for this topic before retaking.").trim(),
        },
      };
    } catch (err) {
      console.error("Failed to parse AI Tutor output:", cleanText);
      return {
        explanationData: {
          conceptTitle: "Concept Breakdown",
          whyWrong: `Your choice "${state.userAnswer}" does not satisfy the criteria for this question.`,
          whyCorrect: `"${state.correctAnswer}" is the correct answer.`,
          keyTakeaway: "Double-check key definitions and syntax before attempting again.",
        },
      };
    }
  });

  workflow.addEdge(START, "formatPrompt");
  workflow.addEdge("formatPrompt", "generateLLM");
  workflow.addEdge("generateLLM", "parseJSON");
  workflow.addEdge("parseJSON", END);

  const graph = workflow.compile();

  const result = await graph.invoke({
    question,
    userAnswer,
    correctAnswer,
    quizTitle,
  });

  return result.explanationData;
};
