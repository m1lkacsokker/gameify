export type DemoRole = 'player' | 'scout' | 'admin';

export type Region = 'EU' | 'NA' | 'APAC' | 'KR' | 'LATAM' | 'MENA';

export type AvailabilityStatus =
  | 'LFT - Looking for Team'
  | 'Open to Offers'
  | 'Sub / Tryout Only'
  | 'On Roster';

export type SoftSkill =
  | 'Calm Comms'
  | 'IGL'
  | 'Tilt-Free'
  | 'Punctual'
  | 'VOD Reviewer'
  | 'Coachable'
  | 'Fast Learner'
  | 'Clutch Factor';

export type ClipTag =
  | '1v4 Clutch'
  | 'Entry Frag'
  | 'IGL Call'
  | 'ACE'
  | 'Tournament'
  | 'Outplay'
  | 'Teamplay';

export interface GameConfig {
  id: string;
  name: string;
  abbr: string;
  category: 'Tactical FPS' | 'MOBA' | 'Battle Royale' | 'Sports & Arena' | 'Fighting' | 'Strategy';
  accentColor: string;
  roles: string[];
  ranks: string[]; // Ordered lowest -> highest
  apiSource: string;
}

export interface TrendPoint {
  week: string;
  rating: number;
  winrate: number;
}

export interface MatchRecord {
  id: string;
  mapOrMode: string;
  opponent: string;
  score: string;
  kda: string;
  result: 'W' | 'L';
  date: string;
}

export interface HighlightClip {
  id: string;
  playerId: string;
  title: string;
  gameId: string;
  tag: ClipTag;
  duration: string;
  views: number;
  createdAt: string;
  description: string;
  sourceType: 'embed' | 'local';
  url: string; // YouTube / Twitch / Medal URL or ObjectURL for local demo preview
  platform?: 'youtube' | 'twitch' | 'medal' | 'local' | 'other';
  accentHue?: string;
}

export interface Achievement {
  id: string;
  placement: string;
  event: string;
  year: string;
  team: string;
  tier: 'gold' | 'silver' | 'bronze' | 'notable';
}

export interface PastTeam {
  id: string;
  name: string;
  role: string;
  period: string;
  gameId: string;
}

export interface WeeklyAvailability {
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  slots: string;
  available: boolean;
}

export interface ConnectedAccount {
  provider: 'FACEIT' | 'Riot ID' | 'Steam' | 'Tracker.gg' | 'Discord';
  handle: string;
  connected: boolean;
}

export interface PlayerStats {
  currentRank: string;
  rankIndex: number; // Index into GameConfig.ranks for filtering
  peakRank: string;
  kda: number; // Numeric rating/KDA for sorting & filtering
  kdaLabel: string; // e.g., "1.28 HLTV" or "3.85 KDA"
  winrate: number; // Percentage 0-100
  matchesPlayed: number;
  recentForm: ('W' | 'L')[];
  lastSyncedAt: string;
  trend: TrendPoint[];
  recentMatches: MatchRecord[];
}

export interface PlayerProfile {
  id: string;
  handle: string;
  displayName: string;
  countryCode: string;
  countryName: string;
  region: Region;
  timezone: string;
  languages: string[];
  ageBracket?: string;
  availability: AvailabilityStatus;
  primaryGameId: string;
  secondaryGameIds: string[];
  primaryRole: string;
  secondaryRole?: string;
  verifiedApi: boolean;
  apiSource: string;
  avatarColor: string;
  customAvatarUrl?: string;
  bio: string;
  playstyle: string;
  stats: PlayerStats;
  endorsements: Partial<Record<SoftSkill, number>>;
  achievements: Achievement[];
  pastTeams: PastTeam[];
  schedule: WeeklyAvailability[];
  connectedAccounts: ConnectedAccount[];
  lastActiveHoursAgo: number;
  profileViews: number;
  discordHandle: string;
}

export interface TeamRoleOpening {
  id: string;
  gameId: string;
  role: string;
  minRank: string;
  region: Region;
  type: 'Starter' | 'Academy' | 'Substitute';
  notes: string;
  postedAt: string;
}

export interface TeamRosterMember {
  name: string;
  handle: string;
  role: string;
  countryCode: string;
  playerHandle?: string; // Optional link to GameIfy player profile
}

export interface TeamOrg {
  id: string;
  slug: string;
  name: string;
  abbr: string;
  region: Region;
  primaryGameId: string;
  tier: string;
  founded: string;
  accentColor: string;
  scoutName: string;
  scoutRole: string;
  discordHandle: string;
  overview: string;
  practiceSchedule: string;
  roster: TeamRosterMember[];
  openings: TeamRoleOpening[];
}

export type TryoutStatus = 'Pending' | 'Accepted' | 'Declined' | 'Reschedule Requested';

export interface TryoutInvite {
  id: string;
  threadId: string;
  playerId: string;
  playerHandle: string;
  playerName: string;
  teamId: string;
  teamName: string;
  gameId: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g., "19:00"
  timezone: string;
  serverRegion: string;
  format: string; // e.g., "BO3 Scrim", "2-hour Tryout Block"
  notes: string;
  status: TryoutStatus;
  discordComms: string;
  proposedNewTime?: string;
}

export interface ChatMessage {
  id: string;
  senderRole: 'player' | 'scout';
  senderName: string;
  text: string;
  timestamp: string;
  tryoutInviteId?: string;
}

export interface MessageThread {
  id: string;
  playerId: string;
  playerHandle: string;
  playerName: string;
  teamId: string;
  teamName: string;
  scoutName: string;
  gameId: string;
  unreadCount: number;
  lastMessageAt: string;
  messages: ChatMessage[];
}

export interface VerificationRequest {
  id: string;
  playerId: string;
  playerHandle: string;
  playerName: string;
  gameId: string;
  apiSource: string;
  externalId: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  note: string;
}

export interface FlaggedClipReport {
  id: string;
  clipId: string;
  clipTitle: string;
  playerHandle: string;
  gameId: string;
  reason: string;
  reportedBy: string;
  reportedAt: string;
  status: 'Open' | 'Kept' | 'Removed';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
}

export interface PersistedAppState {
  version: number;
  role: DemoRole;
  currentPlayerId: string;
  currentTeamId: string;
  players: PlayerProfile[];
  clips: HighlightClip[];
  teams: TeamOrg[];
  threads: MessageThread[];
  tryouts: TryoutInvite[];
  shortlistedIds: string[];
  scoutNotes: Record<string, string>;
  myEndorsements: Record<string, SoftSkill[]>; // playerId -> skills endorsed by current user
  verificationRequests: VerificationRequest[];
  flaggedClips: FlaggedClipReport[];
}
