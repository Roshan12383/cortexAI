import axios from "axios";
import { graph } from "../graph/graph.js";
import { addMessage } from "../config/memory.js";
import redis from "../../../shared/redis/redis.js";

export const agent = async (req, res, next) => {
  try {
     const { prompt, conversationId, agent } = req.body;
     const file = req.file;
     const userId = req.headers["x-user-id"];

     console.log("Agent API hit - Prompt:", prompt, "Agent:", agent, "ConversationId:", conversationId);

     if (conversationId && prompt) {
       try {
         await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId,
            role: "user",
            content: prompt
         });
       } catch (err) {
         console.error("Failed to save user message:", err?.message);
       }
     }
    
     const result = await graph.invoke({
        prompt,
        conversationId,
        agent,
        userId,
        file
     });

     const response = result.aiResponse;

     if (conversationId) {
        await addMessage(conversationId, "user", prompt);
        await addMessage(conversationId, "assistant", response);

        try {
          await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
             conversationId,
             role: "assistant", 
             content: response,
             images: result?.images,
             artifacts: result?.artifacts,
          });
        } catch (err) {
          console.error("Failed to save assistant message:", err?.message);
        }
     }

     return res.status(200).json({
        answer: response,
        images: result?.images,
        artifacts: result?.artifacts,
     });
  } catch (error) {
     console.error("Agent controller error:", error);
     next(error);
  }
};
