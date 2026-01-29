import { useState, useEffect, useCallback, useRef } from 'react';
import { Bot, Droplet, Activity, BookOpen, AlertTriangle, Plus, Send, MessageCircle, Trash2, Menu, X } from 'lucide-react';
import { Card } from '../ui/Card';
import { usePatient } from '../../context/PatientContext';
import { useFilter } from '../../context/FilterContext';
import {
  fetchConversations,
  fetchConversationWithMessages,
  createConversation,
  updateConversationTitle,
  deleteConversation,
  addMessage,
} from '../../services/conversationService';
import { generateQuickActionResponse, generateAIResponse } from '../../services/aiService';

interface LocalMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface LocalConversation {
  id: string;
  title: string;
  timestamp: Date;
  messages: LocalMessage[];
}

const quickActions = [
  { id: 'fluid', label: 'Review fluid balance', icon: Droplet, color: 'text-blue-500' },
  { id: 'weight', label: 'Analyze weight trend', icon: Activity, color: 'text-green-500' },
  { id: 'restrictions', label: 'Explain restrictions', icon: BookOpen, color: 'text-purple-500' },
  { id: 'swelling', label: 'Report swelling', icon: AlertTriangle, color: 'text-amber-500' },
];

export function BuddyAI() {
  const { patient, settings, logs, isConnectedToDatabase } = usePatient();
  const { timeRange } = useFilter();
  const [conversations, setConversations] = useState<LocalConversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<LocalConversation | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Check if using mock patient (not connected to database)
  const isUsingMockData = !isConnectedToDatabase;

  // Filter logs by time range
  const filteredLogs = logs.filter(log => {
    const logTime = new Date(log.loggedAt);
    return logTime >= timeRange.startTime && logTime <= timeRange.endTime;
  });

  // Build AI context from current data
  const aiContext = {
    settings,
    logs: filteredLogs,
    timeRange: {
      startTime: timeRange.startTime.toISOString(),
      endTime: timeRange.endTime.toISOString(),
    },
  };

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeConversation?.messages]);

  // Load conversations from database
  const loadConversations = useCallback(async () => {
    if (isUsingMockData) {
      setIsLoadingConversations(false);
      return;
    }

    setIsLoadingConversations(true);
    const { conversations: dbConversations, error } = await fetchConversations(patient.id);

    if (error) {
      console.error('Failed to load conversations:', error);
      setIsLoadingConversations(false);
      return;
    }

    // Convert to local format
    const localConversations: LocalConversation[] = dbConversations.map(conv => ({
      id: conv.id,
      title: conv.title,
      timestamp: conv.updatedAt,
      messages: [],
    }));

    setConversations(localConversations);
    setIsLoadingConversations(false);
  }, [patient.id, isUsingMockData]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Load messages when active conversation changes
  const loadConversationMessages = useCallback(async (conversationId: string) => {
    if (isUsingMockData) return;

    const { data, error } = await fetchConversationWithMessages(conversationId);

    if (error || !data) {
      console.error('Failed to load conversation messages:', error);
      return;
    }

    // Update active conversation with messages
    const localConversation: LocalConversation = {
      id: data.conversation.id,
      title: data.conversation.title,
      timestamp: data.conversation.updatedAt,
      messages: data.messages.map(msg => ({
        id: msg.id,
        role: msg.role,
        content: msg.content,
        timestamp: msg.createdAt,
      })),
    };

    setActiveConversation(localConversation);

    // Update in conversations list
    setConversations(prev =>
      prev.map(c => c.id === conversationId ? localConversation : c)
    );
  }, [isUsingMockData]);

  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const startNewConversation = async () => {
    if (isUsingMockData) {
      // Local-only conversation
      const newConv: LocalConversation = {
        id: generateId(),
        title: 'New Conversation',
        timestamp: new Date(),
        messages: []
      };
      setConversations(prev => [newConv, ...prev]);
      setActiveConversation(newConv);
      return newConv;
    }

    // Create in database
    const { conversation, error } = await createConversation(patient.id);

    if (error || !conversation) {
      console.error('Failed to create conversation:', error);
      // Fall back to local-only
      const newConv: LocalConversation = {
        id: generateId(),
        title: 'New Conversation',
        timestamp: new Date(),
        messages: []
      };
      setConversations(prev => [newConv, ...prev]);
      setActiveConversation(newConv);
      return newConv;
    }

    const newConv: LocalConversation = {
      id: conversation.id,
      title: conversation.title,
      timestamp: conversation.updatedAt,
      messages: []
    };

    setConversations(prev => [newConv, ...prev]);
    setActiveConversation(newConv);
    return newConv;
  };

  const handleSelectConversation = async (conv: LocalConversation) => {
    setSidebarOpen(false);
    // If messages already loaded, just select
    if (conv.messages.length > 0) {
      setActiveConversation(conv);
      return;
    }

    // Load messages from database
    await loadConversationMessages(conv.id);
  };

  const handleDeleteConversation = async (convId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    if (!isUsingMockData) {
      const { error } = await deleteConversation(convId);
      if (error) {
        console.error('Failed to delete conversation:', error);
        return;
      }
    }

    setConversations(prev => prev.filter(c => c.id !== convId));
    if (activeConversation?.id === convId) {
      setActiveConversation(null);
    }
  };

  const handleQuickAction = async (actionId: string) => {
    let conv = activeConversation;

    if (!conv || conv.messages.length > 0) {
      conv = await startNewConversation();
      if (!conv) return;
    }

    setIsLoading(true);

    const userMessageContent = quickActions.find(a => a.id === actionId)?.label || actionId;
    const userMessage: LocalMessage = {
      id: generateId(),
      role: 'user',
      content: userMessageContent,
      timestamp: new Date()
    };

    // Optimistically update UI
    const updatedWithUser = {
      ...conv,
      messages: [...conv.messages, userMessage]
    };
    setActiveConversation(updatedWithUser);
    setConversations(convs => convs.map(c => c.id === conv!.id ? updatedWithUser : c));

    // Save user message to database (if not using mock data)
    if (!isUsingMockData) {
      await addMessage(conv.id, 'user', userMessageContent);
    }

    // Generate AI response
    const { content: aiResponseContent } = await generateQuickActionResponse(actionId, aiContext);

    const aiResponse: LocalMessage = {
      id: generateId(),
      role: 'assistant',
      content: aiResponseContent,
      timestamp: new Date()
    };

    // Save AI response to database (if not using mock data)
    if (!isUsingMockData) {
      await addMessage(conv.id, 'assistant', aiResponseContent);

      // Update conversation title
      const newTitle = quickActions.find(a => a.id === actionId)?.label || 'Conversation';
      await updateConversationTitle(conv.id, newTitle);
    }

    const updatedWithAI = {
      ...updatedWithUser,
      title: quickActions.find(a => a.id === actionId)?.label || 'Conversation',
      messages: [...updatedWithUser.messages, aiResponse]
    };

    setActiveConversation(updatedWithAI);
    setConversations(convs => convs.map(c => c.id === conv!.id ? updatedWithAI : c));

    setIsLoading(false);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    let conv = activeConversation;

    if (!conv) {
      conv = await startNewConversation();
      if (!conv) return;
    }

    const userMessageContent = inputValue.trim();
    setInputValue('');
    setIsLoading(true);

    const userMessage: LocalMessage = {
      id: generateId(),
      role: 'user',
      content: userMessageContent,
      timestamp: new Date()
    };

    // Optimistically update UI
    const updatedWithUser = {
      ...conv,
      messages: [...conv.messages, userMessage]
    };
    setActiveConversation(updatedWithUser);
    setConversations(convs => convs.map(c => c.id === conv!.id ? updatedWithUser : c));

    // Save user message to database (if not using mock data)
    if (!isUsingMockData) {
      await addMessage(conv.id, 'user', userMessageContent);
    }

    // Build conversation history for context
    const conversationHistory = updatedWithUser.messages.map(m => ({
      role: m.role,
      content: m.content,
    }));

    // Generate AI response
    const { content: aiResponseContent } = await generateAIResponse(
      userMessageContent,
      aiContext,
      conversationHistory
    );

    const aiResponse: LocalMessage = {
      id: generateId(),
      role: 'assistant',
      content: aiResponseContent,
      timestamp: new Date()
    };

    // Save AI response to database (if not using mock data)
    if (!isUsingMockData) {
      await addMessage(conv.id, 'assistant', aiResponseContent);

      // Update title if this is the first message
      if (conv.messages.length === 0) {
        const newTitle = userMessageContent.slice(0, 50) + (userMessageContent.length > 50 ? '...' : '');
        await updateConversationTitle(conv.id, newTitle);
        conv = { ...conv, title: newTitle };
      }
    }

    const updatedWithAI = {
      ...conv,
      title: conv.messages.length === 0
        ? userMessageContent.slice(0, 50) + (userMessageContent.length > 50 ? '...' : '')
        : conv.title,
      messages: [...updatedWithUser.messages, aiResponse]
    };

    setActiveConversation(updatedWithAI);
    setConversations(convs => convs.map(c => c.id === conv!.id ? updatedWithAI : c));

    setIsLoading(false);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Simple markdown renderer for headers, bold, and flags
  const renderMarkdown = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, index) => {
      // Headers
      if (line.startsWith('### ')) {
        return <h3 key={index} className="text-lg font-bold mt-4 mb-2 text-[var(--color-text-primary)]">{line.slice(4)}</h3>;
      }
      if (line.startsWith('## ')) {
        return <h2 key={index} className="text-xl font-bold mt-4 mb-2 text-[var(--color-text-primary)]">{line.slice(3)}</h2>;
      }

      // Bold text
      const boldRegex = /\*\*([^*]+)\*\*/g;
      const parts: (string | React.ReactNode)[] = [];
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.slice(lastIndex, match.index));
        }
        parts.push(<strong key={`bold-${index}-${match.index}`} className="font-semibold">{match[1]}</strong>);
        lastIndex = match.index + match[0].length;
      }

      if (lastIndex < line.length) {
        parts.push(line.slice(lastIndex));
      }

      // Code blocks
      if (line.startsWith('`') && line.endsWith('`')) {
        return <code key={index} className="block bg-[var(--color-surface)] px-3 py-2 rounded text-sm font-mono my-1">{line.slice(1, -1)}</code>;
      }

      // Horizontal rule
      if (line === '---') {
        return <hr key={index} className="my-4 border-[var(--color-border)]" />;
      }

      // List items
      if (line.startsWith('- ')) {
        return <li key={index} className="ml-4 list-disc text-[var(--color-text-primary)]">{parts.length > 1 ? parts : line.slice(2)}</li>;
      }

      // Numbered list
      if (/^\d+\.\s/.test(line)) {
        return <li key={index} className="ml-4 list-decimal text-[var(--color-text-primary)]">{parts.length > 1 ? parts : line.slice(line.indexOf(' ') + 1)}</li>;
      }

      // Italic/disclaimer
      if (line.startsWith('*') && line.endsWith('*') && !line.startsWith('**')) {
        return <p key={index} className="text-xs text-[var(--color-text-secondary)] italic mt-2">{line.slice(1, -1)}</p>;
      }

      // Empty line
      if (line.trim() === '') {
        return <div key={index} className="h-2" />;
      }

      return <p key={index} className="text-[var(--color-text-primary)]">{parts.length > 1 ? parts : line}</p>;
    });
  };

  return (
    <div className="h-[calc(100vh-156px)] md:h-[calc(100vh-130px)] flex gap-4 relative">
      {/* Mobile sidebar toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="md:hidden absolute top-1 left-1 z-50 p-1.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg"
      >
        {sidebarOpen ? <X className="w-4 h-4 text-[var(--color-text-primary)]" /> : <Menu className="w-4 h-4 text-[var(--color-text-primary)]" />}
      </button>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar - Conversation Threads */}
      <Card className={`w-64 flex-shrink-0 flex flex-col md:relative fixed inset-y-0 left-0 z-40 transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`} padding="none">
        <div className="p-3 border-b border-[var(--color-border)]">
          <h3 className="font-semibold text-sm text-[var(--color-text-primary)]">Conversations</h3>
        </div>

        <div className="p-1.5">
          <button
            onClick={() => { startNewConversation(); setSidebarOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Conversation
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
          {isLoadingConversations ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {conversations.map(conv => (
                <div
                  key={conv.id}
                  className={`group relative w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
                    activeConversation?.id === conv.id
                      ? 'bg-orange-500/20 text-orange-500'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
                  }`}
                  onClick={() => handleSelectConversation(conv)}
                >
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate flex-1 text-xs">{conv.title}</span>
                    <button
                      onClick={(e) => handleDeleteConversation(conv.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 rounded transition-opacity"
                    >
                      <Trash2 className="w-3 h-3 text-red-500" />
                    </button>
                  </div>
                </div>
              ))}

              {conversations.length === 0 && (
                <p className="text-xs text-[var(--color-text-secondary)] text-center py-4">
                  No conversations yet
                </p>
              )}
            </>
          )}
        </div>
      </Card>

      {/* Main Chat Area */}
      <Card className="flex-1 flex flex-col min-h-0" padding="none">
        {!activeConversation || activeConversation.messages.length === 0 ? (
          /* Empty State */
          <div className="flex-1 flex flex-col items-center justify-center p-3 md:p-8 min-h-0">
            <div className="w-10 h-10 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center mb-3 md:mb-6">
              <Bot className="w-5 h-5 md:w-10 md:h-10 text-white" />
            </div>
            <h2 className="text-lg md:text-2xl font-bold text-[var(--color-text-primary)] mb-1">
              Hello, I'm Buddy.
            </h2>
            <p className="text-xs md:text-base text-[var(--color-text-secondary)] mb-1">
              Medical Buddy AI Expert
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] text-center max-w-md mb-4 md:mb-8 hidden sm:block">
              I have access to your data logs and history. Select a topic to get started.
            </p>

            {/* Quick Action Buttons */}
            <div className="grid grid-cols-2 gap-2 md:gap-3 w-full max-w-md">
              {quickActions.map(action => (
                <button
                  key={action.id}
                  onClick={() => handleQuickAction(action.id)}
                  disabled={isLoading}
                  className="flex items-center gap-2 md:gap-3 p-2.5 md:p-3.5 bg-[var(--color-surface)] hover:bg-[var(--color-surface-elevated)] border border-[var(--color-border)] rounded-lg md:rounded-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <action.icon className={`w-4 h-4 flex-shrink-0 ${action.color}`} />
                  <span className="text-xs md:text-sm font-medium text-[var(--color-text-primary)] text-left leading-tight">
                    {action.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Chat Messages */
          <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3 min-h-0">
            {activeConversation.messages.map(message => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] md:max-w-[80%] rounded-2xl px-3 py-2 md:px-4 md:py-3 ${
                    message.role === 'user'
                      ? 'bg-orange-500 text-white'
                      : 'bg-[var(--color-surface)] border border-[var(--color-border)]'
                  }`}
                >
                  {message.role === 'assistant' ? (
                    <div className="prose prose-sm max-w-none text-sm">
                      {renderMarkdown(message.content)}
                    </div>
                  ) : (
                    <p className="text-sm">{message.content}</p>
                  )}
                  <p className={`text-[10px] mt-1 ${
                    message.role === 'user' ? 'text-orange-200' : 'text-[var(--color-text-secondary)]'
                  }`}>
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <p className="text-[10px] text-[var(--color-text-secondary)] mt-1">Analyzing...</p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Input Area */}
        <div className="p-2 md:p-3 border-t border-[var(--color-border)] flex-shrink-0">
          <div className="flex gap-2 items-end">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Ask Buddy anything..."
              disabled={isLoading}
              rows={4}
              className="flex-1 px-3 py-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-xl text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:opacity-50 resize-none leading-snug"
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className="p-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white rounded-xl transition-colors flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
