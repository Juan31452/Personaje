
import type { PoseName } from "../../extras/poses";
import { GESTURE_KEYWORDS } from "./gestureKeywords";

export const detectRaisedEyebrows = (
  dialogue: string,
  wordIndex: number
): PoseName | null => {
  const words = dialogue.split(/\s+/).filter(Boolean);

  for (const phrase of GESTURE_KEYWORDS.raisedEyebrows) {
    for (let i = 0; i <= words.length - phrase.length; i++) {
      const matches = phrase.every((word, offset) => {
        const currentWord = words[i + offset]
          .toLowerCase()
          .replace(/[.,!?¿¡;:]/g, "");

        return currentWord === word;
      });

      if (
        matches &&
        wordIndex >= i &&
        wordIndex < i + phrase.length
      ) {
        return "raisedEyebrows";
      }
    }
  }

  return null;
};
