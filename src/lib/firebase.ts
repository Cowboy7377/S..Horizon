import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  doc,
  enableNetwork,
  getDocFromServer,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { BadgeConfig } from '../types';
import { OWNER_EMAIL } from '../data/mods';

const app = initializeApp(firebaseConfig);

// Use experimentalForceLongPolling so Firestore works reliably inside embedded
// iframes, mobile Opera, and strict proxies without falsely reporting "client is offline".
export const db = initializeFirestore(
  app,
  {
    experimentalForceLongPolling: true,
    ignoreUndefinedProperties: true,
  },
  firebaseConfig.firestoreDatabaseId
);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const DEFAULT_PLAYER_BADGE: BadgeConfig = {
  label: 'Player',
  bgColor: '#1a0b0d',
  textColor: '#fca5a5',
  borderColor: '#b91c1c',
  glow: false,
};

export const DEFAULT_OWNER_BADGE: BadgeConfig = {
  label: 'Owner',
  bgColor: '#2d060b',
  textColor: '#ff4d5a',
  borderColor: '#ef4444',
  glow: true,
};

export const STARTER_BADGE_PRESETS: Array<Omit<BadgeConfig, 'id'> & { id: string }> = [
  { id: 'player', ...DEFAULT_PLAYER_BADGE },
  { id: 'owner', ...DEFAULT_OWNER_BADGE },
  {
    id: 'admin',
    label: 'Admin',
    bgColor: '#26080c',
    textColor: '#f87171',
    borderColor: '#dc2626',
    glow: true,
  },
  {
    id: 'mod',
    label: 'Moderator',
    bgColor: '#18181b',
    textColor: '#fca5a5',
    borderColor: '#991b1b',
    glow: false,
  },
  {
    id: 'builder',
    label: 'Builder',
    bgColor: '#220b0e',
    textColor: '#fecaca',
    borderColor: '#b91c1c',
    glow: false,
  },
  {
    id: 'vip',
    label: 'VIP',
    bgColor: '#2a1808',
    textColor: '#fde68a',
    borderColor: '#f59e0b',
    glow: true,
  },
  {
    id: 'event-winner',
    label: 'Event Winner',
    bgColor: '#2c0a1a',
    textColor: '#fda4af',
    borderColor: '#f43f5e',
    glow: true,
  },
];

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function ensureFirestoreOnline(): Promise<void> {
  try {
    await enableNetwork(db);
  } catch {
    // ignore transient enableNetwork errors
  }
}

export function isOfflineError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return msg.includes('offline') || msg.includes('unavailable') || msg.includes('network');
}

export function isOwnerEmailAddress(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === OWNER_EMAIL.toLowerCase();
}

export function isValidHexColor(hex: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(hex);
}

export function isValidUsernameFormat(username: string): boolean {
  return /^[a-zA-Z0-9_-]{2,24}$/.test(username);
}

export function formatRelativeTime(timestamp: unknown): string {
  if (!timestamp) return 'Just now';
  let ms = 0;
  if (
    typeof timestamp === 'object' &&
    timestamp !== null &&
    'toMillis' in timestamp &&
    typeof (timestamp as { toMillis: () => number }).toMillis === 'function'
  ) {
    ms = (timestamp as { toMillis: () => number }).toMillis();
  } else if (timestamp instanceof Date) {
    ms = timestamp.getTime();
  } else {
    return 'Just now';
  }
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(ms).toLocaleDateString();
}

export async function testConnection(): Promise<void> {
  try {
    await ensureFirestoreOnline();
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore reported offline; retrying long-polling transport.');
    }
  }
}

void testConnection();
