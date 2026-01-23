# UI Coding Standards

This document outlines the UI coding standards for the Lifting Diary application. All contributors must adhere to these guidelines.

## Component Library

### shadcn/ui Components Only

**ONLY shadcn/ui components are permitted in this project.**

- ✅ Use shadcn/ui components for all UI elements
- ❌ **ABSOLUTELY NO custom components** should be created
- ❌ Do not create wrapper components around shadcn/ui
- ❌ Do not build UI elements from scratch

### Installing shadcn/ui Components

When you need a new UI component, install it using the shadcn/ui CLI:

```bash
npx shadcn@latest add <component-name>
```

For example:

```bash
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add input
npx shadcn@latest add dialog
```

### Available Components

Refer to the [shadcn/ui documentation](https://ui.shadcn.com/docs/components) for the full list of available components. Common components include:

- Button
- Card
- Dialog
- Input
- Label
- Select
- Table
- Tabs
- Toast
- Form
- Calendar
- Date Picker

## Date Formatting

### Library: date-fns

All date formatting must be done using **date-fns**.

### Required Date Format

Dates must be formatted with ordinal day suffixes, abbreviated month, and full year:

```
1st Sep 2025
2nd Aug 2025
3rd Jan 2026
4th Jun 2024
```

### Implementation

Use the following date-fns format string:

```typescript
import { format } from 'date-fns';

// Format: "do MMM yyyy"
const formattedDate = format(new Date(), 'do MMM yyyy');
// Output: "23rd Jan 2026"
```

### Examples

```typescript
import { format } from 'date-fns';

// Example dates
format(new Date(2025, 8, 1), 'do MMM yyyy');  // "1st Sep 2025"
format(new Date(2025, 7, 2), 'do MMM yyyy');  // "2nd Aug 2025"
format(new Date(2026, 0, 3), 'do MMM yyyy');  // "3rd Jan 2026"
format(new Date(2024, 5, 4), 'do MMM yyyy');  // "4th Jun 2024"
```

### Installing date-fns

If not already installed:

```bash
npm install date-fns
```

## Summary

| Requirement | Standard |
|-------------|----------|
| UI Components | shadcn/ui only |
| Custom Components | **NOT ALLOWED** |
| Date Library | date-fns |
| Date Format | `do MMM yyyy` (e.g., "1st Sep 2025") |
