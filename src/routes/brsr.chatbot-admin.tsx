
import { createFileRoute } from "@tanstack/react-router";
import ChatbotAdmin from "@/components/brsr/chatbot/ChatbotAdmin";

export const Route = createFileRoute("/brsr/chatbot-admin")({
  component: ChatbotAdmin,
});
