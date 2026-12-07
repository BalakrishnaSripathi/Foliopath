import api from "./axios";

const compactParams = (params = {}) => {
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== ""
  );
  return entries.length ? Object.fromEntries(entries) : undefined;
};

export const sendChatbotMessage = ({ message, conversationId, sessionId }) => {
  return api.post("/api/chatbot/messages", {
    message,
    conversationId: conversationId || null,
    sessionId: sessionId || null,
  });
};

export const getChatbotConversation = (conversationId, sessionId) => {
  return api.get(`/api/chatbot/conversations/${conversationId}`, {
    params: compactParams({ sessionId }),
  });
};

export const getChatbotConversations = (sessionId) => {
  return api.get("/api/chatbot/conversations", {
    params: compactParams({ sessionId, size: 20 }),
  });
};

export const getChatbotCourseCatalog = ({ query, category, level } = {}) => {
  return api.get("/api/chatbot/courses", {
    params: compactParams({ query, category, level }),
  });
};

export const getChatbotCourseDetails = (courseId) => {
  return api.get(`/api/chatbot/courses/${courseId}`);
};

export const getChatbotEnrollmentAssistance = (courseId) => {
  return api.get("/api/chatbot/enrollment-assistance", {
    params: compactParams({ courseId }),
  });
};

export const createChatbotSupportTicket = (payload) => {
  return api.post("/api/chatbot/support-tickets", payload);
};
