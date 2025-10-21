import {
  CheckHealthData,
  CreateNotificationData,
  CreateNotificationError,
  CreateNotificationRequest,
  DownloadAllFilesData,
  GetAllNotificationsData,
  GetAllUsersData,
  GetConversationsData,
  GetConversationsError,
  GetConversationsParams,
  GetMessagesData,
  GetMessagesError,
  GetMessagesRequest,
  GetUserNotificationsData,
  GetUserNotificationsError,
  GetUserNotificationsParams,
  LoginData,
  LoginError,
  LoginRequest,
  MarkMessagesReadData,
  MarkMessagesReadError,
  MarkMessagesReadParams,
  MarkNotificationReadData,
  MarkNotificationReadError,
  MarkNotificationReadParams,
  SendMessageData,
  SendMessageError,
  SendMessageRequest,
  UpdateRankingRequest,
  UpdateUserRankingData,
  UpdateUserRankingError,
} from "./data-contracts";
import { ContentType, HttpClient, RequestParams } from "./http-client";

export class Brain<SecurityDataType = unknown> extends HttpClient<SecurityDataType> {
  /**
   * @description Check health of application. Returns 200 when OK, 500 when not.
   *
   * @name check_health
   * @summary Check Health
   * @request GET:/_healthz
   */
  check_health = (params: RequestParams = {}) =>
    this.request<CheckHealthData, any>({
      path: `/_healthz`,
      method: "GET",
      ...params,
    });

  /**
   * @description Create a notification in Google Sheets
   *
   * @tags dbtn/module:notifications
   * @name create_notification
   * @summary Create Notification
   * @request POST:/routes/notifications/create
   */
  create_notification = (data: CreateNotificationRequest, params: RequestParams = {}) =>
    this.request<CreateNotificationData, CreateNotificationError>({
      path: `/routes/notifications/create`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });

  /**
   * @description Get all notifications for a specific user from Google Sheets
   *
   * @tags dbtn/module:notifications
   * @name get_user_notifications
   * @summary Get User Notifications
   * @request GET:/routes/notifications/user/{user_email}
   */
  get_user_notifications = ({ userEmail, ...query }: GetUserNotificationsParams, params: RequestParams = {}) =>
    this.request<GetUserNotificationsData, GetUserNotificationsError>({
      path: `/routes/notifications/user/${userEmail}`,
      method: "GET",
      ...params,
    });

  /**
   * @description Mark a notification as read in Google Sheets
   *
   * @tags dbtn/module:notifications
   * @name mark_notification_read
   * @summary Mark Notification Read
   * @request POST:/routes/notifications/mark-read/{notification_id}
   */
  mark_notification_read = ({ notificationId, ...query }: MarkNotificationReadParams, params: RequestParams = {}) =>
    this.request<MarkNotificationReadData, MarkNotificationReadError>({
      path: `/routes/notifications/mark-read/${notificationId}`,
      method: "POST",
      query: query,
      ...params,
    });

  /**
   * @description Get all notifications (admin only)
   *
   * @tags dbtn/module:notifications
   * @name get_all_notifications
   * @summary Get All Notifications
   * @request GET:/routes/notifications/all
   */
  get_all_notifications = (params: RequestParams = {}) =>
    this.request<GetAllNotificationsData, any>({
      path: `/routes/notifications/all`,
      method: "GET",
      ...params,
    });

  /**
   * @description Get all users from Google Sheets with their rankings
   *
   * @tags dbtn/module:users
   * @name get_all_users
   * @summary Get All Users
   * @request GET:/routes/users/all
   */
  get_all_users = (params: RequestParams = {}) =>
    this.request<GetAllUsersData, any>({
      path: `/routes/users/all`,
      method: "GET",
      ...params,
    });

  /**
   * @description Update user ranking in Google Sheets
   *
   * @tags dbtn/module:users
   * @name update_user_ranking
   * @summary Update User Ranking
   * @request POST:/routes/users/update-ranking
   */
  update_user_ranking = (data: UpdateRankingRequest, params: RequestParams = {}) =>
    this.request<UpdateUserRankingData, UpdateUserRankingError>({
      path: `/routes/users/update-ranking`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });

  /**
   * @description Authenticate a user with email and password. Checks against Google Sheets for regular users and hardcoded admin credentials.
   *
   * @tags dbtn/module:auth
   * @name login
   * @summary Login
   * @request POST:/routes/auth/login
   */
  login = (data: LoginRequest, params: RequestParams = {}) =>
    this.request<LoginData, LoginError>({
      path: `/routes/auth/login`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });

  /**
   * @description Send a chat message and store it in Google Sheets
   *
   * @tags dbtn/module:chat
   * @name send_message
   * @summary Send Message
   * @request POST:/routes/chat/send
   */
  send_message = (data: SendMessageRequest, params: RequestParams = {}) =>
    this.request<SendMessageData, SendMessageError>({
      path: `/routes/chat/send`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });

  /**
   * @description Get chat messages between two users from Google Sheets
   *
   * @tags dbtn/module:chat
   * @name get_messages
   * @summary Get Messages
   * @request POST:/routes/chat/get-messages
   */
  get_messages = (data: GetMessagesRequest, params: RequestParams = {}) =>
    this.request<GetMessagesData, GetMessagesError>({
      path: `/routes/chat/get-messages`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });

  /**
   * @description Mark messages as read in Google Sheets
   *
   * @tags dbtn/module:chat
   * @name mark_messages_read
   * @summary Mark Messages Read
   * @request POST:/routes/chat/mark-read
   */
  mark_messages_read = (query: MarkMessagesReadParams, params: RequestParams = {}) =>
    this.request<MarkMessagesReadData, MarkMessagesReadError>({
      path: `/routes/chat/mark-read`,
      method: "POST",
      query: query,
      ...params,
    });

  /**
   * @description Get all conversations for a user
   *
   * @tags dbtn/module:chat
   * @name get_conversations
   * @summary Get Conversations
   * @request GET:/routes/chat/conversations/{user_email}
   */
  get_conversations = ({ userEmail, ...query }: GetConversationsParams, params: RequestParams = {}) =>
    this.request<GetConversationsData, GetConversationsError>({
      path: `/routes/chat/conversations/${userEmail}`,
      method: "GET",
      ...params,
    });

  /**
   * @description Download all project files as a zip file (admin only)
   *
   * @tags dbtn/module:download
   * @name download_all_files
   * @summary Download All Files
   * @request GET:/routes/download/all-files
   */
  download_all_files = (params: RequestParams = {}) =>
    this.request<DownloadAllFilesData, any>({
      path: `/routes/download/all-files`,
      method: "GET",
      ...params,
    });
}
