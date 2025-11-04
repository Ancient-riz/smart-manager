'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControlLabel,
  Checkbox,
  TextField,
  Stack,
  Box,
  Divider,
  Typography,
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { toggleColumnVisibility, addColumn } from '@/lib/features/tableSlice';

interface ManageColumnsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ManageColumnsModal({ open, onClose }: ManageColumnsModalProps) {
  const dispatch = useAppDispatch();
  const columns = useAppSelector((state) => state.table.columns);
  const [newFieldName, setNewFieldName] = useState('');
  const [newHeaderName, setNewHeaderName] = useState('');

  const handleToggle = (field: string) => {
    dispatch(toggleColumnVisibility(field));
  };

  const handleAddColumn = () => {
    if (newFieldName.trim() && newHeaderName.trim()) {
      const field = newFieldName.toLowerCase().replace(/\s+/g, '_');
      dispatch(addColumn({ field, headerName: newHeaderName.trim() }));
      setNewFieldName('');
      setNewHeaderName('');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Manage Columns</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2 }}>
            Show/Hide Columns
          </Typography>
          <Stack spacing={1}>
            {columns.map((column) => (
              <FormControlLabel
                key={column.field}
                control={
                  <Checkbox
                    checked={column.visible}
                    onChange={() => handleToggle(column.field)}
                  />
                }
                label={column.headerName}
              />
            ))}
          </Stack>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box>
          <Typography variant="subtitle2" sx={{ mb: 2 }}>
            Add New Column
          </Typography>
          <Stack spacing={2}>
            <TextField
              label="Field Name"
              placeholder="e.g., Department"
              value={newFieldName}
              onChange={(e) => setNewFieldName(e.target.value)}
              fullWidth
              size="small"
            />
            <TextField
              label="Display Name"
              placeholder="e.g., Department"
              value={newHeaderName}
              onChange={(e) => setNewHeaderName(e.target.value)}
              fullWidth
              size="small"
            />
            <Button
              variant="contained"
              onClick={handleAddColumn}
              disabled={!newFieldName.trim() || !newHeaderName.trim()}
            >
              Add Column
            </Button>
          </Stack>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
