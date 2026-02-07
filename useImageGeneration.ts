
// FIX: Import React to make React namespace available for types like React.Dispatch
import React, { useState, useCallback } from 'react';
import { GoogleGenAI, Modality, Part } from "@google/genai";
import { GeneratedImage, ImageFile, ModelCategory, KidsGender } from '../types';
import { LOADING_MESSAGES } from '../constants';

// Helper function to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
  });
};

export const useImageGeneration = () => {
  // State for all inputs
  const [clothingImage, setClothingImage] = useState<ImageFile | null>(null);
  const [modelImage, setModelImage] = useState<ImageFile | null>(null);
  const [modelCategory, setModelCategory] = useState<ModelCategory>('women');
  const [kidsGender, setKidsGender] = useState<KidsGender>('girl');

  // State for controls
  const [changePose, setChangePose] = useState(false);
  const [changeBackground, setChangeBackground] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');

  // State for generation process
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = useCallback((
    setter: React.Dispatch<React.SetStateAction<ImageFile | null>>,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        setError("File size exceeds 4MB. Please upload a smaller image.");
        return;
      }
      setError(null);
      setter({
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }
  }, []);

  const onGenerate = useCallback(async () => {
    if (!clothingImage) {
      setError("Please upload a clothing image first.");
      return;
    }

    setIsLoading(true);
    setGeneratedImages([]);
    setError(null);
    
    let messageIndex = 0;
    const updateMessage = () => {
      setLoadingMessage(LOADING_MESSAGES[messageIndex]);
      messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
    };
    updateMessage();
    const messageInterval = setInterval(updateMessage, 3000);

    try {
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
      
      let prompt = `You are a professional fashion photographer AI. Your task is to visualize the input clothing on a model with PHOTOREALISTIC accuracy and perfect fit.\n`;
      prompt += `STRICT RULE: You must NOT generate random clothing. You must apply the EXACT pixels, patterns, and graphics from the input clothing image onto the generated model.\n`;
      
      // Determine model description string
      let modelDesc = modelCategory === 'kids' 
        ? `a photorealistic child model (${kidsGender}, age 8-10 years)` 
        : `a professional ${modelCategory} fashion model`;

      if (modelImage) {
        // Scenario 1: Model Image Provided
        prompt += `\nTask: Composite the clothing/outfit (Image 1) onto the provided model (Image 2).\n`;
        prompt += `CRITICAL REQUIREMENTS:\n`;
        prompt += `1. **CLOTHING TRANSFER**: The clothing from Image 1 must be worn by the model in Image 2. \n`;
        prompt += `   - **MULTI-ITEM DETECTION**: If Image 1 contains a set (e.g., T-shirt AND Shorts), you MUST transfer BOTH items. Do NOT ignore the bottoms.\n`;
        prompt += `   - STRICTLY PRESERVE the pattern, logo, text, graphics, texture, and color of the input clothing. Do not simplify or alter the design.\n`;
        prompt += `2. **MODEL IDENTITY**: Keep the face and body features of the model in Image 2 exactly as they are.\n`;
        prompt += `3. **FIT**: Warp the clothing naturally to follow the body shape and pose of the model.\n`;
        
        if (changePose) {
          prompt += `4. POSE: Adjust the model's pose to be more dynamic while maintaining identity.\n`;
        } else {
          prompt += `4. POSE: Retain the model's exact original pose.\n`;
        }

        if (changeBackground) {
          prompt += `5. BACKGROUND: Replace the background with a professional fashion studio or lifestyle setting.\n`;
        }

      } else {
        // Scenario 2: No Model Image (Generation Mode)
        prompt += `\nTask: Generate a high-quality fashion photo of ${modelDesc} wearing the clothing from Image 1.\n`;
        prompt += `CRITICAL REQUIREMENTS:\n`;
        prompt += `1. **OUTFIT ACCURACY**: The model must wear the EXACT clothing from Image 1. \n`;
        prompt += `   - **SETS/OUTFITS**: If Image 1 contains a TOP and BOTTOM (e.g., T-shirt + Shorts), you MUST apply BOTH to the model. Do NOT crop the image to just the top. Do NOT replace the shorts with generic pants.\n`;
        prompt += `   - **TEXTURE & LOGOS**: Preserve all logos, text, prints, and textures exactly. Do not distort, crop, or misspell text.\n`;
        
        if (modelCategory === 'kids') {
             prompt += `2. **KIDS FIT & PROPORTIONS**: \n`;
             prompt += `   - The input clothing is likely adult-sized or flat-lay. You must INTELLIGENTLY SCALE it down to fit a child's body.\n`;
             prompt += `   - The fit should be natural and age-appropriate (not oversized/baggy unless the style demands it).\n`;
             prompt += `   - **SHOULDER/NECK**: Adjust the neckline and shoulder width to match the child's anatomy perfectly.\n`;
             prompt += `   - **LOGO PLACEMENT**: If there is a graphic on the chest, ensure it is centered and proportionally correct for a child's torso. Do not stretch it.\n`;
        } else {
             prompt += `2. **FIT**: Warp the clothing naturally to follow the body shape.\n`;
        }
        
        if (changePose) {
           prompt += `3. POSE: Generate a dynamic, natural fashion pose.\n`;
        } else {
           prompt += `3. POSE: Generate a standard front-facing or 3/4 view fashion pose showing the outfit clearly.\n`;
        }

        if (changeBackground) {
           prompt += `4. BACKGROUND: Use a complementary lifestyle or outdoor background (e.g., park, city street, bright room).\n`;
        } else {
           prompt += `4. BACKGROUND: Use a clean, neutral studio background that highlights the clothing.\n`;
        }
      }

      if (customPrompt) {
        prompt += `\nADDITIONAL INSTRUCTIONS: ${customPrompt}\n`;
      }

      prompt += `\nOUTPUT QUALITY: Generate a highly detailed, 4k photorealistic image. Lighting should be cinematic and flattering.`;

      const imageParts: Part[] = [];
      const clothingB64 = await fileToBase64(clothingImage.file);
      imageParts.push({ inlineData: { data: clothingB64, mimeType: clothingImage.file.type } });

      if (modelImage) {
        const modelB64 = await fileToBase64(modelImage.file);
        imageParts.push({ inlineData: { data: modelB64, mimeType: modelImage.file.type } });
      }

      const newImages: GeneratedImage[] = [];

      for (let i = 0; i < 4; i++) {
        updateMessage(); 
        
        let variationInstruction = "";
        if (i === 0) {
            variationInstruction = "Generate the primary shot. Front facing, clear view of the outfit.";
        } else {
            variationInstruction = `Variation ${i+1}: Change the pose slightly (e.g., hands in pockets, walking, looking away). CRITICAL: The clothing MUST look IDENTICAL to the previous shots. Do not change the outfit details or color.`;
        }

        const variationPrompt = `${prompt}\n\n${variationInstruction}`;
        
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [...imageParts, { text: variationPrompt }] },
          config: {
              responseModalities: [Modality.IMAGE],
          },
        });
        
        const imageResponsePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

        if (imageResponsePart?.inlineData) {
            const base64ImageBytes: string = imageResponsePart.inlineData.data;
            const imageUrl = `data:image/png;base64,${base64ImageBytes}`;
            
            newImages.push({
              id: `variation_${i + 1}`,
              src: imageUrl,
              prompt: prompt,
            });
        } else {
            console.warn(`No image generated for variation: ${i + 1}`);
        }
      }

      if (newImages.length === 0) {
         throw new Error("No images could be generated. The model might be overwhelmed or the input invalid.");
      }

      if (newImages.length < 4) {
          // We don't error out completely if we got at least one, just show what we have
          console.warn(`Only generated ${newImages.length} images.`);
      }

      setGeneratedImages(newImages);

    } catch (err: any) {
      console.error(err);
      setError(`An error occurred during image generation: ${err.message || 'Please try again.'}`);
    } finally {
      setIsLoading(false);
      clearInterval(messageInterval);
      setLoadingMessage('');
    }
  }, [clothingImage, modelImage, modelCategory, kidsGender, changePose, changeBackground, customPrompt]);

  const onReset = useCallback(() => {
    // Revoke all blob URLs to prevent memory leaks
    if (clothingImage) URL.revokeObjectURL(clothingImage.previewUrl);
    if (modelImage) URL.revokeObjectURL(modelImage.previewUrl);

    setClothingImage(null);
    setModelImage(null);
    // Reset options to defaults
    setModelCategory('women');
    setKidsGender('girl');
    setChangePose(false);
    setChangeBackground(false);
    setCustomPrompt('');
    setGeneratedImages([]);
    setError(null);
    setIsLoading(false);
    
    // Reset file input fields
    const inputs = document.querySelectorAll('input[type="file"]');
    inputs.forEach(input => (input as HTMLInputElement).value = '');

  }, [clothingImage, modelImage]);

  return {
    clothingImage,
    modelImage,
    modelCategory,
    kidsGender,
    changePose,
    changeBackground,
    customPrompt,
    generatedImages,
    isLoading,
    loadingMessage,
    error,
    handleFileChange,
    setClothingImage,
    setModelImage,
    setModelCategory,
    setKidsGender,
    setChangePose,
    setChangeBackground,
    setCustomPrompt,
    onGenerate,
    onReset,
  };
};
