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

/**
 * Public FAQ allowlist.
 *
 * Keep this list limited to general BRSR concepts and non-sensitive
 * application guidance. Do not add tenant, report, evidence, user,
 * or organization-specific information here.
 *
 * Guest users use this list only. It does not access Firestore.
 */
const publicBRSRKnowledge: Entry[] = [
  {
  question: "What is BRSR?",
  patterns: [
    "what is brsr",
    "what is the full form of brsr",
    "full form of brsr",
    "what does brsr stand for",
    "define brsr",
    "explain brsr",
    "brsr meaning",
    "what is business responsibility and sustainability reporting",
  ],
  answer:
    "BRSR stands for Business Responsibility and Sustainability Reporting. It is an Indian reporting framework associated with SEBI requirements for eligible listed entities to disclose information about their environmental, social, and governance (ESG) performance and responsible business practices. The applicable requirements depend on the reporting year and the entity's circumstances.",
  tags: ["BRSR", "definition", "ESG", "reporting"],
  text:
    "BRSR means Business Responsibility and Sustainability Reporting. It is a reporting framework for environmental social governance performance and responsible business conduct.",
  source: "fallback",
},
  {
    question: "What are the sections of a BRSR report?",
    answer:
      "The BRSR format is commonly organized into three major sections. Section A covers general disclosures about the entity, its operations, employees, products, and other organizational details. Section B covers management and process disclosures, including policies, governance, and oversight. Section C covers principle-wise performance disclosures against the nine NGRBC principles. Use the official format applicable to your reporting year because requirements and formats may be updated.",
    patterns: [
      "what are the sections of brsr",
      "brsr report sections",
      "explain brsr section a b c",
      "what is section a in brsr",
      "what is section b in brsr",
      "what is section c in brsr",
      "what are section a b and c",
    ],
    tags: ["sections", "Section A", "Section B", "Section C"],
    text:
      "BRSR report format general disclosures management process disclosures principle wise performance Section A Section B Section C",
    source: "fallback",
  },
  {
    question: "What are the nine NGRBC principles?",
    answer:
      "The nine NGRBC principles cover: 1. Ethics, transparency, and accountability. 2. Sustainable and safe goods and services. 3. Employee well-being. 4. Stakeholder responsiveness. 5. Human rights. 6. Environmental protection. 7. Responsible public policy advocacy. 8. Inclusive growth and equitable development. 9. Consumer value and responsibility. Refer to the applicable official NGRBC/BRSR guidance for the exact wording and reporting requirements.",
    patterns: [
      "what are the nine principles of ngrbc",
      "list all nine brsr principles",
      "explain all nine principles of responsible business",
      "what does each brsr principle mean",
      "nine principles of brsr",
    ],
    tags: ["NGRBC", "principles", "responsible business"],
    text:
      "nine NGRBC principles ethics sustainable products employee well being stakeholders human rights environment public policy inclusive growth consumers",
    source: "fallback",
  },
  {
    question: "What does ESG mean?",
    answer:
      "ESG stands for Environmental, Social, and Governance. Environmental factors include matters such as energy use, emissions, and waste. Social factors include employee well-being, human rights, and community impacts. Governance includes ethics, accountability, oversight, and business conduct.",
    patterns: [
      "what is esg",
      "what does esg stand for",
      "explain environmental social and governance",
      "what are environmental social and governance factors",
    ],
    tags: ["ESG", "environmental", "social", "governance"],
    text:
      "ESG environmental social governance emissions energy waste employees human rights community ethics accountability",
    source: "fallback",
  },
  {
    question: "How do I get started with the BRSR application?",
    answer:
      "You can explore the application's public pages before signing in. To work with reports, sign in and open the BRSR reporting area available to your account. Select the appropriate organization and reporting period if those options are available, then follow the sections shown in the application. Available actions depend on your role and organization permissions.",
    patterns: [
      "how do i use this application",
      "how do i navigate the brsr application",
      "where should i start",
      "how do i get started",
      "how do i create a brsr report",
      "how do i start filling the report",
      "how do i fill the forms",
      "how do i use this app",
      "how does this application work",
    ],
    tags: ["application", "getting started", "navigation"],
    text:
      "BRSR application getting started navigate reports organization reporting period forms role permissions",
    source: "fallback",
  },
  {
    question: "What is the purpose of the BRSR application?",
    answer:
      "The BRSR application supports the process of preparing and managing Business Responsibility and Sustainability Reporting information. Depending on your account and role, it may provide access to reporting forms, disclosure information, supporting evidence, and report review workflows. Sign in to see the features available to your organization.",
    patterns: [
      "what does this application do",
      "what is the purpose of this app",
      "what is this brsr application",
      "what features does the application have",
      "what can i do in this application",
    ],
    tags: ["application", "features", "purpose"],
    text:
      "BRSR application purpose reporting disclosures forms supporting evidence report review organization",
    source: "fallback",
  },
  {
    question: "What should I do if I need help with the application?",
    answer:
      "For general BRSR questions, ask about a reporting section, principle, or disclosure topic. For account access, report-specific issues, or organization permissions, sign in and contact your organization's BRSR application administrator. Do not share passwords or sensitive information in a chat message.",
    patterns: [
      "how do i contact support",
      "who should i contact for help",
      "i need help with the application",
      "i found a bug in the application",
      "how do i report an application problem",
    ],
    tags: ["help", "support", "administrator"],
    text:
      "application support help account access report issue organization permissions administrator",
    source: "fallback",
  },
];

async function getFirestoreEntries(): Promise<Entry[]> {
  const [questionsSnapshot, keywordsSnapshot] = await Promise.all([
    getDocs(collection(firestore, QUESTIONS_COLLECTION)),
    getDocs(collection(firestore, KEYWORDS_COLLECTION)),
  ]);

  // Retain the existing keyword collection read for compatibility.
  // Keywords are not currently used in the matching algorithm.
  const keywords = keywordsSnapshot.docs
    .map((document) => {
      const data = document.data();
      return typeof data["keyword"] === "string" ? data["keyword"] : "";
    })
    .filter(Boolean);

  void keywords;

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

/**
 * Public lookup for guest users.
 *
 * This function searches only the hard-coded public FAQ allowlist above.
 * It does not read Firestore or search the full local knowledge base.
 */
export function findPublicBRSRAnswer(
  userQuestion: string,
): ChatbotAnswer | null {
  if (!normalizeText(userQuestion)) return null;

  return findAnswer(userQuestion, publicBRSRKnowledge);
}

/**
 * Existing authenticated lookup.
 *
 * Keeps the current Firestore-managed answers first, followed by the
 * complete local knowledge base as a fallback.
 */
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