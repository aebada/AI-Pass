# AI-Pass Studio: Guardrails, Rules and Permissions

Owner: Prof. Dr. Ahmed Ebada (HOPN UG) · Version: 1.0 · Date: 13 Dec 2026

Product surface: `/docs/trust-and-governance/` and the main Chatbox at `/workspace/chat/`.

## Principle

Every AI action passes through three layers, in order:

1. **Permission** — role + resource check  
2. **Rules** — deterministic, versioned tenant/workflow rules  
3. **Autonomy** — confirmation gate / autonomy ladder  

Allow, review, and block each write an audit event. Nothing is silently passed.

## Website claims

Allowed once built and tested:

- Every action passes permission and rule checks before it runs  
- Approval for payments and sends by default  
- Every decision is logged with its rule version  
- Kill switch on every agent  

Not allowed until certified: any certification or standard badge.

See the full role table, rule families, autonomy ladder, Studio checklist, and QA tests in the product docs page.
