import React from "react";
import { ArrowUp } from "lucide-react";
import { useChat } from "../../context/ChatContext";

const ChatInput = () => {
  const { input, setInput, sendMessage, loading } = useChat();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    sendMessage(input);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center border-t border-gray-200 dark:border-slate-800 px-2 py-2 bg-white dark:bg-navy-850"
    >
      <input
        type="text"
        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700/70 bg-white dark:bg-navy-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring focus:ring-blue-200 dark:focus:ring-blue-500/30 text-sm"
        placeholder="Type your question..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        disabled={loading}
        autoFocus
      />
      <button
        type="submit"
        className="ml-2 bg-blue-600 text-white p-2 rounded-full shadow hover:bg-blue-700 transition text-sm flex items-center justify-center"
        disabled={loading || !input.trim()}
        aria-label="Send"
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </form>
  );
};

export default ChatInput;
