# WAIS Computer & Gadgets — Firestore Security Specification

## Data Invariants
1. **Strict Identity Ownership**: No verified user may create a `users`, `orders`, `reviews`, category product (`laptop`, `components`, `accessories`, `gaming_consoles`), or `messages` document with an owner/author UID other than `request.auth.uid` (unless acting as a verified `isAdmin()`).
2. **No Self-Assigned Privileges**: A user registering their `/users/{userId}` document may only set `role == 'customer'` and cannot create or modify `/admins/{userId}` or elevate their own `role`.
3. **Immutable Audit Fields**: `createdAt`, `uid`, `userId`, `sellerId`, and `senderUid` cannot be changed after creation. Timestamps must equal `request.time`.
4. **PII Isolation**: `/users/{userId}` and `/messages/{messageId}` contain personal emails and are strictly unreadable to non-owners and non-admins (`allow list` on `/users` and `/messages` is restricted to `isAdmin()`).
5. **Strict Schema Keys & Bounds**: Every document enforces `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `isValid[Entity]` on create and update, `isValidId()` on document IDs, `.size()` bounds on all strings and lists, and `request.auth.token.email_verified == true` on all authenticated operations. Category collections additionally enforce `data.category == expectedCategory` so items never mix across collections.
6. **Terminal & Admin-Gated Order Status**: Customers can only create orders with `status == 'Paid'`; only admins may update order status or delete orders.

## Dirty Dozen Adversarial Payloads
1. **Self-Admin Escalation**: Customer creates `/users/{uid}` with `role: 'admin'`. -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on User**: Customer updates `/users/{uid}` adding `isVerified: true` or changing `role: 'admin'`. -> `PERMISSION_DENIED`.
3. **Spoofed Email Unverified**: User with `email: 'v3nedict@gmail.com'` and `email_verified: false` attempts admin write. -> `PERMISSION_DENIED`.
4. **Cross-User Order Creation**: User A creates `/orders/ORD-999` with `userId: 'USER_B'`. -> `PERMISSION_DENIED`.
5. **Order Status Tampering**: Customer updates `/orders/ORD-100` changing `status: 'Delivered'` or `total: 1`. -> `PERMISSION_DENIED`.
6. **PII Blanket Read**: Customer attempts `getDocs(collection(db, 'users'))` or `getDoc(doc(db, 'users', 'OTHER_UID'))`. -> `PERMISSION_DENIED`.
7. **Admin Messages Leak**: Non-admin attempts `getDocs(collection(db, 'messages'))`. -> `PERMISSION_DENIED`.
8. **Product Seller Impersonation**: Customer creates `/laptop/PROD-1` with `sellerId: 'system'` or another user's UID. -> `PERMISSION_DENIED`.
9. **Catalog Hijack & Category Mixing**: Customer updates or deletes a store product owned by `'system'`, or tries writing `category: 'Accessories'` into `/laptop/{id}`. -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Attacker creates `/components/invalid$id_too_long...` (>128 chars or invalid chars). -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: User creates a review or order with backdated `createdAt`. -> `PERMISSION_DENIED`.
12. **Array/String Exhaustion**: User submits a product with >20 `pros` or a 50KB `description`. -> `PERMISSION_DENIED`.
