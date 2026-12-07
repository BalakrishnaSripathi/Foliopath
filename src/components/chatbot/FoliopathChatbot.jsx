import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  Minus,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getChatbotConversation, sendChatbotMessage } from "../../api/chatbotService";
import { FoliopathBrandAvatar } from "./ChatbotAvatar";
import ChatbotComposer from "./ChatbotComposer";
import ChatbotWelcome from "./ChatbotWelcome";
import {
  ChatbotErrorCard,
  ChatbotMessage,
  ChatbotSkeleton,
  ChatbotTyping,
} from "./ChatbotMessage";
import { cn } from "@/lib/utils";

const STORAGE_PREFIX = "foliopath.chat";
const GUEST_SESSION_KEY = `${STORAGE_PREFIX}.guest.session`;
const SEEN_KEY = `${STORAGE_PREFIX}.seen`;

const conversationStorageKey = (identity) => `${STORAGE_PREFIX}.conversation.${identity}`;

const readStorage = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (key, value) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
};

const removeStorage = (key) => {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
};

const createGuestSessionId = () => {
  const existing = readStorage(GUEST_SESSION_KEY);
  if (existing) return existing;

  let sessionId = "";
  try {
    sessionId = window.crypto?.randomUUID?.() ?? "";
  } catch {
    sessionId = "";
  }

  if (!sessionId) {
    sessionId = `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  writeStorage(GUEST_SESSION_KEY, sessionId);
  return sessionId;
};

const normalizeMessage = (message, fallbackRole = "ASSISTANT") => ({
  id: message?.id || `${fallbackRole.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  role: String(message?.role || fallbackRole).toUpperCase(),
  content: message?.content || "",
  intent: message?.intent || null,
  responseSource: message?.responseSource || null,
  createdAt: message?.createdAt || new Date().toISOString(),
  status: "sent",
});

const getFriendlyError = (error) => {
  const status = error?.response?.status;
  const data = error?.response?.data;

  if (!error?.response) {
    return "I couldn't reach the Foliopath AI service. Please check your connection and try again.";
  }
  if (status === 400) {
    return data?.message || "That message couldn't be processed. Please try rephrasing it.";
  }
  if (status === 401) {
    return "Your session has expired. Please log in again to continue.";
  }
  if (status === 403) {
    return "This information is available for student accounts. Try asking about courses, enrollment, or general support.";
  }
  if (status === 404) {
    return "I couldn't find that conversation. Let's start a new chat.";
  }
  if (status === 429) {
    return "You're sending messages a little too quickly. Please wait a moment and try again.";
  }
  if (status >= 500) {
    return "The Foliopath AI service is having a moment. Please try again shortly.";
  }
  return data?.message || data?.error || "Something went wrong. Please try again.";
};

export default function FoliopathChatbot() {
  const { token, user, role } = useAuth();

  const identity = useMemo(() => {
    if (!token) return "guest";
    return String(user?.email || user?.id || role || "authenticated").toLowerCase();
  }, [token, user, role]);

  const sessionId = useMemo(() => (token ? null : createGuestSessionId()), [token]);
  const storageKey = useMemo(() => conversationStorageKey(identity), [identity]);

  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [conversationId, setConversationId] = useState(() => readStorage(storageKey));
  const [messages, setMessages] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [error, setError] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [hasSeen, setHasSeen] = useState(() => readStorage(SEEN_KEY) === "1");
  const [showJump, setShowJump] = useState(false);

  const launcherRef = useRef(null);
  const composerRef = useRef(null);
  const scrollRef = useRef(null);
  const bottomRef = useRef(null);
  const identityRef = useRef(identity);
  const restoredConversationRef = useRef(null);
  const sendingRef = useRef(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    if (identityRef.current === identity) return;

    identityRef.current = identity;
    setMessages([]);
    setSuggestions([]);
    setInput("");
    setError(null);
    setConversationId(readStorage(storageKey));
    restoredConversationRef.current = null;
    setIsRestoring(false);
  }, [identity, storageKey]);

  useEffect(() => {
    let frame = 0;
    let timer = 0;

    if (isOpen) {
      setIsMounted(true);
      frame = window.requestAnimationFrame(() => setIsVisible(true));
    } else {
      setIsVisible(false);
      timer = window.setTimeout(() => setIsMounted(false), 280);
    }

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (timer) window.clearTimeout(timer);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key !== "Escape" || confirmClear) return;
      setIsOpen(false);
      window.requestAnimationFrame(() => launcherRef.current?.focus());
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirmClear, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (!window.matchMedia("(min-width: 640px)").matches) return;

    const timer = window.setTimeout(() => composerRef.current?.focus(), 280);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (!window.matchMedia("(max-width: 639px)").matches) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const root = document.documentElement;
    const viewport = window.visualViewport;

    const cleanup = () => {
      root.style.removeProperty("--fp-chat-vh");
      root.style.removeProperty("--fp-chat-top");
    };

    if (!viewport) return cleanup;

    const update = () => {
      root.style.setProperty("--fp-chat-vh", `${Math.round(viewport.height)}px`);
      root.style.setProperty("--fp-chat-top", `${Math.round(viewport.offsetTop)}px`);
    };

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);

    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      cleanup();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !conversationId) return;
    if (restoredConversationRef.current === conversationId) return;
    if (messages.length > 0) {
      restoredConversationRef.current = conversationId;
      return;
    }
    if (isSending) return;

    let cancelled = false;
    setIsRestoring(true);

    getChatbotConversation(conversationId, sessionId)
      .then(({ data }) => {
        if (cancelled) return;
        const restored = Array.isArray(data?.messages) ? data.messages.map((message) => normalizeMessage(message)) : [];
        setMessages(restored);
        setSuggestions([]);
        setError(null);
        restoredConversationRef.current = conversationId;
      })
      .catch((restoreError) => {
        if (cancelled) return;
        const status = restoreError?.response?.status;
        restoredConversationRef.current = conversationId;

        if (status === 401 || status === 403 || status === 404) {
          removeStorage(storageKey);
          setConversationId(null);
          setMessages([]);
          restoredConversationRef.current = null;
        } else {
          setError({
            message:
              "I couldn't load your previous conversation right now. You can start a new chat and continue.",
            retryText: null,
          });
        }
      })
      .finally(() => {
        if (!cancelled) setIsRestoring(false);
      });

    return () => {
      cancelled = true;
    };
  }, [conversationId, isOpen, isSending, messages.length, sessionId, storageKey]);

  useEffect(() => {
    if (!isOpen) return;

    const frame = window.requestAnimationFrame(() => {
      bottomRef.current?.scrollIntoView({
        behavior: messages.length > 0 ? "smooth" : "auto",
        block: "end",
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, isRestoring, isSending, messages.length]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const openChat = useCallback(() => {
    setIsOpen(true);
    setShowJump(false);

    if (!hasSeen) {
      setHasSeen(true);
      writeStorage(SEEN_KEY, "1");
    }
  }, [hasSeen]);

  const closeChat = useCallback(() => {
    setIsOpen(false);
    setConfirmClear(false);
    setShowJump(false);
    window.requestAnimationFrame(() => launcherRef.current?.focus());
  }, []);

  const handleLauncherClick = () => {
    if (isOpen) {
      closeChat();
    } else {
      openChat();
    }
  };

  const updateConversation = useCallback(
    (nextConversationId) => {
      setConversationId(nextConversationId);
      if (nextConversationId) {
        writeStorage(storageKey, nextConversationId);
      } else {
        removeStorage(storageKey);
      }
    },
    [storageKey]
  );

  const startNewChat = useCallback(() => {
    if (sendingRef.current) return;

    setMessages([]);
    setSuggestions([]);
    setError(null);
    setInput("");
    setConversationId(null);
    removeStorage(storageKey);
    restoredConversationRef.current = null;
    setIsRestoring(false);
  }, [storageKey]);

  const sendMessage = useCallback(
    async (rawText) => {
      const text = String(rawText ?? "").trim();
      if (!text || sendingRef.current || isRestoring) return;

      const requestIdentity = identityRef.current;
      const tempId = `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const optimisticMessage = {
        id: tempId,
        role: "USER",
        content: text,
        createdAt: new Date().toISOString(),
        status: "sending",
      };

      sendingRef.current = true;
      setIsSending(true);
      setMessages((current) => [...current, optimisticMessage]);
      setInput("");
      setSuggestions([]);
      setError(null);

      try {
        const { data } = await sendChatbotMessage({
          message: text,
          conversationId,
          sessionId,
        });

        if (identityRef.current !== requestIdentity) return;

        if (data?.conversationId) {
          updateConversation(data.conversationId);
        }

        const returnedUser = data?.userMessage
          ? normalizeMessage(data.userMessage, "USER")
          : { ...optimisticMessage, status: "sent" };

        const assistantMessage = data?.assistantMessage
          ? normalizeMessage(data.assistantMessage, "ASSISTANT")
          : {
              id: `assistant-${Date.now()}`,
              role: "ASSISTANT",
              content: "I received your message but no response came back. Please try again.",
              createdAt: new Date().toISOString(),
              status: "sent",
            };

        setMessages((current) => {
          const updated = current.map((message) =>
            message.id === tempId ? { ...returnedUser, status: "sent" } : message
          );
          return [...updated, assistantMessage];
        });

        setSuggestions(
          Array.isArray(data?.suggestions)
            ? data.suggestions.filter(Boolean).slice(0, 6)
            : []
        );
      } catch (sendError) {
        if (identityRef.current !== requestIdentity) return;

        setMessages((current) =>
          current.map((message) =>
            message.id === tempId ? { ...message, status: "failed" } : message
          )
        );
        setError({
          message: getFriendlyError(sendError),
          retryText: text,
        });
      } finally {
        sendingRef.current = false;
        setIsSending(false);
      }
    },
    [conversationId, isRestoring, sessionId, updateConversation]
  );

  const handleRetry = useCallback(() => {
    if (!error?.retryText || sendingRef.current) return;
    const retryText = error.retryText;
    setMessages((current) => current.filter((message) => message.status !== "failed"));
    setError(null);
    sendMessage(retryText);
  }, [error, sendMessage]);

  const handleQuickAction = useCallback(
    (prompt) => {
      if (sendingRef.current || isRestoring) return;
      sendMessage(prompt);
    },
    [isRestoring, sendMessage]
  );

  const handleCopy = useCallback(async (message) => {
    const content = message?.content || "";

    try {
      await navigator.clipboard.writeText(content);
    } catch {
      try {
        const textArea = document.createElement("textarea");
        textArea.value = content;
        textArea.setAttribute("readonly", "");
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      } catch {
        return;
      }
    }

    setCopiedId(message.id);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1800);
  }, []);

  const handleScroll = () => {
    const element = scrollRef.current;
    if (!element) return;
    const distanceFromBottom = element.scrollHeight - element.scrollTop - element.clientHeight;
    setShowJump(distanceFromBottom > 120);
  };

  const handleJumpToLatest = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  };

  const handleConfirmClear = () => {
    setConfirmClear(false);
    startNewChat();
  };

  const hasMessages = messages.length > 0;

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={handleLauncherClick}
        aria-label={isOpen ? "Close Foliopath AI" : "Ask Foliopath AI"}
        aria-expanded={isOpen}
        aria-controls="foliopath-chat-window"
        className="fp-chat-launcher group"
      >
        <span className="fp-chat-launcher-ring" aria-hidden="true" />
        <span className="fp-chat-launcher-core">
          {isOpen ? <X size={24} strokeWidth={2.2} /> : <Sparkles size={25} strokeWidth={2.1} />}
        </span>
        <span className="fp-chat-tooltip" aria-hidden="true">
          {isOpen ? "Close Foliopath AI" : "Ask Foliopath AI"}
        </span>
        {!hasSeen && !isOpen && (
          <span className="fp-chat-badge" aria-hidden="true">
            1
          </span>
        )}
      </button>

      {isMounted && (
        <div
          id="foliopath-chat-window"
          role="dialog"
          aria-label="Foliopath AI Assistant"
          aria-hidden={!isVisible}
          className={cn("fp-chat-window", isVisible && "is-open")}
        >
          <div className="fp-chat-header relative shrink-0 overflow-hidden px-3.5 pb-3 pt-3.5 sm:px-4">
            <span className="fp-chat-header-glow" aria-hidden="true" />
            <div className="relative flex items-center gap-3">
              <FoliopathBrandAvatar className="h-11 w-11 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h1 className="font-display truncate text-[13.5px] font-bold tracking-tight text-white">
                    Foliopath AI Assistant
                  </h1>
                  <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-emerald-200">
                    AI
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[10px] font-medium text-slate-300">
                  Your intelligent learning companion
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={startNewChat}
                  disabled={isSending || isRestoring}
                  aria-label="Start a new conversation"
                  title="New conversation"
                  className="fp-chat-header-btn"
                >
                  <Plus size={15} />
                </button>
                <button
                  type="button"
                  onClick={closeChat}
                  aria-label="Minimize chat"
                  title="Minimize"
                  className="fp-chat-header-btn"
                >
                  <Minus size={15} />
                </button>
                <button
                  type="button"
                  onClick={closeChat}
                  aria-label="Close chat"
                  title="Close"
                  className="fp-chat-header-btn"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          </div>

          {hasMessages && (
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white px-4 py-1.5">
              <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Conversation
              </span>
              <button
                type="button"
                onClick={() => {
                  if (!sendingRef.current) setConfirmClear(true);
                }}
                disabled={isSending}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[9.5px] font-semibold text-slate-400 transition-colors hover:bg-slate-50 hover:text-[#0B2545] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A86B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={10} />
                Clear
              </button>
            </div>
          )}

          <div className="relative min-h-0 flex-1">
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
              aria-busy={isSending || isRestoring}
              className="fp-chat-messages h-full overflow-y-auto overscroll-contain px-3 py-4 sm:px-4"
            >
              <div className="flex min-h-full flex-col gap-3.5">
                {isRestoring ? (
                  <ChatbotSkeleton />
                ) : hasMessages ? (
                  messages.map((message) => (
                    <ChatbotMessage
                      key={message.id}
                      message={message}
                      copied={copiedId === message.id}
                      onCopy={handleCopy}
                    />
                  ))
                ) : (
                  <ChatbotWelcome onSelect={handleQuickAction} disabled={isSending || isRestoring} />
                )}

                {isSending && <ChatbotTyping />}

                <ChatbotErrorCard
                  error={error}
                  disabled={isSending}
                  onRetry={handleRetry}
                  onNewChat={startNewChat}
                />

                <div ref={bottomRef} className="h-0 w-0" aria-hidden="true" />
              </div>
            </div>

            {showJump && (
              <button
                type="button"
                onClick={handleJumpToLatest}
                aria-label="Jump to latest message"
                className="absolute bottom-3 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-[#0B2545] shadow-[0_8px_22px_rgba(15,23,42,0.14)] backdrop-blur transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A86B]"
              >
                <ArrowDown size={15} />
              </button>
            )}
          </div>

          {suggestions.length > 0 && !isSending && !isRestoring && hasMessages && (
            <div className="shrink-0 border-t border-slate-100 bg-white/80 px-3 py-2">
              <div className="fp-chat-suggestions flex gap-1.5 overflow-x-auto pb-0.5">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    className="whitespace-nowrap rounded-full border border-emerald-100 bg-emerald-50/70 px-2.5 py-1 text-[10px] font-semibold text-[#008F5A] transition-colors hover:border-[#00A86B]/40 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A86B]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          <ChatbotComposer
            value={input}
            onChange={setInput}
            onSend={() => sendMessage(input)}
            isSending={isSending}
            isRestoring={isRestoring}
            textareaRef={composerRef}
          />
        </div>
      )}

      {confirmClear && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#07182D]/45 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirmClear(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              setConfirmClear(false);
            }
          }}
          role="presentation"
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="fp-chat-clear-title"
            aria-describedby="fp-chat-clear-description"
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_24px_60px_rgba(2,12,27,0.28)]"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0B2545]">
                <Trash2 size={18} />
              </span>
              <div className="min-w-0">
                <h3
                  id="fp-chat-clear-title"
                  className="font-display text-[14px] font-bold tracking-tight text-[#0B2545]"
                >
                  Clear conversation?
                </h3>
                <p
                  id="fp-chat-clear-description"
                  className="mt-1 text-[11.5px] leading-relaxed text-[#64748B]"
                >
                  This will clear the messages shown here and start a fresh conversation. Your
                  previous chat remains saved.
                </p>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setConfirmClear(false)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-[#0B2545] transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A86B]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="rounded-xl bg-[#0B2545] px-3 py-2 text-[11px] font-bold text-white transition-colors hover:bg-[#123457] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A86B] focus-visible:ring-offset-2"
              >
                Clear conversation
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
