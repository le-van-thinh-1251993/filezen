"use server";

import { ActionState } from "@/types/actions";
import { randomBytes } from "crypto";

function generatePassword(
  length: number,
  useUppercase: boolean,
  useLowercase: boolean,
  useNumbers: boolean,
  useSymbols: boolean
): string {
  let charset = "";
  if (useUppercase) charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (useLowercase) charset += "abcdefghijklmnopqrstuvwxyz";
  if (useNumbers) charset += "0123456789";
  if (useSymbols) charset += "!@#$%^&*()_+-=[]{}|;:,.<>?";

  if (charset.length === 0) {
    throw new Error("At least one character type must be selected");
  }

  const password: string[] = [];
  const randomBytesArray = randomBytes(length * 2);

  for (let i = 0; i < length; i++) {
    const randomIndex = randomBytesArray[i] % charset.length;
    password.push(charset[randomIndex]);
  }

  return password.join("");
}

export async function passwordGeneratorAction(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  try {
    const length = parseInt(formData.get("length") as string) || 16;
    const useUppercase = formData.get("useUppercase") === "true";
    const useLowercase = formData.get("useLowercase") === "true";
    const useNumbers = formData.get("useNumbers") === "true";
    const useSymbols = formData.get("useSymbols") === "true";

    if (length < 4 || length > 128) {
      return {
        success: false,
        error: "Password length must be between 4 and 128 characters",
      };
    }

    if (!useUppercase && !useLowercase && !useNumbers && !useSymbols) {
      return {
        success: false,
        error: "At least one character type must be selected",
      };
    }

    const password = generatePassword(
      length,
      useUppercase,
      useLowercase,
      useNumbers,
      useSymbols
    );

    return {
      success: true,
      result: JSON.stringify({
        password,
        length,
      }),
    };
  } catch (error) {
    console.error("Password generation error:", error);
    return {
      success: false,
      error: "Failed to generate password",
    };
  }
}
