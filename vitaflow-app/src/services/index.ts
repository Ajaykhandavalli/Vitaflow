// Export log services
export {
  fetchLogs,
  addLog,
  deleteLog,
  fetchAllLogs,
  addIntakeLog,
  addOutputLog,
  addVitalsLog,
  addMedicationLog,
  addSleepLog,
  getDashboardSummary,
  subscribeToLogs,
  type FetchLogsResult,
  type AddLogResult,
  type ServiceResult,
} from './logsService';

// Export trend services
export {
  fetchTrendsData,
  calculateTrendsSummary,
  type TrendDataPoint,
  type TrendsSummary,
} from './trendsService';

// Export patient services
export {
  getPatientWithSettings,
  getPatientByUserId,
  getPatientSettings,
  updatePatient,
  updatePatientSettings,
  createPatientWithSettings,
  type PatientWithSettings,
} from './patientService';

// Export auth services
export {
  signUp,
  signIn,
  signOut,
  getCurrentSession,
  onAuthStateChange,
  resetPassword,
  updatePassword,
  refreshSession,
  getCurrentUser as getAuthCurrentUser,
  type AuthResult,
  type AuthUser,
  type AuthState,
  type SignUpData,
  type SignInData,
} from './authService';

// Export settings services with renamed exports to avoid conflicts
export {
  updatePatientProfile,
  checkDatabaseConnection,
  getUserTheme,
  updateUserTheme,
  getCurrentUser,
} from './settingsService';

// Export conversation services
export {
  fetchConversations,
  fetchConversationWithMessages,
  createConversation,
  updateConversationTitle,
  deleteConversation,
  addMessage,
  addMessages,
  fetchMessages,
  subscribeToConversation,
  subscribeToConversations,
  type Conversation,
  type Message,
  type ConversationWithMessagesClient,
} from './conversationService';

// Export AI services
export {
  generateAIResponse,
  generateQuickActionResponse,
} from './aiService';

// Export share services
export {
  createShareToken,
  createShareTokenDirect,
  validateShareToken,
  getSharedReportData,
  getShareTokensForPatient,
  deactivateShareToken,
  getShareUrl,
  copyShareUrlToClipboard,
  type CreateShareTokenParams,
  type CreateShareTokenResult,
  type ValidateTokenResult,
  type SharedReportData,
} from './shareService';

// Export report services (renamed to avoid conflicts)
export {
  getLogsInTimeRange,
  calculateStats,
  getReportData,
  logMappers,
  getPatientWithSettings as getPatientWithSettingsReport,
  getDashboardSummary as getDashboardSummaryReport,
  type ReportData,
} from './reportService';

// Export daily tasks services (without conflicting ServiceResult)
export {
  fetchDailyTasks,
  fetchDailyTasksWithCompletions,
  createDailyTask,
  updateDailyTask,
  deleteDailyTask,
  toggleTaskCompletion,
  getCompletionStats,
  seedDefaultTasks,
  subscribeToDailyTasks,
} from './dailyTasksService';
