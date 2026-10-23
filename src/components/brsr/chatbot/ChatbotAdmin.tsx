
import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import {
  AlertCircle,
  Bot,
  Check,
  CheckCircle2,
  CircleHelp,
  LoaderCircle,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
  Tags,
} from "lucide-react";

import { firestore } from "@/lib/firebase.config";
import { useAuth } from "@/context/AuthContext";

const CHATBOT_COLLECTION = "chatbot_management";
const CHATBOT_CONFIG_DOCUMENT = "config";

const QUESTIONS_COLLECTION = `${CHATBOT_COLLECTION}/${CHATBOT_CONFIG_DOCUMENT}/questions`;
const KEYWORDS_COLLECTION = `${CHATBOT_COLLECTION}/${CHATBOT_CONFIG_DOCUMENT}/keywords`;
const UNANSWERED_COLLECTION = `${CHATBOT_COLLECTION}/${CHATBOT_CONFIG_DOCUMENT}/unanswered_questions`;

type QuestionItem = {
  id: string;
  question?: string;
  answer?: string;
  patterns?: string[];
  tags?: string[];
  active?: boolean;
};

type KeywordItem = {
  id: string;
  keyword?: string;
};

type UnansweredItem = {
  id: string;
  question?: string;
  userQuestion?: string;
  text?: string;
  status?: string;
  createdAt?: { toDate?: () => Date };
};

type Tab = "questions" | "keywords" | "unanswered";

const inputClass =
  "w-full rounded-xl border border-[#D7E4EB] bg-white px-3 py-2.5 text-sm text-[#061C2B] outline-none transition focus:border-[#35A6D8] focus:ring-2 focus:ring-[#35A6D8]/15";

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#061C2B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#10374D] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#D7E4EB] bg-white px-3 py-2 text-sm font-medium text-[#061C2B] transition hover:bg-[#F4F8FA] disabled:opacity-50";

export default function ChatbotAdmin() {
  const { isSuperAdmin, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<Tab>("questions");
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [keywords, setKeywords] = useState<KeywordItem[]>([]);
  const [unanswered, setUnanswered] = useState<UnansweredItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [editingQuestionId, setEditingQuestionId] =
    useState<string | null>(null);
  const [questionText, setQuestionText] = useState("");
  const [answerText, setAnswerText] = useState("");
  const [patternsText, setPatternsText] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [questionActive, setQuestionActive] = useState(true);
  const [showQuestionForm, setShowQuestionForm] = useState(false);

  const [editingKeywordId, setEditingKeywordId] =
    useState<string | null>(null);
  const [keywordText, setKeywordText] = useState("");
  const [showKeywordForm, setShowKeywordForm] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!isSuperAdmin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    let questionsReady = false;
    let keywordsReady = false;
    let unansweredReady = false;

    const updateLoading = () => {
      if (questionsReady && keywordsReady && unansweredReady) {
        setLoading(false);
      }
    };

    const handleReadError = (label: string) => (err: Error) => {
      console.error(`Failed to load ${label}:`, err);
      setError(
        `Unable to load ${label}. Check your Firestore rules and try again.`,
      );
      setLoading(false);
    };

    const unsubscribeQuestions = onSnapshot(
      collection(firestore, QUESTIONS_COLLECTION),
      (snapshot) => {
        setQuestions(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...(item.data() as Omit<QuestionItem, "id">),
          })),
        );
        questionsReady = true;
        updateLoading();
      },
      handleReadError("chatbot questions"),
    );

    const unsubscribeKeywords = onSnapshot(
      collection(firestore, KEYWORDS_COLLECTION),
      (snapshot) => {
        setKeywords(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...(item.data() as Omit<KeywordItem, "id">),
          })),
        );
        keywordsReady = true;
        updateLoading();
      },
      handleReadError("chatbot keywords"),
    );

    const unsubscribeUnanswered = onSnapshot(
      collection(firestore, UNANSWERED_COLLECTION),
      (snapshot) => {
        setUnanswered(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...(item.data() as Omit<UnansweredItem, "id">),
          })),
        );
        unansweredReady = true;
        updateLoading();
      },
      handleReadError("unanswered questions"),
    );

    return () => {
      unsubscribeQuestions();
      unsubscribeKeywords();
      unsubscribeUnanswered();
    };
  }, [authLoading, isSuperAdmin]);

  const notifySuccess = (message: string) => {
    setError("");
    setSuccess(message);
  };

  const resetQuestionForm = () => {
    setEditingQuestionId(null);
    setQuestionText("");
    setAnswerText("");
    setPatternsText("");
    setTagsText("");
    setQuestionActive(true);
    setShowQuestionForm(false);
  };

  const startEditingQuestion = (item: QuestionItem) => {
    setEditingQuestionId(item.id);
    setQuestionText(item.question ?? "");
    setAnswerText(item.answer ?? "");
    setPatternsText((item.patterns ?? []).join("\n"));
    setTagsText((item.tags ?? []).join(", "));
    setQuestionActive(item.active !== false);
    setShowQuestionForm(true);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveQuestion = async () => {
    const question = questionText.trim();
    const answer = answerText.trim();

    if (!question || !answer) {
      setError("Enter both a question and an answer.");
      return;
    }

    const patterns = Array.from(
      new Set(
        [question, ...patternsText.split("\n")]
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    );

    const tags = Array.from(
      new Set(
        tagsText
          .split(",")
          .map((item) => item.trim().toLowerCase())
          .filter(Boolean),
      ),
    );

    const payload = {
      question,
      answer,
      patterns,
      tags,
      active: questionActive,
      updatedAt: serverTimestamp(),
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingQuestionId) {
        await updateDoc(
          doc(firestore, QUESTIONS_COLLECTION, editingQuestionId),
          payload,
        );
        notifySuccess("Question updated successfully.");
      } else {
        await addDoc(collection(firestore, QUESTIONS_COLLECTION), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        notifySuccess("Question added successfully.");
      }

      resetQuestionForm();
    } catch (err) {
      console.error("Failed to save chatbot question:", err);
      setError("Could not save the question. Check your Firestore permissions.");
    } finally {
      setSaving(false);
    }
  };

  const resetKeywordForm = () => {
    setEditingKeywordId(null);
    setKeywordText("");
    setShowKeywordForm(false);
  };

  const saveKeyword = async () => {
    const keyword = keywordText.trim().toLowerCase();

    if (!keyword) {
      setError("Enter a keyword.");
      return;
    }

    const duplicate = keywords.some(
      (item) =>
        item.keyword?.trim().toLowerCase() === keyword &&
        item.id !== editingKeywordId,
    );

    if (duplicate) {
      setError("This keyword already exists.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingKeywordId) {
        await updateDoc(
          doc(firestore, KEYWORDS_COLLECTION, editingKeywordId),
          { keyword, updatedAt: serverTimestamp() },
        );
        notifySuccess("Keyword updated successfully.");
      } else {
        await addDoc(collection(firestore, KEYWORDS_COLLECTION), {
          keyword,
          createdAt: serverTimestamp(),
        });
        notifySuccess("Keyword added successfully.");
      }

      resetKeywordForm();
    } catch (err) {
      console.error("Failed to save chatbot keyword:", err);
      setError("Could not save the keyword. Check your Firestore permissions.");
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (
    collectionName: string,
    id: string,
    label: string,
  ) => {
    if (!window.confirm(`Delete this ${label}? This cannot be undone.`)) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await deleteDoc(doc(firestore, collectionName, id));

      notifySuccess(`${label.charAt(0).toUpperCase() + label.slice(1)}${label.slice(1)} deleted.`);
    } catch (err) {
      console.error(`Failed to delete ${label}:`, err);
      setError(`Could not delete the ${label}. Check your Firestore permissions.`);
    } finally {
      setDeletingId(null);
    }
  };

  const markReviewed = async (item: UnansweredItem) => {
    try {
      setDeletingId(item.id);
      setError("");
      setSuccess("");

      await updateDoc(doc(firestore, UNANSWERED_COLLECTION, item.id), {
        status: "reviewed",
        reviewedAt: serverTimestamp(),
      });

      notifySuccess("Question marked as reviewed.");
    } catch (err) {
      console.error("Failed to mark question as reviewed:", err);
      setError("Could not update this question. Check your Firestore permissions.");
    } finally {
      setDeletingId(null);
    }
  };

  const normalizedSearch = search.trim().toLowerCase();

  const filteredQuestions = useMemo(
    () =>
      questions.filter((item) =>
        [
          item.question,
          item.answer,
          ...(item.patterns ?? []),
          ...(item.tags ?? []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch),
      ),
    [questions, normalizedSearch],
  );

  const filteredKeywords = useMemo(
    () =>
      keywords.filter((item) =>
        (item.keyword ?? "").toLowerCase().includes(normalizedSearch),
      ),
    [keywords, normalizedSearch],
  );

  const filteredUnanswered = useMemo(
    () =>
      unanswered.filter((item) =>
        [
          item.question,
          item.userQuestion,
          item.text,
          item.status,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch),
      ),
    [unanswered, normalizedSearch],
  );

  if (authLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-[#526A78]">
        <LoaderCircle className="mr-2 h-5 w-5 animate-spin" />
        Checking access...
      </div>
    );
  }

  if (!isSuperAdmin) {
    return (
      <div className="mx-auto mt-12 max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <ShieldCheck className="mx-auto mb-3 h-10 w-10 text-red-500" />
        <h1 className="text-xl font-bold text-[#061C2B]">
          Access denied
        </h1>
        <p className="mt-2 text-sm text-[#526A78]">
          Only SuperAdmins can manage the BRSR chatbot.
        </p>
      </div>
    );
  }

  const tabs: {
    id: Tab;
    label: string;
    count: number;
    icon: typeof MessageSquareText;
  }[] = [
    {
      id: "questions",
      label: "Questions & Answers",
      count: questions.length,
      icon: MessageSquareText,
    },
    {
      id: "keywords",
      label: "Keywords",
      count: keywords.length,
      icon: Tags,
    },
    {
      id: "unanswered",
      label: "Unanswered",
      count: unanswered.filter((item) => item.status !== "reviewed").length,
      icon: CircleHelp,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F4F3EF] px-4 py-8 text-[#061C2B] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="overflow-hidden rounded-3xl bg-[#061C2B] text-white shadow-sm">
          <div className="h-1 bg-[#35A6D8]" />
          <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-white/10 p-3">
                <Bot className="h-8 w-8 text-[#72D0F4]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#72D0F4]">
                  SUPERADMIN WORKSPACE
                </p>
                <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                  Chatbot Management
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-300">
                  Manage BRSR answers, keywords, and questions that need review.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200 sm:self-center">
              <ShieldCheck className="h-4 w-4 text-[#72D0F4]" />
              SuperAdmin access
            </div>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{error}</span>
            <button
              type="button"
              className="ml-auto"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{success}</span>
            <button
              type="button"
              className="ml-auto"
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              label: "Saved questions",
              value: questions.length,
              icon: MessageSquareText,
            },
            {
              label: "Keywords",
              value: keywords.length,
              icon: Tags,
            },
            {
              label: "Awaiting review",
              value: unanswered.filter((item) => item.status !== "reviewed")
                .length,
              icon: CircleHelp,
            },
          ].map((metric) => {
            const Icon = metric.icon;

            return (
              <div
                key={metric.label}
                className="rounded-2xl border border-[#DCE6EB] bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#526A78]">{metric.label}</p>
                  <span className="rounded-xl bg-[#EAF6FB] p-2 text-[#147EAA]">
                    <Icon className="h-5 w-5" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold">{metric.value}</p>
              </div>
            );
          })}
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#DCE6EB] bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-[#E7EEF2] p-4 sm:p-5">
            <div className="flex flex-wrap gap-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSearch("");
                      setError("");
                      setSuccess("");
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                      active
                        ? "bg-[#061C2B] text-white"
                        : "bg-[#F4F8FA] text-[#526A78] hover:bg-[#EAF1F5]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        active ? "bg-white/15" : "bg-white"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78909C]" />
                <input
                  className={`${inputClass} pl-9`}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={`Search ${activeTab === "questions" ? "questions and answers" : activeTab}...`}
                />
              </div>

              {activeTab === "questions" && (
                <button
                  type="button"
                  className={primaryButtonClass}
                  onClick={() => {
                    resetQuestionForm();
                    setShowQuestionForm(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add question
                </button>
              )}

              {activeTab === "keywords" && (
                <button
                  type="button"
                  className={primaryButtonClass}
                  onClick={() => {
                    resetKeywordForm();
                    setShowKeywordForm(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add keyword
                </button>
              )}
            </div>
          </div>

          {activeTab === "questions" && showQuestionForm && (
            <div className="border-b border-[#DCE6EB] bg-[#F8FBFC] p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">
                  {editingQuestionId ? "Edit question" : "Add chatbot question"}
                </h2>
                <button
                  type="button"
                  className={secondaryButtonClass}
                  onClick={resetQuestionForm}
                >
                  <X className="h-4 w-4" />
                  Cancel
                </button>
              </div>

              <div className="grid gap-4">
                <label className="block text-sm font-semibold">
                  Question
                  <input
                    className={`${inputClass} mt-2`}
                    value={questionText}
                    onChange={(event) => setQuestionText(event.target.value)}
                    placeholder="e.g. What is BRSR?"
                  />
                </label>

                <label className="block text-sm font-semibold">
                  Answer
                  <textarea
                    className={`${inputClass} mt-2 min-h-32 resize-y`}
                    value={answerText}
                    onChange={(event) => setAnswerText(event.target.value)}
                    placeholder="Enter the answer users should receive..."
                  />
                </label>

                <label className="block text-sm font-semibold">
                  Alternative questions
                  <span className="mt-1 block font-normal text-[#526A78]">
                    Enter one alternative phrasing per line.
                  </span>
                  <textarea
                    className={`${inputClass} mt-2 min-h-24 resize-y`}
                    value={patternsText}
                    onChange={(event) => setPatternsText(event.target.value)}
                    placeholder={"Explain BRSR\nBRSR meaning\nWhat does BRSR stand for?"}
                  />
                </label>

                <label className="block text-sm font-semibold">
                  Tags
                  <span className="mt-1 block font-normal text-[#526A78]">
                    Separate tags with commas.
                  </span>
                  <input
                    className={`${inputClass} mt-2`}
                    value={tagsText}
                    onChange={(event) => setTagsText(event.target.value)}
                    placeholder="brsr, sustainability, reporting"
                  />
                </label>

                <label className="flex items-center gap-3 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={questionActive}
                    onChange={(event) => setQuestionActive(event.target.checked)}
                    className="h-4 w-4 accent-[#147EAA]"
                  />
                  Active question
                </label>

                <div>
                  <button
                    type="button"
                    className={primaryButtonClass}
                    disabled={saving}
                    onClick={() => void saveQuestion()}
                  >
                    {saving ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    {saving ? "Saving..." : "Save question"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "keywords" && showKeywordForm && (
            <div className="border-b border-[#DCE6EB] bg-[#F8FBFC] p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">
                  {editingKeywordId ? "Edit keyword" : "Add keyword"}
                </h2>
                <button
                  type="button"
                  className={secondaryButtonClass}
                  onClick={resetKeywordForm}
                >
                  <X className="h-4 w-4" />
                  Cancel
                </button>
              </div>

              <form
                className="flex flex-col gap-3 sm:flex-row"
                onSubmit={(event) => {
                  event.preventDefault();
                  void saveKeyword();
                }}
              >
                <input
                  className={inputClass}
                  value={keywordText}
                  onChange={(event) => setKeywordText(event.target.value)}
                  placeholder="Enter a keyword, e.g. emissions"
                />
                <button
                  type="submit"
                  className={primaryButtonClass}
                  disabled={saving}
                >
                  {saving ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  Save keyword
                </button>
              </form>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-48 items-center justify-center text-sm text-[#526A78]">
              <LoaderCircle className="mr-2 h-5 w-5 animate-spin" />
              Loading chatbot data...
            </div>
          ) : (
            <>
              {activeTab === "questions" && (
                <div className="divide-y divide-[#E7EEF2]">
                  {filteredQuestions.map((item) => (
                    <article key={item.id} className="p-4 sm:p-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold">{item.question || "Untitled question"}</h3>
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                item.active === false
                                  ? "bg-slate-100 text-slate-600"
                                  : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {item.active === false ? "Inactive" : "Active"}
                            </span>
                          </div>
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#526A78]">
                            {item.answer || "No answer provided."}
                          </p>
                          {!!item.patterns?.length && (
                            <p className="mt-3 text-xs text-[#526A78]">
                              <span className="font-semibold">Alternative questions: </span>
                              {item.patterns.join(" · ")}
                            </p>
                          )}
                          {!!item.tags?.length && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {item.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-full bg-[#EAF6FB] px-2.5 py-1 text-xs text-[#147EAA]"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <button
                            type="button"
                            className={secondaryButtonClass}
                            onClick={() => startEditingQuestion(item)}
                            aria-label="Edit question"
                          >
                            <Pencil className="h-4 w-4" />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                            disabled={deletingId === item.id}
                            onClick={() =>
                              void deleteItem(QUESTIONS_COLLECTION, item.id, "question")
                            }
                            aria-label="Delete question"
                          >
                            {deletingId === item.id ? (
                              <LoaderCircle className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                  {filteredQuestions.length === 0 && (
                    <EmptyState message="No chatbot questions found." />
                  )}
                </div>
              )}

              {activeTab === "keywords" && (
                <div className="divide-y divide-[#E7EEF2]">
                  {filteredKeywords.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                    >
                      {editingKeywordId === item.id ? (
                        <form
                          className="flex flex-1 flex-col gap-2 sm:flex-row"
                          onSubmit={(event) => {
                            event.preventDefault();
                            void saveKeyword();
                          }}
                        >
                          <input
                            className={inputClass}
                            value={keywordText}
                            onChange={(event) => setKeywordText(event.target.value)}
                            autoFocus
                          />
                          <button
                            type="submit"
                            className={primaryButtonClass}
                            disabled={saving}
                          >
                            <Check className="h-4 w-4" />
                            Save
                          </button>
                          <button
                            type="button"
                            className={secondaryButtonClass}
                            onClick={resetKeywordForm}
                          >
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <>
                          <span className="break-words font-medium">
                            {item.keyword || "Unnamed keyword"}
                          </span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              className={secondaryButtonClass}
                              onClick={() => {
                                setEditingKeywordId(item.id);
                                setKeywordText(item.keyword ?? "");
                                setShowKeywordForm(false);
                                setError("");
                                setSuccess("");
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                              Edit
                            </button>
                            <button
                              type="button"
                              className="rounded-xl border border-red-200 p-2.5 text-red-700 hover:bg-red-50 disabled:opacity-50"
                              disabled={deletingId === item.id}
                              onClick={() =>
                                void deleteItem(KEYWORDS_COLLECTION, item.id, "keyword")
                              }
                              aria-label="Delete keyword"
                            >
                              {deletingId === item.id ? (
                                <LoaderCircle className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                  {filteredKeywords.length === 0 && (
                    <EmptyState message="No keywords found." />
                  )}
                </div>
              )}

              {activeTab === "unanswered" && (
                <div className="divide-y divide-[#E7EEF2]">
                  {filteredUnanswered.map((item) => {
                    const question =
                      item.question || item.userQuestion || item.text || "Question text unavailable";
                    const reviewed = item.status === "reviewed";

                    return (
                      <article key={item.id} className="p-4 sm:p-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium">{question}</p>
                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                  reviewed
                                    ? "bg-slate-100 text-slate-600"
                                    : "bg-amber-50 text-amber-800"
                                }`}
                              >
                                {reviewed ? "Reviewed" : "Needs review"}
                              </span>
                            </div>
                            {item.createdAt?.toDate && (
                              <p className="mt-2 text-xs text-[#78909C]">
                                Received {item.createdAt.toDate().toLocaleString()}
                              </p>
                            )}
                          </div>
                          <div className="flex shrink-0 gap-2">
                            {!reviewed && (
                              <button
                                type="button"
                                className={secondaryButtonClass}
                                disabled={deletingId === item.id}
                                onClick={() => void markReviewed(item)}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                                Mark reviewed
                              </button>
                            )}
                            <button
                              type="button"
                              className="rounded-xl border border-red-200 p-2.5 text-red-700 hover:bg-red-50 disabled:opacity-50"
                              disabled={deletingId === item.id}
                              onClick={() =>
                                void deleteItem(
                                  UNANSWERED_COLLECTION,
                                  item.id,
                                  "unanswered question",
                                )
                              }
                              aria-label="Delete unanswered question"
                            >
                              {deletingId === item.id ? (
                                <LoaderCircle className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                  {filteredUnanswered.length === 0 && (
                    <EmptyState message="No unanswered questions found." />
                  )}
                </div>
              )}
            </>
          )}
        </section>

        <p className="text-xs leading-5 text-[#78909C]">
          Changes made here are stored in BRSR-specific Firestore collections.
          Firestore security rules must enforce SuperAdmin permissions independently
          of this page.
        </p>
      </div>
    </main>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center px-4 py-10 text-center">
      <CircleHelp className="mb-3 h-8 w-8 text-[#9BB0BB]" />
      <p className="text-sm text-[#526A78]">{message}</p>
    </div>
  );
}
