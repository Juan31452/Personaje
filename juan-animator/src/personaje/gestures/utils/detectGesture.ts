export const detectGesture = (dialogue: string, wordIndex: number) => {
  const words = dialogue.split(/\s+/).filter(Boolean);

  let questionStart = -1;
  let questionEnd = -1;

  words.forEach((word, index) => {
    if (word.includes("¿")) {
      questionStart = index;
    }

    if (word.includes("?") && questionStart !== -1) {
      questionEnd = index;
    }
  });

  if (
    questionStart !== -1 &&
    questionEnd !== -1 &&
    wordIndex >= questionStart &&
    wordIndex <= questionEnd
  ) {
    return "thinking";
  }

  return null;
};