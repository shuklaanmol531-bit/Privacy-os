/**
 * Constants Index
 * Central export point for all application constants
 */

// Theme and design constants
export { 
  Colors, 
  COLORS, 
  Spacing as SPACING, 
  Fonts, 
  BottomTabInset, 
  MaxContentWidth 
} from "./theme";
export type { ThemeColor } from "./theme";

// Permission constants
export {
  PERMISSION_METADATA,
  PLATFORM_PERMISSIONS,
  DANGEROUS_PERMISSIONS,
  getPermissionMetadata,
  isPermissionAvailableOnPlatform,
  getPermissionsForPlatform,
  isDangerousPermission,
} from "./permissions";

// Sample applications catalogue
export {
  SAMPLE_APPLICATIONS,
  getApplicationsByCategory,
  findApplicationById,
  searchApplicationsByName,
  getAllCategories,
  getCatalogueStats,
} from "./sampleApplications";

// Sample policies
export {
  SAMPLE_POLICIES,
  getPoliciesByApplicationId,
  getPoliciesByStatus,
  getPoliciesByAction,
  getPoliciesByPermission,
  getPoliciesStats,
  getRecentPolicies,
  getPoliciesRequiringAction,
  getVerifiedPolicies,
  findPolicyById,
} from "./samplePolicies";
