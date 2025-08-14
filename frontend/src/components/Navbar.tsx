import React from 'react';
import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const Navbar: React.FC = () => {
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          <Button 
            color="inherit" 
            component={RouterLink} 
            to="/home"
            sx={{ fontSize: '1.25rem', fontWeight: 'bold', p: 0, minWidth: 'auto' }}
          >
            Timetable Manager
          </Button>
        </Typography>
        <Button color="inherit" component={RouterLink} to="/home">
          Home
        </Button>
        <Button color="inherit" component={RouterLink} to="/class-timetable">
          Class Timetables
        </Button>
        <Button color="inherit" component={RouterLink} to="/">
          Student Timetable
        </Button>
        <Button color="inherit" component={RouterLink} to="/subjects">
          Subjects
        </Button>
        <Button color="inherit" component={RouterLink} to="/staff">
          Staff Timetable
        </Button>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar; 