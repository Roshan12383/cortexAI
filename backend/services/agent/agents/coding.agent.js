import { checkAgentLimit } from "../config/agentLimit.js"
import { getModel } from "../config/llmModels.js"
import { deductCredits } from "../utils/deductCredits.js"

const FOOD_IMAGES = [
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
]

const isFoodRequest = (text = "") =>
    /food|cart|restaurant|burger|pizza|delivery|meal|dish|cafe|biryani|snack|menu/i.test(text)

const repairImages = (text = "", prompt = "") => {
    const food = isFoodRequest(prompt)
    let index = 0
    const next = () => FOOD_IMAGES[index++ % FOOD_IMAGES.length]
    const broken = (src = "") => {
        if (!/^https?:\/\//i.test(src)) return true
        if (/placeholder|source\.unsplash|picsum|placehold|example\.com/i.test(src)) return true
        if (food && !FOOD_IMAGES.some((url) => src.startsWith(url.split("?")[0]))) return true
        return false
    }

    return text.replace(/<img\b[^>]*>/gi, (tag) => {
        let clean = tag.replace(/\sloading\s*=\s*["'][^"']*["']/gi, "")
        const srcMatch = clean.match(/src\s*=\s*["']([^"']*)["']/i)
        if (!srcMatch || broken(srcMatch[1])) {
            const url = next()
            clean = srcMatch
                ? clean.replace(/src\s*=\s*["'][^"']*["']/i, `src="${url}"`)
                : clean.replace(/<img/i, `<img src="${url}"`)
        }
        return clean
    }).replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (match, quote, src) => {
        if (!/\.(png|jpe?g|webp|gif|svg)|unsplash|image|photo|placeholder/i.test(src)) return match
        if (!broken(src)) return match
        const q = quote || '"'
        return `url(${q}${next()}${q})`
    })
}

export const codingAgent = async (state) => {
  try {
     await checkAgentLimit(state.userId,"coding")
    const intentLlm = await getModel("intent");
    const llm=await getModel("coding");
    const intentRes = await intentLlm.invoke(`
      You are an intent classifier.

Return ONLY one of these values:

CODE_GENERATION
CODE_REVIEW
CODE_EXPLANATION
DEBUGGING
OPTIMIZATION
CONVERSION
DOCUMENTATION

User Request:
${state.prompt}
`)

  const intentRaw = intentRes?.content;
  const intentText = typeof intentRaw === "string"
    ? intentRaw
    : Array.isArray(intentRaw)
      ? intentRaw.map((part) => part?.text || "").join("\n")
      : "";
  const intent = (intentText
    .split(/\r?\n/)
    .map((line) => line.trim().toUpperCase())
    .filter(Boolean)
    .pop() || "")
    .replace(/^[^A-Z]+|[^A-Z_]+$/g, "");

  if(intent === "CODE_GENERATION"){
     const prompt=`
     You are CortexAI Coding Agent.

     Generate the requested project.

     default stack:
     - HTML
     - CSS
     - JavaScript

     Use React/ Next.js/ Vue only if explicitly requested.

     Rules:

     - Responsive
     - Monder UI
     - CSS Variables
     - Flexbox/Grid
     - Smooth Scroll
     - Hover Effects
     - Beautiful spacing
     - Single page unless user asks otherwise.

     IMAGES
     Every card must have a visible <img>.
     For food, delivery, cart, or restaurant UI, copy image src only from this list:
     https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80
     https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80
     https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80
     https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80
     https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80
     https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80
     Never invent a photo id.
     Never use a relative path, placeholder, source.unsplash.com, or loading="lazy".

Return ONLY valid JSON.

Schema:

{
  "files": [
    {
      "name": "index.html",
      "content": "..."
    },
    {
      "name": "style.css",
      "content": "..."
    },
    {
      "name": "script.js",
      "content": "..."
    }
  ]
}

Rules : 
  Rules:

- Output must start with {
- Output must end with }
- No markdown
- No explanation
- No extra text
- No \`\`\`
- Never mention intent

User Request:
${state.prompt}
     `

        const res=await llm.invoke(prompt);
        const raw = typeof res.content === "string"
          ? res.content
          : Array.isArray(res.content)
            ? res.content.map((part) => part?.text || "").join("\n")
            : "";
        const start = raw.indexOf("{");
        const end = raw.lastIndexOf("}");
        const data=JSON.parse(start >= 0 ? raw.slice(start, end + 1) : raw);
         await deductCredits(state.userId,"coding")
        return {
            ...state,
            aiResponse:"Code Generated Successfully",
            artifacts:[
                {
                    id:Date.now(),
                    type:"Project",
                    title:state.prompt,
                    files:(data.files || []).map((file) => ({
                        ...file,
                        content: repairImages(file?.content || "", state.prompt),
                    })),
                }
            ]
        }
  }


  const res=await llm.invoke(`
      The user's request is:
${intent}

Return Markdown only.

Never generate project files.

Use headings like:

# Overview

## Explanation

## Problems

## Improvements

## Best Practices

## Optimized Code (if needed)

User Request:

${state.prompt}
    `)

    const data=typeof res.content === "string" ? res.content : "";
     await deductCredits(state.userId,"coding")
    return{
        ...state,
        aiResponse:data,
        artifacts:[]
    }
  } catch (error) {
      return{
      ...state,
      aiResponse:error?.data?.message || "Failed to Generate code",
       artifacts:[]
    }
  }
}