'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { updateRow } from '@/lib/features/tableSlice';
import { RowData } from '@/lib/features/tableSlice';

interface EditRowModalProps {
  open: boolean;
  onClose: () => void;
  rowId: string | null;
}

export default function EditRowModal({ open, onClose, rowId }: EditRowModalProps) {
  const dispatch = useAppDispatch();
  const rows = useAppSelector((state) => state.table.rows);
  const columns = useAppSelector((state) => state.table.columns);
  const [formData, setFormData] = useState<Partial<RowData>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (rowId) {
      const row = rows.find(r => r.id === rowId);
      if (row) {
        setFormData({ ...row });
      }
    }
  }, [rowId, rows]);

  const validateField = (field: string, value: string): string | null => {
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

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    const error = validateField(field, value);
    setErrors(prev => {
      const newErrors = { ...prev };
      if (error) {
        newErrors[field] = error;
      } else {
        delete newErrors[field];
      }
      return newErrors;
    });
  };

  const handleSave = () => {
    if (!rowId) return;

    const newErrors: Record<string, string> = {};
    columns.forEach(col => {
      if (col.visible && formData[col.field] !== undefined) {
        const error = validateField(col.field, String(formData[col.field]));
        if (error) {
          newErrors[col.field] = error;
        }
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    columns.forEach(col => {
      if (col.visible && formData[col.field] !== undefined) {
        const originalRow = rows.find(r => r.id === rowId);
        if (originalRow) {
          const originalValue = originalRow[col.field];
          const isNumeric = typeof originalValue === 'number';
          const finalValue = isNumeric ? Number(formData[col.field]) : formData[col.field];

          if (finalValue !== originalValue) {
            dispatch(updateRow({ id: rowId, field: col.field, value: finalValue as string | number }));
          }
        }
      }
    });

    handleClose();
  };

  const handleClose = () => {
    setFormData({});
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Edit Row</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          {columns.filter(col => col.visible).map((column) => (
            <TextField
              key={column.field}
              label={column.headerName}
              value={formData[column.field] || ''}
              onChange={(e) => handleChange(column.field, e.target.value)}
              fullWidth
              error={!!errors[column.field]}
              helperText={errors[column.field]}
            />
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={Object.keys(errors).length > 0}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
