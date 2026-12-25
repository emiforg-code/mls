import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  NetworkLead,
  NetworkLeadShareChoice,
  NetworkLeadStatus,
} from '../types';

function clip(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function toIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function makeLeadId(): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 12);
  return `lead_${Date.now()}_${rand}`;
}

export interface SubmitNetworkLeadInput {
  fullName: string;
  agencyName: string;
  email: string;
  website: string;
  shareChoice: NetworkLeadShareChoice;
  message: string;
}

export async function submitNetworkLead(
  input: SubmitNetworkLeadInput
): Promise<NetworkLead> {
  const id = makeLeadId();
  const path = `networkLeads/${id}`;
  const fullName = clip(input.fullName, 80);
  const agencyName = clip(input.agencyName, 100);
  const email = clip(input.email, 120).toLowerCase();
  const website = clip(input.website, 140);
  const message = clip(input.message, 300);

  const payload = {
    id,
    fullName,
    agencyName,
    email,
    website,
    shareChoice: input.shareChoice,
    message,
    source: 'christmas-popup' as const,
    status: 'New' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'networkLeads', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const nowIso = new Date().toISOString();
  return {
    id,
    fullName,
    agencyName,
    email,
    website,
    shareChoice: input.shareChoice,
    message,
    source: 'christmas-popup',
    status: 'New',
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function fetchNetworkLeadsForAdmin(): Promise<NetworkLead[]> {
  try {
    const q = query(
      collection(db, 'networkLeads'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        fullName: String(data.fullName ?? ''),
        agencyName: String(data.agencyName ?? ''),
        email: String(data.email ?? ''),
        website: String(data.website ?? ''),
        shareChoice: (data.shareChoice ??
          'Tell me more') as NetworkLeadShareChoice,
        message: String(data.message ?? ''),
        source: 'christmas-popup',
        status: (data.status ?? 'New') as NetworkLeadStatus,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'networkLeads');
  }
}

export async function updateNetworkLeadStatus(
  leadId: string,
  status: NetworkLeadStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'networkLeads', leadId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `networkLeads/${leadId}`);
  }
}

export async function deleteNetworkLead(leadId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'networkLeads', leadId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `networkLeads/${leadId}`);
  }
}
