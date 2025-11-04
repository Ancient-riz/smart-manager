'use client';

import { useState } from 'react';
import { Box, Button, Container, Typography, Card, CardContent, Stack } from '@mui/material';
import { TableView, Search, FileDownload, ViewColumn, Speed, Security } from '@mui/icons-material';
import DataTable from './DataTable';

export default function LandingPage() {
  const [showApp, setShowApp] = useState(false);

  if (showApp) {
    return (
      <Box component="main" sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Box
          sx={{
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            py: 4,
            px: 3,
            textAlign: 'center',
          }}
        >
          <Typography variant="h3" component="h1" sx={{ fontWeight: 600 }}>
            Smart Manager
          </Typography>
          <Typography variant="body1" sx={{ mt: 1, opacity: 0.9 }}>
            Search, sort, filter, and manage your data with ease
          </Typography>
        </Box>
        <DataTable />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          py: { xs: 8, md: 12 },
          px: 3,
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography
              variant="h2"
              component="h1"
              sx={{
                fontWeight: 700,
                mb: 2,
                fontSize: { xs: '2.5rem', md: '3.5rem' },
              }}
            >
              Smart Manager
            </Typography>
            <Typography
              variant="h5"
              sx={{
                mb: 4,
                opacity: 0.95,
                fontWeight: 400,
                fontSize: { xs: '1.25rem', md: '1.5rem' },
              }}
            >
              Your powerful data management solution
            </Typography>
            <Typography
              variant="body1"
              sx={{
                mb: 5,
                opacity: 0.9,
                maxWidth: 600,
                mx: 'auto',
                fontSize: '1.1rem',
              }}
            >
              Organize, search, and visualize your data with an intuitive interface
              designed for productivity and ease of use.
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={() => setShowApp(true)}
              sx={{
                bgcolor: 'white',
                color: '#667eea',
                px: 5,
                py: 2,
                fontSize: '1.1rem',
                fontWeight: 600,
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.9)',
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              Get Started
            </Button>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography
          variant="h3"
          component="h2"
          sx={{
            textAlign: 'center',
            mb: 6,
            fontWeight: 600,
            color: 'text.primary',
          }}
        >
          Powerful Features
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(3, 1fr)',
            },
            gap: 4,
          }}
        >
          <Card
            sx={{
              height: '100%',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <TableView sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" component="h3" sx={{ mb: 2, fontWeight: 600 }}>
                Dynamic Tables
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Create and customize tables with sortable columns, inline editing,
                and drag-and-drop reordering for ultimate flexibility.
              </Typography>
            </CardContent>
          </Card>

          <Card
            sx={{
              height: '100%',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <Search sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" component="h3" sx={{ mb: 2, fontWeight: 600 }}>
                Advanced Search
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Find exactly what you need with real-time search across all fields
                and intelligent filtering capabilities.
              </Typography>
            </CardContent>
          </Card>

          <Card
            sx={{
              height: '100%',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <FileDownload sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" component="h3" sx={{ mb: 2, fontWeight: 600 }}>
                Import & Export
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Seamlessly import data from CSV files and export your work in
                multiple formats with one click.
              </Typography>
            </CardContent>
          </Card>

          <Card
            sx={{
              height: '100%',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <ViewColumn sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" component="h3" sx={{ mb: 2, fontWeight: 600 }}>
                Custom Columns
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Add, remove, and configure columns to match your workflow. Show or
                hide fields as needed.
              </Typography>
            </CardContent>
          </Card>

          <Card
            sx={{
              height: '100%',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <Speed sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" component="h3" sx={{ mb: 2, fontWeight: 600 }}>
                Fast Performance
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Enjoy smooth, responsive interactions even with large datasets.
                Built for speed and efficiency.
              </Typography>
            </CardContent>
          </Card>

          <Card
            sx={{
              height: '100%',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <Security sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" component="h3" sx={{ mb: 2, fontWeight: 600 }}>
                Data Validation
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Built-in validation ensures data integrity with real-time error
                checking and helpful feedback.
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Container>

    </Box>
  );
}
