/**
 * Phase 0 TDD Specification: Dirty Dozen Adversarial Security Test Suite
 *
 * Run against a Firebase Emulator or Rules Unit Testing harness if configured.
 * Every assertion below verifies that the corresponding malicious payload results
 * in PERMISSION_DENIED under firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: {
    uid: string;
    email?: string;
    email_verified?: boolean;
  } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const OWNER_EMAIL = 'mohitp846@gmail.com';
export const OWNER_UID = 'owner-mohit-uid';

export const dirtyDozenCases: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated CMS Write',
    path: 'cms_sections/site',
    operation: 'create',
    auth: null,
    payload: { name: 'Hacked' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-Owner Verified User Write',
    path: 'cms_sections/experience',
    operation: 'update',
    auth: { uid: 'attacker-uid', email: 'attacker@gmail.com', email_verified: true },
    payload: { roles: [] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Email Spoofing (email_verified: false)',
    path: 'cms_sections/appearance',
    operation: 'create',
    auth: { uid: 'spoof-uid', email: OWNER_EMAIL, email_verified: false },
    payload: { displayFont: 'Comic Sans MS' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Public Collection List Scraping',
    path: 'cms_sections',
    operation: 'list',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow / Ghost Field Injection',
    path: 'cms_sections/appearance',
    operation: 'create',
    auth: { uid: OWNER_UID, email: OWNER_EMAIL, email_verified: true },
    payload: {
      displayFont: 'Google Sans Flex',
      bodyFont: 'Google Sans Flex',
      monoFont: 'SF Mono',
      logoLight: '/images/brand/mohit-light.svg',
      logoDark: '/images/brand/mohit-dark.svg',
      lightBg: '#DADADA',
      darkBg: '#0A0A0A',
      mintAccent: '#AEFFE0',
      updatedByUid: OWNER_UID,
      ghostAdminFlag: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID Poisoning / Arbitrary Section Doc ID',
    path: 'cms_sections/hacked_section_123456',
    operation: 'create',
    auth: { uid: OWNER_UID, email: OWNER_EMAIL, email_verified: true },
    payload: { updatedByUid: OWNER_UID },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Client Timestamp Forgery on Create',
    path: 'cms_sections/testimonials',
    operation: 'create',
    auth: { uid: OWNER_UID, email: OWNER_EMAIL, email_verified: true },
    payload: {
      items: [{ id: '1' }],
      updatedByUid: OWNER_UID,
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable createdAt Mutation Attempt',
    path: 'cms_sections/projects',
    operation: 'update',
    auth: { uid: OWNER_UID, email: OWNER_EMAIL, email_verified: true },
    payload: {
      createdAt: '2021-05-05T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Denial-of-Wallet Oversized Logo Payload (>32KB)',
    path: 'cms_sections/appearance',
    operation: 'update',
    auth: { uid: OWNER_UID, email: OWNER_EMAIL, email_verified: true },
    payload: {
      logoLight: 'x'.repeat(40000),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Unbounded Array Bomb (>30 experience roles)',
    path: 'cms_sections/experience',
    operation: 'update',
    auth: { uid: OWNER_UID, email: OWNER_EMAIL, email_verified: true },
    payload: {
      roles: Array.from({ length: 35 }, (_, i) => ({ id: `role-${i}` })),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Audit Log Identity Spoofing (mismatched actorUid)',
    path: 'cms_audit/audit-1',
    operation: 'create',
    auth: { uid: OWNER_UID, email: OWNER_EMAIL, email_verified: true },
    payload: {
      sectionId: 'site',
      action: 'update',
      summary: 'Edited hero',
      actorUid: 'someone-else-uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Public or Non-Owner Audit Log Read',
    path: 'cms_audit/audit-1',
    operation: 'get',
    auth: { uid: 'non-owner', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
