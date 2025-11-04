'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  TextField,
  Box,
  IconButton,
  TableSortLabel,
  Button,
  Stack,
  Alert,
  Tooltip,
} from '@mui/material';
import {
  ViewColumn,
  FileUpload,
  FileDownload,
  CheckCircle,
  Cancel,
  Edit,
  Delete,
  Brightness4,
  Brightness7,
  DragIndicator,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
  setSearchQuery,
  setSort,
  setPage,
  initializeColumns,
  setPendingEdit,
  commitAllEdits,
  cancelAllEdits,
  deleteRow,
  toggleTheme,
  reorderColumns,
} from '@/lib/features/tableSlice';
import ManageColumnsModal from './ManageColumnsModal';
import ImportCSVModal from './ImportCSVModal';
import EditRowModal from './EditRowModal';
import DeleteConfirmDialog from './DeleteConfirmDialog';
import { exportToCSV } from '@/lib/csvUtils';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function SortableTableCell({ id, children, ...props }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <TableCell ref={setNodeRef} style={style} {...props}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box
          {...attributes}
          {...listeners}
          sx={{
            cursor: 'grab',
            display: 'flex',
            alignItems: 'center',
            '&:active': { cursor: 'grabbing' },
          }}
        >
          <DragIndicator sx={{ fontSize: 18, color: 'text.secondary' }} />
        </Box>
        {children}
      </Box>
    </TableCell>
  );
}

export default function DataTable() {
  const dispatch = useAppDispatch();
  const { rows, columns, searchQuery, sortField, sortDirection, page, rowsPerPage, pendingEdits, theme } = useAppSelector(
    (state) => state.table
  );

  const [editingCells, setEditingCells] = useState<Map<string, Map<string, string>>>(new Map());
  const [validationErrors, setValidationErrors] = useState<Map<string, Map<string, string>>>(new Map());
  const [columnsModalOpen, setColumnsModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingRowId, setDeletingRowId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    dispatch(initializeColumns());
  }, [dispatch]);

  const visibleColumns = useMemo(() => {
    return columns.filter(col => col.visible);
  }, [columns]);

  const filteredAndSortedRows = useMemo(() => {
    let filtered = rows;

    if (searchQuery) {
      filtered = rows.filter(row =>
        Object.values(row).some(value =>
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    if (sortField) {
      filtered = [...filtered].sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];

        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
        }

        const aStr = String(aVal).toLowerCase();
        const bStr = String(bVal).toLowerCase();

        if (sortDirection === 'asc') {
          return aStr.localeCompare(bStr);
        } else {
          return bStr.localeCompare(aStr);
        }
      });
    }

    return filtered;
  }, [rows, searchQuery, sortField, sortDirection]);

  const paginatedRows = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredAndSortedRows.slice(start, start + rowsPerPage);
  }, [filteredAndSortedRows, page, rowsPerPage]);

  const handleSort = (field: string) => {
    dispatch(setSort(field));
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setSearchQuery(event.target.value));
  };

  const handlePageChange = (_: unknown, newPage: number) => {
    dispatch(setPage(newPage));
  };

  const validateField = (field: string, value: string, originalValue: string | number): string | null => {
    if (field === 'age') {
      if (value.trim() === '') {
        return 'Age is required';
      }
      const numValue = Number(value);
      if (isNaN(numValue)) {
        return 'Age must be a number';
      }
      if (numValue < 0 || numValue > 150) {
        return 'Age must be between 0 and 150';
      }
    }

    if (field === 'email') {
      if (value.trim() === '') {
        return 'Email is required';
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return 'Invalid email format';
      }
    }

    if (field === 'name') {
      if (value.trim() === '') {
        return 'Name is required';
      }
    }

    return null;
  };

  const handleCellDoubleClick = (id: string, field: string) => {
    const currentRow = pendingEdits.get(id) || rows.find(r => r.id === id);
    if (!currentRow) return;

    const value = String(currentRow[field] || '');

    const newEditingCells = new Map(editingCells);
    if (!newEditingCells.has(id)) {
      newEditingCells.set(id, new Map());
    }
    newEditingCells.get(id)!.set(field, value);
    setEditingCells(newEditingCells);
  };

  const handleCellChange = (id: string, field: string, value: string) => {
    const newEditingCells = new Map(editingCells);
    if (!newEditingCells.has(id)) {
      newEditingCells.set(id, new Map());
    }
    newEditingCells.get(id)!.set(field, value);
    setEditingCells(newEditingCells);

    const originalRow = rows.find(r => r.id === id);
    if (originalRow) {
      const error = validateField(field, value, originalRow[field]);
      const newErrors = new Map(validationErrors);

      if (error) {
        if (!newErrors.has(id)) {
          newErrors.set(id, new Map());
        }
        newErrors.get(id)!.set(field, error);
      } else {
        if (newErrors.has(id)) {
          newErrors.get(id)!.delete(field);
          if (newErrors.get(id)!.size === 0) {
            newErrors.delete(id);
          }
        }
      }

      setValidationErrors(newErrors);
    }
  };

  const handleCellBlur = (id: string, field: string) => {
    const newEditingCells = new Map(editingCells);
    const cellValue = newEditingCells.get(id)?.get(field);

    if (cellValue !== undefined) {
      const originalRow = rows.find(r => r.id === id);
      if (originalRow) {
        const error = validateField(field, cellValue, originalRow[field]);

        if (!error) {
          const originalValue = originalRow[field];
          const isNumeric = typeof originalValue === 'number';
          const finalValue = isNumeric ? Number(cellValue) : cellValue;

          dispatch(setPendingEdit({ id, field, value: finalValue }));
        }
      }

      newEditingCells.get(id)!.delete(field);
      if (newEditingCells.get(id)!.size === 0) {
        newEditingCells.delete(id);
      }
      setEditingCells(newEditingCells);
    }
  };

  const handleSaveAll = () => {
    if (validationErrors.size === 0) {
      dispatch(commitAllEdits());
      setEditingCells(new Map());
    }
  };

  const handleCancelAll = () => {
    dispatch(cancelAllEdits());
    setEditingCells(new Map());
    setValidationErrors(new Map());
  };

  const handleExport = () => {
    exportToCSV(filteredAndSortedRows, visibleColumns);
  };

  const handleEditRow = (id: string) => {
    setEditingRowId(id);
    setEditModalOpen(true);
  };

  const handleDeleteRow = (id: string) => {
    setDeletingRowId(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (deletingRowId) {
      dispatch(deleteRow(deletingRowId));
    }
    setDeleteDialogOpen(false);
    setDeletingRowId(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = visibleColumns.findIndex(col => col.field === active.id);
      const newIndex = visibleColumns.findIndex(col => col.field === over.id);

      const allColumnsOldIndex = columns.findIndex(col => col.field === active.id);
      const allColumnsNewIndex = columns.findIndex(col => col.field === over.id);

      dispatch(reorderColumns({ oldIndex: allColumnsOldIndex, newIndex: allColumnsNewIndex }));
    }
  };

  const hasPendingEdits = pendingEdits.size > 0;
  const hasValidationErrors = validationErrors.size > 0;

  const deletingRow = rows.find(r => r.id === deletingRowId);
  const deletingRowName = deletingRow ? String(deletingRow.name || deletingRow.id) : undefined;

  return (
    <Box sx={{ width: '100%', p: 3 }}>
      <Stack direction="row" spacing={2} sx={{ mb: 2 }} alignItems="center">
        <TextField
          label="Search"
          variant="outlined"
          value={searchQuery}
          onChange={handleSearchChange}
          sx={{ flexGrow: 1, maxWidth: 400 }}
        />
        <Button
          variant="outlined"
          startIcon={<ViewColumn />}
          onClick={() => setColumnsModalOpen(true)}
        >
          Manage Columns
        </Button>
        <Button
          variant="outlined"
          startIcon={<FileUpload />}
          onClick={() => setImportModalOpen(true)}
        >
          Import CSV
        </Button>
        <Button
          variant="contained"
          startIcon={<FileDownload />}
          onClick={handleExport}
        >
          Export CSV
        </Button>
        <Tooltip title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
          <IconButton onClick={() => dispatch(toggleTheme())} color="inherit">
            {theme === 'light' ? <Brightness4 /> : <Brightness7 />}
          </IconButton>
        </Tooltip>
      </Stack>

      {hasPendingEdits && (
        <Stack direction="row" spacing={2} sx={{ mb: 2 }} alignItems="center">
          <Alert
            severity={hasValidationErrors ? "error" : "info"}
            sx={{ flexGrow: 1 }}
          >
            {hasValidationErrors
              ? `You have unsaved changes with validation errors. Please fix the errors before saving.`
              : `You have ${pendingEdits.size} unsaved change${pendingEdits.size > 1 ? 's' : ''}. Click "Save All" to commit or "Cancel All" to discard.`
            }
          </Alert>
          <Button
            variant="contained"
            color="success"
            startIcon={<CheckCircle />}
            onClick={handleSaveAll}
            disabled={hasValidationErrors}
          >
            Save All
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<Cancel />}
            onClick={handleCancelAll}
          >
            Cancel All
          </Button>
        </Stack>
      )}

      <TableContainer component={Paper}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <Table>
            <TableHead>
              <TableRow>
                <SortableContext
                  items={visibleColumns.map(col => col.field)}
                  strategy={horizontalListSortingStrategy}
                >
                  {visibleColumns.map((column) => (
                    <SortableTableCell key={column.field} id={column.field}>
                      <TableSortLabel
                        active={sortField === column.field}
                        direction={sortField === column.field ? sortDirection : 'asc'}
                        onClick={() => handleSort(column.field)}
                      >
                        {column.headerName}
                      </TableSortLabel>
                    </SortableTableCell>
                  ))}
                </SortableContext>
                <TableCell align="center" sx={{ width: 150 }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedRows.map((row) => {
                const displayRow = pendingEdits.get(row.id) || row;
                const rowHasEdits = pendingEdits.has(row.id);

                return (
                  <TableRow
                    key={row.id}
                    hover
                    sx={{
                      backgroundColor: rowHasEdits ? 'rgba(25, 118, 210, 0.08)' : 'inherit',
                    }}
                  >
                    {visibleColumns.map((column) => {
                      const isEditing = editingCells.get(row.id)?.has(column.field);
                      const editValue = editingCells.get(row.id)?.get(column.field);
                      const cellError = validationErrors.get(row.id)?.get(column.field);
                      const displayValue = String(displayRow[column.field] || '');

                      return (
                        <TableCell
                          key={column.field}
                          onDoubleClick={() => handleCellDoubleClick(row.id, column.field)}
                          sx={{
                            cursor: 'pointer',
                            '&:hover': {
                              backgroundColor: 'rgba(0, 0, 0, 0.04)',
                            },
                          }}
                        >
                          {isEditing ? (
                            <TextField
                              value={editValue}
                              onChange={(e) => handleCellChange(row.id, column.field, e.target.value)}
                              onBlur={() => handleCellBlur(row.id, column.field)}
                              size="small"
                              autoFocus
                              fullWidth
                              error={!!cellError}
                              helperText={cellError}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  handleCellBlur(row.id, column.field);
                                } else if (e.key === 'Escape') {
                                  const newEditingCells = new Map(editingCells);
                                  newEditingCells.get(row.id)?.delete(column.field);
                                  if (newEditingCells.get(row.id)?.size === 0) {
                                    newEditingCells.delete(row.id);
                                  }
                                  setEditingCells(newEditingCells);

                                  const newErrors = new Map(validationErrors);
                                  newErrors.get(row.id)?.delete(column.field);
                                  if (newErrors.get(row.id)?.size === 0) {
                                    newErrors.delete(row.id);
                                  }
                                  setValidationErrors(newErrors);
                                }
                              }}
                            />
                          ) : (
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                              }}
                            >
                              <span>{displayValue}</span>
                              {rowHasEdits && displayRow[column.field] !== row[column.field] && (
                                <Box
                                  component="span"
                                  sx={{
                                    fontSize: '0.7rem',
                                    color: 'primary.main',
                                    fontWeight: 'bold',
                                  }}
                                >
                                  (edited)
                                </Box>
                              )}
                            </Box>
                          )}
                        </TableCell>
                      );
                    })}
                    <TableCell align="center" sx={{ width: 150 }}>
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleEditRow(row.id)}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteRow(row.id)}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </DndContext>
        <TablePagination
          component="div"
          count={filteredAndSortedRows.length}
          page={page}
          onPageChange={handlePageChange}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[10]}
        />
      </TableContainer>

      <ManageColumnsModal
        open={columnsModalOpen}
        onClose={() => setColumnsModalOpen(false)}
      />

      <ImportCSVModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
      />

      <EditRowModal
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setEditingRowId(null);
        }}
        rowId={editingRowId}
      />

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setDeletingRowId(null);
        }}
        onConfirm={confirmDelete}
        rowName={deletingRowName}
      />
    </Box>
  );
}
