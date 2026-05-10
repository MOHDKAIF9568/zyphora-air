# Security Specification: Zyphora Air

## 1. Data Invariants
- A Booking must have a valid `customerId` matching the authenticated user.
- A Booking cannot have its `status` changed to 'completed' except by an assigned technician or admin.
- Reviews can only be created by signed-in users.
- Technicians can only update their own status and profile.
- Services are read-only for public, write-only for admins.

## 2. The Dirty Dozen Payloads
1. **Identity Spoofing**: Attempt to create a booking with `customerId` of another user.
2. **Shadow Field**: Adding `isVerified: true` to a user review.
3. **Price Manipulation**: Creating a booking with `totalAmount: 1`.
4. **ID Poisoning**: Using a 1MB string as a booking ID.
5. **State Shortcut**: Updating a booking from `pending` directly to `completed` without `assigned`.
6. **Unauthorized Delete**: Trying to delete a service as a regular user.
7. **PII Leak**: Reading all bookings without a `where` clause filter.
8. **Orphaned Write**: Creating a booking for a non-existent `serviceId`.
9. **Timestamp Cheat**: Providing a future `createdAt` from the client.
10. **Admin Escalation**: Setting `role: 'admin'` on a technician profile.
11. **Negative Price**: Creating a service with `price: -100`.
12. **Junk ID**: Injecting `../..` in a document path.

## 3. Red Team Audit
- [PASSED] Identity check on Booking create.
- [PASSED] `affectedKeys().hasOnly()` gates for status updates.
- [PASSED] Size limits on all string inputs.
- [PASSED] Default deny catch-all.
