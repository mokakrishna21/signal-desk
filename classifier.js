export const queueIds = ["bug", "feature", "question", "feedback"];

export function wordsFrom(text) {
  return text.normalize("NFKC").toLowerCase().replace(/[‘’]/g, "'")
    .match(/[a-z]+(?:'[a-z]+)?/g) ?? [];
}

function stem(word) {
  if (word.length < 5) return word;
  return word.replace(/(ies)$/, "y").replace(/(ing|ed|s)$/, "");
}

export function extractFeatures(words) {
  const features = new Set();
  words.forEach((word, index) => {
    const root = stem(word);
    features.add(root);
    if (index > 0) features.add(stem(words[index - 1]) + " " + root);
  });
  return features;
}

export function encode(features, vocabulary) {
  const indices = [];
  let matchedWords = 0;
  for (const feature of features) {
    const index = vocabulary[feature];
    if (!Number.isInteger(index)) continue;
    const isPhrase = feature.includes(" ");
    if (!isPhrase) matchedWords++;
    indices.push({ index, weight: isPhrase ? 1.45 : 1 });
  }
  const norm = Math.hypot(...indices.map(({ weight }) => weight)) || 1;
  return {
    matchedWords,
    vector: indices.map(({ index, weight }) => ({ index, weight: weight / norm }))
  };
}

export function softmax(values) {
  const largest = Math.max(...values);
  const exponents = values.map(value => Math.exp(value - largest));
  const sum = exponents.reduce((total, value) => total + value, 0);
  return exponents.map(value => value / sum);
}

export function classify(text, model) {
  const { matchedWords, vector } = encode(extractFeatures(wordsFrom(text)), model.vocabulary);
  const scores = softmax(model.weights.map(row =>
    vector.reduce((total, { index, weight }) => total + row[index] * weight, 0)
  ));
  const ranked = queueIds.map((id, index) => ({ id, score: scores[index] }))
    .sort((a, b) => b.score - a.score);
  const [top, second] = ranked;
  return {
    ranked,
    queue: matchedWords >= 2 && top.score >= 0.49 && top.score - second.score >= 0.17
      ? top.id
      : null
  };
}
