# Beads Export

*Generated: Tue, 06 Jan 2026 11:04:43 WET*

## Summary

| Metric | Count |
|--------|-------|
| **Total** | 42 |
| Open | 30 |
| In Progress | 0 |
| Blocked | 0 |
| Closed | 12 |

## Quick Actions

Ready-to-run commands for bulk operations:

```bash
# Close open items (30 total, showing first 10)
bd close finance-control-kji finance-control-1hb finance-control-wod finance-control-0iv finance-control-113 finance-control-1dq finance-control-x7e finance-control-23y finance-control-2ki finance-control-81g

# View high-priority items (P0/P1)
bd show finance-control-kji finance-control-1hb finance-control-wod finance-control-0iv finance-control-113 finance-control-1dq finance-control-x7e finance-control-23y finance-control-2ki finance-control-81g finance-control-5iz finance-control-mrm finance-control-dym

```

## Table of Contents

- [🟢 finance-control-kji Build transaction history with swipe gestures and filtering](#finance-control-kji)
- [🟢 finance-control-1hb Create optimized quick transaction entry with bottom sheet](#finance-control-1hb)
- [🟢 finance-control-wod Build budget management screens with progress indicators](#finance-control-wod)
- [🟢 finance-control-0iv Build category management screens with iOS-style UI](#finance-control-0iv)
- [🟢 finance-control-113 Create workspace list and switcher UI components](#finance-control-113)
- [🟢 finance-control-1dq Create permission management for workspace members](#finance-control-1dq)
- [🟢 finance-control-x7e Implement invitation acceptance flow and email notifications](#finance-control-x7e)
- [🟢 finance-control-23y Create WorkspaceInvitation entity with email invite system](#finance-control-23y)
- [🟢 finance-control-2ki Implement budget transfer functionality](#finance-control-2ki)
- [🟢 finance-control-81g Implement account transfer functionality with transaction support](#finance-control-81g)
- [🟢 finance-control-5iz Implement Transaction entity with auto-budget deduction logic](#finance-control-5iz)
- [🟢 finance-control-mrm Create Budget entity with category linking and period support](#finance-control-mrm)
- [🟢 finance-control-dym Create Category entity with workspace scoping and hierarchical support](#finance-control-dym)
- [🟢 finance-control-plq Optimize app performance (lazy loading, caching, pagination)](#finance-control-plq)
- [🟢 finance-control-82q Build dashboard with balance overview and budget summaries](#finance-control-82q)
- [🟢 finance-control-2oo Add optimistic UI updates with rollback on error](#finance-control-2oo)
- [🟢 finance-control-x90 Implement live updates for all workspace resources](#finance-control-x90)
- [🟢 finance-control-06y Integrate Socket.IO client in React Native app](#finance-control-06y)
- [🟢 finance-control-ejw Implement WebSocket gateway with workspace room support](#finance-control-ejw)
- [🟢 finance-control-5wt Implement activity feed showing workspace changes](#finance-control-5wt)
- [🟢 finance-control-p60 Build workspace member management UI with role controls](#finance-control-p60)
- [🟢 finance-control-n5d Create invite members screen with email input](#finance-control-n5d)
- [🟢 finance-control-hxl Implement account and budget transfer screens](#finance-control-hxl)
- [🟢 finance-control-h1t Implement ActivityLog entity for workspace audit trail](#finance-control-h1t)
- [🟢 finance-control-awo Android-specific adjustments and Material Design tweaks](#finance-control-awo)
- [🟢 finance-control-9dd Add iOS-specific polish (haptics, gestures, animations)](#finance-control-9dd)
- [🟢 finance-control-64d Add iOS-style charts for spending visualization](#finance-control-64d)
- [🟢 finance-control-9ai Implement budget analytics with spending trends](#finance-control-9ai)
- [🟢 finance-control-3u0 Implement offline queue with auto-sync on reconnection](#finance-control-3u0)
- [🟢 finance-control-y3r Add online presence indicators for workspace members](#finance-control-y3r)
- [⚫ finance-control-jqv Create JWT authentication and WorkspaceAccess guard](#finance-control-jqv)
- [⚫ finance-control-1d6 Implement WorkspaceMembers entity and permission system](#finance-control-1d6)
- [⚫ finance-control-owb Create Workspace entity with CRUD operations](#finance-control-owb)
- [⚫ finance-control-gr0 Implement User entity and Google OAuth authentication](#finance-control-gr0)
- [⚫ finance-control-38i Configure PostgreSQL database and TypeORM connection](#finance-control-38i)
- [⚫ finance-control-ojb Setup NestJS project with TypeScript and basic configuration](#finance-control-ojb)
- [⚫ finance-control-8fh Build account management screens (list, detail, add/edit)](#finance-control-8fh)
- [⚫ finance-control-t28 Setup React Navigation with iOS-style bottom tabs and stack](#finance-control-t28)
- [⚫ finance-control-dzw Implement Google Sign-In with Firebase/Expo Auth](#finance-control-dzw)
- [⚫ finance-control-j3j Configure NativeWind with iOS-style design system](#finance-control-j3j)
- [⚫ finance-control-kej Setup Expo project with TypeScript and NativeWind](#finance-control-kej)
- [⚫ finance-control-6ij Create BankAccount entity with workspace scoping and CRUD](#finance-control-6ij)

---

## Dependency Graph

```mermaid
graph TD
    classDef open fill:#50FA7B,stroke:#333,color:#000
    classDef inprogress fill:#8BE9FD,stroke:#333,color:#000
    classDef blocked fill:#FF5555,stroke:#333,color:#000
    classDef closed fill:#6272A4,stroke:#333,color:#fff

    finance-control-06y["finance-control-06y<br/>Integrate Socket.IO client in React N..."]
    class finance-control-06y open
    finance-control-0iv["finance-control-0iv<br/>Build category management screens wit..."]
    class finance-control-0iv open
    finance-control-113["finance-control-113<br/>Create workspace list and switcher UI..."]
    class finance-control-113 open
    finance-control-1d6["finance-control-1d6<br/>Implement WorkspaceMembers entity and..."]
    class finance-control-1d6 closed
    finance-control-1dq["finance-control-1dq<br/>Create permission management for work..."]
    class finance-control-1dq open
    finance-control-1hb["finance-control-1hb<br/>Create optimized quick transaction en..."]
    class finance-control-1hb open
    finance-control-23y["finance-control-23y<br/>Create WorkspaceInvitation entity wit..."]
    class finance-control-23y open
    finance-control-2ki["finance-control-2ki<br/>Implement budget transfer functionality"]
    class finance-control-2ki open
    finance-control-2oo["finance-control-2oo<br/>Add optimistic UI updates with rollba..."]
    class finance-control-2oo open
    finance-control-38i["finance-control-38i<br/>Configure PostgreSQL database and Typ..."]
    class finance-control-38i closed
    finance-control-3u0["finance-control-3u0<br/>Implement offline queue with auto-syn..."]
    class finance-control-3u0 open
    finance-control-5iz["finance-control-5iz<br/>Implement Transaction entity with aut..."]
    class finance-control-5iz open
    finance-control-5wt["finance-control-5wt<br/>Implement activity feed showing works..."]
    class finance-control-5wt open
    finance-control-64d["finance-control-64d<br/>Add iOS-style charts for spending vis..."]
    class finance-control-64d open
    finance-control-6ij["finance-control-6ij<br/>Create BankAccount entity with worksp..."]
    class finance-control-6ij closed
    finance-control-81g["finance-control-81g<br/>Implement account transfer functional..."]
    class finance-control-81g open
    finance-control-82q["finance-control-82q<br/>Build dashboard with balance overview..."]
    class finance-control-82q open
    finance-control-8fh["finance-control-8fh<br/>Build account management screens (lis..."]
    class finance-control-8fh closed
    finance-control-9ai["finance-control-9ai<br/>Implement budget analytics with spend..."]
    class finance-control-9ai open
    finance-control-9dd["finance-control-9dd<br/>Add iOS-specific polish (haptics, ges..."]
    class finance-control-9dd open
    finance-control-awo["finance-control-awo<br/>Android-specific adjustments and Mate..."]
    class finance-control-awo open
    finance-control-dym["finance-control-dym<br/>Create Category entity with workspace..."]
    class finance-control-dym open
    finance-control-dzw["finance-control-dzw<br/>Implement Google Sign-In with Firebas..."]
    class finance-control-dzw closed
    finance-control-ejw["finance-control-ejw<br/>Implement WebSocket gateway with work..."]
    class finance-control-ejw open
    finance-control-gr0["finance-control-gr0<br/>Implement User entity and Google OAut..."]
    class finance-control-gr0 closed
    finance-control-h1t["finance-control-h1t<br/>Implement ActivityLog entity for work..."]
    class finance-control-h1t open
    finance-control-hxl["finance-control-hxl<br/>Implement account and budget transfer..."]
    class finance-control-hxl open
    finance-control-j3j["finance-control-j3j<br/>Configure NativeWind with iOS-style d..."]
    class finance-control-j3j closed
    finance-control-jqv["finance-control-jqv<br/>Create JWT authentication and Workspa..."]
    class finance-control-jqv closed
    finance-control-kej["finance-control-kej<br/>Setup Expo project with TypeScript an..."]
    class finance-control-kej closed
    finance-control-kji["finance-control-kji<br/>Build transaction history with swipe ..."]
    class finance-control-kji open
    finance-control-mrm["finance-control-mrm<br/>Create Budget entity with category li..."]
    class finance-control-mrm open
    finance-control-n5d["finance-control-n5d<br/>Create invite members screen with ema..."]
    class finance-control-n5d open
    finance-control-ojb["finance-control-ojb<br/>Setup NestJS project with TypeScript ..."]
    class finance-control-ojb closed
    finance-control-owb["finance-control-owb<br/>Create Workspace entity with CRUD ope..."]
    class finance-control-owb closed
    finance-control-p60["finance-control-p60<br/>Build workspace member management UI ..."]
    class finance-control-p60 open
    finance-control-plq["finance-control-plq<br/>Optimize app performance (lazy loadin..."]
    class finance-control-plq open
    finance-control-t28["finance-control-t28<br/>Setup React Navigation with iOS-style..."]
    class finance-control-t28 closed
    finance-control-wod["finance-control-wod<br/>Build budget management screens with ..."]
    class finance-control-wod open
    finance-control-x7e["finance-control-x7e<br/>Implement invitation acceptance flow ..."]
    class finance-control-x7e open
    finance-control-x90["finance-control-x90<br/>Implement live updates for all worksp..."]
    class finance-control-x90 open
    finance-control-y3r["finance-control-y3r<br/>Add online presence indicators for wo..."]
    class finance-control-y3r open

    finance-control-06y ==> finance-control-t28
    finance-control-0iv ==> finance-control-dym
    finance-control-0iv ==> finance-control-t28
    finance-control-113 ==> finance-control-dzw
    finance-control-113 ==> finance-control-owb
    finance-control-1d6 ==> finance-control-owb
    finance-control-1dq ==> finance-control-1d6
    finance-control-1hb ==> finance-control-5iz
    finance-control-1hb ==> finance-control-t28
    finance-control-23y ==> finance-control-1d6
    finance-control-2ki ==> finance-control-mrm
    finance-control-2oo ==> finance-control-x90
    finance-control-38i ==> finance-control-ojb
    finance-control-3u0 ==> finance-control-2oo
    finance-control-5iz ==> finance-control-mrm
    finance-control-5wt ==> finance-control-h1t
    finance-control-5wt ==> finance-control-t28
    finance-control-64d ==> finance-control-9ai
    finance-control-6ij ==> finance-control-jqv
    finance-control-81g ==> finance-control-6ij
    finance-control-82q ==> finance-control-8fh
    finance-control-82q ==> finance-control-wod
    finance-control-8fh ==> finance-control-6ij
    finance-control-8fh ==> finance-control-t28
    finance-control-9ai ==> finance-control-mrm
    finance-control-9ai ==> finance-control-t28
    finance-control-9dd ==> finance-control-t28
    finance-control-awo ==> finance-control-t28
    finance-control-dym ==> finance-control-jqv
    finance-control-dzw ==> finance-control-j3j
    finance-control-ejw ==> finance-control-5iz
    finance-control-gr0 ==> finance-control-38i
    finance-control-h1t ==> finance-control-5iz
    finance-control-hxl ==> finance-control-2ki
    finance-control-hxl ==> finance-control-81g
    finance-control-hxl ==> finance-control-t28
    finance-control-j3j ==> finance-control-kej
    finance-control-jqv ==> finance-control-1d6
    finance-control-kji ==> finance-control-5iz
    finance-control-kji ==> finance-control-t28
    finance-control-mrm ==> finance-control-6ij
    finance-control-mrm ==> finance-control-dym
    finance-control-n5d ==> finance-control-t28
    finance-control-n5d ==> finance-control-x7e
    finance-control-owb ==> finance-control-gr0
    finance-control-p60 ==> finance-control-1dq
    finance-control-p60 ==> finance-control-t28
    finance-control-plq ==> finance-control-1hb
    finance-control-t28 ==> finance-control-j3j
    finance-control-wod ==> finance-control-mrm
    finance-control-wod ==> finance-control-t28
    finance-control-x7e ==> finance-control-23y
    finance-control-x90 ==> finance-control-06y
    finance-control-x90 ==> finance-control-ejw
    finance-control-y3r ==> finance-control-t28
```

---

## ✨ finance-control-kji Build transaction history with swipe gestures and filtering

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-5iz`
- ⛔ **blocks**: `finance-control-t28`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-kji -s in_progress

# Add a comment
bd comment finance-control-kji 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-kji -p 1

# View full details
bd show finance-control-kji
```

</details>

---

## ✨ finance-control-1hb Create optimized quick transaction entry with bottom sheet

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-t28`
- ⛔ **blocks**: `finance-control-5iz`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-1hb -s in_progress

# Add a comment
bd comment finance-control-1hb 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-1hb -p 1

# View full details
bd show finance-control-1hb
```

</details>

---

## ✨ finance-control-wod Build budget management screens with progress indicators

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 21:50 |

### Dependencies

- ⛔ **blocks**: `finance-control-t28`
- ⛔ **blocks**: `finance-control-mrm`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-wod -s in_progress

# Add a comment
bd comment finance-control-wod 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-wod -p 1

# View full details
bd show finance-control-wod
```

</details>

---

## ✨ finance-control-0iv Build category management screens with iOS-style UI

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 21:50 |

### Dependencies

- ⛔ **blocks**: `finance-control-t28`
- ⛔ **blocks**: `finance-control-dym`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-0iv -s in_progress

# Add a comment
bd comment finance-control-0iv 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-0iv -p 1

# View full details
bd show finance-control-0iv
```

</details>

---

## ✨ finance-control-113 Create workspace list and switcher UI components

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 21:50 |

### Dependencies

- ⛔ **blocks**: `finance-control-dzw`
- ⛔ **blocks**: `finance-control-owb`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-113 -s in_progress

# Add a comment
bd comment finance-control-113 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-113 -p 1

# View full details
bd show finance-control-113
```

</details>

---

## ✨ finance-control-1dq Create permission management for workspace members

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 21:50 |

### Dependencies

- ⛔ **blocks**: `finance-control-1d6`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-1dq -s in_progress

# Add a comment
bd comment finance-control-1dq 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-1dq -p 1

# View full details
bd show finance-control-1dq
```

</details>

---

## ✨ finance-control-x7e Implement invitation acceptance flow and email notifications

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 21:50 |

### Dependencies

- ⛔ **blocks**: `finance-control-23y`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-x7e -s in_progress

# Add a comment
bd comment finance-control-x7e 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-x7e -p 1

# View full details
bd show finance-control-x7e
```

</details>

---

## ✨ finance-control-23y Create WorkspaceInvitation entity with email invite system

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 21:50 |

### Dependencies

- ⛔ **blocks**: `finance-control-1d6`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-23y -s in_progress

# Add a comment
bd comment finance-control-23y 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-23y -p 1

# View full details
bd show finance-control-23y
```

</details>

---

## ✨ finance-control-2ki Implement budget transfer functionality

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 21:50 |

### Dependencies

- ⛔ **blocks**: `finance-control-mrm`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-2ki -s in_progress

# Add a comment
bd comment finance-control-2ki 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-2ki -p 1

# View full details
bd show finance-control-2ki
```

</details>

---

## ✨ finance-control-81g Implement account transfer functionality with transaction support

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 21:50 |

### Dependencies

- ⛔ **blocks**: `finance-control-6ij`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-81g -s in_progress

# Add a comment
bd comment finance-control-81g 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-81g -p 1

# View full details
bd show finance-control-81g
```

</details>

---

## ✨ finance-control-5iz Implement Transaction entity with auto-budget deduction logic

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 21:50 |

### Dependencies

- ⛔ **blocks**: `finance-control-mrm`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-5iz -s in_progress

# Add a comment
bd comment finance-control-5iz 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-5iz -p 1

# View full details
bd show finance-control-5iz
```

</details>

---

## ✨ finance-control-mrm Create Budget entity with category linking and period support

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 21:50 |

### Dependencies

- ⛔ **blocks**: `finance-control-dym`
- ⛔ **blocks**: `finance-control-6ij`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-mrm -s in_progress

# Add a comment
bd comment finance-control-mrm 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-mrm -p 1

# View full details
bd show finance-control-mrm
```

</details>

---

## ✨ finance-control-dym Create Category entity with workspace scoping and hierarchical support

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 21:50 |

### Dependencies

- ⛔ **blocks**: `finance-control-jqv`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-dym -s in_progress

# Add a comment
bd comment finance-control-dym 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-dym -p 1

# View full details
bd show finance-control-dym
```

</details>

---

## 📋 finance-control-plq Optimize app performance (lazy loading, caching, pagination)

| Property | Value |
|----------|-------|
| **Type** | 📋 task |
| **Priority** | 🔹 Medium (P2) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-1hb`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-plq -s in_progress

# Add a comment
bd comment finance-control-plq 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-plq -p 1

# View full details
bd show finance-control-plq
```

</details>

---

## ✨ finance-control-82q Build dashboard with balance overview and budget summaries

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔹 Medium (P2) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-wod`
- ⛔ **blocks**: `finance-control-8fh`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-82q -s in_progress

# Add a comment
bd comment finance-control-82q 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-82q -p 1

# View full details
bd show finance-control-82q
```

</details>

---

## ✨ finance-control-2oo Add optimistic UI updates with rollback on error

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔹 Medium (P2) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-x90`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-2oo -s in_progress

# Add a comment
bd comment finance-control-2oo 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-2oo -p 1

# View full details
bd show finance-control-2oo
```

</details>

---

## ✨ finance-control-x90 Implement live updates for all workspace resources

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔹 Medium (P2) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-ejw`
- ⛔ **blocks**: `finance-control-06y`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-x90 -s in_progress

# Add a comment
bd comment finance-control-x90 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-x90 -p 1

# View full details
bd show finance-control-x90
```

</details>

---

## ✨ finance-control-06y Integrate Socket.IO client in React Native app

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔹 Medium (P2) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-t28`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-06y -s in_progress

# Add a comment
bd comment finance-control-06y 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-06y -p 1

# View full details
bd show finance-control-06y
```

</details>

---

## ✨ finance-control-ejw Implement WebSocket gateway with workspace room support

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔹 Medium (P2) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-5iz`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-ejw -s in_progress

# Add a comment
bd comment finance-control-ejw 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-ejw -p 1

# View full details
bd show finance-control-ejw
```

</details>

---

## ✨ finance-control-5wt Implement activity feed showing workspace changes

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔹 Medium (P2) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-h1t`
- ⛔ **blocks**: `finance-control-t28`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-5wt -s in_progress

# Add a comment
bd comment finance-control-5wt 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-5wt -p 1

# View full details
bd show finance-control-5wt
```

</details>

---

## ✨ finance-control-p60 Build workspace member management UI with role controls

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔹 Medium (P2) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-1dq`
- ⛔ **blocks**: `finance-control-t28`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-p60 -s in_progress

# Add a comment
bd comment finance-control-p60 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-p60 -p 1

# View full details
bd show finance-control-p60
```

</details>

---

## ✨ finance-control-n5d Create invite members screen with email input

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔹 Medium (P2) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-x7e`
- ⛔ **blocks**: `finance-control-t28`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-n5d -s in_progress

# Add a comment
bd comment finance-control-n5d 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-n5d -p 1

# View full details
bd show finance-control-n5d
```

</details>

---

## ✨ finance-control-hxl Implement account and budget transfer screens

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔹 Medium (P2) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-81g`
- ⛔ **blocks**: `finance-control-2ki`
- ⛔ **blocks**: `finance-control-t28`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-hxl -s in_progress

# Add a comment
bd comment finance-control-hxl 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-hxl -p 1

# View full details
bd show finance-control-hxl
```

</details>

---

## ✨ finance-control-h1t Implement ActivityLog entity for workspace audit trail

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔹 Medium (P2) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 21:50 |

### Dependencies

- ⛔ **blocks**: `finance-control-5iz`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-h1t -s in_progress

# Add a comment
bd comment finance-control-h1t 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-h1t -p 1

# View full details
bd show finance-control-h1t
```

</details>

---

## 📋 finance-control-awo Android-specific adjustments and Material Design tweaks

| Property | Value |
|----------|-------|
| **Type** | 📋 task |
| **Priority** | ☕ Low (P3) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-t28`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-awo -s in_progress

# Add a comment
bd comment finance-control-awo 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-awo -p 1

# View full details
bd show finance-control-awo
```

</details>

---

## 📋 finance-control-9dd Add iOS-specific polish (haptics, gestures, animations)

| Property | Value |
|----------|-------|
| **Type** | 📋 task |
| **Priority** | ☕ Low (P3) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-t28`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-9dd -s in_progress

# Add a comment
bd comment finance-control-9dd 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-9dd -p 1

# View full details
bd show finance-control-9dd
```

</details>

---

## ✨ finance-control-64d Add iOS-style charts for spending visualization

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ☕ Low (P3) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-9ai`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-64d -s in_progress

# Add a comment
bd comment finance-control-64d 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-64d -p 1

# View full details
bd show finance-control-64d
```

</details>

---

## ✨ finance-control-9ai Implement budget analytics with spending trends

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ☕ Low (P3) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-mrm`
- ⛔ **blocks**: `finance-control-t28`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-9ai -s in_progress

# Add a comment
bd comment finance-control-9ai 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-9ai -p 1

# View full details
bd show finance-control-9ai
```

</details>

---

## ✨ finance-control-3u0 Implement offline queue with auto-sync on reconnection

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ☕ Low (P3) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-2oo`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-3u0 -s in_progress

# Add a comment
bd comment finance-control-3u0 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-3u0 -p 1

# View full details
bd show finance-control-3u0
```

</details>

---

## ✨ finance-control-y3r Add online presence indicators for workspace members

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ☕ Low (P3) |
| **Status** | 🟢 open |
| **Created** | 2025-12-30 21:51 |
| **Updated** | 2025-12-30 21:51 |

### Dependencies

- ⛔ **blocks**: `finance-control-t28`

<details>
<summary>📋 Commands</summary>

```bash
# Start working on this issue
bd update finance-control-y3r -s in_progress

# Add a comment
bd comment finance-control-y3r 'Your comment here'

# Change priority (0=Critical, 1=High, 2=Medium, 3=Low)
bd update finance-control-y3r -p 1

# View full details
bd show finance-control-y3r
```

</details>

---

## ✨ finance-control-jqv Create JWT authentication and WorkspaceAccess guard

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔥 Critical (P0) |
| **Status** | ⚫ closed |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2026-01-01 10:18 |
| **Closed** | 2026-01-01 10:18 |

### Dependencies

- ⛔ **blocks**: `finance-control-1d6`

---

## ✨ finance-control-1d6 Implement WorkspaceMembers entity and permission system

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔥 Critical (P0) |
| **Status** | ⚫ closed |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2026-01-01 10:17 |
| **Closed** | 2026-01-01 10:17 |

### Dependencies

- ⛔ **blocks**: `finance-control-owb`

---

## ✨ finance-control-owb Create Workspace entity with CRUD operations

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔥 Critical (P0) |
| **Status** | ⚫ closed |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2026-01-01 10:13 |
| **Closed** | 2026-01-01 10:13 |

### Dependencies

- ⛔ **blocks**: `finance-control-gr0`

---

## ✨ finance-control-gr0 Implement User entity and Google OAuth authentication

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | 🔥 Critical (P0) |
| **Status** | ⚫ closed |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-31 14:58 |
| **Closed** | 2025-12-31 14:58 |

### Dependencies

- ⛔ **blocks**: `finance-control-38i`

---

## 📋 finance-control-38i Configure PostgreSQL database and TypeORM connection

| Property | Value |
|----------|-------|
| **Type** | 📋 task |
| **Priority** | 🔥 Critical (P0) |
| **Status** | ⚫ closed |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 22:07 |
| **Closed** | 2025-12-30 22:07 |

### Dependencies

- ⛔ **blocks**: `finance-control-ojb`

---

## 📋 finance-control-ojb Setup NestJS project with TypeScript and basic configuration

| Property | Value |
|----------|-------|
| **Type** | 📋 task |
| **Priority** | 🔥 Critical (P0) |
| **Status** | ⚫ closed |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 22:00 |
| **Closed** | 2025-12-30 22:00 |

---

## ✨ finance-control-8fh Build account management screens (list, detail, add/edit)

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | ⚫ closed |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2026-01-04 20:48 |
| **Closed** | 2026-01-04 20:48 |

### Dependencies

- ⛔ **blocks**: `finance-control-t28`
- ⛔ **blocks**: `finance-control-6ij`

---

## 📋 finance-control-t28 Setup React Navigation with iOS-style bottom tabs and stack

| Property | Value |
|----------|-------|
| **Type** | 📋 task |
| **Priority** | ⚡ High (P1) |
| **Status** | ⚫ closed |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-31 14:39 |
| **Closed** | 2025-12-31 14:39 |

### Dependencies

- ⛔ **blocks**: `finance-control-j3j`

---

## ✨ finance-control-dzw Implement Google Sign-In with Firebase/Expo Auth

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | ⚫ closed |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2026-01-01 10:23 |
| **Closed** | 2026-01-01 10:23 |

### Dependencies

- ⛔ **blocks**: `finance-control-j3j`

---

## 📋 finance-control-j3j Configure NativeWind with iOS-style design system

| Property | Value |
|----------|-------|
| **Type** | 📋 task |
| **Priority** | ⚡ High (P1) |
| **Status** | ⚫ closed |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 22:07 |
| **Closed** | 2025-12-30 22:07 |

### Dependencies

- ⛔ **blocks**: `finance-control-kej`

---

## 📋 finance-control-kej Setup Expo project with TypeScript and NativeWind

| Property | Value |
|----------|-------|
| **Type** | 📋 task |
| **Priority** | ⚡ High (P1) |
| **Status** | ⚫ closed |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2025-12-30 22:00 |
| **Closed** | 2025-12-30 22:00 |

---

## ✨ finance-control-6ij Create BankAccount entity with workspace scoping and CRUD

| Property | Value |
|----------|-------|
| **Type** | ✨ feature |
| **Priority** | ⚡ High (P1) |
| **Status** | ⚫ closed |
| **Created** | 2025-12-30 21:50 |
| **Updated** | 2026-01-01 10:20 |
| **Closed** | 2026-01-01 10:20 |

### Dependencies

- ⛔ **blocks**: `finance-control-jqv`

---

