
import { GoogleGenAI, Type } from "@google/genai";
import { CVData, Experience, Education } from "./types";

// Always use process.env.API_KEY directly as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function extractCVData(fileBase64: string, mimeType: string): Promise<Partial<CVData>> {
  const model = 'gemini-3-flash-preview';
  
  const prompt = `
    Act as an expert recruitment system. Extract structured data from the provided CV document.
    Map the information to the following JSON structure. If information is missing, use an empty string. Do not use "null" or "N/A".
    
    Fields:
    - firstName, lastName
    - jobTitle (Current or most relevant)
    - phone, email
    - cityCountry
    - experiences (Array: companyName, jobTitle, startDate, endDate, description)
    - education (Array: schoolName, degree, startDate, endDate)
    - skills (Comma separated string)
    - keywords (Relevant industry terms)
    
    Strictly output only valid JSON.
  `;

  // Updated to follow the guideline structure for multi-part content.
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { text: prompt },
        {
          inlineData: {
            data: fileBase64,
            mimeType: mimeType
          }
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          firstName: { type: Type.STRING },
          lastName: { type: Type.STRING },
          jobTitle: { type: Type.STRING },
          phone: { type: Type.STRING },
          email: { type: Type.STRING },
          cityCountry: { type: Type.STRING },
          skills: { type: Type.STRING },
          keywords: { type: Type.STRING },
          experiences: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                companyName: { type: Type.STRING },
                jobTitle: { type: Type.STRING },
                startDate: { type: Type.STRING },
                endDate: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            }
          },
          education: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                schoolName: { type: Type.STRING },
                degree: { type: Type.STRING },
                startDate: { type: Type.STRING },
                endDate: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  try {
    const text = response.text || '{}';
    return JSON.parse(text);
  } catch (error) {
    console.error("Error parsing extraction response:", error);
    return {};
  }
}

export async function generateCVContent(data: CVData): Promise<CVData> {
  const model = 'gemini-3-flash-preview';
  
  const prompt = `
    Act as a professional CV writer specializing in ATS-friendly resumes.
    Generate optimized CV content based on the following user input:
    
    Name: ${data.firstName} ${data.lastName}
    Job Title: ${data.jobTitle}
    Skills: ${data.skills}
    Keywords: ${data.keywords || ''}
    Experiences: ${data.experiences.map(e => `${e.jobTitle} at ${e.companyName}: ${e.description}`).join('; ')}
    
    Requirements:
    1. Professional Profile: A 2-4 sentence summary of the user's career arc. Achievement-oriented and calm. If no data, leave blank.
    2. Experience Bullets: For EACH experience provided, transform the description into EXACTLY 3 bullet points starting with strong action verbs.
    3. Skills: Infer up to 8 relevant professional skills. If none can be inferred, leave as an empty array.
    
    If any information is not provided or cannot be inferred, leave it blank or as an empty array. Do not use "null", "N/A", or placeholder text.
    Output exactly as JSON.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          profile: { type: Type.STRING },
          experiences: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                bullets: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["id", "bullets"]
            }
          },
          generatedSkills: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["profile", "experiences", "generatedSkills"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text || '{}');
    
    const updatedExperiences = data.experiences.map((exp, idx) => ({
      ...exp,
      bullets: result.experiences[idx]?.bullets || [
        "Managed core responsibilities effectively.",
        "Collaborated with team members to achieve goals.",
        "Optimized workflow processes for better efficiency."
      ]
    }));

    return {
      ...data,
      profile: result.profile || '',
      experiences: updatedExperiences,
      generatedSkills: result.generatedSkills || []
    };
  } catch (error) {
    console.error("Error parsing Gemini response:", error);
    return data;
  }
}
