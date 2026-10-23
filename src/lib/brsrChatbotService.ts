import { collection, getDocs } from "firebase/firestore";
import { firestore } from "./firebase.config";
import brsrChatbotKnowledge from "./brsrChatbotKnowledge";

export const SIMILARITY_THRESHOLD = 0.34;

const QUESTIONS_COLLECTION =
  "chatbot_management/config/questions";
const KEYWORDS_COLLECTION =
  "chatbot_management/config/keywords";

export type ChatbotAnswer = {
  answer: string;
  matchedQuestion: string;
  source: "exact" | "similarity" | "fallback";
};

type Entry = {
  question: string;
  answer: string;
  patterns: string[];
  tags: string[];
  text: string;
  source: "exact" | "fallback";
};

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "can", "could",
  "do", "does", "for", "from", "how", "i", "in", "is", "it",
  "me", "my", "of", "on", "or", "please", "should", "the",
  "to", "what", "when", "where", "which", "who", "why",
  "with", "would", "you", "your", "about", "explain", "define",
]);

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text: string): string[] {
  return normalizeText(text)
    .split(" ")
    .filter((word) => word.length > 1);
}

function meaningfulTokens(text: string): Set<string> {
  return new Set(
    tokenize(text).filter((word) => !STOP_WORDS.has(word)),
  );
}

function buildIdf(documents: string[][]): Map<string, number> {
  const frequency = new Map<string, number>();

  for (const document of documents) {
    for (const word of new Set(document)) {
      frequency.set(word, (frequency.get(word) ?? 0) + 1);
    }
  }

  const total = Math.max(documents.length, 1);
  const idf = new Map<string, number>();

  for (const [word, count] of frequency) {
    idf.set(word, Math.log(1 + total / (1 + count)));
  }

  return idf;
}

function vectorize(
  tokens: string[],
  idf: Map<string, number>,
): Map<string, number> {
  const counts = new Map<string, number>();

  for (const token of tokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }

  const vector = new Map<string, number>();
  const total = Math.max(tokens.length, 1);

  for (const [word, count] of counts) {
    vector.set(word, (count / total) * (idf.get(word) ?? 0));
  }

  return vector;
}

function cosineSimilarity(
  first: Map<string, number>,
  second: Map<string, number>,
): number {
  let dot = 0;
  let firstMagnitude = 0;
  let secondMagnitude = 0;

  for (const value of first.values()) {
    firstMagnitude += value * value;
  }

  for (const value of second.values()) {
    secondMagnitude += value * value;
  }

  for (const [word, value] of first) {
    dot += value * (second.get(word) ?? 0);
  }

  if (!firstMagnitude || !secondMagnitude) return 0;

  return dot /
    (Math.sqrt(firstMagnitude) * Math.sqrt(secondMagnitude));
}

function getLocalEntries(): Entry[] {
  return brsrChatbotKnowledge.map((entry) => ({
    question: entry.patterns[0] ?? entry.text,
    answer: entry.response,
    patterns: entry.patterns,
    tags: entry.tags,
    text: entry.text,
    source: "fallback",
  }));
}

async function getFirestoreEntries(): Promise<Entry[]> {
  const [questionsSnapshot, keywordsSnapshot] = await Promise.all([
    getDocs(collection(firestore, QUESTIONS_COLLECTION)),
    getDocs(collection(firestore, KEYWORDS_COLLECTION)),
  ]);

  const keywords = keywordsSnapshot.docs
    .map((document) => {
      const data = document.data();
      return typeof data["keyword"] === "string" ? data["keyword"] : "";
    })
    .filter(Boolean);

    return questionsSnapshot.docs
    .map((document) => {
      const data = document.data();

      return {
        question:
          typeof data["question"] === "string"
            ? data["question"].trim()
            : "",
        answer:
          typeof data["answer"] === "string"
            ? data["answer"].trim()
            : "",
        patterns: Array.isArray(data["patterns"])
          ? data["patterns"]
          : [],
        tags: [
          ...(Array.isArray(data["tags"]) ? data["tags"] : []),
        ],
        text: typeof data["text"] === "string" ? data["text"] : "",
        source: "exact" as const,
        active: data["active"] !== false,
      };
    })
    .filter(
      (entry) =>
        entry.question.length > 0 &&
        entry.answer.length > 0 &&
        entry.active,
    )
    .map(({ active: _active, ...entry }) => entry);
}

function findAnswer(
  userQuestion: string,
  entries: Entry[],
): ChatbotAnswer | null {
  const normalized = normalizeText(userQuestion);

  if (!normalized || entries.length === 0) return null;

  // 1. Exact match against saved questions and alternate patterns.
  for (const entry of entries) {
    const match = [entry.question, ...entry.patterns].find(
      (pattern) => normalizeText(pattern) === normalized,
    );

    if (match) {
      return {
        answer: entry.answer,
        matchedQuestion: match,
        source: entry.source === "fallback" ? "fallback" : "exact",
      };
    }
  }

  // 2. Find the most relevant similar question.
  const documents = entries.map((entry) =>
    tokenize([
      entry.question,
      ...entry.patterns,
      ...entry.tags,
      entry.text,
    ].join(" ")),
  );

  const idf = buildIdf(documents);
  const questionTokens = meaningfulTokens(userQuestion);

  if (questionTokens.size === 0) return null;

  const questionVector = vectorize(tokenize(userQuestion), idf);
  let bestEntry: Entry | undefined;
  let bestScore = 0;

  entries.forEach((entry, index) => {
    const searchableText = [
      entry.question,
      ...entry.patterns,
    ].join(" ");

    const entryTokens = meaningfulTokens(searchableText);
    const sharedWords = [...questionTokens].filter(
      (word) => entryTokens.has(word),
    ).length;

    // Do not match based on a shared generic tag alone.
    if (sharedWords === 0) return;

    const overlap = sharedWords /
      Math.max(Math.min(questionTokens.size, entryTokens.size), 1);

    const entryVector = vectorize(documents[index] ?? [], idf);
    const similarity = cosineSimilarity(questionVector, entryVector);
    const score = Math.max(similarity, overlap * 0.7);

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  });

  if (bestEntry && bestScore >= SIMILARITY_THRESHOLD) {
    return {
      answer: bestEntry.answer,
      matchedQuestion: bestEntry.question,
      source:
        bestEntry.source === "fallback" ? "fallback" : "similarity",
    };
  }

  return null;
}

export async function findBRSRAnswer(
  userQuestion: string,
): Promise<ChatbotAnswer | null> {
  if (!normalizeText(userQuestion)) return null;

  // Prefer answers managed by the SuperAdmin in Firestore.
  try {
    const firestoreEntries = await getFirestoreEntries();
    const firestoreAnswer = findAnswer(userQuestion, firestoreEntries);

    if (firestoreAnswer) return firestoreAnswer;
  } catch (error) {
    console.error("Failed to load chatbot data from Firestore:", error);
  }

  // If Firestore has no suitable answer, search local knowledge.
  return findAnswer(userQuestion, getLocalEntries());
}
