// Security Rule Verification Spec for WAIS Computer & Gadgets
// Validates the Dirty Dozen adversarial cases against firestore.rules expectations.

export const DIRTY_DOZEN_CASES = [
  { name: 'Self-Admin Escalation', collection: 'users', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow Field Injection on User', collection: 'users', op: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified Email Admin Spoof', collection: 'laptop', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Cross-User Order Creation', collection: 'orders', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Order Status Tampering by Customer', collection: 'orders', op: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'PII Blanket Read on Users', collection: 'users', op: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'Non-Admin Read on Contact Messages', collection: 'messages', op: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'Product Seller Impersonation', collection: 'laptop', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Catalog Hijack on Other Seller Item', collection: 'accessories', op: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Category Mixing Across Collections', collection: 'gaming_consoles', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Document ID Poisoning', collection: 'components', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Backdated Timestamp Forgery', collection: 'reviews', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized String or Array Exhaustion', collection: 'laptop', op: 'create', expected: 'PERMISSION_DENIED' }
];
