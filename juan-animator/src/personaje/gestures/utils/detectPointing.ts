
import type { PoseName } from "../../extras/poses";

export const detectPointing = (
  dialogue: string,
  wordIndex: number
): PoseName | null => {
  
  
  const words = dialogue.split(/\s+/).filter(Boolean);

  const pointingPhrases = [
    ["te", "lo", "cuento"],
    ["mira", "esto"],
    ["observa", "aquí"],
    ["te", "muestro", "esto"],
    ["por", "ejemplo"],
  ];

  for (const phrase of pointingPhrases) {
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
        return "pointing";
      }
    }
  }

  return null;
};
