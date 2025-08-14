import React, { useState, useEffect } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
} from '@mui/material';

interface Subject {
  id: number;
  name: string;
  code: string;
  teacher: string;
}

const SubjectManager: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [newSubject, setNewSubject] = useState({
    name: '',
    code: '',
    teacher: '',
  });

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/subjects');
      const data = await response.json();
      setSubjects(data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const handleAddSubject = async () => {
    try {
      await fetch('http://localhost:5000/api/subjects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSubject),
      });
      fetchSubjects();
      setOpenDialog(false);
      setNewSubject({ name: '', code: '', teacher: '' });
    } catch (error) {
      console.error('Error adding subject:', error);
    }
  };

  return (
    <div>
      <Grid container justifyContent="flex-end" sx={{ mb: 2 }}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => setOpenDialog(true)}
        >
          Add Subject
        </Button>
      </Grid>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Code</TableCell>
              <TableCell>Teacher</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {subjects.map(subject => (
              <TableRow key={subject.id}>
                <TableCell>{subject.name}</TableCell>
                <TableCell>{subject.code}</TableCell>
                <TableCell>{subject.teacher}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Add New Subject</DialogTitle>
        <DialogContent>
          <TextField
            label="Subject Name"
            value={newSubject.name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
              setNewSubject({ ...newSubject, name: e.target.value })}
            fullWidth
            margin="normal"
          />
          <TextField
            label="Subject Code"
            value={newSubject.code}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
              setNewSubject({ ...newSubject, code: e.target.value })}
            fullWidth
            margin="normal"
          />
          <TextField
            label="Teacher"
            value={newSubject.teacher}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
              setNewSubject({ ...newSubject, teacher: e.target.value })}
            fullWidth
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAddSubject} color="primary">
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default SubjectManager; 