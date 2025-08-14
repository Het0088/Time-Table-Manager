import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  CircularProgress,
  SelectChangeEvent
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import AddTimeSlot from './AddTimeSlot';

interface Division {
  id: number;
  name: string;
  class_id?: number;
  class_name?: string;
}

interface Class {
  id: number;
  name: string;
  divisions: Division[];
}

interface Subject {
  id: number;
  name: string;
  code: string;
  teacher: string;
  class_id?: number;
}

interface TimeSlot {
  id: number;
  day: string;
  start_time: string;
  end_time: string;
  division_id: number;
  division_name: string;
  class_name: string;
  subject: Subject;
}

const ClassTimetableView: React.FC = () => {
  const { classId, divisionId } = useParams<{ classId: string; divisionId: string }>();
  const navigate = useNavigate();
  
  const [classes, setClasses] = useState<Class[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [timetableData, setTimetableData] = useState<Record<string, Record<string, TimeSlot | { isBreak: boolean, name: string }>>>({});
  
  const [selectedClass, setSelectedClass] = useState<string>(classId || '');
  const [selectedDivision, setSelectedDivision] = useState<string>(divisionId || '');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);

  // Time slots
  const timeSlots = [
    '8:10 - 8:55',
    '8:55 - 9:40',
    '9:40 - 10:25',
    '10:25 - 10:40', // Break
    '10:40 - 11:25',
    '11:25 - 12:10',
    '12:10 - 12:55',
    '12:55 - 1:25',  // Lunch
    '1:25 - 2:10',
    '2:10 - 2:55',
  ];

  // Days
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Fetch classes from the API
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/classes');
        if (!response.ok) {
          throw new Error('Failed to fetch classes');
        }
        const data = await response.json();
        setClasses(data);
        
        // Set default selected class if none is selected
        if (!selectedClass && data.length > 0) {
          setSelectedClass(data[0].id.toString());
          
          // Set default selected division if this class has divisions
          if (data[0].divisions.length > 0) {
            setSelectedDivision(data[0].divisions[0].id.toString());
          }
        }
      } catch (err) {
        setError('Error fetching classes: ' + (err as Error).message);
      }
    };
    
    fetchClasses();
  }, [selectedClass]);

  // Fetch divisions for the selected class
  useEffect(() => {
    if (selectedClass) {
      const fetchDivisions = async () => {
        try {
          const response = await fetch(`http://localhost:5000/api/classes/${selectedClass}/divisions`);
          if (!response.ok) {
            throw new Error('Failed to fetch divisions');
          }
          const data = await response.json();
          setDivisions(data);
          
          // Set default selected division if none is selected
          if (!selectedDivision && data.length > 0) {
            setSelectedDivision(data[0].id.toString());
          }
        } catch (err) {
          setError('Error fetching divisions: ' + (err as Error).message);
        }
      };
      
      fetchDivisions();
    }
  }, [selectedClass, selectedDivision]);

  // Fetch subjects for the selected class
  useEffect(() => {
    if (selectedClass) {
      const fetchSubjects = async () => {
        try {
          const response = await fetch(`http://localhost:5000/api/subjects?class_id=${selectedClass}`);
          if (!response.ok) {
            throw new Error('Failed to fetch subjects');
          }
          const data = await response.json();
          setSubjects(data);
        } catch (err) {
          setError('Error fetching subjects: ' + (err as Error).message);
        }
      };
      
      fetchSubjects();
    }
  }, [selectedClass]);

  // Fetch timetable data when division changes or refreshTrigger is updated
  useEffect(() => {
    if (selectedDivision) {
      const fetchTimetable = async () => {
        setIsLoading(true);
        try {
          const response = await fetch(`http://localhost:5000/api/timetable?division_id=${selectedDivision}`);
          if (!response.ok) {
            throw new Error('Failed to fetch timetable');
          }
          const data: TimeSlot[] = await response.json();
          
          // Process the data to match our format
          const processedData: Record<string, Record<string, TimeSlot | { isBreak: boolean, name: string }>> = {};
          
          // Initialize days and time slots
          days.forEach(day => {
            processedData[day] = {};
            timeSlots.forEach(slot => {
              if (slot.includes('Break') || slot.includes('Lunch')) {
                processedData[day][slot] = {
                  isBreak: true,
                  name: slot.includes('Lunch') ? 'Lunch Break' : 'Break'
                };
              } else {
                // Default empty time slot
                processedData[day][slot] = {
                  isBreak: false,
                  name: 'No Class'
                };
              }
            });
          });
          
          // Fill in the actual data
          data.forEach(slot => {
            const timeSlotKey = `${slot.start_time.substring(0, 5)} - ${slot.end_time.substring(0, 5)}`;
            if (processedData[slot.day] && timeSlots.includes(timeSlotKey)) {
              processedData[slot.day][timeSlotKey] = slot;
            }
          });
          
          setTimetableData(processedData);
          setIsLoading(false);
        } catch (err) {
          setError('Error fetching timetable: ' + (err as Error).message);
          setIsLoading(false);
        }
      };
      
      fetchTimetable();
    }
  }, [selectedDivision, refreshTrigger]);

  // Handle class selection change
  const handleClassChange = (event: SelectChangeEvent<string>) => {
    const classId = event.target.value;
    setSelectedClass(classId);
    
    // Reset division selection
    setSelectedDivision('');
    
    // Update URL
    navigate(`/class-timetable/${classId}`);
  };

  // Handle division selection change
  const handleDivisionChange = (event: SelectChangeEvent<string>) => {
    const divisionId = event.target.value;
    setSelectedDivision(divisionId);
    
    // Update URL
    navigate(`/class-timetable/${selectedClass}/${divisionId}`);
  };

  // Handle time slot added event
  const handleTimeSlotAdded = () => {
    setRefreshTrigger(prev => prev + 1);
    setNotification('Time slot added successfully!');
    setTimeout(() => setNotification(null), 3000);
  };

  // Get class name
  const getClassName = () => {
    const classObj = classes.find(cls => cls.id.toString() === selectedClass);
    return classObj ? classObj.name : '';
  };

  // Get division name
  const getDivisionName = () => {
    const divisionObj = divisions.find(div => div.id.toString() === selectedDivision);
    return divisionObj ? divisionObj.name : '';
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate('/home')} 
          sx={{ mr: 2 }}
        >
          Back to Home
        </Button>
        <Typography variant="h5" component="h1">
          Class Timetable
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {notification && (
        <Snackbar
          open={!!notification}
          autoHideDuration={6000}
          onClose={() => setNotification(null)}
          message={notification}
        />
      )}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel id="class-select-label">Class</InputLabel>
          <Select<string>
            labelId="class-select-label"
            value={selectedClass}
            label="Class"
            onChange={handleClassChange}
          >
            {classes.map((cls) => (
              <MenuItem key={cls.id} value={cls.id.toString()}>
                {cls.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel id="division-select-label">Division</InputLabel>
          <Select<string>
            labelId="division-select-label"
            value={selectedDivision}
            label="Division"
            onChange={handleDivisionChange}
            disabled={divisions.length === 0}
          >
            {divisions.map((div) => (
              <MenuItem key={div.id} value={div.id.toString()}>
                Division {div.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {selectedClass && selectedDivision && (
        <Typography variant="h6" gutterBottom>
          {getClassName()} - Division {getDivisionName()} Timetable
        </Typography>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <AddTimeSlot divisionId={selectedDivision} onTimeSlotAdded={handleTimeSlotAdded} />
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        Object.keys(timetableData).length > 0 && (
          <TableContainer component={Paper} elevation={3}>
            <Table sx={{ minWidth: 650 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Time</TableCell>
                  {days.map((day) => (
                    <TableCell key={day} align="center">{day}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {timeSlots.map((slot) => (
                  <TableRow
                    key={slot}
                    sx={{
                      '&:nth-of-type(odd)': { bgcolor: 'rgba(0, 0, 0, 0.03)' },
                      ...(slot.includes('Break') || slot.includes('Lunch') ? { bgcolor: 'rgba(0, 0, 0, 0.1)' } : {})
                    }}
                  >
                    <TableCell component="th" scope="row">
                      {slot}
                    </TableCell>
                    {days.map((day) => {
                      const cellData = timetableData[day][slot];
                      const isBreakCell = 'isBreak' in cellData && cellData.isBreak;
                      const isEmptyCell = 'isBreak' in cellData && !cellData.isBreak && cellData.name === 'No Class';
                      const isRegularCell = !('isBreak' in cellData);
                      
                      return (
                        <TableCell 
                          key={`${day}-${slot}`} 
                          align="center"
                          sx={{
                            ...(isBreakCell ? { bgcolor: 'rgba(200, 230, 201, 0.5)' } : {}),
                            ...(isEmptyCell ? { bgcolor: 'rgba(255, 245, 230, 0.5)' } : {}),
                            ...(isRegularCell ? { bgcolor: 'rgba(187, 222, 251, 0.2)' } : {})
                          }}
                        >
                          {isBreakCell ? (
                            <Typography variant="body2" fontWeight="bold">
                              {(cellData as { isBreak: boolean, name: string }).name}
                            </Typography>
                          ) : isRegularCell ? (
                            <>
                              <Typography variant="body2" fontWeight="bold">
                                {(cellData as TimeSlot).subject.name}
                              </Typography>
                              <Typography variant="caption" display="block">
                                {(cellData as TimeSlot).subject.teacher}
                              </Typography>
                            </>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              {(cellData as { isBreak: boolean, name: string }).name}
                            </Typography>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )
      )}
    </Box>
  );
};

export default ClassTimetableView; 