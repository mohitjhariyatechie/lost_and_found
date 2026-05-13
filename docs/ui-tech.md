# KhojAI UI Tech Spec

This file defines the UI implementation rules for the future React application.

## UI Direction

The product should feel trustworthy, structured, and campus-operational rather than flashy. The UI must make reporting fast for students and review efficient for admins.

## Locked UI Stack

- Tailwind CSS for styling
- no external component library in v1
- internal reusable components built in `components/`
- React Hook Form + Zod for all user-input forms

## Design Tokens

### Colors

| Token | Value | Usage |
| --- | --- | --- |
| `primary` | `#0f766e` | primary actions, active states |
| `primaryDark` | `#115e59` | hover and pressed states |
| `accent` | `#f59e0b` | attention markers |
| `success` | `#16a34a` | claimed and successful actions |
| `danger` | `#dc2626` | destructive actions, rejection |
| `warning` | `#d97706` | under review status |
| `text` | `#0f172a` | body text |
| `muted` | `#475569` | secondary text |
| `border` | `#dbe2ea` | dividers and inputs |
| `surface` | `#ffffff` | cards and panels |
| `background` | `#f8fafc` | page background |

### Typography

- headings: `Manrope`
- body: `Source Sans 3`

### Radius and Spacing

- card radius: `16px`
- input radius: `12px`
- button radius: `12px`
- spacing scale: `4px` base

## Primary Routes

- `/login`
- `/register`
- `/dashboard`
- `/items`
- `/items/new`
- `/items/:itemId`
- `/claims`
- `/notifications`
- `/admin`
- `/admin/items`
- `/admin/claims`

## Required Screens

### User Screens

- login
- registration
- dashboard with quick actions
- item list with filters
- create lost/found report form
- item detail with match panel
- claim history
- notifications

### Admin Screens

- dashboard metrics
- claim queue
- item oversight table
- claim detail review panel
- handover confirmation action

## Required Components

- app shell
- top navigation
- filter bar
- search input
- status badge
- item card
- data table
- pagination controls
- modal or side panel
- file upload field with preview
- notification list
- dashboard stat card
- empty state
- error state

## Form Rules

- all forms show inline validation messages
- required fields are marked before submit
- file uploads show preview and file name
- lost item form allows missing image
- found item form blocks submit without image and deposit location
- claim form requires `identifyingDescription` and `lossContext`

## Status Presentation

| Status | Color |
| --- | --- |
| `open` | primary |
| `under_review` | warning |
| `claimed` | success |
| `pending` | warning |
| `approved` | success |
| `rejected` | danger |

## Responsive Rules

- mobile first layout
- item lists render as cards on small screens
- admin tables may switch to stacked rows below `768px`
- primary actions remain visible without horizontal scrolling
- forms use one column on mobile and two columns on desktop where appropriate

## Accessibility Rules

- color contrast must meet WCAG AA
- every form input must have a visible label
- keyboard focus must be visible on all interactive elements
- modals and panels must trap focus
- status must not rely on color alone; always pair with text
- images require alt text derived from item name and category

## Loading and Empty States

- list pages must have loading skeletons
- empty states must include a next action
- failed requests must show retry controls
- admin queue empty state must clearly say there are no pending claims
