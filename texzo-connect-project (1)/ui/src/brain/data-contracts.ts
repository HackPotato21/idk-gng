/**
 * ChatMessage
 * Chat message model
 */
export interface ChatMessage {
  /** Id */
  id?: number | null;
  /** Sender Email */
  sender_email: string;
  /** Receiver Email */
  receiver_email: string;
  /** Message */
  message: string;
  /** Timestamp */
  timestamp: string;
  /**
   * Is Read
   * @default false
   */
  is_read?: boolean;
}

/**
 * CreateNotificationRequest
 * Request to create a notification
 */
export interface CreateNotificationRequest {
  /** Title */
  title: string;
  /** Content */
  content: string;
  /** Image Url */
  image_url?: string | null;
  /** Sender Email */
  sender_email: string;
  /** Target Users */
  target_users: string;
}

/**
 * GetMessagesRequest
 * Request to get chat messages between two users
 */
export interface GetMessagesRequest {
  /** User1 Email */
  user1_email: string;
  /** User2 Email */
  user2_email: string;
  /**
   * Limit
   * @default 50
   */
  limit?: number;
}

/** HTTPValidationError */
export interface HTTPValidationError {
  /** Detail */
  detail?: ValidationError[];
}

/** HealthResponse */
export interface HealthResponse {
  /** Status */
  status: string;
}

/**
 * LoginRequest
 * Login request with email and password
 */
export interface LoginRequest {
  /** Email */
  email: string;
  /** Password */
  password: string;
}

/**
 * LoginResponse
 * Login response with user data
 */
export interface LoginResponse {
  /** Success */
  success: boolean;
  /** Message */
  message: string;
  /** User */
  user?: Record<string, any> | null;
  /**
   * Is Admin
   * @default false
   */
  is_admin?: boolean;
}

/**
 * Notification
 * Notification model
 */
export interface Notification {
  /** Id */
  id: number;
  /** Title */
  title: string;
  /** Content */
  content: string;
  /** Image Url */
  image_url: string | null;
  /** Sender Email */
  sender_email: string;
  /** Target Users */
  target_users: string;
  /** Created At */
  created_at: string;
  /** Is Read */
  is_read?: boolean | null;
}

/**
 * SendMessageRequest
 * Request to send a chat message
 */
export interface SendMessageRequest {
  /** Sender Email */
  sender_email: string;
  /** Receiver Email */
  receiver_email: string;
  /** Message */
  message: string;
}

/**
 * UpdateRankingRequest
 * Request to update user ranking
 */
export interface UpdateRankingRequest {
  /** User Email */
  user_email: string;
  /** Ranking */
  ranking: string;
}

/**
 * User
 * User model
 */
export interface User {
  /** Email */
  email: string;
  /** Password */
  password: string;
  /** Ranking */
  ranking?: string | null;
}

/** ValidationError */
export interface ValidationError {
  /** Location */
  loc: (string | number)[];
  /** Message */
  msg: string;
  /** Error Type */
  type: string;
}

export type CheckHealthData = HealthResponse;

/** Response Create Notification */
export type CreateNotificationData = Record<string, any>;

export type CreateNotificationError = HTTPValidationError;

export interface GetUserNotificationsParams {
  /** User Email */
  userEmail: string;
}

/** Response Get User Notifications */
export type GetUserNotificationsData = Notification[];

export type GetUserNotificationsError = HTTPValidationError;

export interface MarkNotificationReadParams {
  /** User Email */
  user_email: string;
  /** Notification Id */
  notificationId: number;
}

/** Response Mark Notification Read */
export type MarkNotificationReadData = Record<string, any>;

export type MarkNotificationReadError = HTTPValidationError;

/** Response Get All Notifications */
export type GetAllNotificationsData = Notification[];

/** Response Get All Users */
export type GetAllUsersData = User[];

/** Response Update User Ranking */
export type UpdateUserRankingData = Record<string, any>;

export type UpdateUserRankingError = HTTPValidationError;

export type LoginData = LoginResponse;

export type LoginError = HTTPValidationError;

/** Response Send Message */
export type SendMessageData = Record<string, any>;

export type SendMessageError = HTTPValidationError;

/** Response Get Messages */
export type GetMessagesData = ChatMessage[];

export type GetMessagesError = HTTPValidationError;

export interface MarkMessagesReadParams {
  /** User Email */
  user_email: string;
  /** Other Email */
  other_email: string;
}

/** Response Mark Messages Read */
export type MarkMessagesReadData = Record<string, any>;

export type MarkMessagesReadError = HTTPValidationError;

export interface GetConversationsParams {
  /** User Email */
  userEmail: string;
}

/** Response Get Conversations */
export type GetConversationsData = Record<string, any>[];

export type GetConversationsError = HTTPValidationError;

export type DownloadAllFilesData = any;
