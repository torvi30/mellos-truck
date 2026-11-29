# ADR 003: Security Rules and RBAC overhead

## Date: 2026-10-24
## Status: Accepted

## Context
Because we rejected a backend, the Firebase JWT token will not contain role information. Therefore, Firestore Security Rules must dynamically determine permissions.

## Decision
We will enforce RBAC directly inside `firestore.rules` by executing a `get()` request to the `/users/{uid}` document to verify the user's `role` and `companyId` during every transaction.

## Consequences
- **Cost Overhead:** Every successful data request incurs **+1 Read Operation** on Firestore. Under the free tier, this is negligible. At enterprise scale, this is calculated, acceptable technical debt.