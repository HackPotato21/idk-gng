import {
  CheckHealthData,
  CreateNotificationData,
  CreateNotificationRequest,
  DownloadAllFilesData,
  GetAllNotificationsData,
  GetAllUsersData,
  GetConversationsData,
  GetMessagesData,
  GetMessagesRequest,
  GetUserNotificationsData,
  LoginData,
  LoginRequest,
  MarkMessagesReadData,
  MarkNotificationReadData,
  SendMessageData,
  SendMessageRequest,
  UpdateRankingRequest,
  UpdateUserRankingData,
} from "./data-contracts";

export namespace Brain {
  /**
   * @description Check health of application. Returns 200 when OK, 500 when not.
   * @name check_health
   * @summary Check Health
   * @request GET:/_healthz
   */
  export namespace check_health {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = CheckHealthData;
  }

  /**
   * @description Create a notification in Google Sheets
   * @tags dbtn/module:notifications
   * @name create_notification
   * @summary Create Notification
   * @request POST:/routes/notifications/create
   */
  export namespace create_notification {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = CreateNotificationRequest;
    export type RequestHeaders = {};
    export type ResponseBody = CreateNotificationData;
  }

  /**
   * @description Get all notifications for a specific user from Google Sheets
   * @tags dbtn/module:notifications
   * @name get_user_notifications
   * @summary Get User Notifications
   * @request GET:/routes/notifications/user/{user_email}
   */
  export namespace get_user_notifications {
    export type RequestParams = {
      /** User Email */
      userEmail: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetUserNotificationsData;
  }

  /**
   * @description Mark a notification as read in Google Sheets
   * @tags dbtn/module:notifications
   * @name mark_notification_read
   * @summary Mark Notification Read
   * @request POST:/routes/notifications/mark-read/{notification_id}
   */
  export namespace mark_notification_read {
    export type RequestParams = {
      /** Notification Id */
      notificationId: number;
    };
    export type RequestQuery = {
      /** User Email */
      user_email: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = MarkNotificationReadData;
  }

  /**
   * @description Get all notifications (admin only)
   * @tags dbtn/module:notifications
   * @name get_all_notifications
   * @summary Get All Notifications
   * @request GET:/routes/notifications/all
   */
  export namespace get_all_notifications {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetAllNotificationsData;
  }

  /**
   * @description Get all users from Google Sheets with their rankings
   * @tags dbtn/module:users
   * @name get_all_users
   * @summary Get All Users
   * @request GET:/routes/users/all
   */
  export namespace get_all_users {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetAllUsersData;
  }

  /**
   * @description Update user ranking in Google Sheets
   * @tags dbtn/module:users
   * @name update_user_ranking
   * @summary Update User Ranking
   * @request POST:/routes/users/update-ranking
   */
  export namespace update_user_ranking {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = UpdateRankingRequest;
    export type RequestHeaders = {};
    export type ResponseBody = UpdateUserRankingData;
  }

  /**
   * @description Authenticate a user with email and password. Checks against Google Sheets for regular users and hardcoded admin credentials.
   * @tags dbtn/module:auth
   * @name login
   * @summary Login
   * @request POST:/routes/auth/login
   */
  export namespace login {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = LoginRequest;
    export type RequestHeaders = {};
    export type ResponseBody = LoginData;
  }

  /**
   * @description Send a chat message and store it in Google Sheets
   * @tags dbtn/module:chat
   * @name send_message
   * @summary Send Message
   * @request POST:/routes/chat/send
   */
  export namespace send_message {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = SendMessageRequest;
    export type RequestHeaders = {};
    export type ResponseBody = SendMessageData;
  }

  /**
   * @description Get chat messages between two users from Google Sheets
   * @tags dbtn/module:chat
   * @name get_messages
   * @summary Get Messages
   * @request POST:/routes/chat/get-messages
   */
  export namespace get_messages {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = GetMessagesRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GetMessagesData;
  }

  /**
   * @description Mark messages as read in Google Sheets
   * @tags dbtn/module:chat
   * @name mark_messages_read
   * @summary Mark Messages Read
   * @request POST:/routes/chat/mark-read
   */
  export namespace mark_messages_read {
    export type RequestParams = {};
    export type RequestQuery = {
      /** User Email */
      user_email: string;
      /** Other Email */
      other_email: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = MarkMessagesReadData;
  }

  /**
   * @description Get all conversations for a user
   * @tags dbtn/module:chat
   * @name get_conversations
   * @summary Get Conversations
   * @request GET:/routes/chat/conversations/{user_email}
   */
  export namespace get_conversations {
    export type RequestParams = {
      /** User Email */
      userEmail: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetConversationsData;
  }

  /**
   * @description Download all project files as a zip file (admin only)
   * @tags dbtn/module:download
   * @name download_all_files
   * @summary Download All Files
   * @request GET:/routes/download/all-files
   */
  export namespace download_all_files {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = DownloadAllFilesData;
  }
}
