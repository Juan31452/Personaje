
import type { PoseName } from "../../extras/poses";

export const detectGreeting = (
  dialogue: string,
  wordIndex: number
): PoseName | null => {
  const words = dialogue.split(/\s+/).filter(Boolean);

  const greetings = [
    ["hola", "que", "tal"],
    ["buenos", "días"],
    ["buenas", "tardes"],
    ["buenas", "noches"],
  ];

  for (const greeting of greetings) {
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