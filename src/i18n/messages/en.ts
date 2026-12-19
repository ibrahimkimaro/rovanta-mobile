export const enMessages = {
  // Greetings
  greeting_morning: 'Good morning',
  greeting_afternoon: 'Good afternoon',
  greeting_evening: 'Good evening',
  greeting_night: 'Good night',

  // Bottom Navigation Tabs
  tab_home: 'Home',
  tab_explore: 'Explore',
  tab_fleet: 'Fleet',
  tab_drivers: 'Drivers',
  tab_requests: 'Requests',
  tab_bookings: 'Bookings',
  tab_trips: 'Trips',
  tab_messages: 'Messages',
  tab_profile: 'Profile',

  // Common Actions
  back: 'Back',
  cancel: 'Cancel',
  confirm: 'Confirm',
  save: 'Save',
  edit: 'Edit',
  delete: 'Delete',
  close: 'Close',
  search: 'Search',
  online: 'Online',
  offline: 'Offline',
  verified: 'Verified',
  pending: 'Pending',
  active: 'Active',
  change: 'Change',
  done: 'Done',

  // Profile & Settings Hub
  profile_title: 'Profile',
  role_owner: 'Vehicle Owner',
  role_driver: 'Pro Driver',
  role_renter: 'Renter',
  switch_workspace: 'Switch Workspace',
  choose_workspace: 'Choose Workspace',
  confirm_switch: 'Confirm Switch',
  menu_account_section: 'ACCOUNT & SECURITY',
  menu_support_section: 'SUPPORT & LEGAL',
  menu_manage_profile: 'Manage Profile',
  menu_manage_profile_sub: 'Name, phone, city & emergency contact',
  menu_kyc: 'Identity & KYC Verification',
  menu_kyc_sub: 'NIDA, driving licence & PDPA 2022 status',
  menu_payments: 'Payments & Transactions',
  menu_payments_sub: 'Earnings, direct payouts & transaction history',
  menu_agreements: 'Rental Agreements',
  menu_agreements_sub: 'Digital contracts & OTP-verified signatures',
  menu_security: 'Password & Security',
  menu_security_sub: 'Change password, biometrics & device shield',
  menu_preferences: 'Notifications & Appearance',
  menu_preferences_sub: 'Light/Dark theme, booking & chat alerts',
  menu_help: 'Help Center',
  menu_help_sub: 'FAQs, WhatsApp & email support',
  menu_about: 'About ROVANTA',
  menu_about_sub: 'App version, mission & legal policies',
  sign_out: 'Sign Out',

  // Owner Home
  owner_revenue_label: 'Confirmed & Completed Revenue',
  owner_fleet_preview: 'My Fleet Preview',
  owner_recent_bookings: 'Recent Bookings',
  owner_no_bookings: 'No booking requests yet',

  // Renter Explore & Find Driver
  renter_search_placeholder: 'Search Prado, SUV, Safari 4x4...',
  renter_no_vehicles: 'No vehicles match your search',
  renter_find_nearby: 'Find Nearby',
  renter_find_driver: 'Find Driver',
  renter_pickup_placeholder: 'Pickup location',
  renter_dest_placeholder: 'Where are you going? (Destination)',
  renter_hire: 'Hire',

  // Pro Driver Home
  driver_total_earnings: 'Total Driver Earnings',
  driver_trips: 'Trips',
  driver_new: 'New',
  driver_slide_online: 'Slide to Go Online',
  driver_slide_offline: 'Slide to Go Offline',
  driver_updating: 'Updating...',
  driver_voice_on: 'Voice On',
  driver_muted: 'Muted',

  // Messages & Notifications
  messages_title: 'Messages',
  messages_search: 'Search conversations...',
  messages_empty_title: 'No conversations yet',
  messages_empty_sub: 'Tap the + button below to find a user or create a group chat.',
  messages_find_user: 'Find User',
  messages_create_group: 'Create Group',
  messages_missed_voice: 'Missed voice call',
  messages_missed_video: 'Missed video call',
  notifications_title: 'Notifications',
  notifications_unread: 'unread',
  notifications_read_all: 'Read all',
  notifications_clear: 'Clear',
  notifications_empty: 'All caught up',

  // ROVANTA AI
  ai_title: 'ROVANTA AI',
  ai_subtitle: 'Live vehicles, drivers, bookings & NIDA guide',
  ai_placeholder: 'Ask ROVANTA AI anything...',
  ai_thinking: 'ROVANTA AI is checking live data...',
  ai_full_access: 'Full Access',
  ai_private: 'Private',

  // KYC
  kyc_title: 'Identity & Verification',
  kyc_see_details: 'See Details',
  kyc_hide_details: 'Hide Details',
  kyc_upload_doc: 'Upload Doc',
  kyc_live_selfie: 'Live Selfie Check (AI Liveness)',
  kyc_pdpa_title: 'PDPA 2022 Privacy & Data Secrets Guarantee',

  // Theme Transition
  theme_dark_mode: 'Dark Mode',
  theme_light_mode: 'Light Mode',
} as const;

export type TranslationKey = keyof typeof enMessages;
