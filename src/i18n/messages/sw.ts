import type { TranslationKey } from './en';

export const swMessages: Record<TranslationKey, string> = {
  // Salamu
  greeting_morning: 'Habari za asubuhi',
  greeting_afternoon: 'Habari za mchana',
  greeting_evening: 'Habari za jioni',
  greeting_night: 'Usiku mwema',

  // Menyu ya Chini
  tab_home: 'Nyumbani',
  tab_explore: 'Tafuta',
  tab_fleet: 'Magari',
  tab_drivers: 'Madereva',
  tab_requests: 'Maombi',
  tab_bookings: 'Uhifadhi',
  tab_trips: 'Safari',
  tab_messages: 'Ujumbe',
  tab_profile: 'Wasifu',

  // Vitendo vya Kawaida
  back: 'Rudi',
  cancel: 'Ghairi',
  confirm: 'Thibitisha',
  save: 'Hifadhi',
  edit: 'Hariri',
  delete: 'Futa',
  close: 'Funga',
  search: 'Tafuta',
  online: 'Mtandaoni',
  offline: 'Nje ya mtandao',
  verified: 'Imethibitishwa',
  pending: 'Inasubiri',
  active: 'Inatumika',
  change: 'Badili',
  done: 'Imekamilika',

  // Wasifu na Mipangilio
  profile_title: 'Wasifu',
  role_owner: 'Mmiliki wa Gari',
  role_driver: 'Dereva Mtaalamu',
  role_renter: 'Mpangaji',
  switch_workspace: 'Badili Akaunti',
  choose_workspace: 'Chagua Aina ya Akaunti',
  confirm_switch: 'Thibitisha Kubadili',
  menu_account_section: 'AKAUNTI NA USALAMA',
  menu_support_section: 'MSAADA NA SHERIA',
  menu_manage_profile: 'Hariri Wasifu',
  menu_manage_profile_sub: 'Jina, simu, mji na namba ya dharura',
  menu_kyc: 'Utambulisho na Uthibitisho (KYC)',
  menu_kyc_sub: 'NIDA, leseni ya udereva na ulinzi wa PDPA 2022',
  menu_payments: 'Malipo na Miamala',
  menu_payments_sub: 'Mapato, malipo ya moja kwa moja na historia',
  menu_agreements: 'Mikataba ya Ukodishaji',
  menu_agreements_sub: 'Mikataba ya kidijitali na saini ya OTP',
  menu_security: 'Nenosiri na Usalama',
  menu_security_sub: 'Badili nenosiri, alama ya kidole na usalama wa simu',
  menu_preferences: 'Arifa na Muonekano',
  menu_preferences_sub: 'Mwanga/Giza, arifa za safari na ujumbe',
  menu_help: 'Kituo cha Msaada',
  menu_help_sub: 'Maswali, WhatsApp na msaada wa barua pepe',
  menu_about: 'Kuhusu ROVANTA',
  menu_about_sub: 'Toleo la app, dhamira na sera za kisheria',
  sign_out: 'Toka Kwenye Akaunti',

  // Nyumbani - Mmiliki
  owner_revenue_label: 'Mapato Yaliyothibitishwa',
  owner_fleet_preview: 'Magari Yangu',
  owner_recent_bookings: 'Uhifadhi wa Hivi Karibuni',
  owner_no_bookings: 'Bado hakuna maombi ya uhifadhi',

  // Mpangaji - Tafuta Gari na Dereva
  renter_search_placeholder: 'Tafuta Prado, SUV, Safari 4x4...',
  renter_no_vehicles: 'Hakuna gari lililopatikana',
  renter_find_nearby: 'Karibu Nami',
  renter_find_driver: 'Tafuta Dereva',
  renter_pickup_placeholder: 'Mahali pa kuchukuliwa',
  renter_dest_placeholder: 'Unaenda wapi? (Unakoenda)',
  renter_hire: 'Kodi',

  // Dereva Mtaalamu
  driver_total_earnings: 'Jumla ya Mapato ya Dereva',
  driver_trips: 'Safari',
  driver_new: 'Mpya',
  driver_slide_online: 'Telezesha Uwe Mtandaoni',
  driver_slide_offline: 'Telezesha Uwe Nje ya Mtandao',
  driver_updating: 'Inasasisha...',
  driver_voice_on: 'Sauti Imewaka',
  driver_muted: 'Kimya',

  // Ujumbe na Arifa
  messages_title: 'Ujumbe',
  messages_search: 'Tafuta mazungumzo...',
  messages_empty_title: 'Bado hakuna mazungumzo',
  messages_empty_sub: 'Bonyeza kitufe cha + chini kutafuta mtu au kuunda kikundi.',
  messages_find_user: 'Tafuta Mtu',
  messages_create_group: 'Unda Kikundi',
  messages_missed_voice: 'Simu ya sauti iliyokosa',
  messages_missed_video: 'Simu ya video iliyokosa',
  notifications_title: 'Arifa',
  notifications_unread: 'hazijasomwa',
  notifications_read_all: 'Soma zote',
  notifications_clear: 'Futa',
  notifications_empty: 'Umesoma arifa zote',

  // ROVANTA AI
  ai_title: 'ROVANTA AI',
  ai_subtitle: 'Magari, madereva, safari na mwongozo wa NIDA',
  ai_placeholder: 'Uliza ROVANTA AI chochote...',
  ai_thinking: 'ROVANTA AI inatafuta taarifa...',
  ai_full_access: 'Ruhusa Kamili',
  ai_private: 'Binafsi',

  // Uthibitisho (KYC)
  kyc_title: 'Utambulisho na Uthibitisho',
  kyc_see_details: 'Ona Maelezo',
  kyc_hide_details: 'Ficha Maelezo',
  kyc_upload_doc: 'Pakia Hati',
  kyc_live_selfie: 'Piga Picha ya Uso (AI Liveness)',
  kyc_pdpa_title: 'Uhakika wa Faragha na Siri (PDPA 2022)',

  // Mwanga / Giza
  theme_dark_mode: 'Hali ya Giza',
  theme_light_mode: 'Hali ya Mwanga',
};
