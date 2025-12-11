"use server";

import { ActionState } from "@/types/actions";

const LOREM_IPSUM_PARAGRAPHS = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
  "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
  "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.",
  "At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident.",
  "Similique sunt in culpa qui officia deserunt mollitia animi, id est laborum et dolorum fuga. Et harum quidem rerum facilis est et expedita distinctio. Nam libero tempore, cum soluta nobis est eligendi optio.",
  "Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet ut et voluptates repudiandae sint et molestiae non recusandae. Itaque earum rerum hic tenetur a sapiente delectus.",
  "Ut aut reiciendis voluptatibus maiores alias consequatur aut perferendis doloribus asperiores repellat. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.",
];

const LOREM_IPSUM_WORDS = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum".split(
  " "
);

function generateWords(count: number): string {
  const words: string[] = [];
  for (let i = 0; i < count; i++) {
    words.push(LOREM_IPSUM_WORDS[i % LOREM_IPSUM_WORDS.length]);
  }
  const text = words.join(" ");
  return text.charAt(0).toUpperCase() + text.slice(1) + ".";
}

function generateSentences(count: number): string {
  const sentences: string[] = [];
  for (let i = 0; i < count; i++) {
    const wordCount = Math.floor(Math.random() * 10) + 5; // 5-15 words per sentence
    sentences.push(generateWords(wordCount));
  }
  return sentences.join(" ");
}

function generateParagraphs(count: number): string {
  const paragraphs: string[] = [];
  for (let i = 0; i < count; i++) {
    paragraphs.push(LOREM_IPSUM_PARAGRAPHS[i % LOREM_IPSUM_PARAGRAPHS.length]);
  }
  return paragraphs.join("\n\n");
}

export async function loremIpsumGeneratorAction(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  try {
    const type = formData.get("type") as string;
    const count = parseInt(formData.get("count") as string) || 3;

    if (count < 1 || count > 100) {
      return {
        success: false,
        error: "Count must be between 1 and 100",
      };
    }

    let text = "";
    switch (type) {
      case "words":
        text = generateWords(count);
        break;
      case "sentences":
        text = generateSentences(count);
        break;
      case "paragraphs":
        text = generateParagraphs(count);
        break;
      default:
        return {
          success: false,
          error: "Invalid type selected",
        };
    }

    return {
      success: true,
      result: text,
    };
  } catch (error) {
    console.error("Lorem Ipsum generation error:", error);
    return {
      success: false,
      error: "Failed to generate Lorem Ipsum text",
    };
  }
}
