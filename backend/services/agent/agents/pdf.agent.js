import { checkAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llmModels.js";
import { deductCredits } from "../utils/deductCredits.js";
import { generatePdf } from "../utils/generatePdf.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { uploadToS3 } from "../utils/uploadToS3.js";

export const pdfAgent = async (state) => {
    try {
        await checkAgentLimit(state.userId, "pdf");
        const llm = await getModel("pdf");
        const prompt = `
       you are an expert document writer.

       return ONLY valid JSON.

       Do NOT return markdown.

       Do NOT return explanations.

       Structure:

{
  "title": "",
  "subtitle": "",
  "sections": [
    {
      "heading": "",
      "points": []
    }
  ]
}

Generate 4-8 sections.

Each section should have 3-6 concise bullet points.

Topic:
   ${state.prompt}
    `;

        const res = await llm.invoke(prompt);
        const cleaned = (res.content || "").replace(/```json/gi, "").replace(/```/g, "").trim();
        const data = JSON.parse(cleaned);
        await deductCredits(state.userId, "pdf");
        const pdfBuffer = await generatePdf(data);

        const filename = `pdf-${Date.now()}.pdf`;
        await uploadToS3(filename, pdfBuffer, "application/pdf");

        const downloadUrl = await getFromS3(filename, 24 * 60);

        return {
            ...state,
            aiResponse: `# PDF Generated

**${data.title}**

📥 [Download PDF](${downloadUrl})

_Link expires in 10 minutes._`
        };

    } catch (error) {
        console.log("PDF agent error:", error?.message || error);

        return {
            ...state,
            aiResponse: error?.data?.message || `Failed to generate PDF: ${error.message || "Unknown error"}`
        };
    }
};
