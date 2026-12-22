import { useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { AppLang } from '../types/app';
import {
  assistantTopics,
  getPredefinedDemoReply,
  type AssistantTopicId,
  type ChatConversationRecord,
  type ChatMessageRecord,
} from '../data/assistantData';

interface AssistantViewProps {
  lang: AppLang;
  conversations: ChatConversationRecord[];
  activeConversationId: string;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onClearConversation: (id: string) => void;
  onAppendMessages: (conversationId: string, messages: ChatMessageRecord[], titleIfNew?: string) => void;
}

export function AssistantView({
  lang,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onClearConversation,
  onAppendMessages,
}: AssistantViewProps) {
  const isNe = lang === 'ne';
  const [selectedTopic, setSelectedTopic] = useState<AssistantTopicId>('gk');
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [useDemoOffline, setUseDemoOffline] = useState(false);

  const activeConv =
    conversations.find((c) => c.id === activeConversationId) || conversations[0];

  const sendPrompt = async (rawText: string) => {
    const prompt = rawText.trim();
    if (!prompt) {
      setErrorMsg('Please enter a study question before sending.');
      setLastFailedPrompt(null);
      return;
    }
    if (!activeConv) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);
    setIsLoading(true);
    setInputText('');

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (useDemoOffline) {
      const userMsg: ChatMessageRecord = { id: `u_${Date.now()}`, role: 'user', content: prompt, timestamp: nowTime };
      const assistantMsg: ChatMessageRecord = {
        id: `a_${Date.now() + 1}`,
        role: 'assistant',
        content: getPredefinedDemoReply(prompt, selectedTopic, lang),
        timestamp: nowTime,
        isDemoResponse: true,
      };
      onAppendMessages(
        activeConv.id,
        [userMsg, assistantMsg],
        activeConv.title.startsWith('New Study Chat') ? prompt.slice(0, 28) : undefined
      );
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          lang,
          topic: selectedTopic,
          history: activeConv.messages.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'AI service returned an error.');
      }

      const userMsg: ChatMessageRecord = { id: `u_${Date.now()}`, role: 'user', content: prompt, timestamp: nowTime };
      const assistantMsg: ChatMessageRecord = {
        id: `a_${Date.now() + 1}`,
        role: 'assistant',
        content: data.reply,
        timestamp: nowTime,
        isDemoResponse: false,
      };
      onAppendMessages(
        activeConv.id,
        [userMsg, assistantMsg],
        activeConv.title.startsWith('New Study Chat') ? prompt.slice(0, 28) : undefined
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to reach live AI assistant.'
      );
      setLastFailedPrompt(prompt);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D1DAE8] dark:border-[#1E3A63] pb-5">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1646A0] dark:text-[#D4AF37]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{useDemoOffline ? 'Offline Demo Guide Mode' : 'Live AI Study Assistant'}</span>
          </p>
          <h1 className={`text-3xl font-bold tracking-tight text-[#071A36] dark:text-white ${isNe ? 'font-ne' : ''}`}>
            {isNe ? 'नेपालवन AI अध्ययन सहायक' : 'NepalOne AI Study Assistant'}
          </h1>
          <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC] max-w-2xl">
            Ask bilingual questions on Loksewa, Banking, Shikshak Sewa, Nepal Police, APF, Nepal Army, GK, IQ step-by-step solutions, and study planning.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#4A5D7A] dark:text-[#9FB2CC] cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={useDemoOffline}
            onChange={(e) => setUseDemoOffline(e.target.checked)}
            className="rounded border-[#D1DAE8]"
          />
          <span>Use offline study guides instead</span>
        </label>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#071A36] dark:text-white">Chat History</h2>
            <button
              type="button"
              onClick={onNewConversation}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>New</span>
            </button>
          </div>

          <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A]">
            {conversations.map((conv) => {
              const active = activeConv?.id === conv.id;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => onSelectConversation(conv.id)}
                  className={`w-full py-2.5 px-2 text-left rounded-md transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EAF0F8] dark:bg-[#152B4A] text-[#071A36] dark:text-white'
                      : 'text-[#4A5D7A] dark:text-[#9FB2CC] hover:bg-[#F6F8FB] dark:hover:bg-[#0F223F]'
                  }`}
                >
                  <p className="text-xs font-semibold truncate">{conv.title}</p>
                  <p className="text-[11px] opacity-75 tabular-nums">
                    {conv.messages.length} {conv.messages.length === 1 ? 'message' : 'messages'}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="lg:col-span-8 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#152B4A] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#071A36] dark:text-white truncate">
                {activeConv?.title || 'Study Chat'}
              </p>
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                {useDemoOffline ? 'Offline predefined study guides' : 'Server-side AI tutor'}
              </p>
            </div>
            {activeConv && (
              <button
                type="button"
                onClick={() => {
                  onClearConversation(activeConv.id);
                  setErrorMsg(null);
                  setLastFailedPrompt(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] text-[#B91C1C] dark:text-[#F87171] cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#152B4A] flex flex-wrap gap-1.5">
            {assistantTopics.map((topic) => {
              const active = selectedTopic === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => {
                    setSelectedTopic(topic.id);
                    if (!inputText.trim()) {
                      setInputText(isNe ? topic.samplePromptNe : topic.samplePromptEn);
                    }
                  }}
                  className={`px-2.5 py-1 text-xs rounded-md border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#1646A0] dark:bg-[#D4AF37] border-transparent text-white dark:text-[#071A36] font-semibold'
                      : 'border-[#D1DAE8] dark:border-[#1E3A63] text-[#4A5D7A] dark:text-[#9FB2CC] hover:bg-[#F6F8FB] dark:hover:bg-[#112442]'
                  }`}
                >
                  {isNe ? topic.labelNe : topic.labelEn}
                </button>
              );
            })}
          </div>

          <div className="p-4 space-y-3 min-h-[300px] max-h-[460px] overflow-y-auto">
            {!activeConv || activeConv.messages.length === 0 ? (
              <div className="py-12 text-center space-y-1">
                <p className="text-sm font-semibold text-[#071A36] dark:text-white">
                  Start a study conversation
                </p>
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                  Pick any topic chip above or type a question in English or Nepali.
                </p>
              </div>
            ) : (
              activeConv.messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 space-y-1 text-sm leading-relaxed ${
                        isUser
                          ? 'bg-[#1646A0] text-white'
                          : 'bg-[#F1F5F9] dark:bg-[#112442] text-[#071A36] dark:text-[#E2E8F0]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 text-[11px] opacity-80">
                        <span className="font-semibold">
                          {isUser ? 'You' : msg.isDemoResponse ? 'Offline Guide' : 'NepalOne AI'}
                        </span>
                        <span className="tabular-nums">{msg.timestamp}</span>
                      </div>
                      <p className={`whitespace-pre-line ${isNe ? 'font-ne' : ''}`}>
                        {msg.content}
                      </p>
                    </div>
                  </div>
                );
              })
            )}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Thinking...</span>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="mx-4 mb-3 p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#3B1218] border border-[#FECACA] dark:border-[#7F1D1D] flex flex-wrap items-center justify-between gap-3 text-xs text-[#991B1B] dark:text-[#FCA5A5]">
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => void sendPrompt(lastFailedPrompt)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-current font-semibold cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendPrompt(inputText);
            }}
            className="p-4 border-t border-[#E2E8F0] dark:border-[#152B4A] flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={
                isNe
                  ? 'अध्ययन प्रश्न लेख्नुहोस्...'
                  : 'Ask a GK, IQ, Loksewa, Banking, or exam question...'
              }
              className={`flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent text-[#071A36] dark:text-white ${isNe ? 'font-ne' : ''}`}
            />
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
