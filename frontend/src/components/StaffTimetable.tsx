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
  Typography,
  Select,
  FormControl,
  InputLabel,
  Tabs,
  Tab,
  Box,
} from '@mui/material';

interface Staff {
  id: number;
  name: string;
  position: string;
  department: string;
  contact: string;
}

interface Subject {
  id: number;
  name: string;
  code: string;
}

interface StaffSchedule {
  id: number;
  day: string;
  start_time: string;
  end_time: string;
  task: string;
  location: string;
  staff: {
    id: number;
    name: string;
    position: string;
  };
  subject: Subject | null;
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

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`staff-tabpanel-${index}`}
      aria-labelledby={`staff-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const StaffTimetable: React.FC = () => {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [schedules, setSchedules] = useState<StaffSchedule[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<number | ''>('');
  const [tabValue, setTabValue] = useState(0);
  const [departments, setDepartments] = useState<string[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [filteredStaff, setFilteredStaff] = useState<Staff[]>([]);

  useEffect(() => {
    fetchStaff();
    fetchSchedules();
  }, []);

  useEffect(() => {
    // Extract unique departments
    const deptSet = new Set<string>();
    staffList.forEach(staff => deptSet.add(staff.department));
    setDepartments(['All', ...Array.from(deptSet)]);
    
    // Filter staff by department
    if (selectedDepartment === 'All') {
      setFilteredStaff(staffList);
    } else {
      setFilteredStaff(staffList.filter(staff => staff.department === selectedDepartment));
    }
  }, [staffList, selectedDepartment]);

  const fetchStaff = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/staff');
      const data = await response.json();
      setStaffList(data);
    } catch (error) {
      console.error('Error fetching staff:', error);
    }
  };

  const fetchSchedules = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/staff/schedule');
      const data = await response.json();
      setSchedules(data);
    } catch (error) {
      console.error('Error fetching schedules:', error);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Get schedule for a specific staff member and time slot
  const getScheduleForStaff = (staffId: number, day: string, timeSlot: string) => {
    const startTime = timeSlot.split('-')[0];
    return schedules.filter(
      schedule => 
        schedule.staff.id === staffId && 
        schedule.day === day && 
        schedule.start_time === startTime
    );
  };

  // Get all staff members who have schedule at a particular time
  const getStaffForTimeSlot = (day: string, timeSlot: string) => {
    const startTime = timeSlot.split('-')[0];
    return schedules.filter(
      schedule => schedule.day === day && schedule.start_time === startTime
    );
  };

  // Rendering individual staff member's schedule
  const renderStaffSchedule = () => {
    if (!selectedStaff) return null;
    
    const staffId = Number(selectedStaff);
    const staff = staffList.find(s => s.id === staffId);
    
    if (!staff) return null;
    
    return (
      <div>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Schedule for {staff.name} - {staff.position} ({staff.department})
        </Typography>
        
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
              {timeSlots.map(timeSlot => (
                <TableRow key={timeSlot}>
                  <TableCell>{timeSlot}</TableCell>
                  {days.map(day => {
                    const scheduleItems = getScheduleForStaff(staffId, day, timeSlot);
                    return (
                      <TableCell key={`${day}-${timeSlot}`}>
                        {scheduleItems.length > 0 ? (
                          <div>
                            {scheduleItems.map(item => (
                              <div key={item.id}>
                                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                  {item.task}
                                </Typography>
                                <Typography variant="caption">
                                  {item.location}
                                </Typography>
                              </div>
                            ))}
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
      </div>
    );
  };

  // Rendering department schedule view
  const renderDepartmentSchedule = () => {
    return (
      <div>
        <FormControl sx={{ mb: 2, minWidth: 200 }}>
          <InputLabel id="department-select-label">Department</InputLabel>
          <Select
            labelId="department-select-label"
            value={selectedDepartment}
            label="Department"
            onChange={(e) => setSelectedDepartment(e.target.value as string)}
          >
            {departments.map(dept => (
              <MenuItem key={dept} value={dept}>{dept}</MenuItem>
            ))}
          </Select>
        </FormControl>
        
        <Typography variant="h6" sx={{ mb: 2 }}>
          Staff in {selectedDepartment} Department
        </Typography>
        
        <Box sx={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: 2 
        }}>
          {filteredStaff.map(staff => (
            <Box 
              key={staff.id} 
              sx={{ 
                width: { 
                  xs: '100%', 
                  sm: 'calc(50% - 16px)', 
                  md: 'calc(33% - 16px)' 
                },
                p: 2,
                bgcolor: 'background.paper',
                borderRadius: 1,
                boxShadow: 1
              }}
            >
              <Typography variant="subtitle1">{staff.name}</Typography>
              <Typography variant="body2">{staff.position}</Typography>
              <Button 
                variant="outlined" 
                size="small" 
                sx={{ mt: 1 }}
                onClick={() => {
                  setSelectedStaff(staff.id);
                  setTabValue(0);
                }}
              >
                View Schedule
              </Button>
            </Box>
          ))}
        </Box>
      </div>
    );
  };

  // Rendering master schedule view
  const renderMasterSchedule = () => {
    return (
      <div>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Master Staff Schedule
        </Typography>
        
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
              {timeSlots.map(timeSlot => (
                <TableRow key={timeSlot}>
                  <TableCell>{timeSlot}</TableCell>
                  {days.map(day => {
                    const staffAtTime = getStaffForTimeSlot(day, timeSlot);
                    return (
                      <TableCell key={`${day}-${timeSlot}`}>
                        {staffAtTime.length > 0 ? (
                          <div style={{ maxHeight: '120px', overflow: 'auto' }}>
                            {staffAtTime.map(item => (
                              <div key={item.id} style={{ marginBottom: '8px' }}>
                                <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                                  {item.staff.name}:
                                </Typography>
                                <Typography variant="caption" display="block">
                                  {item.task}
                                </Typography>
                              </div>
                            ))}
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
      </div>
    );
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Staff Timetable
      </Typography>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="Individual Schedule" />
          <Tab label="Department View" />
          <Tab label="Master Schedule" />
        </Tabs>
      </Box>
      
      <TabPanel value={tabValue} index={0}>
        <FormControl sx={{ mb: 3, minWidth: 300 }}>
          <InputLabel id="staff-select-label">Select Staff Member</InputLabel>
          <Select
            labelId="staff-select-label"
            value={selectedStaff}
            label="Select Staff Member"
            onChange={(e) => setSelectedStaff(e.target.value as number)}
          >
            {staffList.map(staff => (
              <MenuItem key={staff.id} value={staff.id}>
                {staff.name} - {staff.position} ({staff.department})
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        
        {renderStaffSchedule()}
      </TabPanel>
      
      <TabPanel value={tabValue} index={1}>
        {renderDepartmentSchedule()}
      </TabPanel>
      
      <TabPanel value={tabValue} index={2}>
        {renderMasterSchedule()}
      </TabPanel>
    </div>
  );
};

export default StaffTimetable; 