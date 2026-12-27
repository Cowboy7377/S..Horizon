import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crown,
  Palette,
  Plus,
  Search,
  Shield,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import {
  auth,
  db,
  handleFirestoreError,
  isValidHexColor,
  OperationType,
  STARTER_BADGE_PRESETS,
} from '../lib/firebase';
import { BadgeConfig, BadgePreset, UserProfile, UserRole } from '../types';
import { BadgePill, PlayerAvatar } from './BadgePill';

interface ManageBadgesModalProps {
  open: boolean;
  onClose: () => void;
  isOwner: boolean;
  isAdmin: boolean;
  currentUid: string;
  users: UserProfile[];
  presets: BadgePreset[];
  onNotify: (msg: string) => void;
}

const slugifyId = (label: string) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || `badge-${Date.now()}`;

export const ManageBadgesModal: React.FC<ManageBadgesModalProps> = ({
  open,
  onClose,
  isOwner,
  isAdmin,
  currentUid,
  users,
  presets,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<'members' | 'presets' | 'reset'>('members');
  const [search, setSearch] = useState('');
  const [selectedUid, setSelectedUid] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resetConfirmText, setResetConfirmText] = useState('');

  const [customBadge, setCustomBadge] = useState<BadgeConfig>({
    label: '',
    bgColor: '#1a0b0d',
    textColor: '#fca5a5',
    borderColor: '#ef4444',
    glow: false,
  });

  const [presetForm, setPresetForm] = useState<BadgeConfig>({
    label: '',
    bgColor: '#2d060b',
    textColor: '#ff4d5a',
    borderColor: '#ef4444',
    glow: true,
  });
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...users]
      .sort((a, b) => {
        const rank = { Owner: 0, Admin: 1, Player: 2 };
        return rank[a.role] - rank[b.role] || a.username.localeCompare(b.username);
      })
      .filter((u) => !q || u.usernameLower.includes(q) || u.role.toLowerCase().includes(q));
  }, [search, users]);

  const selectedUser = useMemo(
    () => users.find((u) => u.uid === selectedUid) ?? filteredUsers[0] ?? null,
    [filteredUsers, selectedUid, users]
  );

  const availablePresets = useMemo<BadgePreset[]>(() => {
    if (presets.length > 0) return presets;
    return STARTER_BADGE_PRESETS.map((p) => ({ ...p }));
  }, [presets]);

  if (!open) return null;

  const canManageBadges = isOwner;
  const canPromoteToAdmin = isOwner || isAdmin;

  const handleAssignPreset = async (badge: BadgeConfig) => {
    if (!isOwner || !selectedUser) return;
    setErrorMsg('');
    if (selectedUser.customBadges.length >= 8) {
      setErrorMsg('Maximum 8 badges per player.');
      return;
    }
    if (selectedUser.customBadges.some((b) => b.label.toLowerCase() === badge.label.toLowerCase())) {
      setErrorMsg(`${selectedUser.username} already has "${badge.label}".`);
      return;
    }

    const nextBadges = [
      ...selectedUser.customBadges,
      {
        label: badge.label.slice(0, 24),
        bgColor: badge.bgColor,
        textColor: badge.textColor,
        borderColor: badge.borderColor,
        glow: Boolean(badge.glow),
      },
    ];

    setBusy(true);
    try {
      await updateDoc(doc(db, 'users', selectedUser.uid), {
        customBadges: nextBadges,
        updatedAt: serverTimestamp(),
      });
      onNotify(`Added "${badge.label}" badge to ${selectedUser.username}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${selectedUser.uid}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAddCustomBadge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner || !selectedUser) return;
    const label = customBadge.label.trim();
    if (!label || label.length > 24) {
      setErrorMsg('Badge label must be between 1 and 24 characters.');
      return;
    }
    if (
      !isValidHexColor(customBadge.bgColor) ||
      !isValidHexColor(customBadge.textColor) ||
      !isValidHexColor(customBadge.borderColor)
    ) {
      setErrorMsg('Please choose valid 6-digit hex colors.');
      return;
    }
    await handleAssignPreset({ ...customBadge, label });
    setCustomBadge((prev) => ({ ...prev, label: '' }));
  };

  const handleRemoveBadge = async (labelToRemove: string) => {
    if (!isOwner || !selectedUser) return;
    setErrorMsg('');
    const nextBadges = selectedUser.customBadges.filter((b) => b.label !== labelToRemove);
    setBusy(true);
    try {
      await updateDoc(doc(db, 'users', selectedUser.uid), {
        customBadges: nextBadges,
        updatedAt: serverTimestamp(),
      });
      onNotify(`Removed "${labelToRemove}" from ${selectedUser.username}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${selectedUser.uid}`);
    } finally {
      setBusy(false);
    }
  };

  const handleRoleChange = async (target: UserProfile, newRole: UserRole) => {
    if (!canPromoteToAdmin) return;
    if (target.role === 'Owner') {
      setErrorMsg('The Owner role cannot be changed.');
      return;
    }
    if (newRole === 'Owner') {
      setErrorMsg('Only cowboy can hold the Owner role.');
      return;
    }
    if (!isOwner && !(isAdmin && target.role === 'Player' && newRole === 'Admin')) {
      setErrorMsg('Admins can promote Players to Admin. Only Owner can demote Admins.');
      return;
    }
    setErrorMsg('');
    setBusy(true);
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        role: newRole,
        updatedAt: serverTimestamp(),
      });
      onNotify(`Updated ${target.username}'s role to ${newRole}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${target.uid}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSavePreset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    const label = presetForm.label.trim();
    if (!label || label.length > 24) {
      setErrorMsg('Preset label must be between 1 and 24 characters.');
      return;
    }
    if (
      !isValidHexColor(presetForm.bgColor) ||
      !isValidHexColor(presetForm.textColor) ||
      !isValidHexColor(presetForm.borderColor)
    ) {
      setErrorMsg('Please enter valid hex colors (e.g. #ef4444).');
      return;
    }

    const id = editingPresetId || slugifyId(label);
    setBusy(true);
    setErrorMsg('');
    try {
      if (editingPresetId) {
        await updateDoc(doc(db, 'badgePresets', editingPresetId), {
          label,
          bgColor: presetForm.bgColor,
          textColor: presetForm.textColor,
          borderColor: presetForm.borderColor,
          glow: presetForm.glow,
          updatedAt: serverTimestamp(),
        });
        onNotify(`Updated "${label}" badge preset`);
      } else {
        await setDoc(doc(db, 'badgePresets', id), {
          id,
          label,
          bgColor: presetForm.bgColor,
          textColor: presetForm.textColor,
          borderColor: presetForm.borderColor,
          glow: presetForm.glow,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        onNotify(`Created "${label}" badge preset`);
      }
      setEditingPresetId(null);
      setPresetForm({
        label: '',
        bgColor: '#2d060b',
        textColor: '#ff4d5a',
        borderColor: '#ef4444',
        glow: true,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `badgePresets/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePreset = async (preset: BadgePreset) => {
    if (!isOwner) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await deleteDoc(doc(db, 'badgePresets', preset.id));
      onNotify(`Deleted "${preset.label}" preset`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `badgePresets/${preset.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSeedStarterPresets = async () => {
    if (!isOwner) return;
    setBusy(true);
    setErrorMsg('');
    try {
      for (const preset of STARTER_BADGE_PRESETS) {
        await setDoc(doc(db, 'badgePresets', preset.id), {
          ...preset,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      onNotify('Saved starter badge presets to Firestore');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'badgePresets');
    } finally {
      setBusy(false);
    }
  };

  const handleFullCommunityReset = async () => {
    if (!isOwner) return;
    if (resetConfirmText.trim() !== 'RESET') {
      setErrorMsg('Type RESET in all caps to confirm wiping all Community data.');
      return;
    }

    setBusy(true);
    setErrorMsg('');
    try {
      // 1. Delete all posts and their replies
      const postsSnap = await getDocs(query(collection(db, 'posts'), limit(200)));
      for (const postDoc of postsSnap.docs) {
        const repliesSnap = await getDocs(
          query(collection(db, `posts/${postDoc.id}/replies`), limit(200))
        );
        if (!repliesSnap.empty) {
          const replyBatch = writeBatch(db);
          repliesSnap.docs.forEach((r) => replyBatch.delete(r.ref));
          await replyBatch.commit();
        }
        await deleteDoc(postDoc.ref);
      }

      // 2. Delete badgePresets, usernames, userPrivate, and users (including owner profile!)
      const collectionsToClear = ['badgePresets', 'usernames', 'userPrivate', 'users'];
      for (const colName of collectionsToClear) {
        const snap = await getDocs(query(collection(db, colName), limit(200)));
        if (!snap.empty) {
          const batch = writeBatch(db);
          snap.docs.forEach((d) => batch.delete(d.ref));
          await batch.commit();
        }
      }

      setResetConfirmText('');
      onClose();
      await signOut(auth);
      onNotify('Community completely reset. All posts, badges, and profiles cleared.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'community_reset');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={isOwner ? 'Manage Badges & Roles' : 'Manage Admins'}
    >
      <div className="sh-surface flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-red-500/35 shadow-2xl">
        <div className="flex items-center justify-between border-b border-red-500/20 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/45 bg-red-950/75 text-red-400">
              {isOwner ? <Crown className="h-5 w-5" /> : <Shield className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                {isOwner ? 'Manage Badges, Roles & Reset' : 'Manage Admins'}
              </h2>
              <p className="text-xs text-zinc-400">
                {isOwner
                  ? 'Full Owner access: customize badges, presets, Admin promotions, and full Community reset.'
                  : 'Admin access: you can promote Players to Admin. Badge customization is Owner-only.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-900 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isOwner && (
          <div className="flex flex-wrap gap-2 border-b border-red-500/15 px-5 py-3 sm:px-6">
            <button
              type="button"
              onClick={() => setActiveTab('members')}
              className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'members'
                  ? 'border-red-500/60 bg-red-950 text-red-100'
                  : 'border-transparent text-zinc-400 hover:text-white'
              }`}
            >
              Players & Assignments
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('presets')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'presets'
                  ? 'border-red-500/60 bg-red-950 text-red-100'
                  : 'border-transparent text-zinc-400 hover:text-white'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              <span>Customize Badge Presets</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reset')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'reset'
                  ? 'border-red-500 bg-red-600/25 text-red-200'
                  : 'border-transparent text-red-400/80 hover:text-red-300'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Reset Community</span>
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mx-5 mt-4 rounded-lg border border-red-500/45 bg-red-950/60 px-3.5 py-2 text-xs text-red-200 sm:mx-6">
            {errorMsg}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {activeTab === 'members' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-red-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Find username..."
                    className="h-10 w-full rounded-lg border border-red-500/25 bg-[#050506] pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:border-red-400 focus:outline-none"
                  />
                </div>

                <div className="mt-3 max-h-[380px] space-y-2 overflow-y-auto pr-1">
                  {filteredUsers.map((member) => {
                    const isSelected = selectedUser?.uid === member.uid;
                    return (
                      <button
                        key={member.uid}
                        type="button"
                        onClick={() => {
                          setSelectedUid(member.uid);
                          setErrorMsg('');
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-colors ${
                          isSelected
                            ? 'border-red-500/65 bg-red-950/50'
                            : 'border-zinc-800 bg-[#070709] hover:border-red-500/40'
                        }`}
                      >
                        <PlayerAvatar username={member.username} size={34} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold text-white">
                            {member.username}
                          </div>
                          <div className="text-[11px] text-red-300/85">{member.role}</div>
                        </div>
                        <span className="font-mono text-[10px] text-zinc-500 tabular-nums">
                          {member.customBadges.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="md:col-span-7">
                {selectedUser ? (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-500/20 bg-[#070709] p-4">
                      <div className="flex items-center gap-3">
                        <PlayerAvatar username={selectedUser.username} size={46} />
                        <div>
                          <div className="font-display text-lg font-bold text-white">
                            {selectedUser.username}
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {selectedUser.customBadges.map((b) => (
                              <span key={b.label} className="inline-flex items-center gap-1">
                                <BadgePill badge={b} />
                                {canManageBadges && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleRemoveBadge(b.label)}
                                    aria-label={`Remove ${b.label} badge`}
                                    className="rounded-full p-0.5 text-zinc-500 hover:bg-red-950 hover:text-red-300"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {selectedUser.role === 'Owner' ? (
                        <span className="rounded-full border border-red-500/60 bg-red-950/80 px-3 py-1 text-xs font-semibold text-red-200">
                          Owner (Protected)
                        </span>
                      ) : selectedUser.uid === currentUid && !isOwner ? (
                        <span className="text-xs text-zinc-400">Your account ({selectedUser.role})</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          {selectedUser.role === 'Player' && canPromoteToAdmin && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleRoleChange(selectedUser, 'Admin')}
                              className="rounded-lg border border-red-500/50 bg-red-950/80 px-3 py-1.5 text-xs font-semibold text-red-100 hover:bg-red-900"
                            >
                              Promote to Admin
                            </button>
                          )}
                          {selectedUser.role === 'Admin' && isOwner && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleRoleChange(selectedUser, 'Player')}
                              className="rounded-lg border border-zinc-600 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                            >
                              Demote to Player
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {isOwner && (
                      <>
                        <div>
                          <div className="text-xs font-semibold text-zinc-300">
                            Assign badge preset
                          </div>
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {availablePresets.map((preset) => (
                              <button
                                key={preset.id}
                                type="button"
                                disabled={busy}
                                onClick={() => handleAssignPreset(preset)}
                                className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-[#050506] p-1 pr-2.5 transition-colors hover:border-red-500/60"
                              >
                                <BadgePill badge={preset} />
                                <Plus className="h-3 w-3 text-red-400" />
                              </button>
                            ))}
                          </div>
                        </div>

                        <form
                          onSubmit={handleAddCustomBadge}
                          className="space-y-4 rounded-xl border border-red-500/20 bg-[#070709] p-4"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-300">
                              <Sparkles className="h-3.5 w-3.5" />
                              <span>Create custom badge for {selectedUser.username}</span>
                            </span>
                            {customBadge.label.trim() && (
                              <BadgePill badge={customBadge} size="md" />
                            )}
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <input
                              type="text"
                              value={customBadge.label}
                              maxLength={24}
                              onChange={(e) =>
                                setCustomBadge((p) => ({ ...p, label: e.target.value }))
                              }
                              placeholder="Custom label (e.g. Mace King)"
                              className="h-10 rounded-lg border border-red-500/25 bg-[#0c0a0b] px-3 text-xs text-white placeholder:text-zinc-500 focus:border-red-400 focus:outline-none sm:col-span-2"
                            />
                            <label className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#0c0a0b] px-3 py-2 text-xs text-zinc-300">
                              <span>Background</span>
                              <input
                                type="color"
                                value={customBadge.bgColor}
                                onChange={(e) =>
                                  setCustomBadge((p) => ({ ...p, bgColor: e.target.value }))
                                }
                                className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                              />
                            </label>
                            <label className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#0c0a0b] px-3 py-2 text-xs text-zinc-300">
                              <span>Text Color</span>
                              <input
                                type="color"
                                value={customBadge.textColor}
                                onChange={(e) =>
                                  setCustomBadge((p) => ({ ...p, textColor: e.target.value }))
                                }
                                className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                              />
                            </label>
                            <label className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#0c0a0b] px-3 py-2 text-xs text-zinc-300">
                              <span>Border</span>
                              <input
                                type="color"
                                value={customBadge.borderColor}
                                onChange={(e) =>
                                  setCustomBadge((p) => ({ ...p, borderColor: e.target.value }))
                                }
                                className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                              />
                            </label>
                            <label className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#0c0a0b] px-3 py-2 text-xs text-zinc-300">
                              <span>Glow effect</span>
                              <input
                                type="checkbox"
                                checked={customBadge.glow}
                                onChange={(e) =>
                                  setCustomBadge((p) => ({ ...p, glow: e.target.checked }))
                                }
                                className="h-4 w-4 accent-red-500"
                              />
                            </label>
                          </div>

                          <button
                            type="submit"
                            disabled={busy}
                            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-50"
                          >
                            <Plus className="h-4 w-4" />
                            <span>Assign Custom Badge</span>
                          </button>
                        </form>
                      </>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-400">No registered players yet.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'presets' && isOwner && (
            <div className="space-y-6">
              <form
                onSubmit={handleSavePreset}
                className="space-y-4 rounded-xl border border-red-500/25 bg-[#070709] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      {editingPresetId ? 'Edit badge preset' : 'New reusable badge preset'}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Fully customize text, colors, border, and glow for player badges.
                    </p>
                  </div>
                  <BadgePill
                    badge={{
                      ...presetForm,
                      label: presetForm.label.trim() || 'Preview',
                    }}
                    size="md"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <input
                    type="text"
                    value={presetForm.label}
                    maxLength={24}
                    onChange={(e) => setPresetForm((p) => ({ ...p, label: e.target.value }))}
                    placeholder="Badge label"
                    className="h-10 rounded-lg border border-red-500/25 bg-[#0c0a0b] px-3 text-xs text-white focus:border-red-400 focus:outline-none sm:col-span-2 lg:col-span-1"
                  />
                  <label className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#0c0a0b] px-3 py-2 text-xs text-zinc-300">
                    <span>BG</span>
                    <input
                      type="color"
                      value={presetForm.bgColor}
                      onChange={(e) => setPresetForm((p) => ({ ...p, bgColor: e.target.value }))}
                      className="h-6 w-8 cursor-pointer rounded bg-transparent"
                    />
                  </label>
                  <label className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#0c0a0b] px-3 py-2 text-xs text-zinc-300">
                    <span>Text</span>
                    <input
                      type="color"
                      value={presetForm.textColor}
                      onChange={(e) => setPresetForm((p) => ({ ...p, textColor: e.target.value }))}
                      className="h-6 w-8 cursor-pointer rounded bg-transparent"
                    />
                  </label>
                  <label className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#0c0a0b] px-3 py-2 text-xs text-zinc-300">
                    <span>Border</span>
                    <input
                      type="color"
                      value={presetForm.borderColor}
                      onChange={(e) => setPresetForm((p) => ({ ...p, borderColor: e.target.value }))}
                      className="h-6 w-8 cursor-pointer rounded bg-transparent"
                    />
                  </label>
                  <label className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#0c0a0b] px-3 py-2 text-xs text-zinc-300">
                    <span>Glow</span>
                    <input
                      type="checkbox"
                      checked={presetForm.glow}
                      onChange={(e) => setPresetForm((p) => ({ ...p, glow: e.target.checked }))}
                      className="h-4 w-4 accent-red-500"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
                  >
                    {editingPresetId ? 'Save Changes' : 'Create Preset'}
                  </button>
                  {editingPresetId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPresetId(null);
                        setPresetForm({
                          label: '',
                          bgColor: '#2d060b',
                          textColor: '#ff4d5a',
                          borderColor: '#ef4444',
                          glow: true,
                        });
                      }}
                      className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white"
                    >
                      Cancel
                    </button>
                  )}
                  {presets.length === 0 && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSeedStarterPresets}
                      className="rounded-lg border border-red-500/40 bg-red-950/60 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/60"
                    >
                      Save starter presets to Firestore
                    </button>
                  )}
                </div>
              </form>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {presets.map((preset) => (
                  <div
                    key={preset.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-800 bg-[#070709] p-3.5"
                  >
                    <BadgePill badge={preset} size="md" />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPresetId(preset.id);
                          setPresetForm({
                            label: preset.label,
                            bgColor: preset.bgColor,
                            textColor: preset.textColor,
                            borderColor: preset.borderColor,
                            glow: preset.glow,
                          });
                        }}
                        className="rounded-md border border-zinc-700 px-2 py-1 text-[11px] font-medium text-zinc-200 hover:border-red-400"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDeletePreset(preset)}
                        aria-label={`Delete ${preset.label} preset`}
                        className="rounded-md border border-red-500/30 p-1 text-red-400 hover:bg-red-950 hover:text-red-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reset' && isOwner && (
            <div className="mx-auto max-w-xl rounded-2xl border border-red-500/45 bg-red-950/20 p-6">
              <div className="flex items-center gap-3 text-red-400">
                <AlertTriangle className="h-6 w-6 shrink-0" />
                <h3 className="font-display text-lg font-bold text-white">
                  Reset Everything in Community
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                This permanently deletes all Community posts, replies, badge presets, username claims, private email records, and player profiles in Firestore — including your owner profile (`cowboy`) — and signs you out so you can start completely fresh.
              </p>
              <p className="mt-2 text-xs text-zinc-400">
                To also remove old email/password logins from Firebase Auth itself, open Firebase Console → Authentication → Users.
              </p>

              <div className="mt-5">
                <label className="mb-1.5 block text-xs font-semibold text-red-200">
                  Type RESET to confirm
                </label>
                <input
                  type="text"
                  value={resetConfirmText}
                  onChange={(e) => setResetConfirmText(e.target.value)}
                  placeholder="RESET"
                  className="h-11 w-full rounded-xl border border-red-500/40 bg-[#050506] px-4 font-mono text-sm text-white placeholder:text-zinc-600 focus:border-red-400 focus:outline-none"
                />
              </div>

              <button
                type="button"
                disabled={busy || resetConfirmText.trim() !== 'RESET'}
                onClick={handleFullCommunityReset}
                className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" />
                <span>{busy ? 'Wiping Community...' : 'Wipe All Community Data'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
