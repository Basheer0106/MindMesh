# MindMesh Design Brief

## Tone & Aesthetic
Professional minimalism with warm undertones. Premium EdTech aesthetic (Linear × Notion) conveying trust, intellectual rigor, and accessibility. Clean typography, intentional negative space, role-based visual hierarchy.

## Differentiation
Split dashboard separating teacher (upload/analytics) and student (chat/forum) views with distinct color signaling. Conversation UI mirrors ChatGPT with alternating message bubbles. Explicit "RAG sourced" attribution badges reinforce constraint-based answers.

## Color Palette

| Token | Light | Dark | Purpose |
|-------|-------|------|---------|
| Primary | `0.52 0.15 258` | `0.68 0.12 258` | CTA, teacher interface, role signaling |
| Secondary | `0.70 0.11 170` | `0.55 0.10 170` | Learner-supportive, student context |
| Accent | `0.60 0.14 155` | `0.72 0.11 155` | Highlights, active states, emphasis |
| Destructive | `0.58 0.19 25` | `0.63 0.17 25` | Delete, remove, caution actions |
| Muted | `0.92 0.001 0` | `0.25 0.001 0` | Disabled, low-emphasis content |
| Chart 1–5 | Blue/teal/purple/amber/green | Adjusted for contrast | Analytics visualization |

## Typography
- **Display**: General Sans (geometric, modern, professional)
- **Body**: DM Sans (friendly, excellent readability at small sizes)
- **Mono**: Geist Mono (clean code/data rendering)

## Structural Zones
- **Header**: `bg-card border-b-border` with role selector, search, user menu
- **Sidebar**: `bg-sidebar` with course/topic navigation, distinct visual separation
- **Content**: `bg-background` with alternating `bg-muted/40` sections for rhythm
- **Chat input**: Elevated focus zone with `shadow-elevated` and `ring-primary`
- **Message bubbles**: User messages `bg-primary/10 text-primary`, AI messages `bg-muted/60`

## Shape Language
- Base radius: `0.625rem` (medium, friendly but professional)
- Inputs/buttons: `rounded-md` (consistent, recognizable)
- Cards: `rounded-lg` (slightly more rounded for hierarchy)
- Message bubbles: `rounded-[0.875rem]` (softer, conversational)

## Spacing & Rhythm
- Header/sidebar: dense, 1rem padding
- Content cards: 1.5rem padding with 1rem gaps
- Message bubbles: 0.875rem padding (compact but readable)
- Vertical rhythm: 1rem between sections, 0.5rem between list items

## Component Patterns
- **Message thread**: alternating user/AI bubbles with timestamp, loading spinner on AI thinking
- **Upload zone**: drag-drop, file icon, progress bar with green success indicator
- **Doubt feed**: anonymous card with content, upvote button (active state: `text-accent`), teacher reply section
- **Role tabs**: tab indicator with `bg-primary/15`, active underline `bg-primary`

## Motion
- **Fade in**: 0.3s ease-out (content entry)
- **Slide up**: 0.3s ease-out (message arrival, modal entrance)
- **Default transition**: 0.3s cubic-bezier(0.4, 0, 0.2, 1) on all interactive elements

## Constraints
- No full-page gradients, no neon/glow shadows
- Icons from Radix UI / Lucide (consistent, professional)
- Chat bubbles never exceed 70% content width
- Load states: spinner with `animate-spin` or progress bar with `bg-accent`

## Signature Detail
RAG sourced attribution badges (`rag-badge` utility) appear inline with AI responses, reinforcing the system constraint. Subtle but unmissable: `text-accent bg-accent/10`, icon + label "From syllabus" or "From transcript".
