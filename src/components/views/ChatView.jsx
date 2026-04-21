import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Send, Plus, Trash2, Bot, User, Zap, AlertTriangle, Copy, Check,
  ChevronDown, MessageSquare, Sparkles
} from 'lucide-react';
import useStore from '../../store/useStore';
import { sendMessage } from '../../lib/ai';
import clsx from 'clsx';
import { format } from 'date-fns';

function renderMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/```(\w+)?\n([\s\S]*?)```/g, (_, lang, code) =>
      `<pre class="bg-void-800 rounded-lg p-3 mb-2 overflow-x-auto text-xs"><code class="text-neon-cyan font-mono">${escHtml(code.trim())}</code></pre>`
    )
    .replace(/`([^`]+)`/g, '<code class="bg-void-700 text-neon-cyan text-xs px-1.5 py-0.5 rounded font-mono">$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-iris-300 font-semibold">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em class="text-slate-300 italic">$1</em>')
    .replace(/^### (.+)$/gm, '<h3 class="font-bold text-white text-base mb-1 mt-2">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="font-bold text-white text-lg mb-1 mt-2">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="font-bold text-white text-xl mb-2 mt-2">$1</h1>')
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-2 border-iris-500 pl-3 text-slate-400 italic my-1">$1</blockquote>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 text-slate-300">• $1</li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li class="ml-4 text-slate-300">$1. $2</li>')
    .replace(/\n/g, '<br/>');
}

function escHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function MessageBubble({ msg }) {
  const [copied, setCopied] = useState(false);
  const isUser = msg.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={clsx('flex gap-3 group animate-fade-in', isUser ? 'flex-row-reverse' : 'flex-row')}>
      {/* Avatar */}
      <div className={clsx(
        'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
        isUser
          ? 'bg-iris-600/30 border border-iris-600/30'
          : 'bg-gradient-to-br from-iris-600 to-iris-800 iris-glow'
      )}>
        {isUser ? <User size={14} className="text-iris-300" /> : <Sparkles size={14} className="text-white" />}
      </div>

      {/* Bubble */}
      <div className={clsx(
        'max-w-[80%] relative',
        isUser ? 'items-end' : 'items-start'
      )}>
        <div className={clsx(
          'rounded-2xl px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'bg-iris-600/25 border border-iris-600/30 text-white rounded-tr-sm'
            : 'glass border border-iris-600/15 text-slate-200 rounded-tl-sm'
        )}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{msg.content}</p>
          ) : (
            <div
              className="prose-chat"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
            />
          )}
        </div>

        {/* Meta */}
        <div className={clsx(
          'flex items-center gap-2 mt-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity',
          isUser ? 'flex-row-reverse' : 'flex-row'
        )}>
          <span className="text-xs text-slate-600">
            {msg.time || format(new Date(), 'HH:mm')}
          </span>
          {!isUser && (
            <button onClick={handleCopy} className="text-slate-600 hover:text-slate-400 transition-colors">
              {copied ? <Check size={11} className="text-neon-green" /> : <Copy size={11} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-iris-600 to-iris-800 iris-glow flex items-center justify-center shrink-0">
        <Sparkles size={14} className="text-white" />
      </div>
      <div className="glass rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex gap-1.5 items-center h-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 bg-iris-400 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ChatView() {
  const [input, setInput] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const [error, setError] = useState('');
  const [showConvList, setShowConvList] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  const settings = useStore((s) => s.settings);
  const conversations = useStore((s) => s.conversations);
  const activeConvId = useStore((s) => s.activeConvId);
  const isAiTyping = useStore((s) => s.isAiTyping);
  const newConversation = useStore((s) => s.newConversation);
  const deleteConversation = useStore((s) => s.deleteConversation);
  const addMessage = useStore((s) => s.addMessage);
  const setAiTyping = useStore((s) => s.setAiTyping);
  const setActiveConvId = useStore((s) => (id) => s.conversations && s.activeConvId !== id
    ? (useStore.setState({ activeConvId: id })) : null
  );

  const activeConv = conversations.find((c) => c.id === activeConvId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeConv?.messages, streamingContent, isAiTyping]);

  const handleNewConv = () => {
    newConversation();
    setShowConvList(false);
  };

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || isAiTyping) return;

    setError('');
    setInput('');

    let convId = activeConvId;
    if (!convId) {
      convId = newConversation();
    }

    const userMsg = {
      role: 'user',
      content: text,
      time: format(new Date(), 'HH:mm'),
    };
    addMessage(convId, userMsg);
    setAiTyping(true);
    setStreamingContent('');

    const conv = useStore.getState().conversations.find((c) => c.id === convId);
    const history = [...(conv?.messages || []), userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const fullText = await sendMessage({
        apiKey: settings.apiKey,
        provider: settings.provider,
        model: settings.model,
        messages: history.slice(-20), // last 20 messages
        onChunk: (_, full) => setStreamingContent(full),
      });

      setStreamingContent('');
      addMessage(convId, {
        role: 'assistant',
        content: fullText,
        time: format(new Date(), 'HH:mm'),
      });
    } catch (e) {
      setError(e.message);
      setStreamingContent('');
    } finally {
      setAiTyping(false);
    }
  }, [input, isAiTyping, activeConvId, settings, newConversation, addMessage, setAiTyping]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const SUGGESTIONS = [
    "Bantu aku buat jadwal produktif hari ini",
    "Tips menabung 50% gaji tiap bulan",
    "Motivasi dong, males banget nih",
    "Jelaskan konsep compound interest",
  ];

  const isEmpty = !activeConv || activeConv.messages.length === 0;

  return (
    <div className="flex h-full">
      {/* Conversation list */}
      {showConvList && (
        <div className="w-56 glass border-r border-iris-600/15 flex flex-col h-full">
          <div className="p-3 border-b border-iris-600/10">
            <button onClick={handleNewConv} className="btn-primary w-full text-sm py-1.5 justify-center">
              <Plus size={14} /> New Chat
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {conversations.length === 0 && (
              <p className="text-xs text-slate-600 text-center py-4">No conversations yet</p>
            )}
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className={clsx(
                  'group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-all text-xs hover:bg-white/5',
                  activeConvId === conv.id && 'bg-iris-600/15 text-iris-300 border border-iris-600/20'
                )}
                onClick={() => {
                  useStore.setState({ activeConvId: conv.id });
                  setShowConvList(false);
                }}
              >
                <MessageSquare size={12} className="shrink-0 text-slate-500" />
                <span className="flex-1 truncate text-slate-300">{conv.title}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteConversation(conv.id); }}
                  className="opacity-0 group-hover:opacity-100 text-red-500/60 hover:text-red-400 transition-all"
                >
                  <Trash2 size={10} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main chat */}
      <div className="flex-1 flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-iris-600/15 glass shrink-0">
          <button
            onClick={() => setShowConvList((s) => !s)}
            className="p-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            <MessageSquare size={16} className="text-slate-400" />
          </button>
          <div className="flex items-center gap-2 flex-1">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-iris-500 to-iris-700 iris-glow flex items-center justify-center">
              <Sparkles size={13} className="text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-sm text-white">{settings.aiName}</h2>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
                <span className="text-xs text-slate-500">{settings.model.split('/').pop().split(':')[0]}</span>
              </div>
            </div>
          </div>
          <button onClick={handleNewConv} className="btn-ghost text-xs py-1.5 px-3">
            <Plus size={13} /> New
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-iris-600/30 to-iris-800/30 border border-iris-600/30 flex items-center justify-center mb-4 iris-glow">
                <Sparkles size={28} className="text-iris-400" />
              </div>
              <h3 className="text-lg font-bold text-gradient mb-1">{settings.aiName}</h3>
              <p className="text-sm text-slate-500 mb-6">Your AI assistant is ready. What's on your mind?</p>
              {!settings.apiKey && (
                <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-900/20 border border-amber-800/30 rounded-lg px-3 py-2 mb-4">
                  <AlertTriangle size={13} />
                  <span>Add your API key in Settings to start chatting</span>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2 max-w-md w-full">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setInput(s)}
                    className="text-left text-xs glass rounded-xl p-3 text-slate-400 hover:text-white hover:border-iris-600/40 transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {activeConv.messages.map((msg, i) => (
                <MessageBubble key={i} msg={msg} />
              ))}
              {isAiTyping && streamingContent && (
                <div className="flex gap-3 animate-fade-in">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-iris-600 to-iris-800 iris-glow flex items-center justify-center shrink-0">
                    <Sparkles size={14} className="text-white" />
                  </div>
                  <div className="glass rounded-2xl rounded-tl-sm px-4 py-3 max-w-[80%]">
                    <div
                      className="prose-chat text-sm text-slate-200"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(streamingContent) }}
                    />
                    <div className="w-2 h-4 bg-iris-400 inline-block ml-0.5 animate-pulse rounded-sm" />
                  </div>
                </div>
              )}
              {isAiTyping && !streamingContent && <TypingIndicator />}
            </>
          )}

          {error && (
            <div className="flex items-start gap-2 text-red-400 bg-red-900/20 border border-red-800/30 rounded-xl px-4 py-3 text-sm animate-fade-in">
              <AlertTriangle size={15} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Error</p>
                <p className="text-xs text-red-400/70 mt-0.5">{error}</p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-iris-600/15 glass shrink-0">
          <div className="flex gap-2 items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${settings.aiName}... (Enter to send, Shift+Enter for newline)`}
              rows={1}
              className="flex-1 input-field resize-none overflow-hidden py-2.5 max-h-32"
              style={{ height: 'auto' }}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isAiTyping}
              className={clsx(
                'p-2.5 rounded-lg transition-all active:scale-95 shrink-0',
                input.trim() && !isAiTyping
                  ? 'bg-iris-600 hover:bg-iris-500 text-white iris-glow'
                  : 'bg-void-700 text-slate-600 cursor-not-allowed'
              )}
            >
              <Send size={16} />
            </button>
          </div>
          <p className="text-xs text-slate-700 mt-2 text-center">
            {settings.provider === 'openrouter' ? 'OpenRouter' : 'NVIDIA NIM'} · {settings.model.split('/').pop()}
          </p>
        </div>
      </div>
    </div>
  );
}
