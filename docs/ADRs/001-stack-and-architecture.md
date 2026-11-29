# ADR 001: Frontend Framework and State Management

## Date: 2026-10-24
## Status: Accepted

## Context
We need a lightweight, fast, and easily deployable foundation for future SaaS products. We must decide on the rendering strategy and the server-state management tool.

## Decision
We will use **React + Vite** as a Single Page Application (SPA), paired with **TanStack Query** and **Tailwind CSS**.

## Rationale
Since this is a B2B SaaS with closed registration, SEO is irrelevant for the application itself. An SPA compiled into static assets can be hosted for free. TanStack Query elegantly handles Firestore server state, caching, and retries, eliminating the need for complex global state managers.