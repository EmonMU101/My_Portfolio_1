import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  limit,
  serverTimestamp,
  writeBatch,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

import {
  COLLECTION_BY_SEGMENT,
  COLLECTION_SEGMENTS,
  DEFAULT_PORTFOLIO_DATA,
  SINGLETON_SEGMENTS,
  generateSafeDocumentId,
  hydrateAdminCollections,
  isBootstrappedAdminEmail,
  sortOrgActivities,
  validateSegmentPayload,
} from './default-portfolio-data.js';

export const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

let firebasePromise = null;
let cachedServices = null;

export async function getFirebaseServices() {
  if (cachedServices) return cachedServices;
  if (!firebasePromise) {
    firebasePromise = (async () => {
      const response = await fetch('/firebase-applet-config.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Failed to load Firebase config (${response.status})`);
      }
      const firebaseConfig = await response.json();
      const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
      // CRITICAL: Pass firestoreDatabaseId explicitly, never rely on '(default)'
      const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
      const auth = getAuth(app);
      const googleProvider = new GoogleAuthProvider();
      googleProvider.setCustomParameters({ prompt: 'select_account' });

      cachedServices = { app, db, auth, googleProvider, firebaseConfig };

      // Startup connectivity check per Firebase integration guidelines
      testConnection(db);

      return cachedServices;
    })();
  }
  return firebasePromise;
}

async function testConnection(db) {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function handleFirestoreError(error, operationType, path) {
  const user = cachedServices?.auth?.currentUser || null;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid ?? null,
      email: user?.email ?? null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      tenantId: user?.tenantId ?? null,
      providerInfo:
        user?.providerData?.map((provider) => ({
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

export async function subscribeAuth(callback) {
  const { auth } = await getFirebaseServices();
  return onAuthStateChanged(auth, callback);
}

export async function signInAdminWithGoogle() {
  const { auth, googleProvider } = await getFirebaseServices();
  return signInWithPopup(auth, googleProvider);
}

export async function signOutAdmin() {
  const { auth } = await getFirebaseServices();
  return signOut(auth);
}

export async function getAdminIdToken() {
  const { auth } = await getFirebaseServices();
  if (!auth.currentUser) throw new Error('You must be signed in as admin to upload images.');
  return auth.currentUser.getIdToken();
}

export async function verifyIsAdmin(user) {
  if (!user) return false;
  if (isBootstrappedAdminEmail(user.email, user.emailVerified)) {
    return true;
  }
  if (!user.emailVerified) return false;
  const { db } = await getFirebaseServices();
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch (error) {
    console.warn('Admin verification declined:', path, error?.message || error);
    return false;
  }
}

function sortByOrder(items) {
  return [...items].sort((a, b) => {
    const diff = (Number(a.order) || 0) - (Number(b.order) || 0);
    if (diff !== 0) return diff;
    return String(a.id || '').localeCompare(String(b.id || ''));
  });
}

export async function loadAllAdminData() {
  const { db } = await getFirebaseServices();
  const result = {
    settings: { ...DEFAULT_PORTFOLIO_DATA.settings },
    hero: { ...DEFAULT_PORTFOLIO_DATA.hero },
    about: { ...DEFAULT_PORTFOLIO_DATA.about },
    contact: { ...DEFAULT_PORTFOLIO_DATA.contact },
    experienceLocations: [],
    organizations: [],
    orgActivities: [],
    skills: [],
    projects: [],
    education: [],
    languages: [],
    interests: [],
    socialLinks: [],
    hasSeededData: false,
    unsyncedCollections: [],
  };

  let cloudDocCount = 0;

  for (const key of SINGLETON_SEGMENTS) {
    const col = COLLECTION_BY_SEGMENT[key];
    const path = `${col}/main`;
    try {
      const snap = await getDoc(doc(db, col, 'main'));
      if (snap.exists()) {
        cloudDocCount++;
        result[key] = { ...result[key], ...snap.data() };
        if (key === 'hero' && result.hero.photoUrl === 'image/rahad-photo.png') {
          result.hero.photoUrl = DEFAULT_PORTFOLIO_DATA.hero.photoUrl;
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  const remoteCollections = {};
  for (const key of COLLECTION_SEGMENTS) {
    const col = COLLECTION_BY_SEGMENT[key];
    try {
      const q = query(collection(db, col), limit(150));
      const snap = await getDocs(q);
      const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      cloudDocCount += rows.length;
      remoteCollections[key] = key === 'orgActivities' ? sortOrgActivities(rows) : sortByOrder(rows);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, col);
    }
  }

  const { hydrated, unsyncedCollections } = hydrateAdminCollections(remoteCollections);
  for (const key of COLLECTION_SEGMENTS) {
    result[key] = hydrated[key];
  }

  result.unsyncedCollections = unsyncedCollections;
  result.hasSeededData = cloudDocCount > 0 && unsyncedCollections.length === 0;
  return result;
}

/**
 * Ensures any built-in parent collections (e.g., experienceLocations -> organizations)
 * are materialized into Firestore before creating/updating dependent child records,
 * satisfying Firestore relational `existsAfter` security rules seamlessly.
 */
async function ensureRelationalParentsMaterialized(segmentKey, allState = null) {
  if (!allState) return;
  if (segmentKey === 'organizations') {
    await ensureCollectionMaterialized('experienceLocations', allState.experienceLocations || []);
  } else if (segmentKey === 'orgActivities') {
    await ensureCollectionMaterialized('experienceLocations', allState.experienceLocations || []);
    await ensureCollectionMaterialized('organizations', allState.organizations || []);
  }
}

export async function ensureCollectionMaterialized(segmentKey, currentItems = [], options = {}) {
  const col = COLLECTION_BY_SEGMENT[segmentKey];
  if (!col || SINGLETON_SEGMENTS.has(segmentKey)) return [];
  const builtInItems = (currentItems || []).filter((item) => item?._builtIn === true);
  if (builtInItems.length === 0) return currentItems;

  const { excludeId = null, overridesById = {}, allState = null } = options;
  await ensureRelationalParentsMaterialized(segmentKey, allState);

  const { db } = await getFirebaseServices();
  const batch = writeBatch(db);
  const persisted = [];

  for (const item of builtInItems) {
    if (excludeId && item.id === excludeId) continue;
    const mergedRaw = overridesById[item.id] ? { ...item, ...overridesById[item.id] } : item;
    const { valid, errors, data } = validateSegmentPayload(segmentKey, mergedRaw);
    if (!valid) throw new Error(`Validation failed for ${item.id}: ${errors.join(' ')}`);

    batch.set(doc(db, col, item.id), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    persisted.push({ id: item.id, ...data });
  }

  try {
    if (persisted.length > 0) {
      await batch.commit();
    }
    return persisted;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${col}/materialize`);
  }
}

export async function saveSingletonSegment(segmentKey, rawPayload) {
  if (!SINGLETON_SEGMENTS.has(segmentKey)) {
    throw new Error(`Segment "${segmentKey}" is not a singleton.`);
  }
  const { valid, errors, data } = validateSegmentPayload(segmentKey, rawPayload);
  if (!valid) {
    throw new Error(errors.join(' '));
  }

  const { db } = await getFirebaseServices();
  const col = COLLECTION_BY_SEGMENT[segmentKey];
  const ref = doc(db, col, 'main');
  const payload = { ...data, updatedAt: serverTimestamp() };

  try {
    await setDoc(ref, payload);
    return data;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${col}/main`);
  }
}

export async function createCollectionItem(segmentKey, rawPayload, currentItems = [], allState = null) {
  const col = COLLECTION_BY_SEGMENT[segmentKey];
  if (!col || SINGLETON_SEGMENTS.has(segmentKey)) {
    throw new Error(`Invalid collection segment: ${segmentKey}`);
  }
  const { valid, errors, data } = validateSegmentPayload(segmentKey, rawPayload);
  if (!valid) {
    throw new Error(errors.join(' '));
  }

  await ensureRelationalParentsMaterialized(segmentKey, allState);
  await ensureCollectionMaterialized(segmentKey, currentItems, { allState });

  const { db } = await getFirebaseServices();
  const id = generateSafeDocumentId(segmentKey.slice(0, 6));
  const ref = doc(db, col, id);
  const payload = {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    return { id, ...data };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${col}/${id}`);
  }
}

export async function updateCollectionItem(segmentKey, id, rawPayload, currentItems = [], allState = null) {
  const col = COLLECTION_BY_SEGMENT[segmentKey];
  if (!col || SINGLETON_SEGMENTS.has(segmentKey)) {
    throw new Error(`Invalid collection segment: ${segmentKey}`);
  }
  const { valid, errors, data } = validateSegmentPayload(segmentKey, rawPayload);
  if (!valid) {
    throw new Error(errors.join(' '));
  }

  await ensureRelationalParentsMaterialized(segmentKey, allState);

  const hasBuiltIn = (currentItems || []).some((x) => x?._builtIn === true);
  if (hasBuiltIn) {
    await ensureCollectionMaterialized(segmentKey, currentItems, {
      overridesById: { [id]: data },
      allState,
    });
    return { id, ...data };
  }

  const { db } = await getFirebaseServices();
  const ref = doc(db, col, id);

  try {
    await updateDoc(ref, {
      ...data,
      updatedAt: serverTimestamp(),
    });
    return { id, ...data };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${col}/${id}`);
  }
}

export async function toggleItemVisibility(segmentKey, id, nextActive, currentItems = [], allState = null) {
  const col = COLLECTION_BY_SEGMENT[segmentKey];
  if (!col || SINGLETON_SEGMENTS.has(segmentKey)) {
    throw new Error(`Invalid collection segment: ${segmentKey}`);
  }

  const boolVal = Boolean(nextActive);
  await ensureRelationalParentsMaterialized(segmentKey, allState);

  const hasBuiltIn = (currentItems || []).some((x) => x?._builtIn === true);
  if (hasBuiltIn) {
    await ensureCollectionMaterialized(segmentKey, currentItems, {
      overridesById: { [id]: { isActive: boolVal } },
      allState,
    });
    return boolVal;
  }

  const { db } = await getFirebaseServices();
  const ref = doc(db, col, id);

  try {
    await updateDoc(ref, {
      isActive: boolVal,
      updatedAt: serverTimestamp(),
    });
    return boolVal;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${col}/${id}`);
  }
}

export async function toggleActivityFeatured(id, nextFeatured, currentItems = [], allState = null) {
  const boolVal = Boolean(nextFeatured);
  await ensureRelationalParentsMaterialized('orgActivities', allState);

  const hasBuiltIn = (currentItems || []).some((x) => x?._builtIn === true);
  if (hasBuiltIn) {
    await ensureCollectionMaterialized('orgActivities', currentItems, {
      overridesById: { [id]: { isFeatured: boolVal } },
      allState,
    });
    return boolVal;
  }

  const { db } = await getFirebaseServices();
  const ref = doc(db, 'org_activities', id);
  try {
    await updateDoc(ref, {
      isFeatured: boolVal,
      updatedAt: serverTimestamp(),
    });
    return boolVal;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `org_activities/${id}`);
  }
}

export async function deleteCollectionItem(segmentKey, id, currentItems = [], allState = null) {
  const col = COLLECTION_BY_SEGMENT[segmentKey];
  if (!col || SINGLETON_SEGMENTS.has(segmentKey)) {
    throw new Error(`Invalid collection segment: ${segmentKey}`);
  }

  await ensureRelationalParentsMaterialized(segmentKey, allState);

  const hasBuiltIn = (currentItems || []).some((x) => x?._builtIn === true);
  if (hasBuiltIn) {
    await ensureCollectionMaterialized(segmentKey, currentItems, { excludeId: id, allState });
    return;
  }

  const { db } = await getFirebaseServices();
  const ref = doc(db, col, id);

  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${col}/${id}`);
  }
}

export async function uploadPortfolioImage(file) {
  if (!file) throw new Error('No file selected.');
  const allowedTypes = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
  if (!allowedTypes.has(file.type)) {
    throw new Error('Only PNG, JPG, WebP, or GIF images are supported.');
  }
  if (file.size > 3 * 1024 * 1024) {
    throw new Error('Image must be 3 MB or smaller.');
  }

  const token = await getAdminIdToken();
  const dataBase64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });

  const resp = await fetch('/api/admin/upload-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      filename: file.name || 'upload.png',
      mimeType: file.type,
      dataBase64,
    }),
  });

  const json = await resp.json().catch(() => ({}));
  if (!resp.ok || !json.url) {
    throw new Error(json.error || `Upload failed (${resp.status})`);
  }
  return json.url;
}

export async function seedDefaultsToFirestore() {
  const { db } = await getFirebaseServices();
  const batch = writeBatch(db);

  for (const key of SINGLETON_SEGMENTS) {
    const col = COLLECTION_BY_SEGMENT[key];
    const { valid, errors, data } = validateSegmentPayload(key, DEFAULT_PORTFOLIO_DATA[key]);
    if (!valid) throw new Error(`Seed validation failed for ${key}: ${errors.join(' ')}`);
    batch.set(doc(db, col, 'main'), { ...data, updatedAt: serverTimestamp() });
  }

  for (const key of COLLECTION_SEGMENTS) {
    const col = COLLECTION_BY_SEGMENT[key];
    const defaults = DEFAULT_PORTFOLIO_DATA[key] || [];
    if (defaults.length === 0) continue;

    let existingIds = new Set();
    try {
      const existingSnap = await getDocs(query(collection(db, col), limit(150)));
      existingIds = new Set(existingSnap.docs.map((d) => d.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, col);
    }

    for (const rawItem of defaults) {
      const { valid, errors, data } = validateSegmentPayload(key, rawItem);
      if (!valid) throw new Error(`Seed validation failed for ${key}/${rawItem.id}: ${errors.join(' ')}`);
      const ref = doc(db, col, rawItem.id);
      if (existingIds.has(rawItem.id)) {
        batch.update(ref, {
          ...data,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ref, {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed_defaults');
  }
}

export async function subscribePublicPortfolio(onStateChange) {
  const { db } = await getFirebaseServices();
  const liveState = {
    settings: { ...DEFAULT_PORTFOLIO_DATA.settings },
    hero: { ...DEFAULT_PORTFOLIO_DATA.hero },
    about: { ...DEFAULT_PORTFOLIO_DATA.about },
    contact: { ...DEFAULT_PORTFOLIO_DATA.contact },
    experienceLocations: null,
    organizations: null,
    orgActivities: null,
    skills: null,
    projects: null,
    education: null,
    languages: null,
    interests: null,
    socialLinks: [],
    synced: false,
  };

  const unsubscribers = [];
  let hasAnyRemoteDoc = false;
  const seenRemoteCollection = new Set();

  const emit = () => {
    if (!hasAnyRemoteDoc) return;
    onStateChange({
      ...liveState,
      synced: true,
    });
  };

  for (const key of SINGLETON_SEGMENTS) {
    const col = COLLECTION_BY_SEGMENT[key];
    const unsub = onSnapshot(
      doc(db, col, 'main'),
      (snap) => {
        if (snap.exists()) {
          hasAnyRemoteDoc = true;
          liveState[key] = { ...DEFAULT_PORTFOLIO_DATA[key], ...snap.data() };
          emit();
        }
      },
      (error) => {
        console.warn(`Public listener skipped for ${col}/main:`, error?.message || error);
      }
    );
    unsubscribers.push(unsub);
  }

  for (const key of COLLECTION_SEGMENTS) {
    const col = COLLECTION_BY_SEGMENT[key];
    const q = query(collection(db, col), where('isActive', '==', true), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          hasAnyRemoteDoc = true;
          seenRemoteCollection.add(key);
          const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          liveState[key] = key === 'orgActivities' ? sortOrgActivities(rows) : sortByOrder(rows);
          emit();
        } else if (seenRemoteCollection.has(key) || key === 'socialLinks') {
          liveState[key] = [];
          if (hasAnyRemoteDoc) emit();
        }
      },
      (error) => {
        console.warn(`Public listener skipped for ${col}:`, error?.message || error);
      }
    );
    unsubscribers.push(unsub);
  }

  return () => {
    unsubscribers.forEach((u) => {
      try {
        u();
      } catch {
        // ignore cleanup error
      }
    });
  };
}

export async function loadPublicExperienceShowcase() {
  const fallback = {
    locations: DEFAULT_PORTFOLIO_DATA.experienceLocations.filter((l) => l.isActive !== false),
    organizations: DEFAULT_PORTFOLIO_DATA.organizations.filter((o) => o.isActive !== false),
    activities: sortOrgActivities(DEFAULT_PORTFOLIO_DATA.orgActivities.filter((a) => a.isActive !== false)),
    settings: DEFAULT_PORTFOLIO_DATA.settings,
  };

  try {
    const { db } = await getFirebaseServices();
    const [locSnap, orgSnap, actSnap, settingsSnap] = await Promise.all([
      getDocs(query(collection(db, 'experience_locations'), where('isActive', '==', true), limit(50))),
      getDocs(query(collection(db, 'organizations'), where('isActive', '==', true), limit(50))),
      getDocs(query(collection(db, 'org_activities'), where('isActive', '==', true), limit(150))),
      getDoc(doc(db, 'site_settings', 'main')),
    ]);

    const remoteLocs = sortByOrder(locSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    const remoteOrgs = sortByOrder(orgSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    const remoteActs = sortOrgActivities(actSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

    return {
      locations: remoteLocs.length > 0 ? remoteLocs : fallback.locations,
      organizations: remoteOrgs.length > 0 ? remoteOrgs : fallback.organizations,
      activities: remoteActs.length > 0 ? remoteActs : fallback.activities,
      settings: settingsSnap.exists() ? { ...fallback.settings, ...settingsSnap.data() } : fallback.settings,
    };
  } catch (err) {
    console.warn('Using built-in showcase data:', err?.message || err);
    return fallback;
  }
}
