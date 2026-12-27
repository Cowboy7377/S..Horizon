import React, { useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  increment,
} from 'firebase/firestore';
import {
  Crown,
  LogIn,
  LogOut,
  MailCheck,
  MessageSquare,
  Plus,
  Send,
  Shield,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  auth,
  db,
  DEFAULT_OWNER_BADGE,
  DEFAULT_PLAYER_BADGE,
  ensureFirestoreOnline,
  formatRelativeTime,
  googleProvider,
  handleFirestoreError,
  isOfflineError,
  isOwnerEmailAddress,
  isValidUsernameFormat,
  OperationType,
} from '../lib/firebase';
import { OWNER_USERNAME } from '../data/mods';
import { BadgePreset, CommunityPost, CommunityReply, UserProfile } from '../types';
import { BadgePill, PlayerAvatar } from './BadgePill';
import { ManageBadgesModal } from './ManageBadgesModal';

interface CommunityPageProps {
  onNotify: (message: string) => void;
}

interface ReplyThreadProps {
  post: CommunityPost;
  currentUser: User | null;
  currentProfile: UserProfile | null;
  isOwner: boolean;
  usersById: Record<string, UserProfile>;
  onOpenAuth: (tab: 'signin' | 'signup') => void;
  onNotify: (message: string) => void;
}

const ReplyThread: React.FC<ReplyThreadProps> = ({
  post,
  currentUser,
  currentProfile,
  isOwner,
  usersById,
  onOpenAuth,
  onNotify,
}) => {
  const [replies, setReplies] = useState<CommunityReply[]>([]);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const repliesPath = `posts/${post.id}/replies`;
    const q = query(collection(db, repliesPath), orderBy('createdAt', 'asc'), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: CommunityReply[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CommunityReply, 'id'>),
        }));
        setReplies(items);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        handleFirestoreError(err, OperationType.LIST, repliesPath);
      }
    );
    return unsubscribe;
  }, [post.id]);

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !currentProfile) {
      onOpenAuth('signin');
      return;
    }
    if (!currentUser.emailVerified) {
      onNotify('Please verify your email address before replying.');
      return;
    }
    const content = replyText.trim();
    if (!content || content.length > 1000) return;

    setSubmitting(true);
    const replyRef = doc(collection(db, `posts/${post.id}/replies`));
    const postRef = doc(db, 'posts', post.id);
    try {
      const batch = writeBatch(db);
      batch.set(replyRef, {
        postId: post.id,
        authorId: currentUser.uid,
        authorUsername: currentProfile.username,
        content,
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, {
        replyCount: increment(1),
      });
      await batch.commit();
      setReplyText('');
      onNotify('Reply published');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `posts/${post.id}/replies/${replyRef.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReply = async (reply: CommunityReply) => {
    if (!currentUser || !currentUser.emailVerified) return;
    if (reply.authorId !== currentUser.uid && !isOwner) return;

    const replyRef = doc(db, `posts/${post.id}/replies`, reply.id);
    const postRef = doc(db, 'posts', post.id);
    try {
      const batch = writeBatch(db);
      batch.delete(replyRef);
      if (post.replyCount > 0) {
        batch.update(postRef, {
          replyCount: increment(-1),
        });
      }
      await batch.commit();
      onNotify('Reply deleted');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `posts/${post.id}/replies/${reply.id}`);
    }
  };

  return (
    <div className="mt-4 border-t border-red-500/15 pt-4">
      {loading ? (
        <p className="text-xs text-zinc-200/50">Loading replies...</p>
      ) : replies.length === 0 ? (
        <p className="text-xs text-zinc-200/50">No replies yet. Be the first to respond.</p>
      ) : (
        <div className="space-y-3">
          {replies.map((reply) => {
            const authorProfile = usersById[reply.authorId];
            const badges = authorProfile?.customBadges ?? [DEFAULT_PLAYER_BADGE];
            const canDelete =
              Boolean(currentUser?.emailVerified) &&
              (reply.authorId === currentUser?.uid || isOwner);

            return (
              <div
                key={reply.id}
                className="flex gap-3 rounded-xl border border-red-500/12 bg-[#050506]/75 p-3.5"
              >
                <PlayerAvatar username={reply.authorUsername} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-white">
                        {reply.authorUsername}
                      </span>
                      {badges.map((b) => (
                        <BadgePill key={`${reply.id}-${b.label}`} badge={b} />
                      ))}
                      <span className="text-[11px] text-zinc-200/45">
                        · {formatRelativeTime(reply.createdAt)}
                      </span>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeleteReply(reply)}
                        aria-label="Delete reply"
                        className="rounded p-1 text-zinc-200/40 hover:bg-rose-950/70 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-relaxed text-zinc-200/80 sm:text-sm">
                    {reply.content}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reply Form */}
      {currentUser && currentProfile ? (
        <form onSubmit={handleSubmitReply} className="mt-4 flex gap-2">
          <input
            type="text"
            value={replyText}
            maxLength={1000}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={
              currentUser.emailVerified
                ? 'Write a reply...'
                : 'Verify your email to reply...'
            }
            disabled={!currentUser.emailVerified || submitting}
            className="h-10 flex-1 rounded-lg border border-red-500/25 bg-[#050506] px-3 text-xs text-white placeholder:text-zinc-200/40 focus:border-red-400 focus:outline-none disabled:opacity-50 sm:text-sm"
          />
          <button
            type="submit"
            disabled={!currentUser.emailVerified || submitting || !replyText.trim()}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-red-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-45"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Reply</span>
          </button>
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-500/15 bg-[#050506]/60 px-3.5 py-2.5 text-xs text-zinc-200/65">
          <span>Sign in or Create Account to post and reply.</span>
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="font-semibold text-red-300 hover:text-red-200"
          >
            Sign In
          </button>
        </div>
      )}
    </div>
  );
};

export const CommunityPage: React.FC<CommunityPageProps> = ({ onNotify }) => {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [presets, setPresets] = useState<BadgePreset[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [expandedPosts, setExpandedPosts] = useState<Record<string, boolean>>({});
  const [loadingPosts, setLoadingPosts] = useState(true);

  // Auth modal state
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [authUsername, setAuthUsername] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  // Username claim modal (for Google Sign-In first-time users)
  const [claimUsername, setClaimUsername] = useState('');
  const [claimBusy, setClaimBusy] = useState(false);
  const [claimError, setClaimError] = useState('');

  // Post composer modal state
  const [postOpen, setPostOpen] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postDescription, setPostDescription] = useState('');
  const [postBusy, setPostBusy] = useState(false);
  const [postError, setPostError] = useState('');

  // Manage Badges modal
  const [manageOpen, setManageOpen] = useState(false);

  // Subscribe to Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (user && isOwnerEmailAddress(user.email)) {
        setClaimUsername(OWNER_USERNAME);
      }
    });
    return unsubscribe;
  }, []);

  // Live public profiles map (zero PII/email)
  useEffect(() => {
    const q = query(collection(db, 'users'), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: UserProfile[] = snapshot.docs.map((d) => d.data() as UserProfile);
        setUsers(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );
    return unsubscribe;
  }, []);

  // Live badge presets
  useEffect(() => {
    const q = query(collection(db, 'badgePresets'), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: BadgePreset[] = snapshot.docs.map((d) => d.data() as BadgePreset);
        setPresets(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'badgePresets')
    );
    return unsubscribe;
  }, []);

  // Live community posts
  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: CommunityPost[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CommunityPost, 'id'>),
        }));
        setPosts(items);
        setLoadingPosts(false);
      },
      (err) => {
        setLoadingPosts(false);
        handleFirestoreError(err, OperationType.LIST, 'posts');
      }
    );
    return unsubscribe;
  }, []);

  const usersById = useMemo(() => {
    const map: Record<string, UserProfile> = {};
    for (const u of users) map[u.uid] = u;
    return map;
  }, [users]);

  const currentProfile = currentUser ? usersById[currentUser.uid] ?? null : null;

  const isOwner = Boolean(
    currentUser?.emailVerified && isOwnerEmailAddress(currentUser?.email)
  );
  const isAdmin = Boolean(
    currentUser?.emailVerified && currentProfile?.role === 'Admin'
  );

  // Auto-upgrade Owner's profile doc once email is verified
  useEffect(() => {
    if (!isOwner || !currentUser || !currentProfile) return;
    if (currentProfile.role === 'Owner') return;
    const hasOwnerBadge = currentProfile.customBadges.some(
      (b) => b.label.toLowerCase() === 'owner'
    );
    const nextBadges = hasOwnerBadge
      ? currentProfile.customBadges
      : [DEFAULT_OWNER_BADGE, ...currentProfile.customBadges.filter((b) => b.label !== 'Player')].slice(0, 8);
    void updateDoc(doc(db, 'users', currentUser.uid), {
      role: 'Owner',
      customBadges: nextBadges,
      updatedAt: serverTimestamp(),
    }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`));
  }, [currentProfile, currentUser, isOwner]);

  const openAuthModal = (tab: 'signin' | 'signup') => {
    setAuthTab(tab);
    setAuthError('');
    setAuthOpen(true);
  };

  const lookupUsernameWithRetry = async (usernameLower: string) => {
    const ref = doc(db, 'usernames', usernameLower);
    try {
      return await getDoc(ref);
    } catch (firstErr) {
      if (!isOfflineError(firstErr)) throw firstErr;
      await ensureFirestoreOnline();
      await new Promise((r) => setTimeout(r, 350));
      return await getDoc(ref);
    }
  };

  const formatAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (isOfflineError(err)) {
      return 'Unable to reach the community database right now. Refresh the page and try again (make sure no ad-blocker is blocking firestore.googleapis.com).';
    }
    if (msg.includes('auth/operation-not-allowed')) {
      return 'Email/Password sign-in is not enabled yet in Firebase Console. Use "Continue with Google" below or enable Email/Password under Authentication → Sign-in method.';
    }
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
      return 'Incorrect username or password.';
    }
    if (msg.includes('auth/email-already-in-use')) {
      return 'An account with this email already exists. Switch to Sign In.';
    }
    if (msg.includes('auth/weak-password')) {
      return 'Password must be at least 6 characters.';
    }
    if (msg.includes('auth/invalid-email')) {
      return 'Please enter a valid email address.';
    }
    if (msg.includes('auth/popup-closed-by-user')) {
      return 'Sign-in popup was closed.';
    }
    return msg;
  };

  const registerFirestoreProfile = async (user: User, rawUsername: string) => {
    const username = rawUsername.trim();
    const usernameLower = username.toLowerCase();
    const ownerVerified = Boolean(user.emailVerified && isOwnerEmailAddress(user.email));

    const batch = writeBatch(db);
    batch.set(doc(db, 'usernames', usernameLower), {
      uid: user.uid,
      username,
      email: (user.email || '').trim().toLowerCase(),
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'userPrivate', user.uid), {
      uid: user.uid,
      email: (user.email || '').trim().toLowerCase(),
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', user.uid), {
      uid: user.uid,
      username,
      usernameLower,
      role: ownerVerified ? 'Owner' : 'Player',
      customBadges: [ownerVerified ? DEFAULT_OWNER_BADGE : DEFAULT_PLAYER_BADGE],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const usernameLower = authUsername.trim().toLowerCase();
    if (!usernameLower || !authPassword) {
      setAuthError('Enter both username and password.');
      return;
    }

    setAuthBusy(true);
    try {
      const lookupSnap = await lookupUsernameWithRetry(usernameLower);
      if (!lookupSnap.exists()) {
        setAuthError('No account found with that username.');
        setAuthBusy(false);
        return;
      }
      const { email } = lookupSnap.data() as { email: string };
      await signInWithEmailAndPassword(auth, email, authPassword);
      setAuthOpen(false);
      setAuthPassword('');
      onNotify(`Signed in as ${authUsername.trim()}`);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const email = authEmail.trim().toLowerCase();
    const username = authUsername.trim();
    const usernameLower = username.toLowerCase();

    if (!isValidUsernameFormat(username)) {
      setAuthError('Username must be 2–24 characters (letters, numbers, _ or -).');
      return;
    }
    if (usernameLower === OWNER_USERNAME && !isOwnerEmailAddress(email)) {
      setAuthError('That username is reserved for the server owner.');
      return;
    }
    if (!email || !authPassword || authPassword.length < 6) {
      setAuthError('Provide a valid email and a password of at least 6 characters.');
      return;
    }

    setAuthBusy(true);
    try {
      let existingNameExists = false;
      try {
        const existingName = await lookupUsernameWithRetry(usernameLower);
        existingNameExists = existingName.exists();
      } catch (lookupErr) {
        if (!isOfflineError(lookupErr)) throw lookupErr;
        // Proceed to Auth creation if pre-check hits a transient proxy block;
        // Firestore rules strictly guard username uniqueness on commit.
      }
      if (existingNameExists) {
        setAuthError('That username is already taken.');
        setAuthBusy(false);
        return;
      }

      const cred = await createUserWithEmailAndPassword(auth, email, authPassword);
      await registerFirestoreProfile(cred.user, username);
      await sendEmailVerification(cred.user).catch(() => undefined);
      setAuthOpen(false);
      setAuthPassword('');
      onNotify('Account created! Check your email to verify and start posting.');
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setAuthOpen(false);
      onNotify(`Signed in with Google (${cred.user.email})`);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleClaimUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setClaimError('');
    const username = claimUsername.trim();
    const usernameLower = username.toLowerCase();

    if (!isValidUsernameFormat(username)) {
      setClaimError('Username must be 2–24 characters (letters, numbers, _ or -).');
      return;
    }
    if (usernameLower === OWNER_USERNAME && !isOwnerEmailAddress(currentUser.email)) {
      setClaimError('That username is reserved for the server owner.');
      return;
    }

    setClaimBusy(true);
    try {
      const existingName = await lookupUsernameWithRetry(usernameLower);
      if (existingName.exists()) {
        setClaimError('That username is already taken.');
        setClaimBusy(false);
        return;
      }
      await registerFirestoreProfile(currentUser, username);
      onNotify(`Welcome to ShatteredHorizon Community, ${username}!`);
    } catch (err) {
      setClaimError(err instanceof Error ? err.message : 'Could not save username.');
    } finally {
      setClaimBusy(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !currentProfile) return;
    if (!currentUser.emailVerified) {
      setPostError('Please verify your email address before posting.');
      return;
    }
    const title = postTitle.trim();
    const description = postDescription.trim();
    if (!title || title.length > 120) {
      setPostError('Title must be between 1 and 120 characters.');
      return;
    }
    if (!description || description.length > 2500) {
      setPostError('Description must be between 1 and 2500 characters.');
      return;
    }

    setPostBusy(true);
    setPostError('');
    const postRef = doc(collection(db, 'posts'));
    try {
      await setDoc(postRef, {
        authorId: currentUser.uid,
        authorUsername: currentProfile.username,
        title,
        description,
        replyCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setPostTitle('');
      setPostDescription('');
      setPostOpen(false);
      onNotify('Post published to the community board');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `posts/${postRef.id}`);
    } finally {
      setPostBusy(false);
    }
  };

  const handleDeletePost = async (post: CommunityPost) => {
    if (!currentUser || !currentUser.emailVerified) return;
    if (post.authorId !== currentUser.uid && !isOwner) return;
    try {
      await deleteDoc(doc(db, 'posts', post.id));
      onNotify('Post deleted');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `posts/${post.id}`);
    }
  };

  const handleResendVerification = async () => {
    if (!currentUser) return;
    try {
      await sendEmailVerification(currentUser);
      onNotify('Verification email sent! Check your inbox.');
    } catch (err) {
      onNotify(formatAuthError(err));
    }
  };

  const handleRefreshVerification = async () => {
    if (!currentUser) return;
    await reload(currentUser);
    if (auth.currentUser?.emailVerified) {
      await auth.currentUser.getIdToken(true);
      setCurrentUser(auth.currentUser);
      onNotify('Email verified! You can now post and reply.');
    } else {
      onNotify('Email not verified yet — check your inbox and click the link.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    onNotify('Signed out');
  };

  const needsUsernameClaim = Boolean(authReady && currentUser && !currentProfile);

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Header Bar */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-red-400">
            Player Hub
          </p>
          <h1 className="text-crimson-gradient mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            ShatteredHorizon Community
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#a1a1aa] sm:text-base">
            Share base builds, trade gear, recruit teams, and talk strategies with players across all three dimensions.
          </p>
        </div>

        {/* Account Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {currentUser && currentProfile ? (
            <>
              <div className="flex items-center gap-2.5 rounded-xl border border-red-500/25 bg-[#0c090a]/90 px-3 py-2">
                <PlayerAvatar username={currentProfile.username} size={28} />
                <span className="text-xs font-bold text-white">
                  {currentProfile.username}
                </span>
                {currentProfile.customBadges.slice(0, 2).map((b) => (
                  <BadgePill key={b.label} badge={b} />
                ))}
              </div>

              {(isOwner || isAdmin) && (
                <button
                  type="button"
                  onClick={() => setManageOpen(true)}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                    isOwner
                      ? 'border-red-400/50 bg-red-950/90 text-red-200 hover:bg-red-900'
                      : 'border-red-400/45 bg-red-950/80 text-red-200 hover:bg-red-900/80'
                  }`}
                >
                  {isOwner ? (
                    <>
                      <Crown className="h-4 w-4 text-red-300" />
                      <span>Manage Badges</span>
                    </>
                  ) : (
                    <>
                      <Shield className="h-4 w-4 text-red-300" />
                      <span>Manage Admins</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setPostError('');
                  setPostOpen(true);
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-red-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-red-500"
              >
                <Plus className="h-4 w-4" />
                <span>Add Post</span>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/25 bg-[#0c090a] text-zinc-200/70 hover:border-rose-400/45 hover:text-rose-200"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuthModal('signin')}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500/35 bg-[#0c090a] px-4 text-xs font-semibold text-zinc-200 hover:border-red-400/60"
              >
                <LogIn className="h-4 w-4 text-red-400" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-500"
              >
                <UserPlus className="h-4 w-4" />
                <span>Create Account</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Email Verification Prompt for unverified email/password accounts */}
      {currentUser && !currentUser.emailVerified && (
        <div className="mt-6 flex flex-col gap-3 rounded-xl border border-red-400/35 bg-red-950/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />
            <div>
              <p className="text-sm font-semibold text-zinc-200">
                Verify your email to post, reply, and unlock role permissions
              </p>
              <p className="mt-0.5 text-xs text-zinc-200/70">
                We sent a verification link to {currentUser.email}. Click it, then refresh below.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={handleResendVerification}
              className="rounded-lg border border-red-400/40 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-900/40"
            >
              Resend link
            </button>
            <button
              type="button"
              onClick={handleRefreshVerification}
              className="rounded-lg bg-red-500/90 px-3 py-1.5 text-xs font-semibold text-[#050506] hover:bg-red-400"
            >
              I&apos;ve verified
            </button>
          </div>
        </div>
      )}

      {/* Guest Banner */}
      {!currentUser && authReady && (
        <div className="glass-panel mt-6 flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Sign in or Create Account to post and reply
            </h2>
            <p className="mt-0.5 text-xs text-zinc-200/65">
              Guests can read every post, reply, and live player badge. Create an account to join the conversation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAuthModal('signup')}
            className="shrink-0 rounded-lg border border-red-400/45 bg-red-950/80 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/70"
          >
            Join Community
          </button>
        </div>
      )}

      {/* First-time Google User Username Claim Card */}
      {needsUsernameClaim && currentUser && (
        <form
          onSubmit={handleClaimUsernameSubmit}
          className="glass-panel mt-6 rounded-2xl border-red-400/40 p-6"
        >
          <h2 className="font-display text-lg font-bold text-white">
            Choose your unique username
          </h2>
          <p className="mt-1 text-xs text-zinc-200/65">
            This displays next to your initial avatar and badges across ShatteredHorizon Community.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={claimUsername}
              maxLength={24}
              onChange={(e) => setClaimUsername(e.target.value)}
              placeholder="Minecraft username (e.g. cowboy)"
              className="h-11 flex-1 rounded-xl border border-red-500/30 bg-[#050506] px-4 text-sm text-white focus:border-red-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={claimBusy}
              className="h-11 shrink-0 rounded-xl bg-red-600 px-6 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50"
            >
              {claimBusy ? 'Saving...' : 'Continue'}
            </button>
          </div>
          {claimError && <p className="mt-2 text-xs text-rose-300">{claimError}</p>}
        </form>
      )}

      {/* Posts Feed */}
      <div className="mt-8 space-y-5">
        {loadingPosts ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-sm text-zinc-200/60">
            Loading community posts...
          </div>
        ) : posts.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center">
            <MessageSquare className="mx-auto h-9 w-9 text-red-400/70" />
            <h3 className="mt-3 font-display text-xl font-bold text-white">
              No community posts yet
            </h3>
            <p className="mt-1.5 text-sm text-zinc-200/60">
              Start the first thread — share your base coordinates, favorite loot haul, or a build showcase.
            </p>
            {currentUser && currentProfile && (
              <button
                type="button"
                onClick={() => setPostOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
              >
                <Plus className="h-4 w-4" />
                <span>Add Post</span>
              </button>
            )}
          </div>
        ) : (
          posts.map((post) => {
            const authorProfile = usersById[post.authorId];
            const badges = authorProfile?.customBadges ?? [DEFAULT_PLAYER_BADGE];
            const isExpanded = Boolean(expandedPosts[post.id]);
            const canDeletePost =
              Boolean(currentUser?.emailVerified) &&
              (post.authorId === currentUser?.uid || isOwner);

            return (
              <article key={post.id} className="glass-panel rounded-2xl p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <PlayerAvatar username={post.authorUsername} size={42} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold text-white">
                          {post.authorUsername}
                        </span>
                        {badges.map((b) => (
                          <BadgePill key={`${post.id}-${b.label}`} badge={b} />
                        ))}
                        <span className="text-xs text-zinc-200/45">
                          · {formatRelativeTime(post.createdAt)}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-white">
                        {post.title}
                      </h3>
                    </div>
                  </div>

                  {canDeletePost && (
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post)}
                      aria-label="Delete post"
                      className="shrink-0 rounded-lg border border-transparent p-2 text-zinc-200/45 hover:border-rose-500/35 hover:bg-rose-950/60 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-200/78 sm:pl-[56px]">
                  {post.description}
                </p>

                <div className="mt-4 flex items-center gap-4 sm:pl-[56px]">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPosts((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/25 bg-[#050506]/70 px-3 py-1.5 text-xs font-semibold text-red-200 transition-colors hover:border-red-400/55 hover:text-zinc-200"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span className="tabular-nums">
                      {isExpanded ? 'Hide replies' : `Replies (${post.replyCount})`}
                    </span>
                  </button>
                </div>

                {isExpanded && (
                  <div className="sm:pl-[56px]">
                    <ReplyThread
                      post={post}
                      currentUser={currentUser}
                      currentProfile={currentProfile}
                      isOwner={isOwner}
                      usersById={usersById}
                      onOpenAuth={openAuthModal}
                      onNotify={onNotify}
                    />
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {/* Sign In / Create Account Modal */}
      {authOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Community authentication"
        >
          <div className="glass-panel w-full max-w-md rounded-2xl border-red-400/30 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                {authTab === 'signin' ? 'Sign In' : 'Create Account'}
              </h2>
              <button
                type="button"
                onClick={() => setAuthOpen(false)}
                aria-label="Close auth dialog"
                className="rounded-lg p-1.5 text-zinc-200/55 hover:bg-[#181011] hover:text-zinc-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-red-500/20 bg-[#050506] p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signin');
                  setAuthError('');
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  authTab === 'signin'
                    ? 'bg-red-950 text-red-200 border border-red-400/40'
                    : 'text-zinc-200/60 hover:text-zinc-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signup');
                  setAuthError('');
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  authTab === 'signup'
                    ? 'bg-red-950 text-red-200 border border-red-400/40'
                    : 'text-zinc-200/60 hover:text-zinc-200'
                }`}
              >
                Create Account
              </button>
            </div>

            {authTab === 'signin' ? (
              <form onSubmit={handleSignInSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-200/80">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    placeholder="Your Minecraft username"
                    className="h-11 w-full rounded-xl border border-red-500/25 bg-[#050506] px-3.5 text-sm text-white placeholder:text-zinc-200/35 focus:border-red-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-200/80">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Enter password"
                    className="h-11 w-full rounded-xl border border-red-500/25 bg-[#050506] px-3.5 text-sm text-white placeholder:text-zinc-200/35 focus:border-red-400 focus:outline-none"
                  />
                </div>

                {authError && (
                  <p className="rounded-lg border border-rose-500/35 bg-rose-950/45 px-3 py-2 text-xs text-rose-200">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="h-11 w-full rounded-xl bg-red-600 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-50"
                >
                  {authBusy ? 'Signing in...' : 'Continue'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignUpSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-200/80">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-red-500/25 bg-[#050506] px-3.5 text-sm text-white placeholder:text-zinc-200/35 focus:border-red-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-200/80">
                    Username (unique)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={24}
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    placeholder="Your Minecraft username"
                    className="h-11 w-full rounded-xl border border-red-500/25 bg-[#050506] px-3.5 text-sm text-white placeholder:text-zinc-200/35 focus:border-red-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-200/80">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="h-11 w-full rounded-xl border border-red-500/25 bg-[#050506] px-3.5 text-sm text-white placeholder:text-zinc-200/35 focus:border-red-400 focus:outline-none"
                  />
                </div>

                {authError && (
                  <p className="rounded-lg border border-rose-500/35 bg-rose-950/45 px-3 py-2 text-xs text-rose-200">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="h-11 w-full rounded-xl bg-red-600 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-50"
                >
                  {authBusy ? 'Creating account...' : 'Continue'}
                </button>
              </form>
            )}

            <div className="my-4 flex items-center gap-3 text-[11px] text-zinc-200/40">
              <div className="h-px flex-1 bg-red-500/20" />
              <span>or</span>
              <div className="h-px flex-1 bg-red-500/20" />
            </div>

            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleSignIn}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-[#0c090a] text-xs font-semibold text-zinc-200 hover:border-red-400/55 disabled:opacity-50"
            >
              <span>Continue with Google (instant verified)</span>
            </button>
          </div>
        </div>
      )}

      {/* Add Post Modal */}
      {postOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Create community post"
        >
          <form
            onSubmit={handleCreatePost}
            className="glass-panel w-full max-w-lg rounded-2xl border-red-400/30 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                Add Post
              </h2>
              <button
                type="button"
                onClick={() => setPostOpen(false)}
                aria-label="Close post composer"
                className="rounded-lg p-1.5 text-zinc-200/55 hover:bg-[#181011] hover:text-zinc-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-200/80">
                  Title
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="e.g. Massive floating base near spawn"
                  className="h-11 w-full rounded-xl border border-red-500/25 bg-[#050506] px-3.5 text-sm text-white placeholder:text-zinc-200/35 focus:border-red-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-200/80">
                  Description
                </label>
                <textarea
                  required
                  maxLength={2500}
                  rows={5}
                  value={postDescription}
                  onChange={(e) => setPostDescription(e.target.value)}
                  placeholder="Share details, screenshots notes, or coordinates..."
                  className="w-full rounded-xl border border-red-500/25 bg-[#050506] p-3.5 text-sm text-white placeholder:text-zinc-200/35 focus:border-red-400 focus:outline-none"
                />
              </div>

              {postError && (
                <p className="rounded-lg border border-rose-500/35 bg-rose-950/45 px-3 py-2 text-xs text-rose-200">
                  {postError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPostOpen(false)}
                  className="rounded-xl border border-red-500/25 px-4 py-2 text-xs font-semibold text-zinc-200/75 hover:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={postBusy}
                  className="rounded-xl bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
                >
                  {postBusy ? 'Publishing...' : 'Publish Post'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Owner Badge & Admin Management Modal */}
      {currentUser && (isOwner || isAdmin) && (
        <ManageBadgesModal
          open={manageOpen}
          onClose={() => setManageOpen(false)}
          isOwner={isOwner}
          isAdmin={isAdmin}
          currentUid={currentUser.uid}
          users={users}
          presets={presets}
          onNotify={onNotify}
        />
      )}
    </section>
  );
};
