import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Container, Box } from '@mui/material';
import Navbar from './components/Navbar';
import Timetable from './components/Timetable';
import SubjectManager from './components/SubjectManager';
import StaffTimetable from './components/StaffTimetable';
import HomeScreen from './components/HomeScreen';
import ClassTimetableView from './components/ClassTimetableView';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />
          <Container component="main" sx={{ mt: 4, mb: 4, flex: 1 }}>
            <Routes>
              <Route path="/" element={<Timetable />} />
              <Route path="/home" element={<HomeScreen />} />
              <Route path="/subjects" element={<SubjectManager />} />
              <Route path="/staff" element={<StaffTimetable />} />
              <Route path="/class-timetable" element={<ClassTimetableView />} />
              <Route path="/class-timetable/:classId/:division" element={<ClassTimetableView />} />
            </Routes>
          </Container>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
