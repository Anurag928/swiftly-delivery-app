export type AppTab =
  | 'dashboard'
  | 'requests'
  | 'active'
  | 'studio3d'
  | 'earnings'
  | 'performance'
  | 'profile';

export type OrderType = 'Food' | 'Grocery' | 'Parcel' | 'Pharmacy';

export type DeliveryStage =
  | 'accepted'
  | 'reached_pickup'
  | 'picked_up'
  | 'reached_customer'
  | 'completed';

export type ShiftOptionId = 'morning' | 'peak_split' | 'evening' | 'all_day';

export interface ShiftOption {
  id: ShiftOptionId;
  label: string;
  hours: string;
  bonusHint: string;
}

export interface DocumentStatus {
  id: string;
  name: string;
  numberMasked: string;
  status: 'Verified' | 'Expiring Soon';
  verifiedDate: string;
}

export interface NotificationPrefs {
  orderAlerts: boolean;
  surgeZones: boolean;
  earningsMilestones: boolean;
  weeklySummary: boolean;
}

export interface PartnerProfile {
  name: string;
  mobile: string;
  email: string;
  partnerId: string;
  avatar: string;
  city: string;
  vehicleType: string;
  vehicleModel: string;
  vehiclePlate: string;
  bankName: string;
  bankAccountMasked: string;
  ifscCode: string;
  documents: DocumentStatus[];
}

export interface MapCoordinate {
  x: number; // 0..1000 SVG coordinate space
  y: number; // 0..640 SVG coordinate space
  label: string;
}

export interface GeoLatLng {
  lat: number;
  lng: number;
}

export interface RouteStep {
  instruction: string;
  distance: string;
  road: string;
}

export interface DeliveryRequest {
  id: string;
  orderCode: string;
  pickupName: string;
  pickupArea: string;
  pickupAddress: string;
  dropName: string;
  dropArea: string;
  dropAddress: string;
  distanceKm: number;
  estimatedMinutes: number;
  earning: number;
  basePay: number;
  surgeBonus: number;
  orderType: OrderType;
  itemsCount: number;
  itemsSummary: string;
  customerName: string;
  customerPhone: string;
  instructions: string;
  pickupLatLng: GeoLatLng;
  dropLatLng: GeoLatLng;
  pickupCoords: MapCoordinate;
  dropCoords: MapCoordinate;
  routePoints: [number, number][];
  directions: RouteStep[];
}

export interface ActiveDelivery {
  request: DeliveryRequest;
  stage: DeliveryStage;
  acceptedAt: string;
  stageHistory: Partial<Record<DeliveryStage, string>>;
}

export interface EarningsTransaction {
  id: string;
  orderCode: string;
  pickupName: string;
  dropArea: string;
  orderType: OrderType;
  distanceKm: number;
  durationMins: number;
  basePay: number;
  bonus: number;
  tip: number;
  totalEarned: number;
  timestamp: string;
  dayGroup: 'Today' | 'Yesterday' | 'Earlier this week';
  rating: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  category: 'order' | 'earnings' | 'milestone';
}

export interface ToastMessage {
  id: string;
  title: string;
  subtitle?: string;
  tone: 'default' | 'success' | 'warning';
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  unit: string;
  unlocked: boolean;
  iconKey: 'package' | 'zap' | 'star' | 'award';
}

export interface CelebrationData {
  orderCode: string;
  pickupName: string;
  dropArea: string;
  earned: number;
  bonus: number;
  newDailyTotal: number;
  dailyGoal: number;
}

export interface ChartPoint {
  label: string;
  amount: number;
  deliveries: number;
  hours?: number;
}
