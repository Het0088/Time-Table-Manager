import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
  Alert
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';

interface Subject {
  id: number;
  name: string;
  code: string;
  teacher: string;
  class_id?: number;
}

interface Division {
  id: number;
  name: string;
}

interface AddTimeSlotProps {
  divisionId: string;
  onTimeSlotAdded: () => void;
}

const AddTimeSlot: React.FC<AddTimeSlotProps> = ({ divisionId, onTimeSlotAdded }) => {
  const [open, setOpen] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [day, setDay] = useState('Monday');
  const [startTime, setStartTime] = useState('08:10');
  const [endTime, setEndTime] = useState('08:55');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const timeSlots = [
    { start: '08:10', end: '08:55' },
    { start: '08:55', end: '09:40' },
    { start: '09:40', end: '10:25' },
    { start: '10:40', end: '11:25' },
    { start: '11:25', end: '12:10' },
    { start: '12:10', end: '12:55' },
    { start: '13:25', end: '14:10' },
    { start: '14:10', end: '14:55' },
  ];

  useEffect(() => {
    // Fetch subjects when dialog opens
    if (open) {
      fetchSubjects();
    }
  }, [open]);

  const fetchSubjects = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/subjects');
      if (!response.ok) {
        throw new Error('Failed to fetch subjects');
      }
      const data = await response.json();
      setSubjects(data);
      if (data.length > 0) {
        setSelectedSubject(data[0].id.toString());
      }
    } catch (err) {
      setError('Error fetching subjects: ' + (err as Error).message);
    }
  };

  const handleOpen = () => {
    setOpen(true);
    setError(null);
    setSuccess(null);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleDayChange = (event: SelectChangeEvent) => {
    setDay(event.target.value);
  };

  const handleTimeSlotChange = (event: SelectChangeEvent) => {
    const selectedTimeSlot = timeSlots.find((slot, index) => index === parseInt(event.target.value));
    if (selectedTimeSlot) {
      setStartTime(selectedTimeSlot.start);
      setEndTime(selectedTimeSlot.end);
    }
  };

  const handleSubjectChange = (event: SelectChangeEvent) => {
    setSelectedSubject(event.target.value);
  };

  const handleSubmit = async () => {
    if (!selectedSubject || !day || !startTime || !endTime || !divisionId) {
      setError('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/timetable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          day,
          start_time: startTime,
          end_time: endTime,
          subject_id: parseInt(selectedSubject),
          division_id: parseInt(divisionId)
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Failed to add time slot');
        return;
      }

      setSuccess('Time slot added successfully!');
      setTimeout(() => {
        setOpen(false);
        onTimeSlotAdded();
      }, 1500);
    } catch (err) {
      setError('Error adding time slot: ' + (err as Error).message);
    }
  };

  return (
    <>
      <Button
        variant="contained"
        color="primary"
        startIcon={<AddIcon />}
        onClick={handleOpen}
        sx={{ my: 2 }}
        disabled={!divisionId}
      >
        Add Time Slot
      </Button>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Time Slot</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}

          <Box sx={{ my: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Adding time slot for Division ID: {divisionId}
            </Typography>
          </Box>

          <FormControl fullWidth sx={{ my: 2 }}>
            <InputLabel id="day-select-label">Day</InputLabel>
            <Select
              labelId="day-select-label"
              value={day}
              label="Day"
              onChange={handleDayChange}
            >
              {days.map((d) => (
                <MenuItem key={d} value={d}>
                  {d}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth sx={{ my: 2 }}>
            <InputLabel id="timeslot-select-label">Time Slot</InputLabel>
            <Select
              labelId="timeslot-select-label"
              value={timeSlots.findIndex(slot => slot.start === startTime).toString()}
              label="Time Slot"
              onChange={handleTimeSlotChange}
            >
              {timeSlots.map((slot, index) => (
                <MenuItem key={index} value={index.toString()}>
                  {slot.start} - {slot.end}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth sx={{ my: 2 }}>
            <InputLabel id="subject-select-label">Subject</InputLabel>
            <Select
              labelId="subject-select-label"
              value={selectedSubject}
              label="Subject"
              onChange={handleSubjectChange}
            >
              {subjects.map((subject) => (
                <MenuItem key={subject.id} value={subject.id.toString()}>
                  {subject.name} ({subject.code}) - {subject.teacher}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            Add Time Slot
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AddTimeSlot; 