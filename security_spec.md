# Security Design Specification (TDD)

## 1. Data Invariants
1. **Public Storefront Readability**: Products and categories are publicly readable by any guest visitor.
2. **Admin-only Product Writing**: Only verified administrators can create, edit, or delete products and categories.
3. **Public Order Submission (COD)**: Guest visitors can submit orders (`create` rights on `/orders/{orderId}`).
4. **Order PII Isolation**: Only signed-in admin accounts (`admins/{uid}` or bootstapped email `tadjeldinez2@gmail.com`) can read, list, update, or cancel submitted orders. Guests cannot query or download order histories.
5. **Shipping Rates**: Shipping rates are managed by admins, but readable by anyone (so checkout forms can calculate shipping costs).

## 2. The "Dirty Dozen" Threat Payloads
To assure absolute system security, the rules will prevent:
1. **Product Hijacking**: Authenticated standard users trying to create or edit products with random values.
2. **Category Spoofing**: Standard users writing categories.
3. **Price Overwrite**: Guests attempting to inject massive pricing anomalies or negative values.
4. **Order Scraping**: Casual users attempting to list all orders or read another customer's order.
5. **Admin RBAC Escapes**: Users adding themselves to the `/admins` collection.
6. **Immutable Key Violations**: Authenticated admins editing `createdAt` fields on orders.
7. **Junk ID Attacks**: Users submitting order documents with 1MB keys or character patterns containing wildcards.
8. **Negative Quantities**: Ordering -5 headphones.
9. **Shipping Cost Bypasses**: Submitting orders with negative or missing shipping prices.
10. **Shadow Field injection**: Injecting unrecognized properties in product documents.
11. **Status Shortcircuiting**: Bypassing new orders straight to 'Delivered' state from a client side write.
12. **Unverified Admin Actions**: An email-unverified user claiming to be the admin and editing items.

## 3. Fortress Security Rules Architecture
We declare a comprehensive `firestore.rules` containing strong schema checkers inside helper functions:
- `isSignedIn()`
- `isAdmin()`
- `isValidProduct()`
- `isValidCategory()`
- `isValidOrder()`
- `isValidShippingPrice()`
