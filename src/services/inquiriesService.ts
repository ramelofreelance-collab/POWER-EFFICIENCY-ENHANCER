import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { ConsultationFormData } from '../utils/formValidation';

export type InquiryStatus = 'new' | 'contacted' | 'scheduled' | 'closed';

export interface StoredInquiry {
  id: string;
  referenceId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  productInterest: string;
  message: string;
  status: InquiryStatus;
  syncedToSheet: boolean;
  sheetRowRange: string;
  syncedToGhl: boolean;
  ghlContactId: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

const COLLECTION_NAME = 'inquiries';

function generateReferenceId(): string {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `SPL-${digits}`;
}

/**
 * Persists a validated consultation inquiry to Firestore.
 * Works for all public visitors without requiring sign-in.
 */
export async function submitConsultationInquiry(
  data: ConsultationFormData
): Promise<{ referenceId: string; submittedAt: string }> {
  const referenceId = generateReferenceId();
  const docPath = `${COLLECTION_NAME}/${referenceId}`;

  const payload = {
    referenceId,
    firstName: data.firstName.trim().slice(0, 60),
    lastName: data.lastName.trim().slice(0, 60),
    email: data.email.trim().slice(0, 254),
    phone: data.phone.trim().slice(0, 30),
    company: data.company.trim().slice(0, 100),
    productInterest: data.productInterest,
    message: data.message.trim().slice(0, 1000),
    status: 'new' as InquiryStatus,
    syncedToSheet: false,
    sheetRowRange: '',
    syncedToGhl: false,
    ghlContactId: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, COLLECTION_NAME, referenceId), payload);
    return {
      referenceId,
      submittedAt: new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

/**
 * Real-time subscription to submitted consultation inquiries (verified admin only).
 */
export function subscribeToInquiries(
  onUpdate: (inquiries: StoredInquiry[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: StoredInquiry[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const createdTs = d.createdAt instanceof Timestamp ? d.createdAt.toDate() : null;
        const updatedTs = d.updatedAt instanceof Timestamp ? d.updatedAt.toDate() : null;
        return {
          id: docSnap.id,
          referenceId: String(d.referenceId || docSnap.id),
          firstName: String(d.firstName || ''),
          lastName: String(d.lastName || ''),
          email: String(d.email || ''),
          phone: String(d.phone || ''),
          company: String(d.company || ''),
          productInterest: String(d.productInterest || ''),
          message: String(d.message || ''),
          status: (d.status as InquiryStatus) || 'new',
          syncedToSheet: Boolean(d.syncedToSheet),
          sheetRowRange: String(d.sheetRowRange || ''),
          syncedToGhl: Boolean(d.syncedToGhl),
          ghlContactId: String(d.ghlContactId || ''),
          createdAt: createdTs,
          updatedAt: updatedTs,
        };
      });
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

/**
 * Updates follow-up workflow status for a consultation inquiry (admin only).
 */
export async function updateInquiryStatus(
  inquiryId: string,
  status: InquiryStatus
): Promise<void> {
  const docPath = `${COLLECTION_NAME}/${inquiryId}`;
  try {
    await updateDoc(doc(db, COLLECTION_NAME, inquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

/**
 * Marks an inquiry as synced to Google Sheets with its appended row range (admin only).
 */
export async function markInquirySyncedToSheet(
  inquiryId: string,
  sheetRowRange: string
): Promise<void> {
  const docPath = `${COLLECTION_NAME}/${inquiryId}`;
  try {
    await updateDoc(doc(db, COLLECTION_NAME, inquiryId), {
      syncedToSheet: true,
      sheetRowRange: sheetRowRange.slice(0, 64),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

/**
 * Marks an inquiry as synced to GoHighLevel CRM with its contact ID or webhook marker (admin only).
 */
export async function markInquirySyncedToGhl(
  inquiryId: string,
  ghlContactId: string
): Promise<void> {
  const docPath = `${COLLECTION_NAME}/${inquiryId}`;
  try {
    await updateDoc(doc(db, COLLECTION_NAME, inquiryId), {
      syncedToGhl: true,
      ghlContactId: ghlContactId.slice(0, 128),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

/**
 * Permanently removes an inquiry document from Firestore (admin only).
 */
export async function deleteInquiryRecord(inquiryId: string): Promise<void> {
  const docPath = `${COLLECTION_NAME}/${inquiryId}`;
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
