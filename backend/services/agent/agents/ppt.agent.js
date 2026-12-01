import { checkAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llmModels.js";
import { deductCredits } from "../utils/deductCredits.js";
import { generatePpt } from "../utils/generatePpt.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { uploadToS3 } from "../utils/uploadToS3.js";

export const pptAgent = async (state) => {
   try {
     await checkAgentLimit(state.userId, "ppt");
       const llm = await getModel("ppt");
       const prompt = `
         you are a professional presentation on designer.

         Return ONLY valid JSON.

         Format:
         {
           "title":"",
           "subtitle":"",
           "slides":[
             {
               "title":"",
               "points":[
                 "",
                 "",
                 "",
                 ""
               ]
             }
           ]
         }

         Topic:
         ${state.prompt}
       `;

       const res = await llm.invoke(prompt);
       const cleaned = (res.content || "").replace(/```json/gi, "").replace(/```/g, "").trim();
       const data = JSON.parse(cleaned);
        await deductCredits(state.userId, "ppt");
       const ppt = await generatePpt(data);
       const buffer = await ppt.write({
        outputType: "nodebuffer"
       });

       const filename = `ppt-${Date.now()}.pptx`;
       await uploadToS3(filename, buffer, "application/vnd.openxmlformats-officedocument.presentationml.presentation");

       const downloadUrl = await getFromS3(filename, 24 * 60 * 60);

      return {
      ...state,
      aiResponse: `# ✅ Presentation Generated

**${data.title}**

📥 [Download PPT](${downloadUrl})

_Link expires in 10 minutes._`
    };

   } catch (error) {
    console.log("PPT agent error:", error?.message || error);
     return {
      ...state,
      aiResponse: error?.data?.message || `Failed to generate PPT: ${error.message || "Unknown error"}`
    };
   }
};
