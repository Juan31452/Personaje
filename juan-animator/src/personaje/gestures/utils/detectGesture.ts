
export const detectGesture = (dialogue: string, wordIndex: number) => {
  const words = dialogue.split(/\s+/).filter(Boolean);

  let questionStart = -1;
  let questionEnd = -1;

  let exclamationStart = -1;
  let exclamationEnd = -1;

  words.forEach((word, index) => {
    if (word.includes("¿")) {
      questionStart = index;
    }

    if (word.includes("?") && questionStart !== -1) {
      questionEnd = index;
    }

    if (word.includes("¡")) {
      exclamationStart = index;
    }

    if (word.includes("!") && exclamationStart !== -1) {
      exclamationEnd = index;
    }
  });

  switch (true) {
    case questionStart !== -1 &&
      questionEnd !== -1 &&
      wordIndex >= questionStart &&
      wordIndex <= questionEnd:
      return "thinking";

    case exclamationStart !== -1 &&
      exclamationEnd !== -1 &&
      wordIndex >= exclamationStart &&
      wordIndex <= exclamationEnd:
      return "wavingRight";

    default:
      return null;
  }
};
