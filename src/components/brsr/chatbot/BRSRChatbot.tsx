import {
  findBRSRAnswer,
  findPublicBRSRAnswer,
} from "@/lib/brsrChatbotService";
import { useState } from "react";
import {
  Bot,
  X,
  Send,
  LogIn,
  MessageCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth, firestore } from "@/lib/firebase.config";

const UNANSWERED_COLLECTION =
  "chatbot_management/config/unanswered_questions";

type ChatMessage = {
  id: number;
  sender: "bot" | "user";
  text: string;
};

function normalizeQuestion(question: string): string {
  return question
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function BRSRChatbot() {
  const { isLoggedIn, loading, user } = useAuth();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: "bot",
      text: "Hello! I'm your BRSR assistant. You can ask me about BRSR and the application's basic features. Sign in to explore more topics.",
    },
  ]);

  // Open Google sign-in and ask the user to select an account.
  const handleGoogleSignIn = async () => {
    if (signingIn) return;

    setSigningIn(true);

    try {
      const provider = new GoogleAuthProvider();

      provider.setCustomParameters({
        prompt: "select_account",
      });

      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Google sign-in failed:", error);

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now(),
          sender: "bot",
          text: "Google sign-in could not be completed. Please try again.",
        },
      ]);
    } finally {
      setSigningIn(false);
    }
  };

  const saveUnansweredQuestion = async (question: string) => {
    // Never save guest questions to Firestore.
    if (!isLoggedIn || !user) return;

    const normalizedQuestion = normalizeQuestion(question);

    if (!normalizedQuestion) return;

    const unansweredRef = collection(
      firestore,
      UNANSWERED_COLLECTION,
    );

    // Avoid saving an identical normalized question more than once.
    const existingQuestions = await getDocs(
      query(
        unansweredRef,
        where("normalizedQuestion", "==", normalizedQuestion),
      ),
    );

    if (!existingQuestions.empty) return;

    await addDoc(unansweredRef, {
      question,
      normalizedQuestion,
      userEmail: user.email ?? "",
      status: "pending",
      createdAt: serverTimestamp(),
    });
  };

  const handleSend = async () => {
    const question = input.trim();

    if (!question || loading || sending) return;

    setMessages((previous) => [
      ...previous,
      {
        id: Date.now(),
        sender: "user",
        text: question,
      },
    ]);

    setInput("");
    setSending(true);

    try {
      // Guests can access only the approved public FAQs.
      if (!isLoggedIn || !user) {
        const result = findPublicBRSRAnswer(question);

        setMessages((previous) => [
          ...previous,
          {
            id: Date.now(),
            sender: "bot",
            text: result
              ? result.answer
              : "I couldn't find an answer to that question in the public FAQs. Please sign in to access more BRSR assistance and application-specific guidance.",
          },
        ]);

        return;
      }

      // Preserve the existing authenticated chatbot workflow.
      const result = await findBRSRAnswer(question);

      if (result) {
        setMessages((previous) => [
          ...previous,
          {
            id: Date.now(),
            sender: "bot",
            text: result.answer,
          },
        ]);
      } else {
        try {
          await saveUnansweredQuestion(question);
        } catch (saveError) {
          console.error(
            "Failed to save unanswered BRSR question:",
            saveError,
          );
        }

        setMessages((previous) => [
          ...previous,
          {
            id: Date.now(),
            sender: "bot",
            text: "Sorry, I couldn't find a sufficiently relevant answer. Your question has been submitted for review. Please try rephrasing it.",
          },
        ]);
      }
    } catch (error) {
      console.error("BRSR chatbot error:", error);

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now(),
          sender: "bot",
          text: "Sorry, I couldn't process your question. Please try again.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[90]">
      {open && (
        <section
          className="mb-3 flex h-[460px] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#C9DDE8] bg-white shadow-2xl"
          aria-label="BRSR chatbot"
        >
          <header className="flex items-center justify-between bg-[#082437] px-4 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-white/10">
                <Bot className="size-5" />
              </span>

              <div>
                <h2 className="font-semibold">BRSR Assistant</h2>

                <p className="text-xs text-white/70">
                  {loading
                    ? "Checking sign-in..."
                    : isLoggedIn
                      ? "Ready to help"
                      : "Public BRSR FAQs"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
              className="rounded-lg p-2 hover:bg-white/10"
            >
              <X className="size-5" />
            </button>
          </header>

          <div
            className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-4"
            aria-live="polite"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`max-w-[90%] whitespace-pre-wrap rounded-xl px-3 py-2.5 text-sm ${
                  message.sender === "user"
                    ? "ml-auto bg-[#082437] text-white"
                    : "border border-[#DDEBF1] bg-white text-[#243B4A]"
                }`}
              >
                {message.text}
              </div>
            ))}

            {!loading && !isLoggedIn && (
              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                disabled={signingIn}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#35A6D8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#278DBB] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogIn className="size-4" />

                {signingIn
                  ? "Opening Google sign-in..."
                  : "Sign in for more features"}
              </button>
            )}
          </div>

          <form
            className="flex items-center gap-2 border-t border-[#DDEBF1] bg-white p-3"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSend();
            }}
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={
                loading
                  ? "Checking sign-in..."
                  : isLoggedIn
                    ? "Ask a BRSR question..."
                    : "Ask a public BRSR question..."
              }
              aria-label="Chat message"
              disabled={loading || sending}
              className="min-w-0 flex-1 rounded-lg border border-[#C9DCE6] px-3 py-2.5 text-sm outline-none focus:border-[#35A6D8] disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading || sending}
              aria-label="Send message"
              className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#082437] text-white hover:bg-[#0D3148] disabled:opacity-40"
            >
              <Send className="size-4" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label={open ? "Close chatbot" : "Open BRSR chatbot"}
        className="ml-auto flex size-14 items-center justify-center rounded-full bg-[#082437] text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#0D3148]"
      >
        {open ? (
          <X className="size-6" />
        ) : (
          <MessageCircle className="size-6" />
        )}
      </button>
    </div>
  );
}