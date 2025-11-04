# Smart Manager

A modern, feature-rich data management solution built with Next.js, Redux Toolkit, and Material UI.

## Features

### Core Functionality

#### 1. Table View
- **Default Columns**: Name, Email, Age, Role
- **Column Sorting**: Click column headers to toggle between ascending/descending order
- **Column Reordering**: Drag and drop column headers to reorder columns
- **Global Search**: Search across all fields in real-time
- **Pagination**: Client-side pagination with 10 rows per page
- **Inline Editing**: Double-click any cell to edit values inline
- **Row Actions**: Edit or delete individual rows with confirmation dialogs

#### 2. Dynamic Column Management
- **Manage Columns Modal**:
  - Show/hide existing columns with checkboxes
  - Add new custom fields (e.g., Department, Location)
  - Changes reflect immediately in the table
- **Persistence**: Column visibility settings are saved to localStorage

#### 3. Import & Export
- **Import CSV**:
  - Upload CSV files with automatic parsing
  - Validates file format and shows clear error messages
  - Automatically creates new columns from CSV headers
  - Supports numeric and text data types
- **Export CSV**:
  - Export current table view to CSV format
  - Only includes visible columns
  - Handles special characters and quotation marks properly

#### 4. Theme Support
- **Light/Dark Mode**: Toggle between light and dark themes
- **Automatic Persistence**: Theme preference saved to localStorage
- **MUI Theming**: Full Material UI theme integration across all components

## Tech Stack

- **Next.js 13** - React framework with App Router
- **Redux Toolkit** - State management
- **Material UI** - Component library with theming support
- **PapaParse** - CSV parsing
- **@dnd-kit** - Drag and drop functionality for column reordering
- **TypeScript** - Type safety

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

### Directory Overview

```
smart-manager/
├── app/                        # Next.js 13 App Router
│   ├── layout.tsx             # Root layout with metadata and providers
│   ├── page.tsx               # Main entry point (renders LandingPage)
│   └── globals.css            # Global styles and Tailwind CSS
│
├── components/                 # React components
│   ├── LandingPage.tsx        # Marketing landing page with features showcase
│   ├── DataTable.tsx          # Main data table with all interactive features
│   ├── ManageColumnsModal.tsx # Modal for column visibility and creation
│   ├── ImportCSVModal.tsx     # CSV file upload and parsing modal
│   ├── EditRowModal.tsx       # Modal for editing complete rows
│   ├── DeleteConfirmDialog.tsx # Confirmation dialog for row deletion
│   ├── ThemeProvider.tsx      # MUI theme configuration wrapper
│   ├── StoreProvider.tsx      # Redux store provider wrapper
│   └── ui/                    # shadcn/ui components (pre-built)
│       ├── accordion.tsx
│       ├── alert-dialog.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── input.tsx
│       └── ... (40+ UI components)
│
├── lib/                        # Business logic and utilities
│   ├── store.ts               # Redux store configuration
│   ├── hooks.ts               # Typed Redux hooks (useAppDispatch, useAppSelector)
│   ├── utils.ts               # Utility functions (cn for classnames)
│   ├── csvUtils.ts            # CSV export functionality
│   └── features/              # Redux slices
│       └── tableSlice.ts      # Table state management (rows, columns, sorting, etc.)
│
├── hooks/                      # Custom React hooks
│   └── use-toast.ts           # Toast notification hook (from shadcn/ui)
│
├── next.config.js             # Next.js configuration (static export enabled)
├── tailwind.config.ts         # Tailwind CSS configuration
├── tsconfig.json              # TypeScript configuration
├── package.json               # Project dependencies and scripts
└── components.json            # shadcn/ui configuration
```

---

## Architecture Deep Dive

### 1. State Management (Redux Toolkit)

**File: `lib/store.ts`**
- Configures the Redux store with the table reducer
- Exports types for TypeScript integration

**File: `lib/features/tableSlice.ts`**
- Central state management for all table operations
- State includes:
  - `rows`: Array of data rows
  - `columns`: Column configuration (visibility, order)
  - `searchQuery`: Current search filter
  - `sortField` & `sortDirection`: Sorting state
  - `page` & `rowsPerPage`: Pagination state
  - `pendingEdits`: Map of unsaved cell edits
  - `theme`: Light/dark mode preference

**Key Actions:**
- `setRows`: Replace all table data (used for CSV import)
- `updateRow`: Update a single row field
- `setPendingEdit`: Stage an edit without committing
- `commitAllEdits`: Save all pending edits
- `cancelAllEdits`: Discard all pending edits
- `deleteRow`: Remove a row from the table
- `toggleColumnVisibility`: Show/hide columns
- `addColumn`: Create new columns dynamically
- `reorderColumns`: Change column order via drag-and-drop
- `toggleTheme`: Switch between light/dark mode
- `setSearchQuery`, `setSort`, `setPage`: Update filters

**File: `lib/hooks.ts`**
- Typed versions of `useDispatch` and `useSelector`
- Ensures type safety throughout the application

---

### 2. Component Architecture

#### Core Components

**`components/LandingPage.tsx`**
- Marketing page shown on initial load
- Features showcase with animated cards
- "Get Started" button reveals the DataTable
- Fully responsive with mobile-first design

**`components/DataTable.tsx`**
- Most complex component (~300 lines)
- Features:
  - Drag-and-drop column reordering using @dnd-kit
  - Inline cell editing with validation
  - Real-time search and sorting
  - Pagination controls
  - Pending edits tracking with visual indicators
  - Theme toggle button
  - Action buttons (Import, Export, Manage Columns)

**`components/ManageColumnsModal.tsx`**
- Two sections:
  1. Show/hide existing columns (checkboxes)
  2. Add new columns (field name + display name)
- Changes persist to localStorage via Redux actions

**`components/ImportCSVModal.tsx`**
- File upload interface
- Uses PapaParse for CSV parsing
- Validates file structure
- Automatically creates columns from headers
- Shows loading states and error messages

**`components/EditRowModal.tsx`**
- Modal form for editing all fields in a row
- Real-time validation (email format, age range, required fields)
- Disabled save button when validation errors exist

**`components/DeleteConfirmDialog.tsx`**
- Simple confirmation dialog
- Shows row name for clarity
- Prevents accidental deletions

#### Provider Components

**`components/StoreProvider.tsx`**
- Wraps app with Redux Provider
- Nests ThemeProvider inside

**`components/ThemeProvider.tsx`**
- Creates MUI theme based on Redux state
- Initializes theme from localStorage on mount
- Uses `useMemo` to avoid unnecessary re-renders

---

### 3. Data Flow

#### Component Hierarchy
```
App (layout.tsx)
└── StoreProvider
    └── ThemeProvider
        └── LandingPage (page.tsx)
            └── DataTable (when showApp is true)
                ├── ManageColumnsModal
                ├── ImportCSVModal
                ├── EditRowModal
                └── DeleteConfirmDialog
```

#### State Updates Flow
1. User interaction (click, type, drag)
2. Component dispatches Redux action
3. Redux reducer updates state
4. React re-renders affected components
5. Changes persist to localStorage (for columns/theme)

#### Example: Editing a Cell
1. User double-clicks cell → `handleCellDoubleClick`
2. Local state tracks editing cell (`editingCells`)
3. User types → `handleCellChange` with validation
4. User clicks away → `handleCellBlur`
5. If valid → dispatch `setPendingEdit`
6. User clicks "Save All" → dispatch `commitAllEdits`
7. Redux updates `rows`, clears `pendingEdits`

---

### 4. Key Features Implementation

#### Inline Editing
- Uses local component state to track which cell is being edited
- Validates on blur (email format, age range, required fields)
- Stores pending edits in Redux Map for batch operations
- Visual indicators show edited rows (blue background)

#### Drag-and-Drop Columns
- Uses `@dnd-kit/core` and `@dnd-kit/sortable`
- Each table header cell is a sortable item
- Drag handle icon for clear affordance
- `reorderColumns` action updates Redux state and localStorage

#### CSV Import/Export
- **Import**: PapaParse converts CSV to JSON, dynamically creates columns
- **Export**: `csvUtils.ts` converts visible data to CSV with proper escaping

#### Search & Sort
- Search: filters rows on every field, case-insensitive
- Sort: supports ascending/descending on any column
- Automatically handles numeric vs. string comparison

#### Theme Persistence
- Theme state stored in Redux
- Synced to localStorage on every toggle
- MUI theme recreated when theme changes
- CSS baseline updated for smooth transitions

---

### 5. Styling Approach

- **Material UI**: Primary component library (Table, Button, Modal, etc.)
- **Tailwind CSS**: Utility classes for custom components (landing page, shadcn/ui components)
- **CSS-in-JS**: MUI's `sx` prop for dynamic styling
- **Theme Integration**: Dark mode works across both MUI and Tailwind

---

### 6. Data Persistence

#### localStorage Keys
- `tableColumns`: Array of column configurations
- `tableTheme`: Current theme ('light' or 'dark')

#### When Data is Saved
- Column visibility changes
- New columns added
- Column order changed
- Theme toggled

#### Note
- Row data is NOT persisted (could be added with Supabase in future)
- Data resets on page reload to sample data

---

### 7. Type Safety

All components use TypeScript with strict mode enabled.

**Key Types:**
```typescript
// lib/features/tableSlice.ts
interface RowData {
  id: string;
  [key: string]: string | number; // Dynamic columns
}

interface ColumnConfig {
  field: string;      // Internal field name
  headerName: string; // Display name
  visible: boolean;   // Show/hide state
}

interface TableState {
  rows: RowData[];
  columns: ColumnConfig[];
  searchQuery: string;
  sortField: string | null;
  sortDirection: 'asc' | 'desc';
  page: number;
  rowsPerPage: number;
  pendingEdits: Map<string, RowData>;
  theme: 'light' | 'dark';
}
```

---

### 8. Performance Optimizations

1. **Memoized Computed Values**
   - Filtered/sorted rows calculated with `useMemo`
   - Paginated rows derived from filtered data
   - MUI theme only recreated when theme mode changes

2. **Redux Best Practices**
   - Normalized state structure
   - Immutable updates via Immer (built into Redux Toolkit)
   - Selective re-renders via `useAppSelector`

3. **Pagination**
   - Only 10 rows rendered at a time
   - Reduces DOM nodes for large datasets

---

## Usage Guide

### Sorting
Click any column header to sort. Click again to toggle between ascending and descending order.

### Searching
Type in the search box to filter rows across all fields.

### Managing Columns
1. Click "Manage Columns" button
2. Use checkboxes to show/hide existing columns
3. Add new columns by entering field name and display name
4. Changes persist in localStorage

### Importing CSV
1. Click "Import CSV" button
2. Select a CSV file (first row should contain headers)
3. Data will replace current table contents
4. New columns are automatically created

### Exporting CSV
Click "Export CSV" to download current table data (only visible columns are included).

### Inline Editing
1. Double-click any cell to edit its value directly
2. Modify the cell value
3. Press Enter or click outside to confirm
4. Press Escape to discard changes
5. Click "Save All" to commit multiple pending edits at once

### Row Actions
1. Click the Edit icon to open a modal with all editable fields
2. Click the Delete icon to remove a row (with confirmation)
3. All row actions include proper validation

### Column Reordering
1. Drag the drag handle icon next to column headers
2. Drop to reorder columns
3. Column order is saved to localStorage

### Theme Toggle
Click the sun/moon icon in the toolbar to switch between light and dark modes. Your preference is automatically saved.

---

## Sample Data

The application comes with 12 sample rows of employee data to demonstrate all features.

---

## Future Enhancements (Potential)

- Supabase integration for persistent data storage
- User authentication and multi-user support
- Column type definitions (string, number, date, boolean)
- Advanced filtering (date ranges, numeric comparisons)
- Row selection and bulk operations
- Export to Excel/JSON formats
- Undo/redo functionality
- Real-time collaboration
- Custom cell renderers (images, links, badges)
