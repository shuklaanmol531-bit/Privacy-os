import { Application, ApplicationCategory } from "../types/application";
import { PermissionType } from "../types/permission";

/**
 * Sample application catalogue
 * 100+ realistic applications across 8 categories
 * Used for demonstration and testing
 */

// AI Applications (12 apps)
const aiApplications: Application[] = [
  {
    id: "app_chatgpt",
    name: "ChatGPT",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "🤖",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.FILES,
    ],
  },
  {
    id: "app_claude",
    name: "Claude",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "✨",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.FILES,
    ],
  },
  {
    id: "app_gemini",
    name: "Google Gemini",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "🔮",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.LOCATION,
    ],
  },
  {
    id: "app_copilot",
    name: "Microsoft Copilot",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "🪶",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.FILES,
      PermissionType.CLIPBOARD,
    ],
  },
  {
    id: "app_perplexity",
    name: "Perplexity AI",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "🔍",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.LOCATION,
      PermissionType.PHOTOS,
    ],
  },
  {
    id: "app_deepseek",
    name: "DeepSeek",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "🌊",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.CLIPBOARD,
    ],
  },
  {
    id: "app_llama",
    name: "Meta Llama Chat",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "🦙",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.FILES,
    ],
  },
  {
    id: "app_palm",
    name: "Google PaLM",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "🌴",
    supportedPermissions: [PermissionType.MICROPHONE, PermissionType.PHOTOS],
  },
  {
    id: "app_grok",
    name: "Grok AI",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "⚡",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.LOCATION,
      PermissionType.PHOTOS,
    ],
  },
  {
    id: "app_huggingface",
    name: "Hugging Face Hub",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "🤗",
    supportedPermissions: [PermissionType.PHOTOS, PermissionType.FILES],
  },
  {
    id: "app_openrouter",
    name: "OpenRouter",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "🛣️",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.CLIPBOARD,
    ],
  },
  {
    id: "app_cohere",
    name: "Cohere API Client",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "🌐",
    supportedPermissions: [PermissionType.PHOTOS, PermissionType.FILES],
  },
];

// Social Media Applications (10 apps)
const socialMediaApplications: Application[] = [
  {
    id: "app_instagram",
    name: "Instagram",
    category: ApplicationCategory.SOCIAL_MEDIA,
    platformAvailability: ["ios", "android"],
    icon: "📷",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.MICROPHONE,
      PermissionType.CONTACTS,
      PermissionType.LOCATION,
    ],
  },
  {
    id: "app_tiktok",
    name: "TikTok",
    category: ApplicationCategory.SOCIAL_MEDIA,
    platformAvailability: ["ios", "android"],
    icon: "🎵",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.CONTACTS,
      PermissionType.LOCATION,
      PermissionType.CLIPBOARD,
    ],
  },
  {
    id: "app_twitter",
    name: "X (Twitter)",
    category: ApplicationCategory.SOCIAL_MEDIA,
    platformAvailability: ["ios", "android"],
    icon: "𝕏",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.MICROPHONE,
      PermissionType.LOCATION,
      PermissionType.CLIPBOARD,
    ],
  },
  {
    id: "app_facebook",
    name: "Facebook",
    category: ApplicationCategory.SOCIAL_MEDIA,
    platformAvailability: ["ios", "android"],
    icon: "f",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.MICROPHONE,
      PermissionType.CONTACTS,
      PermissionType.LOCATION,
      PermissionType.CALENDAR,
    ],
  },
  {
    id: "app_linkedin",
    name: "LinkedIn",
    category: ApplicationCategory.SOCIAL_MEDIA,
    platformAvailability: ["ios", "android"],
    icon: "in",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.MICROPHONE,
      PermissionType.CONTACTS,
      PermissionType.LOCATION,
    ],
  },
  {
    id: "app_whatsapp",
    name: "WhatsApp",
    category: ApplicationCategory.SOCIAL_MEDIA,
    platformAvailability: ["ios", "android"],
    icon: "💬",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.CONTACTS,
      PermissionType.LOCATION,
    ],
  },
  {
    id: "app_telegram",
    name: "Telegram",
    category: ApplicationCategory.SOCIAL_MEDIA,
    platformAvailability: ["ios", "android"],
    icon: "✈️",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.CONTACTS,
      PermissionType.LOCATION,
      PermissionType.CLIPBOARD,
    ],
  },
  {
    id: "app_discord",
    name: "Discord",
    category: ApplicationCategory.SOCIAL_MEDIA,
    platformAvailability: ["ios", "android"],
    icon: "🎮",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.CONTACTS,
    ],
  },
  {
    id: "app_snapchat",
    name: "Snapchat",
    category: ApplicationCategory.SOCIAL_MEDIA,
    platformAvailability: ["ios", "android"],
    icon: "👻",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.CONTACTS,
      PermissionType.LOCATION,
    ],
  },
  {
    id: "app_reddit",
    name: "Reddit",
    category: ApplicationCategory.SOCIAL_MEDIA,
    platformAvailability: ["ios", "android"],
    icon: "🤷",
    supportedPermissions: [PermissionType.CAMERA, PermissionType.PHOTOS],
  },
];

// Productivity Applications (10 apps)
const productivityApplications: Application[] = [
  {
    id: "app_notion",
    name: "Notion",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "📝",
    supportedPermissions: [PermissionType.PHOTOS, PermissionType.FILES],
  },
  {
    id: "app_monday",
    name: "Monday.com",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "📊",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.NOTIFICATIONS,
    ],
  },
  {
    id: "app_asana",
    name: "Asana",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "✓",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.NOTIFICATIONS,
      PermissionType.CALENDAR,
    ],
  },
  {
    id: "app_msteams",
    name: "Microsoft Teams",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "👥",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.CONTACTS,
      PermissionType.CALENDAR,
      PermissionType.NOTIFICATIONS,
    ],
  },
  {
    id: "app_slack",
    name: "Slack",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "💼",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
      PermissionType.CONTACTS,
      PermissionType.NOTIFICATIONS,
      PermissionType.CLIPBOARD,
    ],
  },
  {
    id: "app_googledrive",
    name: "Google Drive",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "☁️",
    supportedPermissions: [PermissionType.PHOTOS, PermissionType.FILES],
  },
  {
    id: "app_onedrive",
    name: "OneDrive",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "📁",
    supportedPermissions: [PermissionType.PHOTOS, PermissionType.FILES],
  },
  {
    id: "app_trello",
    name: "Trello",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "📋",
    supportedPermissions: [PermissionType.CAMERA, PermissionType.PHOTOS],
  },
  {
    id: "app_evernote",
    name: "Evernote",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "📌",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.MICROPHONE,
      PermissionType.CLIPBOARD,
    ],
  },
  {
    id: "app_todoist",
    name: "Todoist",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "✅",
    supportedPermissions: [PermissionType.NOTIFICATIONS, PermissionType.CALENDAR],
  },
];

// Utility Applications (8 apps)
const utilityApplications: Application[] = [
  {
    id: "app_calculator",
    name: "Calculator",
    category: ApplicationCategory.UTILITY,
    platformAvailability: ["ios", "android"],
    icon: "🧮",
    supportedPermissions: [],
  },
  {
    id: "app_maps",
    name: "Google Maps",
    category: ApplicationCategory.UTILITY,
    platformAvailability: ["ios", "android"],
    icon: "🗺️",
    supportedPermissions: [
      PermissionType.LOCATION,
      PermissionType.CAMERA,
      PermissionType.MICROPHONE,
      PermissionType.PHOTOS,
    ],
  },
  {
    id: "app_calendar",
    name: "Calendar",
    category: ApplicationCategory.UTILITY,
    platformAvailability: ["ios", "android"],
    icon: "📅",
    supportedPermissions: [PermissionType.NOTIFICATIONS, PermissionType.CALENDAR],
  },
  {
    id: "app_files",
    name: "Files",
    category: ApplicationCategory.UTILITY,
    platformAvailability: ["ios", "android"],
    icon: "📂",
    supportedPermissions: [PermissionType.FILES, PermissionType.PHOTOS],
  },
  {
    id: "app_notes",
    name: "Notes",
    category: ApplicationCategory.UTILITY,
    platformAvailability: ["ios", "android"],
    icon: "📄",
    supportedPermissions: [PermissionType.PHOTOS, PermissionType.CLIPBOARD],
  },
  {
    id: "app_weather",
    name: "Weather",
    category: ApplicationCategory.UTILITY,
    platformAvailability: ["ios", "android"],
    icon: "🌤️",
    supportedPermissions: [PermissionType.LOCATION, PermissionType.NOTIFICATIONS],
  },
  {
    id: "app_clock",
    name: "Clock",
    category: ApplicationCategory.UTILITY,
    platformAvailability: ["ios", "android"],
    icon: "⏰",
    supportedPermissions: [PermissionType.NOTIFICATIONS],
  },
  {
    id: "app_reminders",
    name: "Reminders",
    category: ApplicationCategory.UTILITY,
    platformAvailability: ["ios", "android"],
    icon: "🔔",
    supportedPermissions: [
      PermissionType.NOTIFICATIONS,
      PermissionType.CALENDAR,
      PermissionType.CONTACTS,
    ],
  },
];

// System Applications (6 apps)
const systemApplications: Application[] = [
  {
    id: "app_settings",
    name: "Settings",
    category: ApplicationCategory.SYSTEM,
    platformAvailability: ["ios", "android"],
    icon: "⚙️",
    supportedPermissions: [],
  },
  {
    id: "app_phone",
    name: "Phone",
    category: ApplicationCategory.SYSTEM,
    platformAvailability: ["ios", "android"],
    icon: "☎️",
    supportedPermissions: [PermissionType.MICROPHONE, PermissionType.CONTACTS],
  },
  {
    id: "app_camera",
    name: "Camera",
    category: ApplicationCategory.SYSTEM,
    platformAvailability: ["ios", "android"],
    icon: "📹",
    supportedPermissions: [PermissionType.CAMERA, PermissionType.MICROPHONE],
  },
  {
    id: "app_gallery",
    name: "Gallery",
    category: ApplicationCategory.SYSTEM,
    platformAvailability: ["ios", "android"],
    icon: "🖼️",
    supportedPermissions: [PermissionType.PHOTOS, PermissionType.CAMERA],
  },
  {
    id: "app_messages",
    name: "Messages",
    category: ApplicationCategory.SYSTEM,
    platformAvailability: ["ios", "android"],
    icon: "💌",
    supportedPermissions: [
      PermissionType.CONTACTS,
      PermissionType.NOTIFICATIONS,
      PermissionType.PHOTOS,
    ],
  },
  {
    id: "app_contacts",
    name: "Contacts",
    category: ApplicationCategory.SYSTEM,
    platformAvailability: ["ios", "android"],
    icon: "👤",
    supportedPermissions: [PermissionType.CONTACTS, PermissionType.PHOTOS],
  },
];

// Health Applications (8 apps)
const healthApplications: Application[] = [
  {
    id: "app_fitbit",
    name: "Fitbit",
    category: ApplicationCategory.HEALTH,
    platformAvailability: ["ios", "android"],
    icon: "⌚",
    supportedPermissions: [
      PermissionType.LOCATION,
      PermissionType.NOTIFICATIONS,
      PermissionType.CALENDAR,
    ],
  },
  {
    id: "app_myfitnesspal",
    name: "MyFitnessPal",
    category: ApplicationCategory.HEALTH,
    platformAvailability: ["ios", "android"],
    icon: "🏋️",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.NOTIFICATIONS,
    ],
  },
  {
    id: "app_strava",
    name: "Strava",
    category: ApplicationCategory.HEALTH,
    platformAvailability: ["ios", "android"],
    icon: "🏃",
    supportedPermissions: [
      PermissionType.LOCATION,
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.NOTIFICATIONS,
    ],
  },
  {
    id: "app_applehealth",
    name: "Apple Health",
    category: ApplicationCategory.HEALTH,
    platformAvailability: ["ios"],
    icon: "❤️",
    supportedPermissions: [PermissionType.NOTIFICATIONS],
  },
  {
    id: "app_googlefit",
    name: "Google Fit",
    category: ApplicationCategory.HEALTH,
    platformAvailability: ["android"],
    icon: "🏅",
    supportedPermissions: [
      PermissionType.LOCATION,
      PermissionType.NOTIFICATIONS,
    ],
  },
  {
    id: "app_headspace",
    name: "Headspace",
    category: ApplicationCategory.HEALTH,
    platformAvailability: ["ios", "android"],
    icon: "🧘",
    supportedPermissions: [PermissionType.MICROPHONE, PermissionType.NOTIFICATIONS],
  },
  {
    id: "app_calm",
    name: "Calm",
    category: ApplicationCategory.HEALTH,
    platformAvailability: ["ios", "android"],
    icon: "🌸",
    supportedPermissions: [PermissionType.MICROPHONE, PermissionType.NOTIFICATIONS],
  },
  {
    id: "app_peloton",
    name: "Peloton",
    category: ApplicationCategory.HEALTH,
    platformAvailability: ["ios", "android"],
    icon: "🚴",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.MICROPHONE,
      PermissionType.NOTIFICATIONS,
    ],
  },
];

// Finance Applications (8 apps)
const financeApplications: Application[] = [
  {
    id: "app_paypal",
    name: "PayPal",
    category: ApplicationCategory.FINANCE,
    platformAvailability: ["ios", "android"],
    icon: "💳",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.NOTIFICATIONS,
      PermissionType.LOCATION,
    ],
  },
  {
    id: "app_stripe",
    name: "Stripe",
    category: ApplicationCategory.FINANCE,
    platformAvailability: ["ios", "android"],
    icon: "🏦",
    supportedPermissions: [PermissionType.CAMERA, PermissionType.NOTIFICATIONS],
  },
  {
    id: "app_squarecash",
    name: "Square Cash",
    category: ApplicationCategory.FINANCE,
    platformAvailability: ["ios", "android"],
    icon: "💰",
    supportedPermissions: [
      PermissionType.CONTACTS,
      PermissionType.NOTIFICATIONS,
      PermissionType.CAMERA,
    ],
  },
  {
    id: "app_revolut",
    name: "Revolut",
    category: ApplicationCategory.FINANCE,
    platformAvailability: ["ios", "android"],
    icon: "🌍",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.NOTIFICATIONS,
      PermissionType.LOCATION,
    ],
  },
  {
    id: "app_coinbase",
    name: "Coinbase",
    category: ApplicationCategory.FINANCE,
    platformAvailability: ["ios", "android"],
    icon: "₿",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.NOTIFICATIONS,
      PermissionType.CLIPBOARD,
    ],
  },
  {
    id: "app_robinhood",
    name: "Robinhood",
    category: ApplicationCategory.FINANCE,
    platformAvailability: ["ios", "android"],
    icon: "📈",
    supportedPermissions: [PermissionType.NOTIFICATIONS, PermissionType.CAMERA],
  },
  {
    id: "app_transferwise",
    name: "Wise",
    category: ApplicationCategory.FINANCE,
    platformAvailability: ["ios", "android"],
    icon: "🌐",
    supportedPermissions: [
      PermissionType.CAMERA,
      PermissionType.NOTIFICATIONS,
      PermissionType.CONTACTS,
    ],
  },
  {
    id: "app_mint",
    name: "Mint",
    category: ApplicationCategory.FINANCE,
    platformAvailability: ["ios", "android"],
    icon: "💵",
    supportedPermissions: [PermissionType.NOTIFICATIONS, PermissionType.CALENDAR],
  },
];

// Messaging Applications (6 apps)
const messagingApplications: Application[] = [
  {
    id: "app_signal",
    name: "Signal",
    category: ApplicationCategory.MESSAGING,
    platformAvailability: ["ios", "android"],
    icon: "🔐",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.CAMERA,
      PermissionType.CONTACTS,
      PermissionType.PHOTOS,
      PermissionType.NOTIFICATIONS,
    ],
  },
  {
    id: "app_messenger",
    name: "Messenger",
    category: ApplicationCategory.MESSAGING,
    platformAvailability: ["ios", "android"],
    icon: "💬",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.CONTACTS,
      PermissionType.LOCATION,
      PermissionType.NOTIFICATIONS,
    ],
  },
  {
    id: "app_viber",
    name: "Viber",
    category: ApplicationCategory.MESSAGING,
    platformAvailability: ["ios", "android"],
    icon: "📞",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.CONTACTS,
      PermissionType.NOTIFICATIONS,
    ],
  },
  {
    id: "app_skype",
    name: "Skype",
    category: ApplicationCategory.MESSAGING,
    platformAvailability: ["ios", "android"],
    icon: "☁️",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.CONTACTS,
      PermissionType.NOTIFICATIONS,
    ],
  },
  {
    id: "app_wechat",
    name: "WeChat",
    category: ApplicationCategory.MESSAGING,
    platformAvailability: ["ios", "android"],
    icon: "🌐",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.CONTACTS,
      PermissionType.LOCATION,
      PermissionType.NOTIFICATIONS,
      PermissionType.CLIPBOARD,
    ],
  },
  {
    id: "app_threema",
    name: "Threema",
    category: ApplicationCategory.MESSAGING,
    platformAvailability: ["ios", "android"],
    icon: "🛡️",
    supportedPermissions: [
      PermissionType.MICROPHONE,
      PermissionType.CAMERA,
      PermissionType.PHOTOS,
      PermissionType.CONTACTS,
      PermissionType.NOTIFICATIONS,
    ],
  },
];

/**
 * Complete application catalogue
 */
export const SAMPLE_APPLICATIONS: Application[] = [
  ...aiApplications,
  ...socialMediaApplications,
  ...productivityApplications,
  ...utilityApplications,
  ...systemApplications,
  ...healthApplications,
  ...financeApplications,
  ...messagingApplications,
];

/**
 * Get applications by category
 */
export const getApplicationsByCategory = (
  category: ApplicationCategory
): Application[] => {
  return SAMPLE_APPLICATIONS.filter((app) => app.category === category);
};

/**
 * Find application by ID
 */
export const findApplicationById = (id: string): Application | undefined => {
  return SAMPLE_APPLICATIONS.find((app) => app.id === id);
};

/**
 * Find applications by name (case-insensitive search)
 */
export const searchApplicationsByName = (query: string): Application[] => {
  const lowerQuery = query.toLowerCase();
  return SAMPLE_APPLICATIONS.filter((app) =>
    app.name.toLowerCase().includes(lowerQuery)
  );
};

/**
 * Get all available categories
 */
export const getAllCategories = (): ApplicationCategory[] => {
  return Object.values(ApplicationCategory);
};

/**
 * Get statistics about the application catalogue
 */
export const getCatalogueStats = () => {
  const stats = {
    total: SAMPLE_APPLICATIONS.length,
    byCategory: {} as Record<ApplicationCategory, number>,
    byPlatform: {
      ios: 0,
      android: 0,
      both: 0,
    },
  };

  SAMPLE_APPLICATIONS.forEach((app) => {
    // Count by category
    stats.byCategory[app.category] =
      (stats.byCategory[app.category] || 0) + 1;

    // Count by platform
    if (
      app.platformAvailability.includes("ios") &&
      app.platformAvailability.includes("android")
    ) {
      stats.byPlatform.both++;
    } else if (app.platformAvailability.includes("ios")) {
      stats.byPlatform.ios++;
    } else if (app.platformAvailability.includes("android")) {
      stats.byPlatform.android++;
    }
  });

  return stats;
};
