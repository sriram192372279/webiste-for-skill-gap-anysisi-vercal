/**
 * Unified Real-Time Cloud Sync Service (Firebase Firestore — project: skill-gap-35a66)
 * Provides Flipkart-style live cross-platform synchronization between Web & Android.
 *
 * Document Schema:
 *   users/{uid}                         → master live session, profile, resumeText, scores, role, company, activeModule, roadmap, builderDraft
 *   users/{uid}/history/{snapshotId}    → saved resume analysis snapshots
 *   users/{uid}/versions/{versionId}    → ATS score version history
 *   users/{uid}/mentor_chat/{msgId}     → real-time AI mentor chat messages
 *   users/{uid}/interview_prep/{recId}  → practiced interview questions & answers
 */

import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './config';
import type {
  ResumeScore,
  SkillGapResult,
  CareerRisk,
  RoadmapPlan,
  ResumeVersion,
  PlacementReadiness,
  SavedAnalysisSnapshot,
} from '../types';

export interface FirestoreSyncState {
  name?: string;
  email?: string;
  avatar?: string;
  selectedRole?: string;
  selectedCompany?: string;
  selectedIndustry?: string;
  activeModule?: string;
  activeTheme?: string;
  lastDevice?: 'web' | 'android';
  updatedAt?: string;
  updatedAtMs?: number;
  level?: number;
  expPoints?: number;
  learningStreak?: number;
  resumeText?: string;
  lastFileName?: string;
  jobDescription?: string;
  resumeScore?: ResumeScore | null;
  skillGap?: SkillGapResult | null;
  careerRisk?: CareerRisk | null;
  roadmap?: RoadmapPlan | null;
  completedTaskIds?: string[];
  placementReadiness?: PlacementReadiness | null;
  builderDraft?: FirestoreBuilderDraft | null;
  completedResume?: Record<string, unknown> | null;
}

export interface FirestoreBuilderDraft {
  title: string;
  templateId: string;
  formatTypeId: string;
  fontFamily: string;
  accentColor: string;
  formData: Record<string, unknown>;
  updatedAt: string;
  updatedAtMs: number;
}

export interface FirestoreMentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  createdAtMs: number;
}

export interface FirestoreInterviewRecord {
  id: string;
  questionId: string;
  questionText: string;
  category: string;
  difficulty: string;
  userAnswer: string;
  aiFeedback: string;
  score: number;
  completedAt: string;
  completedAtMs: number;
}

/** Strips undefined keys recursively so Firestore setDoc({ merge: true }) never throws. */
function cleanUndefined<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => cleanUndefined(item)) as unknown as T;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = cleanUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

// Track latest write timestamp per user to avoid echoing our own writes back
const lastLocalWriteMs = new Map<string, number>();

export function getLastLocalWriteMs(uid: string): number {
  return lastLocalWriteMs.get(uid) || 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Master Live Session State (users/{uid})
// ─────────────────────────────────────────────────────────────────────────────

export async function saveUserSyncState(
  uid: string,
  patch: Partial<FirestoreSyncState>
): Promise<boolean> {
  if (!uid) return false;
  try {
    const nowMs = Date.now();
    lastLocalWriteMs.set(uid, nowMs);
    const payload = cleanUndefined({
      ...patch,
      lastDevice: 'web' as const,
      updatedAt: new Date(nowMs).toISOString(),
      updatedAtMs: nowMs,
    });
    await setDoc(doc(db, 'users', uid), payload, { merge: true });
    return true;
  } catch (err) {
    console.warn('[FirestoreSync] Save state warning:', err);
    return false;
  }
}

export function subscribeUserSyncState(
  uid: string,
  onData: (data: FirestoreSyncState, fromRemote: boolean) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const ref = doc(db, 'users', uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as FirestoreSyncState;
      const fromRemote =
        !snap.metadata.hasPendingWrites && data.lastDevice !== 'web';
      onData(data, fromRemote);
    },
    (err) => {
      console.warn('[FirestoreSync] Snapshot listener warning:', err);
      onError?.(err);
    }
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Analysis History (users/{uid}/history/{snapshotId})
// ─────────────────────────────────────────────────────────────────────────────

export async function saveAnalysisSnapshotToFirestore(
  uid: string,
  snapshot: SavedAnalysisSnapshot
): Promise<boolean> {
  if (!uid || !snapshot.id) return false;
  try {
    const payload = cleanUndefined({
      ...snapshot,
      createdAtMs: Date.parse(snapshot.createdAt) || Date.now(),
      device: 'web',
    });
    await setDoc(doc(db, 'users', uid, 'history', snapshot.id), payload, { merge: true });
    return true;
  } catch (err) {
    console.warn('[FirestoreSync] Save history warning:', err);
    return false;
  }
}

export async function deleteAnalysisSnapshotFromFirestore(
  uid: string,
  snapshotId: string
): Promise<void> {
  if (!uid || !snapshotId) return;
  try {
    await deleteDoc(doc(db, 'users', uid, 'history', snapshotId));
  } catch (err) {
    console.warn('[FirestoreSync] Delete history warning:', err);
  }
}

export async function clearAnalysisHistoryInFirestore(uid: string): Promise<void> {
  if (!uid) return;
  try {
    const colRef = collection(db, 'users', uid, 'history');
    const snap = await getDocs(colRef);
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (err) {
    console.warn('[FirestoreSync] Clear history warning:', err);
  }
}

export function subscribeAnalysisHistory(
  uid: string,
  onData: (items: SavedAnalysisSnapshot[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'users', uid, 'history'),
    orderBy('createdAtMs', 'desc'),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as SavedAnalysisSnapshot);
      onData(items);
    },
    (err) => console.warn('[FirestoreSync] History listener warning:', err)
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Resume Versions (users/{uid}/versions/{versionId})
// ─────────────────────────────────────────────────────────────────────────────

export async function saveResumeVersionToFirestore(
  uid: string,
  version: ResumeVersion
): Promise<boolean> {
  if (!uid) return false;
  try {
    const payload = cleanUndefined({
      ...version,
      uploadedAtMs: Date.parse(version.uploadedAt) || Date.now(),
    });
    await setDoc(doc(db, 'users', uid, 'versions', `v${version.version}`), payload, { merge: true });
    return true;
  } catch (err) {
    console.warn('[FirestoreSync] Save version warning:', err);
    return false;
  }
}

export function subscribeResumeVersions(
  uid: string,
  onData: (versions: ResumeVersion[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'users', uid, 'versions'),
    orderBy('version', 'asc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const versions = snap.docs.map((d) => d.data() as ResumeVersion);
      onData(versions);
    },
    (err) => console.warn('[FirestoreSync] Versions listener warning:', err)
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Resume Builder Draft (stored on users/{uid}.builderDraft for live sync)
// ─────────────────────────────────────────────────────────────────────────────

export async function saveBuilderDraftToFirestore(
  uid: string,
  draft: Omit<FirestoreBuilderDraft, 'updatedAt' | 'updatedAtMs'>
): Promise<boolean> {
  if (!uid) return false;
  const nowMs = Date.now();
  return saveUserSyncState(uid, {
    builderDraft: {
      ...draft,
      updatedAt: new Date(nowMs).toISOString(),
      updatedAtMs: nowMs,
    },
  });
}

export async function fetchBuilderDraftFromFirestore(
  uid: string
): Promise<FirestoreBuilderDraft | null> {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data() as FirestoreSyncState;
    return data.builderDraft || null;
  } catch (err) {
    console.warn('[FirestoreSync] Fetch builder draft warning:', err);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. AI Mentor Chat History (users/{uid}/mentor_chat/{msgId})
// ─────────────────────────────────────────────────────────────────────────────

export async function saveMentorMessageToFirestore(
  uid: string,
  role: 'user' | 'assistant',
  content: string
): Promise<boolean> {
  if (!uid || !content.trim()) return false;
  try {
    const nowMs = Date.now();
    const id = `msg_${nowMs}_${Math.random().toString(36).slice(2, 8)}`;
    const payload: FirestoreMentorMessage = {
      id,
      role,
      content,
      createdAt: new Date(nowMs).toISOString(),
      createdAtMs: nowMs,
    };
    await setDoc(doc(db, 'users', uid, 'mentor_chat', id), payload);
    return true;
  } catch (err) {
    console.warn('[FirestoreSync] Save mentor chat warning:', err);
    return false;
  }
}

export async function clearMentorChatInFirestore(uid: string): Promise<void> {
  if (!uid) return;
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'mentor_chat'));
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (err) {
    console.warn('[FirestoreSync] Clear mentor chat warning:', err);
  }
}

export function subscribeMentorChat(
  uid: string,
  onData: (messages: FirestoreMentorMessage[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'users', uid, 'mentor_chat'),
    orderBy('createdAtMs', 'asc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const messages = snap.docs.map((d) => d.data() as FirestoreMentorMessage);
      onData(messages);
    },
    (err) => console.warn('[FirestoreSync] Mentor chat listener warning:', err)
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. Interview Prep History (users/{uid}/interview_prep/{recordId})
// ─────────────────────────────────────────────────────────────────────────────

export async function saveInterviewRecordToFirestore(
  uid: string,
  record: Omit<FirestoreInterviewRecord, 'id' | 'completedAt' | 'completedAtMs'>
): Promise<boolean> {
  if (!uid) return false;
  try {
    const nowMs = Date.now();
    const id = `q_${record.questionId || nowMs}`;
    const payload: FirestoreInterviewRecord = cleanUndefined({
      ...record,
      id,
      completedAt: new Date(nowMs).toISOString(),
      completedAtMs: nowMs,
    });
    await setDoc(doc(db, 'users', uid, 'interview_prep', id), payload, { merge: true });
    return true;
  } catch (err) {
    console.warn('[FirestoreSync] Save interview record warning:', err);
    return false;
  }
}

export async function fetchInterviewHistoryFromFirestore(
  uid: string
): Promise<FirestoreInterviewRecord[]> {
  if (!uid) return [];
  try {
    const q = query(
      collection(db, 'users', uid, 'interview_prep'),
      orderBy('completedAtMs', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as FirestoreInterviewRecord);
  } catch (err) {
    console.warn('[FirestoreSync] Fetch interview history warning:', err);
    return [];
  }
}
