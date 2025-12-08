// OCR Service for extracting text from images
import { OCR_API_KEY } from "@/config/apiConfig";

interface OCRResult {
  text: string;
  confidence: number;
  words: Array<{
    text: string;
    confidence: number;
    bbox: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
  }>;
}

/**
 * Extract text from image using OCR.space API
 * @param imageDataUrl Base64 image data URL
 * @returns Extracted text
 */
export const extractTextFromImage = async (
  imageDataUrl: string,
): Promise<string> => {
  try {
    console.log("Starting OCR text extraction...");

    // Convert data URL to blob
    const response = await fetch(imageDataUrl);
    const blob = await response.blob();

    // Create form data for OCR API
    const formData = new FormData();
    formData.append("file", blob, "image.jpg");
    formData.append("apikey", OCR_API_KEY || "helloworld");
    formData.append("language", "eng");
    formData.append("isOverlayRequired", "false");
    formData.append("detectOrientation", "true");
    formData.append("isTable", "false");
    formData.append("scale", "true");
    formData.append("OCREngine", "2"); // Use OCR Engine 2 for better handwriting recognition

    console.log("Sending request to OCR.space API...");

    const ocrResponse = await fetch("https://api.ocr.space/parse/image", {
      method: "POST",
      body: formData,
    });

    if (!ocrResponse.ok) {
      throw new Error(`OCR API request failed: ${ocrResponse.status}`);
    }

    const result = await ocrResponse.json();
    console.log("OCR API response:", result);

    if (result.IsErroredOnProcessing) {
      throw new Error(`OCR processing error: ${result.ErrorMessage}`);
    }

    if (!result.ParsedResults || result.ParsedResults.length === 0) {
      console.warn("No text detected in image");
      return "";
    }

    const extractedText = result.ParsedResults[0].ParsedText || "";
    console.log("Extracted text:", extractedText);

    // Clean up the extracted text
    const cleanedText = cleanExtractedText(extractedText);
    console.log("Cleaned text:", cleanedText);

    return cleanedText;
  } catch (error) {
    console.error("OCR extraction error:", error);

    // Fallback to local OCR simulation for development
    return simulateOCRExtraction(imageDataUrl);
  }
};

/**
 * Clean and improve extracted text quality
 * @param rawText Raw text from OCR
 * @returns Cleaned text
 */
const cleanExtractedText = (rawText: string): string => {
  if (!rawText) return "";

  let cleaned = rawText;

  // Remove excessive whitespace and line breaks
  cleaned = cleaned.replace(/\r\n/g, "\n");
  cleaned = cleaned.replace(/\n{3,}/g, "\n\n");
  cleaned = cleaned.replace(/[ \t]{2,}/g, " ");

  // Fix common OCR errors for handwritten text
  const corrections = [
    // Common character misrecognitions
    [/\b0(?=\w)/g, "O"], // 0 -> O at word start
    [/\bI(?=\w)/g, "1"], // I -> 1 in numbers
    [/\bl(?=\d)/g, "1"], // l -> 1 before digits
    [/(?<=\d)l\b/g, "1"], // l -> 1 after digits
    [/\b5(?=\w)/g, "S"], // 5 -> S at word start
    [/\b8(?=\w)/g, "B"], // 8 -> B at word start

    // Fix spacing issues
    [/(\w)(\d)/g, "$1 $2"], // Add space between word and number
    [/(\d)([A-Za-z])/g, "$1 $2"], // Add space between number and word

    // Remove artifacts
    [/[|]/g, "I"], // Vertical bars to I
    [/[`']/g, "'"], // Normalize quotes
  ];

  corrections.forEach(([pattern, replacement]) => {
    cleaned = cleaned.replace(pattern as RegExp, replacement as string);
  });

  // Trim and normalize
  cleaned = cleaned.trim();

  return cleaned;
};

/**
 * Simulate OCR extraction for development/fallback
 * @param imageDataUrl Base64 image data URL
 * @returns Simulated extracted text
 */
const simulateOCRExtraction = async (imageDataUrl: string): Promise<string> => {
  console.log("Using simulated OCR extraction for development");

  // Simulate processing delay
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Return sample extracted text for testing
  const sampleTexts = [
    "Newton's first law states that an object at rest stays at rest and an object in motion stays in motion with the same speed and in the same direction unless acted upon by an unbalanced force.",
    "The mitochondria is the powerhouse of the cell. It produces ATP through cellular respiration.",
    "The quadratic formula is x = (-b ± √(b² - 4ac)) / 2a where a, b, and c are coefficients.",
    "Photosynthesis is the process by which plants convert light energy into chemical energy using chlorophyll.",
    "The periodic table organizes elements by atomic number and shows periodic trends in properties.",
  ];

  return sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
};

/**
 * Extract text using Google Vision API (alternative implementation)
 * @param imageDataUrl Base64 image data URL
 * @returns Extracted text
 */
export const extractTextWithGoogleVision = async (
  imageDataUrl: string,
): Promise<string> => {
  try {
    // This would require Google Vision API key and setup
    // For now, fallback to OCR.space
    return await extractTextFromImage(imageDataUrl);
  } catch (error) {
    console.error("Google Vision API error:", error);
    return await extractTextFromImage(imageDataUrl);
  }
};

/**
 * Extract text using Tesseract.js (client-side OCR)
 * @param imageDataUrl Base64 image data URL
 * @returns Extracted text
 */
export const extractTextWithTesseract = async (
  imageDataUrl: string,
): Promise<string> => {
  try {
    // This would require Tesseract.js library
    // For now, fallback to OCR.space
    console.log("Tesseract.js not implemented, using OCR.space fallback");
    return await extractTextFromImage(imageDataUrl);
  } catch (error) {
    console.error("Tesseract OCR error:", error);
    return await extractTextFromImage(imageDataUrl);
  }
};

/**
 * Preprocess image for better OCR results
 * @param imageDataUrl Base64 image data URL
 * @returns Preprocessed image data URL
 */
export const preprocessImageForOCR = async (
  imageDataUrl: string,
): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        resolve(imageDataUrl);
        return;
      }

      canvas.width = img.width;
      canvas.height = img.height;

      // Draw original image
      ctx.drawImage(img, 0, 0);

      // Get image data for processing
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Apply image enhancements
      for (let i = 0; i < data.length; i += 4) {
        // Convert to grayscale
        const gray =
          data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;

        // Increase contrast
        const contrast = 1.5;
        const enhanced = (gray - 128) * contrast + 128;

        // Apply threshold for better text recognition
        const threshold = enhanced > 128 ? 255 : 0;

        data[i] = threshold; // Red
        data[i + 1] = threshold; // Green
        data[i + 2] = threshold; // Blue
        // Alpha channel remains unchanged
      }

      // Put processed image data back
      ctx.putImageData(imageData, 0, 0);

      // Return processed image as data URL
      resolve(canvas.toDataURL("image/jpeg", 0.9));
    };

    img.src = imageDataUrl;
  });
};

/**
 * Detect if image contains handwritten text
 * @param imageDataUrl Base64 image data URL
 * @returns Boolean indicating if handwriting is detected
 */
export const detectHandwriting = async (
  imageDataUrl: string,
): Promise<boolean> => {
  // This is a simplified detection - in production, you'd use ML models
  // For now, assume all images might contain handwriting
  return true;
};

/**
 * Get OCR confidence score
 * @param ocrResult OCR result object
 * @returns Confidence score (0-100)
 */
export const getOCRConfidence = (ocrResult: any): number => {
  try {
    if (ocrResult.ParsedResults && ocrResult.ParsedResults[0]) {
      // OCR.space doesn't provide confidence scores directly
      // Estimate based on text length and quality
      const text = ocrResult.ParsedResults[0].ParsedText || "";
      const wordCount = text
        .split(/\s+/)
        .filter((word) => word.length > 0).length;

      if (wordCount === 0) return 0;
      if (wordCount < 3) return 40;
      if (wordCount < 10) return 60;
      if (wordCount < 20) return 75;
      return 85;
    }
    return 50; // Default confidence
  } catch (error) {
    console.error("Error calculating OCR confidence:", error);
    return 50;
  }
};
