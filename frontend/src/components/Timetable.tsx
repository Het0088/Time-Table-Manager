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
  MenuItem,
  Grid,
} from '@mui/material';

interface Subject {
  id: number;
  name: string;
  code: string;
  teacher: string;
}

interface TimeSlot {
  id: number;
  day: string;
  start_time: string;
  end_time: string;
  subject: Subject;
}

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const timeSlots = [
  '08:10-08:55', 
  '08:55-09:40', 
  '09:40-10:25', 
  '10:25-11:10', 
  '11:10-11:55', 
  '11:55-12:40', 
  '12:40-13:25', 
  '13:25-14:10', 
  '14:10-14:55'
];

const Timetable: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [timetable, setTimetable] = useState<TimeSlot[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');

  useEffect(() => {
    fetchSubjects();
    fetchTimetable();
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

  const fetchTimetable = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/timetable');
      const data = await response.json();
      setTimetable(data);
    } catch (error) {
      console.error('Error fetching timetable:', error);
    }
  };

  const handleAddTimeSlot = async () => {
    try {
      const [startTime, endTime] = selectedTime.split('-');
      await fetch('http://localhost:5000/api/timetable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          day: selectedDay,
          start_time: startTime,
          end_time: endTime,
          subject_id: selectedSubject,
        }),
      });
      fetchTimetable();
      setOpenDialog(false);
    } catch (error) {
      console.error('Error adding time slot:', error);
    }
  };

  const getSubjectForSlot = (day: string, timeRange: string) => {
    const startTime = timeRange.split('-')[0];
    return timetable.find(
      slot => slot.day === day && slot.start_time === startTime
    )?.subject;
  };

  return (
    <div>
      <Grid container justifyContent="flex-end" sx={{ mb: 2 }}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => setOpenDialog(true)}
        >
          Add Time Slot
        </Button>
      </Grid>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Time</TableCell>
              {days.map(day => (
                <TableCell key={day}>{day}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {timeSlots.map(time => (
              <TableRow key={time}>
                <TableCell>{time}</TableCell>
                {days.map(day => {
                  const subject = getSubjectForSlot(day, time);
                  return (
                    <TableCell key={`${day}-${time}`}>
                      {subject ? (
                        <div>
                          <div>{subject.name}</div>
                          <div>{subject.teacher}</div>
                        </div>
                      ) : null}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Add Time Slot</DialogTitle>
        <DialogContent>
          <TextField
            select
            label="Day"
            value={selectedDay}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSelectedDay(e.target.value)}
            fullWidth
            margin="normal"
          >
            {days.map(day => (
              <MenuItem key={day} value={day}>{day}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Time"
            value={selectedTime}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSelectedTime(e.target.value)}
            fullWidth
            margin="normal"
          >
            {timeSlots.map(time => (
              <MenuItem key={time} value={time}>{time}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Subject"
            value={selectedSubject}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSelectedSubject(e.target.value)}
            fullWidth
            margin="normal"
          >
            {subjects.map(subject => (
              <MenuItem key={subject.id} value={subject.id}>
                {subject.name} ({subject.code})
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAddTimeSlot} color="primary">
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Timetable; 