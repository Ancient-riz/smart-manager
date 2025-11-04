import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface RowData {
  id: string;
  [key: string]: string | number;
}

export interface ColumnConfig {
  field: string;
  headerName: string;
  visible: boolean;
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

const defaultColumns: ColumnConfig[] = [
  { field: 'name', headerName: 'Name', visible: true },
  { field: 'email', headerName: 'Email', visible: true },
  { field: 'age', headerName: 'Age', visible: true },
  { field: 'role', headerName: 'Role', visible: true },
];

const sampleData: RowData[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', age: 28, role: 'Developer' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', age: 32, role: 'Designer' },
  { id: '3', name: 'Bob Johnson', email: 'bob@example.com', age: 45, role: 'Manager' },
  { id: '4', name: 'Alice Williams', email: 'alice@example.com', age: 29, role: 'Developer' },
  { id: '5', name: 'Charlie Brown', email: 'charlie@example.com', age: 35, role: 'Developer' },
  { id: '6', name: 'Diana Prince', email: 'diana@example.com', age: 30, role: 'Designer' },
  { id: '7', name: 'Edward Norton', email: 'edward@example.com', age: 42, role: 'Manager' },
  { id: '8', name: 'Fiona Green', email: 'fiona@example.com', age: 27, role: 'Developer' },
  { id: '9', name: 'George Miller', email: 'george@example.com', age: 38, role: 'Designer' },
  { id: '10', name: 'Hannah Lee', email: 'hannah@example.com', age: 31, role: 'Developer' },
  { id: '11', name: 'Ian Wright', email: 'ian@example.com', age: 44, role: 'Manager' },
  { id: '12', name: 'Julia Roberts', email: 'julia@example.com', age: 26, role: 'Designer' },
];

const loadFromLocalStorage = () => {
  if (typeof window !== 'undefined') {
    const savedColumns = localStorage.getItem('tableColumns');
    return savedColumns ? JSON.parse(savedColumns) : defaultColumns;
  }
  return defaultColumns;
};

const loadThemeFromLocalStorage = () => {
  if (typeof window !== 'undefined') {
    const savedTheme = localStorage.getItem('tableTheme');
    return (savedTheme as 'light' | 'dark') || 'light';
  }
  return 'light' as 'light' | 'dark';
};

const initialState: TableState = {
  rows: sampleData,
  columns: defaultColumns,
  searchQuery: '',
  sortField: null,
  sortDirection: 'asc',
  page: 0,
  rowsPerPage: 10,
  pendingEdits: new Map(),
  theme: 'light',
};

const tableSlice = createSlice({
  name: 'table',
  initialState,
  reducers: {
    setRows: (state, action: PayloadAction<RowData[]>) => {
      state.rows = action.payload;
      state.page = 0;
    },
    updateRow: (state, action: PayloadAction<{ id: string; field: string; value: string | number }>) => {
      const row = state.rows.find(r => r.id === action.payload.id);
      if (row) {
        row[action.payload.field] = action.payload.value;
      }
    },
    setPendingEdit: (state, action: PayloadAction<{ id: string; field: string; value: string | number }>) => {
      const existingEdit = state.pendingEdits.get(action.payload.id);
      const originalRow = state.rows.find(r => r.id === action.payload.id);

      if (originalRow) {
        const updatedRow = existingEdit ? { ...existingEdit } : { ...originalRow };
        updatedRow[action.payload.field] = action.payload.value;
        state.pendingEdits.set(action.payload.id, updatedRow);
      }
    },
    commitAllEdits: (state) => {
      state.pendingEdits.forEach((editedRow, id) => {
        const row = state.rows.find(r => r.id === id);
        if (row) {
          Object.keys(editedRow).forEach(key => {
            if (key !== 'id') {
              row[key] = editedRow[key];
            }
          });
        }
      });
      state.pendingEdits.clear();
    },
    cancelAllEdits: (state) => {
      state.pendingEdits.clear();
    },
    setColumns: (state, action: PayloadAction<ColumnConfig[]>) => {
      state.columns = action.payload;
      if (typeof window !== 'undefined') {
        localStorage.setItem('tableColumns', JSON.stringify(action.payload));
      }
    },
    toggleColumnVisibility: (state, action: PayloadAction<string>) => {
      const column = state.columns.find(c => c.field === action.payload);
      if (column) {
        column.visible = !column.visible;
        if (typeof window !== 'undefined') {
          localStorage.setItem('tableColumns', JSON.stringify(state.columns));
        }
      }
    },
    addColumn: (state, action: PayloadAction<{ field: string; headerName: string }>) => {
      const exists = state.columns.find(c => c.field === action.payload.field);
      if (!exists) {
        state.columns.push({ ...action.payload, visible: true });
        state.rows.forEach(row => {
          if (!(action.payload.field in row)) {
            row[action.payload.field] = '';
          }
        });
        if (typeof window !== 'undefined') {
          localStorage.setItem('tableColumns', JSON.stringify(state.columns));
        }
      }
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      state.page = 0;
    },
    setSort: (state, action: PayloadAction<string>) => {
      if (state.sortField === action.payload) {
        state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortField = action.payload;
        state.sortDirection = 'asc';
      }
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    initializeColumns: (state) => {
      const savedColumns = loadFromLocalStorage();
      state.columns = savedColumns;
    },
    deleteRow: (state, action: PayloadAction<string>) => {
      state.rows = state.rows.filter(r => r.id !== action.payload);
      state.pendingEdits.delete(action.payload);
    },
    reorderColumns: (state, action: PayloadAction<{ oldIndex: number; newIndex: number }>) => {
      const { oldIndex, newIndex } = action.payload;
      const newColumns = [...state.columns];
      const [removed] = newColumns.splice(oldIndex, 1);
      newColumns.splice(newIndex, 0, removed);
      state.columns = newColumns;
      if (typeof window !== 'undefined') {
        localStorage.setItem('tableColumns', JSON.stringify(newColumns));
      }
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      if (typeof window !== 'undefined') {
        localStorage.setItem('tableTheme', state.theme);
      }
    },
    initializeTheme: (state) => {
      state.theme = loadThemeFromLocalStorage();
    },
  },
});

export const {
  setRows,
  updateRow,
  setColumns,
  toggleColumnVisibility,
  addColumn,
  setSearchQuery,
  setSort,
  setPage,
  initializeColumns,
  setPendingEdit,
  commitAllEdits,
  cancelAllEdits,
  deleteRow,
  reorderColumns,
  toggleTheme,
  initializeTheme,
} = tableSlice.actions;

export default tableSlice.reducer;
