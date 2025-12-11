"use server";

import { ActionState } from "@/types/actions";

/**
 * Case Converter - Convert text to different cases
 * Supports: UPPERCASE, lowercase, Title Case, Sentence case, aLtErNaTiNg CaSe
 */
export async function caseConverterAction(
  prevState: any,
  formData: FormData
): Promise<ActionState & { results?: { [key: string]: string } }> {
  try {
    const text = formData.get("text") as string | null;
    
    if (!text || text.trim().length === 0) {
      return { success: false, error: "Please enter some text to convert." };
    }

    // Generate all case variations
    const results = {
      uppercase: text.toUpperCase(),
      lowercase: text.toLowerCase(),
      titleCase: toTitleCase(text),
      sentenceCase: toSentenceCase(text),
      capitalizeWords: capitalizeWords(text),
      alternatingCase: toAlternatingCase(text),
      inverseCase: toInverseCase(text),
    };

    return {
      success: true,
      results,
    };
  } catch (error) {
    console.error("Case converter error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to convert text case.",
    };
  }
}

// Helper functions
function toTitleCase(text: string): string {
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function toSentenceCase(text: string): string {
  return text
    .toLowerCase()
    .split('. ')
    .map(sentence => sentence.charAt(0).toUpperCase() + sentence.slice(1))
    .join('. ');
}

function capitalizeWords(text: string): string {
  return text
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function toAlternatingCase(text: string): string {
  return text
    .split('')
    .map((char, i) => i % 2 === 0 ? char.toLowerCase() : char.toUpperCase())
    .join('');
}

function toInverseCase(text: string): string {
  return text
    .split('')
    .map(char => {
      if (char === char.toUpperCase()) {
        return char.toLowerCase();
      } else {
        return char.toUpperCase();
      }
    })
    .join('');
}
