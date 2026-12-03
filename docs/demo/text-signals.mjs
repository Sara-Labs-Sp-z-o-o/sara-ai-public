export const samples = [
  {
    label: "At the lake",
    text: "We left at six. The lake was still. At the end of the pier, we sat and watched the birds.",
  },
  {
    label: "Weather notice",
    text: "Although the forecast had predicted clear skies, the organizers postponed the crossing because strong winds made the shoreline inaccessible.",
  },
  {
    label: "Short words, implied meaning",
    text: "He said it was fine. Then he put the key on the desk and went out.",
  },
];

export function measureText(text) {
  const wordSegmenter = new Intl.Segmenter("en", { granularity: "word" });
  const sentenceSegmenter = new Intl.Segmenter("en", { granularity: "sentence" });
  const wordsOf = (value) => [...wordSegmenter.segment(value)]
    .filter(({ isWordLike }) => isWordLike)
    .map(({ segment }) => segment.toLocaleLowerCase("en"));

  const words = wordsOf(text);
  const sentences = [...sentenceSegmenter.segment(text)]
    .filter(({ segment }) => wordsOf(segment).length > 0).length;
  return {
    words: words.length,
    wordsPerSentence: sentences ? words.length / sentences : 0,
    uniqueWords: new Set(words).size,
    longWords: words.filter((word) => [...word].filter((character) => /\p{L}/u.test(character)).length >= 7).length,
  };
}
