'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Alert,
  LinearProgress,
} from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import Papa from 'papaparse';
import { useAppDispatch } from '@/lib/hooks';
import { setRows, addColumn } from '@/lib/features/tableSlice';
import { RowData } from '@/lib/features/tableSlice';

interface ImportCSVModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ImportCSVModal({ open, onClose }: ImportCSVModalProps) {
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setSuccess(false);
    setLoading(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          if (!results.data || results.data.length === 0) {
            throw new Error('CSV file is empty or invalid');
          }

          const data = results.data as Record<string, string>[];
          const headers = Object.keys(data[0]);

          if (headers.length === 0) {
            throw new Error('No columns found in CSV file');
          }

          const newRows: RowData[] = data.map((row, index) => {
            const newRow: RowData = { id: `imported-${Date.now()}-${index}` };
            headers.forEach(header => {
              const value = row[header];
              const numValue = Number(value);
              newRow[header.toLowerCase().replace(/\s+/g, '_')] =
                !isNaN(numValue) && value.trim() !== '' ? numValue : value;
            });
            return newRow;
          });

          headers.forEach(header => {
            const field = header.toLowerCase().replace(/\s+/g, '_');
            dispatch(addColumn({ field, headerName: header }));
          });

          dispatch(setRows(newRows));
          setSuccess(true);
          setLoading(false);

          setTimeout(() => {
            onClose();
            setSuccess(false);
          }, 1500);

        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to parse CSV file');
          setLoading(false);
        }
      },
      error: (err) => {
        setError(`CSV parsing error: ${err.message}`);
        setLoading(false);
      },
    });

    event.target.value = '';
  };

  const handleClose = () => {
    if (!loading) {
      setError(null);
      setSuccess(false);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Import CSV File</DialogTitle>
      <DialogContent>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3,
            py: 3,
          }}
        >
          <CloudUpload sx={{ fontSize: 64, color: 'primary.main' }} />

          <Typography variant="body2" color="text.secondary" textAlign="center">
            Upload a CSV file to replace the current table data. The first row should contain column headers.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ width: '100%' }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ width: '100%' }}>
              CSV imported successfully!
            </Alert>
          )}

          {loading && (
            <Box sx={{ width: '100%' }}>
              <LinearProgress />
              <Typography variant="body2" textAlign="center" sx={{ mt: 1 }}>
                Processing CSV file...
              </Typography>
            </Box>
          )}

          <Button
            component="label"
            variant="contained"
            disabled={loading}
            startIcon={<CloudUpload />}
          >
            Choose CSV File
            <input
              type="file"
              accept=".csv"
              hidden
              onChange={handleFileUpload}
            />
          </Button>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
