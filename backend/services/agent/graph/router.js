import { getModel } from "../config/llmModels.js";

export const router = async (state) => {
    try {
        if (state.agent && state.agent !== "auto") {
            return {
                ...state,
                agent: state.agent
            };
        }

        if (state.file) {
            if (state.file.mimetype === "application/pdf") {
                return {
                    ...state,
                    agent: "pdfRag"
                };
            }

            if (state.file.mimetype.startsWith("image/")) {
                return {
                    ...state,
                    agent: "imageAnalyzer"
                };
            }
        }

        const llm = await getModel("router");
        const prompt = `You are an agent router. Classify the user query into exactly ONE agent name.

Available agents:
- pdf: User asks to create, generate, make, or download a PDF document on any topic (even coding/technical topics like "create a node js pdf").
- ppt: User asks to create, generate, or make a PPT, PowerPoint, or presentation/slides on any topic.
- vision: User asks to create, generate, draw, or make an image, photo, picture, or illustration.
- search: Current events, latest news, real-time facts, who currently holds a post, recent developments.
- coding: User explicitly asks to write code, build a software app/website/clone/project (e.g., "notes app", "netflix clone", "dashboard"), debug code, review code, or design APIs. Do NOT pick coding for study notes or explanations (like "create notes on react js").
- chat: General conversation, greetings, concepts, explanations, Q&A, or study notes/summaries on any topic (including programming topics like "create a notes react js").

Return ONLY one single word from this list (no punctuation, no explanation):
chat
search
coding
pdf
ppt
vision

User Query:
${state.prompt}
`;

        const response = await llm.invoke(prompt);
        const raw = (response?.content || "").trim().toLowerCase();
        const validAgents = ["pdf", "ppt", "vision", "search", "coding", "chat"];
        const matched =
            validAgents.find((a) => raw === a) ||
            validAgents.find((a) => new RegExp(`\\b${a}\\b`, "i").test(raw)) ||
            "chat";

        return {
            ...state,
            agent: matched
        };
    } catch (err) {
        console.error("Router error, fallback to chat:", err);
        return {
            ...state,
            agent: "chat"
        };
    }
};
