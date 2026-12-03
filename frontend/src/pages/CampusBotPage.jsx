import { useRef, useState } from 'react';
import { Bot, Send, Trash2, Sparkles, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';

const SUGGESTED_QUESTIONS = [
  'Is Arduino Board or Digital Multimeter available in Electronic Lab?',
  'Which items are currently low stock or out of stock?',
  'How do I borrow equipment from the Sports department?',
  'What are the top voted community product requests?',
];

const INITIAL_MESSAGE = {
  role: 'assistant',
  content:
    "Hi! I'm **CampusBot by CollabX** — your AI-powered smart campus assistant. Ask me about live inventory across all 8 departments, borrowing rules, or top student requests.",
};

const CampusBotPage = () => {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [sourceTag, setSourceTag] = useState('Live Campus AI');
  const bottomRef = useRef(null);

  const sendMessage = async (textToSend) => {
    const text = (textToSend ?? input).trim();
    if (!text || typing) return;

    const userMsg = { role: 'user', content: text };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setTyping(true);

    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);

    try {
      const { data } = await api.post('/ai/chat', {
        message: text,
        history: nextMessages.slice(-6),
      });

      setSourceTag(data.source === 'gemini' ? 'Gemini AI + Live DB' : 'Live DB Assistant');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
        },
      ]);
    } catch (err) {
      const msg = getErrorMessage(err, 'CampusBot encountered a temporary error.');
      toast.error(msg);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Sorry, I couldn't process that right now (${msg}). Please try again.`,
        },
      ]);
    } finally {
      setTyping(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  const handleClear = () => {
    setMessages([INITIAL_MESSAGE]);
    toast.success('Chat cleared.');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-primary/15 border border-primary/30 text-secondary flex items-center justify-center">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">CampusBot by CollabX</h1>
            <p className="text-xs text-muted flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-secondary" /> {sourceTag} • Connected to all 8 departments
            </p>
          </div>
        </div>

        <button type="button" onClick={handleClear} className="cx-btn-secondary inline-flex items-center gap-1.5 text-xs self-start">
          <Trash2 className="w-3.5 h-3.5" /> Clear Chat
        </button>
      </div>

      {/* Suggested Prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            disabled={typing}
            className="text-left text-xs px-3 py-1.5 rounded-full bg-card border border-subtle hover:border-primary text-muted hover:text-maintext transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <div className="cx-card flex flex-col h-[560px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div key={idx} className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isUser ? 'bg-primary text-white' : 'bg-elevated border border-subtle text-secondary'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                    isUser
                      ? 'bg-primary text-white rounded-tr-sm'
                      : 'bg-elevated border border-subtle text-maintext rounded-tl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}

          {typing && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-elevated border border-subtle text-secondary flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-elevated border border-subtle text-xs text-muted flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-secondary animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-secondary animate-bounce [animation-delay:120ms]" />
                <span className="w-2 h-2 rounded-full bg-secondary animate-bounce [animation-delay:240ms]" />
                <span className="ml-1">CampusBot is checking live inventory...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t border-subtle flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CampusBot about resources, availability, borrowing, or voting..."
            className="cx-input flex-1"
          />
          <button type="submit" disabled={typing || !input.trim()} className="cx-btn-primary inline-flex items-center gap-2">
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default CampusBotPage;
