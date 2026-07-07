# GrindFuel Knowledge Base

## Obiettivo

Knowledge base persistente per il progetto GrindFuel — app desktop cross-platform per tracking nutrizionale AI-driven.

## Perimetro

- Architettura e decisioni tecniche (stack, pattern, trade-off)
- Dominio nutrizionale (formule, conversioni, regole calcolo macro)
- Integrazioni (Gemini API, Google OAuth, PostgreSQL)
- Operativo (lessons learned, procedure, resolution log)

## Cosa NON è

- Non è documentazione utente (quella va in README/docs)
- Non è un issue tracker (quello è GitHub Issues)
- Non è un log di sessione (quello va in docs/tasks/)

## Pattern

LLM Wiki (Karpathy): file atomici, frontmatter strutturato, grafo navigabile via `related:` + `[[wikilink]]`.
