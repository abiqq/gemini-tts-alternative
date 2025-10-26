import { GoogleGenAI, Modality } from "@google/genai";
import { VoiceName, Speaker } from '../types';

const getAiClient = (apiKey: string) => {
  if (!apiKey) {
    throw new Error("API key is not provided.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateSingleSpeakerSpeech = async (text: string, voice: VoiceName, apiKey: string): Promise<string> => {
  const ai = getAiClient(apiKey);
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voice },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error("API did not return audio data.");
  }
  return base64Audio;
};

export const generateMultiSpeakerSpeech = async (prompt: string, speakers: Speaker[], styleInstruction: string, apiKey: string): Promise<string> => {
  const ai = getAiClient(apiKey);
  
  const speakerNames = speakers.map(s => s.name).join(' and ');
  const fullPrompt = `${styleInstruction ? `${styleInstruction}. ` : ''}TTS the following conversation between ${speakerNames}:\n${prompt}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: fullPrompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        multiSpeakerVoiceConfig: {
          speakerVoiceConfigs: speakers.map(speaker => ({
            speaker: speaker.name,
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: speaker.voice }
            }
          }))
        },
      }
    }
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error("API did not return audio data.");
  }
  return base64Audio;
};