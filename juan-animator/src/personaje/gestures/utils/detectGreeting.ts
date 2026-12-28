
import type { PoseName } from "../../extras/poses";
import { GESTURE_KEYWORDS } from "./gestureKeywords";

export const detectGreeting = (
  dialogue: string,
  wordIndex: number
): PoseName | null => {
  const words = dialogue.split(/\s+/).filter(Boolean);

  for (const greeting of GESTURE_KEYWORDS.wavingLeft) {
    for (let i = 0; i <= words.length - greeting.length; i++) {
      const matches = greeting.every((word, offset) => {
        const currentWord = words[i + offset]
          .toLowerCase()
          .replace(/[.,!?¿¡;:]/g, "");

        return currentWord === word;
      });

      if (
        matches &&
        wordIndex >= i &&
        wordIndex < i + greeting.length
      ) {
        return "wavingLeft";
      }
    }
  }

  return null;
};
