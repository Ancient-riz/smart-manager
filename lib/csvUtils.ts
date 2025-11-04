import { RowData, ColumnConfig } from './features/tableSlice';

export function exportToCSV(rows: RowData[], columns: ColumnConfig[]) {
  if (rows.length === 0) {
    alert('No data to export');
    return;
  }

  const visibleFields = columns.filter(col => col.visible).map(col => col.field);
  const headers = columns.filter(col => col.visible).map(col => col.headerName);

  const csvContent = [
    headers.join(','),
    ...rows.map(row =>
      visibleFields
        .map(field => {
          const value = row[field];
          const stringValue = String(value ?? '');
          return stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')
            ? `"${stringValue.replace(/"/g, '""')}"`
            : stringValue;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `table-export-${Date.now()}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
