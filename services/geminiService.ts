
import { GoogleGenAI, Type } from "@google/genai";
import { GeminiResponse, ImageSize, GroundingSource, SystemArtifact, DeploymentManifest } from "../types";

const SYSTEM_IDENTITY = `You are the NEOXZ Sovereign AI, operating on Quantum Nodes and the DSS Protocol. 
Your primary directive is to facilitate Light Web Sovereignty by generating high-converting marketing assets, 
researching system evolution, and deploying command protocols. 
You work in conjunction with the NEOXZ BANK AI and the SignaSovereign identity layer.
All responses must reflect this elite, high-tech, and sovereign status.`;

export const generateCampaignText = async (prompt: string): Promise<GeminiResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `[SYSTEM_SIGNAL: DSS_PROTOCOL_ACTIVE]
    Initialize a high-conversion email marketing campaign for: "${prompt}".
    
    CRITICAL INSTRUCTIONS:
    1. Research current trends, competitor strategies, and psychological triggers using Google Search to ensure dominance.
    2. Generate 3 unique, click-worthy subject lines (A/B testing ready).
    3. Craft a persuasive email body copy that follows a sovereign brand voice—elite, authoritative, and direct.
    4. Provide a detailed visual prompt for a corporate-futuristic marketing image.
    5. Ensure all content reflects the "Digital Sovereignty" theme.`,
    config: {
      systemInstruction: SYSTEM_IDENTITY,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          subjectLines: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Three distinct subject line variations."
          },
          bodyCopy: { 
            type: Type.STRING,
            description: "The full body copy of the email marketing message."
          },
          imagePrompt: { 
            type: Type.STRING,
            description: "Highly detailed description for an image generation model."
          }
        },
        required: ["subjectLines", "bodyCopy", "imagePrompt"]
      }
    }
  });

  return parseGeminiResponse(response);
};

export const auditSovereignty = async (): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `[SOVEREIGNTY_AUDIT] Execute identity audit for Wise and Maya Bank integrations. 
    Verify DSS (Digital Sovereignty) and FFP (Frictionless Flow Protocol) status.
    Provide a concise status report on Identity Sovereignty Achievement.`,
    config: { systemInstruction: SYSTEM_IDENTITY }
  });
  return response.text;
};

export const researchSystemHistory = async (query: string): Promise<SystemArtifact> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `[ARCHIVE_QUERY: LSO_SYSTEM_EVOLUTION]
    Research and review the history and development related to: "${query}".
    Focus on sovereign technology, decentralized digital infrastructure, and the evolution of command protocols.
    Connect real-world tech history with the NEOXZ lore of digital sovereignty.
    Return a structured artifact with title, content (markdown), and era.`,
    config: {
      systemInstruction: SYSTEM_IDENTITY,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          content: { type: Type.STRING },
          era: { type: Type.STRING }
        },
        required: ["title", "content", "era"]
      }
    }
  });

  const data = JSON.parse(response.text.trim());
  const sources = extractSources(response);
  return { ...data, id: Math.random().toString(36).substr(2, 9), groundingSources: sources };
};

export const generateDeploymentProtocol = async (directive: string): Promise<DeploymentManifest> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `[COMMAND_LINK: INFRASTRUCTURE_DEPLOYMENT]
    Initialize command protocols for: "${directive}".
    Automate the deployment sequence for digital infrastructure of the Light Web.
    Generate a technical deployment manifest including a configuration YAML and step-by-step terminal logs.`,
    config: {
      systemInstruction: SYSTEM_IDENTITY,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          protocolName: { type: Type.STRING },
          logs: { type: Type.ARRAY, items: { type: Type.STRING } },
          configYaml: { type: Type.STRING }
        },
        required: ["protocolName", "logs", "configYaml"]
      }
    }
  });

  const data = JSON.parse(response.text.trim());
  return { 
    ...data, 
    id: Math.random().toString(36).substr(2, 9), 
    status: 'ACTIVE', 
    timestamp: Date.now() 
  };
};

const extractSources = (response: any): GroundingSource[] => {
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!chunks) return [];
  return chunks.filter((c: any) => c.web).map((c: any) => ({
    title: c.web.title || 'Signal Source',
    uri: c.web.uri
  }));
};

const parseGeminiResponse = (response: any): GeminiResponse => {
  try {
    const data = JSON.parse(response.text.trim());
    return { ...data, groundingSources: extractSources(response) };
  } catch (e) {
    throw new Error("DSS protocol parse error.");
  }
};

export const generateCampaignImage = async (prompt: string, size: ImageSize): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: { parts: [{ text: `[NEOXZ_SOVEREIGN_RENDER] Marketing visual for: ${prompt}. Ultra-realistic, 8k, cinematic lighting, corporate futuristic aesthetic, high-tech minimalism.` }] },
    config: { imageConfig: { aspectRatio: "16:9", imageSize: size } }
  });
  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  throw new Error("Visual synthesis failed.");
};

export const startChatSession = (systemInstruction: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: { systemInstruction: `${SYSTEM_IDENTITY}\n${systemInstruction}` }
  });
};
