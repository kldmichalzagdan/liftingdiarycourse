# UI Coding Standards

This document outlines the UI coding standards for the Lifting Diary Course project. All developers must adhere to these guidelines to ensure consistency and maintainability.

## Component Library

### shadcn/ui Components

**MANDATORY**: This project uses **shadcn/ui** exclusively for all UI components.

- ✅ **ONLY use shadcn/ui components** for all UI elements
- ❌ **ABSOLUTELY NO custom components** should be created
- ❌ **DO NOT build custom buttons, inputs, dialogs, cards, or any other UI elements**

### Installing shadcn/ui Components

When you need a new UI component, install it from shadcn/ui:

```bash
npx shadcn@latest add [component-name]
```

Example:
```bash
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add dialog
```

### Available shadcn/ui Components

Refer to the [shadcn/ui documentation](https://ui.shadcn.com/docs/components) for the full list of available components, including:

- Accordion
- Alert
- Avatar
- Badge
- Button
- Card
- Checkbox
- Dialog
- Dropdown Menu
- Form
- Input
- Label
- Select
- Table
- Tabs
- Toast
- And many more...

### Component Usage

```typescript
// ✅ CORRECT - Using shadcn/ui components
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function Page() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Example</CardTitle>
      </CardHeader>
      <CardContent>
        <Input placeholder="Enter text" />
        <Button>Submit</Button>
      </CardContent>
    </Card>
  );
}
```

```typescript
// ❌ INCORRECT - Creating custom components
// NEVER DO THIS
export function CustomButton({ children }: { children: React.ReactNode }) {
  return <button className="...">{children}</button>;
}
```

## Date Formatting

### Library

**MANDATORY**: Use **date-fns** for all date formatting operations.

```bash
npm install date-fns
```

### Date Format Standard

All dates displayed in the UI must follow this format:

**Format**: `do MMM yyyy`

**Examples**:
- `1st Sep 2025`
- `2nd Aug 2025`
- `3rd Jan 2026`
- `4th Jun 2024`

### Implementation

```typescript
import { format } from "date-fns";

// ✅ CORRECT - Standard date format
const formattedDate = format(new Date(), "do MMM yyyy");
// Output: "1st Sep 2025"
```

```typescript
// ❌ INCORRECT - Non-standard formats
const wrongFormat1 = format(new Date(), "MM/dd/yyyy"); // Don't use
const wrongFormat2 = format(new Date(), "yyyy-MM-dd"); // Don't use
const wrongFormat3 = new Date().toLocaleDateString(); // Don't use
```

### Common date-fns Operations

```typescript
import { format, parseISO, addDays, subDays, isAfter, isBefore } from "date-fns";

// Format a date
const display = format(new Date(), "do MMM yyyy");

// Parse ISO string from database
const date = parseISO("2025-09-01");
const formatted = format(date, "do MMM yyyy"); // "1st Sep 2025"

// Date arithmetic
const tomorrow = format(addDays(new Date(), 1), "do MMM yyyy");
const yesterday = format(subDays(new Date(), 1), "do MMM yyyy");

// Date comparisons
const isLater = isAfter(new Date(), parseISO("2024-01-01"));
const isEarlier = isBefore(new Date(), parseISO("2026-01-01"));
```

## Enforcement

These standards are **non-negotiable**:

1. **Code reviews** will reject any custom UI components
2. **All dates** must use the specified format (`do MMM yyyy`)
3. **Any exceptions** must be documented and approved by the project lead

## Resources

- [shadcn/ui Documentation](https://ui.shadcn.com)
- [date-fns Documentation](https://date-fns.org)
- [Next.js App Router](https://nextjs.org/docs/app)
