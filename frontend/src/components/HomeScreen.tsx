import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  Stepper,
  Step,
  StepLabel,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  ListItemSecondaryAction,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon, School as SchoolIcon } from '@mui/icons-material';

interface TimingConfig {
  startTime: string;
  endTime: string;
  lectureDuration: number;
  breaks: {
    startTime: string;
    endTime: string;
    label: string;
  }[];
}

interface SubjectConfig {
  name: string;
  code: string;
  teacher: string;
}

interface StaffMember {
  name: string;
  position: string;
  department: string;
  assignedSubjects: string[];
}

interface ClassDivisionConfig {
  classes: number;
  divisionsPerClass: number;
  namingFormat: string; // e.g., "Class {class} - {division}"
}

const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const [showNewTimetableForm, setShowNewTimetableForm] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [timingConfig, setTimingConfig] = useState<TimingConfig>({
    startTime: '08:00',
    endTime: '15:00',
    lectureDuration: 45,
    breaks: [{ startTime: '10:30', endTime: '10:45', label: 'Morning Break' }],
  });
  const [subjects, setSubjects] = useState<SubjectConfig[]>([
    { name: 'Gujarati', code: 'GUJ', teacher: 'Mrs. Patel' },
    { name: 'Math', code: 'MTH', teacher: 'Mr. Sharma' },
    { name: 'Hindi', code: 'HIN', teacher: 'Mrs. Verma' },
    { name: 'Arts', code: 'ART', teacher: 'Ms. Shah' },
    { name: 'Science', code: 'SCI', teacher: 'Mr. Desai' },
    { name: 'EVS', code: 'EVS', teacher: 'Mrs. Joshi' },
    { name: 'English', code: 'ENG', teacher: 'Ms. Williams' },
    { name: 'Craft', code: 'CRF', teacher: 'Mr. Mehta' },
    { name: 'Drawing', code: 'DRW', teacher: 'Ms. Rao' },
  ]);
  const [newSubject, setNewSubject] = useState<SubjectConfig>({ name: '', code: '', teacher: '' });
  const [includeStaffTimetable, setIncludeStaffTimetable] = useState(true);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [newStaffMember, setNewStaffMember] = useState<StaffMember>({ 
    name: '', 
    position: 'Teacher', 
    department: '', 
    assignedSubjects: [] 
  });
  const [editingSubjectIndex, setEditingSubjectIndex] = useState<number | null>(null);
  const [classDivisionDialogOpen, setClassDivisionDialogOpen] = useState(false);
  const [classDivisionConfig, setClassDivisionConfig] = useState<ClassDivisionConfig>({
    classes: 5,
    divisionsPerClass: 2,
    namingFormat: "Class {class} - {division}"
  });

  const steps = ['Timing Configuration', 'Subject Configuration', 'Staff Configuration', 'Review'];

  const handleViewSample = () => {
    navigate('/');
  };

  const handleCreateNew = () => {
    setShowNewTimetableForm(true);
  };

  const handleViewClassTimetables = () => {
    navigate('/class-timetable');
  };

  const handleNext = () => {
    if (activeStep === steps.length - 1) {
      // Final step - actually create the timetable
      handleCreateTimetable();
    } else {
      setActiveStep((prevStep) => prevStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleCreateTimetable = () => {
    // Create timetables based on the class/division configuration
    if (classDivisionConfig.classes > 0 && classDivisionConfig.divisionsPerClass > 0) {
      console.log(`Creating timetables for ${classDivisionConfig.classes} classes with ${classDivisionConfig.divisionsPerClass} divisions each`);
      // Here you would generate multiple timetables based on the configuration
      // For now, we'll just navigate to the sample timetable
    }
    navigate('/');
  };

  const handleAddBreak = () => {
    setTimingConfig({
      ...timingConfig,
      breaks: [
        ...timingConfig.breaks,
        { startTime: '', endTime: '', label: `Break ${timingConfig.breaks.length + 1}` },
      ],
    });
  };

  const handleRemoveBreak = (index: number) => {
    const newBreaks = [...timingConfig.breaks];
    newBreaks.splice(index, 1);
    setTimingConfig({
      ...timingConfig,
      breaks: newBreaks,
    });
  };

  const handleBreakChange = (index: number, field: string, value: string) => {
    const newBreaks = [...timingConfig.breaks];
    newBreaks[index] = { ...newBreaks[index], [field]: value };
    setTimingConfig({
      ...timingConfig,
      breaks: newBreaks,
    });
  };

  const handleAddSubject = () => {
    if (newSubject.name && newSubject.code) {
      setSubjects([...subjects, newSubject]);
      setNewSubject({ name: '', code: '', teacher: '' });
    }
  };

  const handleRemoveSubject = (index: number) => {
    const newSubjects = [...subjects];
    newSubjects.splice(index, 1);
    setSubjects(newSubjects);
  };

  const handleAddStaffMember = () => {
    if (newStaffMember.name && newStaffMember.department) {
      setStaffMembers([...staffMembers, newStaffMember]);
      setNewStaffMember({ name: '', position: 'Teacher', department: '', assignedSubjects: [] });
    }
  };

  const handleRemoveStaffMember = (index: number) => {
    const newStaffMembers = [...staffMembers];
    newStaffMembers.splice(index, 1);
    setStaffMembers(newStaffMembers);
  };

  const handleStaffAssignSubject = (staffIndex: number, subjectName: string, checked: boolean) => {
    const updatedStaffMembers = [...staffMembers];
    const staff = updatedStaffMembers[staffIndex];
    
    if (checked) {
      staff.assignedSubjects = [...staff.assignedSubjects, subjectName];
    } else {
      staff.assignedSubjects = staff.assignedSubjects.filter(subject => subject !== subjectName);
    }
    
    setStaffMembers(updatedStaffMembers);
  };

  const handleClassDivisionsChange = (field: keyof ClassDivisionConfig, value: string | number) => {
    setClassDivisionConfig({
      ...classDivisionConfig,
      [field]: value
    });
  };

  // Render different steps based on activeStep
  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Configure Timetable Timings
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ width: { xs: '100%', sm: '48%' } }}>
                <TextField
                  label="School Day Start Time"
                  type="time"
                  value={timingConfig.startTime}
                  onChange={(e) => setTimingConfig({ ...timingConfig, startTime: e.target.value })}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Box>
              <Box sx={{ width: { xs: '100%', sm: '48%' } }}>
                <TextField
                  label="School Day End Time"
                  type="time"
                  value={timingConfig.endTime}
                  onChange={(e) => setTimingConfig({ ...timingConfig, endTime: e.target.value })}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Box>
              <Box sx={{ width: '100%', mt: 2 }}>
                <TextField
                  label="Lecture Duration (minutes)"
                  type="number"
                  value={timingConfig.lectureDuration}
                  onChange={(e) => setTimingConfig({ ...timingConfig, lectureDuration: parseInt(e.target.value) })}
                  fullWidth
                />
              </Box>
              <Box sx={{ width: '100%', mt: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Breaks
                </Typography>
                {timingConfig.breaks.map((breakItem, index) => (
                  <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <TextField
                      label="Label"
                      value={breakItem.label}
                      onChange={(e) => handleBreakChange(index, 'label', e.target.value)}
                      sx={{ mr: 2, flexGrow: 1 }}
                    />
                    <TextField
                      label="Start Time"
                      type="time"
                      value={breakItem.startTime}
                      onChange={(e) => handleBreakChange(index, 'startTime', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      sx={{ mr: 2, width: 120 }}
                    />
                    <TextField
                      label="End Time"
                      type="time"
                      value={breakItem.endTime}
                      onChange={(e) => handleBreakChange(index, 'endTime', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      sx={{ mr: 2, width: 120 }}
                    />
                    <IconButton onClick={() => handleRemoveBreak(index)} color="error">
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                ))}
                <Button startIcon={<AddIcon />} onClick={handleAddBreak}>
                  Add Break
                </Button>
              </Box>
            </Box>
          </Box>
        );
      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Configure Subjects
            </Typography>
            <List>
              {subjects.map((subject, index) => (
                <ListItem key={index}>
                  <ListItemText 
                    primary={subject.name} 
                    secondary={`Code: ${subject.code}, Teacher: ${subject.teacher}`} 
                  />
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton 
                      edge="end" 
                      onClick={() => {
                        // Create a copy of the subject for editing
                        setNewSubject({...subject});
                        // Open dialog or show edit form
                        setEditingSubjectIndex(index);
                      }} 
                      color="primary"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton edge="end" onClick={() => handleRemoveSubject(index)} color="error">
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </ListItem>
              ))}
            </List>

            {editingSubjectIndex !== null ? (
              <Box sx={{ mt: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Edit Subject
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                  <Box sx={{ width: { xs: '100%', sm: '32%' } }}>
                    <TextField
                      label="Subject Name"
                      value={newSubject.name}
                      onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                      fullWidth
                    />
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '32%' } }}>
                    <TextField
                      label="Subject Code"
                      value={newSubject.code}
                      onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                      fullWidth
                    />
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '32%' } }}>
                    <TextField
                      label="Teacher"
                      value={newSubject.teacher}
                      onChange={(e) => setNewSubject({ ...newSubject, teacher: e.target.value })}
                      fullWidth
                    />
                  </Box>
                  <Box sx={{ width: '100%', mt: 1, display: 'flex', gap: 1 }}>
                    <Button
                      variant="contained" 
                      onClick={() => {
                        // Update the subject at the editing index
                        const updatedSubjects = [...subjects];
                        updatedSubjects[editingSubjectIndex] = newSubject;
                        setSubjects(updatedSubjects);
                        // Reset editing state
                        setEditingSubjectIndex(null);
                        setNewSubject({ name: '', code: '', teacher: '' });
                      }}
                    >
                      Save Changes
                    </Button>
                    <Button 
                      onClick={() => {
                        // Cancel editing
                        setEditingSubjectIndex(null);
                        setNewSubject({ name: '', code: '', teacher: '' });
                      }}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Box>
              </Box>
            ) : (
              <>
                <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
                  Add New Subject
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                  <Box sx={{ width: { xs: '100%', sm: '32%' } }}>
                    <TextField
                      label="Subject Name"
                      value={newSubject.name}
                      onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                      fullWidth
                    />
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '32%' } }}>
                    <TextField
                      label="Subject Code"
                      value={newSubject.code}
                      onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                      fullWidth
                    />
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '32%' } }}>
                    <TextField
                      label="Teacher"
                      value={newSubject.teacher}
                      onChange={(e) => setNewSubject({ ...newSubject, teacher: e.target.value })}
                      fullWidth
                    />
                  </Box>
                  <Box sx={{ width: '100%', mt: 1 }}>
                    <Button startIcon={<AddIcon />} onClick={handleAddSubject}>
                      Add Subject
                    </Button>
                  </Box>
                </Box>
              </>
            )}
          </Box>
        );
      case 2:
        return (
          <Box>
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={includeStaffTimetable}
                    onChange={(e) => setIncludeStaffTimetable(e.target.checked)}
                  />
                }
                label="Include Staff Timetable"
              />
            </FormGroup>
            
            {includeStaffTimetable && (
              <>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Configure Staff
                </Typography>
                <Box sx={{ mb: 4 }}>
                  {staffMembers.map((staff, staffIndex) => (
                    <Paper key={staffIndex} sx={{ p: 2, mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="subtitle1">
                          {staff.name} - {staff.position} ({staff.department})
                        </Typography>
                        <IconButton onClick={() => handleRemoveStaffMember(staffIndex)} color="error">
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                      <Typography variant="subtitle2" gutterBottom>
                        Assigned Subjects:
                      </Typography>
                      <FormGroup row>
                        {subjects.map((subject, subjectIndex) => (
                          <FormControlLabel
                            key={subjectIndex}
                            control={
                              <Checkbox
                                checked={staff.assignedSubjects.includes(subject.name)}
                                onChange={(e) => handleStaffAssignSubject(staffIndex, subject.name, e.target.checked)}
                              />
                            }
                            label={subject.name}
                          />
                        ))}
                      </FormGroup>
                    </Paper>
                  ))}
                </Box>
                
                <Typography variant="subtitle1" gutterBottom>
                  Add New Staff Member
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                  <Box sx={{ width: { xs: '100%', sm: '32%' } }}>
                    <TextField
                      label="Staff Name"
                      value={newStaffMember.name}
                      onChange={(e) => setNewStaffMember({ ...newStaffMember, name: e.target.value })}
                      fullWidth
                    />
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '32%' } }}>
                    <FormControl fullWidth>
                      <InputLabel id="position-label">Position</InputLabel>
                      <Select
                        labelId="position-label"
                        value={newStaffMember.position}
                        label="Position"
                        onChange={(e) => setNewStaffMember({ ...newStaffMember, position: e.target.value })}
                      >
                        <MenuItem value="Teacher">Teacher</MenuItem>
                        <MenuItem value="Senior Teacher">Senior Teacher</MenuItem>
                        <MenuItem value="Principal">Principal</MenuItem>
                        <MenuItem value="Vice Principal">Vice Principal</MenuItem>
                        <MenuItem value="Administrator">Administrator</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                  <Box sx={{ width: { xs: '100%', sm: '32%' } }}>
                    <TextField
                      label="Department"
                      value={newStaffMember.department}
                      onChange={(e) => setNewStaffMember({ ...newStaffMember, department: e.target.value })}
                      fullWidth
                    />
                  </Box>
                  <Box sx={{ width: '100%', mt: 1 }}>
                    <Button startIcon={<AddIcon />} onClick={handleAddStaffMember}>
                      Add Staff Member
                    </Button>
                  </Box>
                </Box>
              </>
            )}
          </Box>
        );
      case 3:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Review Configuration
            </Typography>
            <Typography variant="subtitle1" gutterBottom>
              Timing Configuration
            </Typography>
            <Typography>
              School Hours: {timingConfig.startTime} - {timingConfig.endTime}
            </Typography>
            <Typography>
              Lecture Duration: {timingConfig.lectureDuration} minutes
            </Typography>
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
              Breaks:
            </Typography>
            <List dense>
              {timingConfig.breaks.map((breakItem, index) => (
                <ListItem key={index}>
                  <ListItemText 
                    primary={breakItem.label} 
                    secondary={`${breakItem.startTime} - ${breakItem.endTime}`} 
                  />
                </ListItem>
              ))}
            </List>
            
            <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
              Subjects ({subjects.length})
            </Typography>
            <List dense>
              {subjects.map((subject, index) => (
                <ListItem key={index}>
                  <ListItemText 
                    primary={subject.name} 
                    secondary={`Code: ${subject.code}, Teacher: ${subject.teacher}`} 
                  />
                </ListItem>
              ))}
            </List>
            
            {includeStaffTimetable && (
              <>
                <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
                  Staff ({staffMembers.length})
                </Typography>
                <List dense>
                  {staffMembers.map((staff, index) => (
                    <ListItem key={index}>
                      <ListItemText 
                        primary={`${staff.name} - ${staff.position}`} 
                        secondary={
                          <>
                            <Typography variant="body2">Department: {staff.department}</Typography>
                            <Typography variant="body2">
                              Assigned Subjects: {staff.assignedSubjects.join(', ') || 'None'}
                            </Typography>
                          </>
                        } 
                      />
                    </ListItem>
                  ))}
                </List>
              </>
            )}
          </Box>
        );
      default:
        return 'Unknown step';
    }
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 2 }}>
      {!showNewTimetableForm ? (
        <>
          <Typography variant="h4" gutterBottom align="center">
            Timetable Manager
          </Typography>
          <Typography variant="subtitle1" gutterBottom align="center" sx={{ mb: 4 }}>
            Create and manage school timetables efficiently
          </Typography>
          
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, justifyContent: 'center' }}>
            <Box sx={{ width: { xs: '100%', sm: '45%' } }}>
              <Paper 
                sx={{ 
                  p: 3, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center',
                  height: '100%',
                  '&:hover': { boxShadow: 6 }
                }}
              >
                <Typography variant="h5" gutterBottom>
                  View Sample Timetable
                </Typography>
                <Typography variant="body2" sx={{ mb: 2, textAlign: 'center' }}>
                  View a pre-configured sample timetable with subjects and staff schedules.
                </Typography>
                <Button variant="contained" onClick={handleViewSample} sx={{ mt: 'auto' }}>
                  View Sample
                </Button>
              </Paper>
            </Box>
            <Box sx={{ width: { xs: '100%', sm: '45%' } }}>
              <Paper 
                sx={{ 
                  p: 3, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center',
                  height: '100%',
                  '&:hover': { boxShadow: 6 }
                }}
              >
                <Typography variant="h5" gutterBottom>
                  Create New Timetable
                </Typography>
                <Typography variant="body2" sx={{ mb: 2, textAlign: 'center' }}>
                  Create a custom timetable with your own timings, subjects, and staff configuration.
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center', mt: 'auto' }}>
                  <Button 
                    variant="outlined" 
                    startIcon={<SchoolIcon />} 
                    onClick={() => setClassDivisionDialogOpen(true)}
                    sx={{ width: '100%' }}
                  >
                    Configure Classes & Divisions
                  </Button>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    onClick={handleCreateNew}
                    sx={{ width: '100%' }}
                  >
                    Create New
                  </Button>
                </Box>
              </Paper>
            </Box>
            
            {/* New Box for class timetables */}
            <Box sx={{ width: { xs: '100%', sm: '45%' } }}>
              <Paper 
                sx={{ 
                  p: 3, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center',
                  height: '100%',
                  '&:hover': { boxShadow: 6 }
                }}
              >
                <Typography variant="h5" gutterBottom>
                  View Class Timetables
                </Typography>
                <Typography variant="body2" sx={{ mb: 2, textAlign: 'center' }}>
                  View individual timetables for each class and division in your school.
                </Typography>
                <Button 
                  variant="contained" 
                  color="secondary" 
                  onClick={handleViewClassTimetables} 
                  sx={{ mt: 'auto' }}
                >
                  View Class Timetables
                </Button>
              </Paper>
            </Box>
          </Box>

          {/* Class and Division Configuration Dialog */}
          <Dialog open={classDivisionDialogOpen} onClose={() => setClassDivisionDialogOpen(false)}>
            <DialogTitle>Configure Classes and Divisions</DialogTitle>
            <DialogContent>
              <Box sx={{ mt: 2, width: '100%', minWidth: '300px' }}>
                <Typography variant="body2" gutterBottom>
                  Specify how many classes and divisions your school has to generate appropriate timetables.
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <TextField
                    label="Number of Classes"
                    type="number"
                    fullWidth
                    value={classDivisionConfig.classes}
                    onChange={(e) => handleClassDivisionsChange('classes', parseInt(e.target.value) || 1)}
                    InputProps={{ inputProps: { min: 1, max: 12 } }}
                    margin="normal"
                  />
                  <TextField
                    label="Divisions per Class"
                    type="number"
                    fullWidth
                    value={classDivisionConfig.divisionsPerClass}
                    onChange={(e) => handleClassDivisionsChange('divisionsPerClass', parseInt(e.target.value) || 1)}
                    InputProps={{ inputProps: { min: 1, max: 10 } }}
                    margin="normal"
                  />
                  <TextField
                    label="Naming Format"
                    fullWidth
                    value={classDivisionConfig.namingFormat}
                    onChange={(e) => handleClassDivisionsChange('namingFormat', e.target.value)}
                    helperText="Use {class} and {division} as placeholders"
                    margin="normal"
                  />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    Preview: {classDivisionConfig.namingFormat.replace('{class}', '5').replace('{division}', 'A')}
                  </Typography>
                </Box>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setClassDivisionDialogOpen(false)}>Cancel</Button>
              <Button 
                onClick={() => {
                  setClassDivisionDialogOpen(false);
                  // You can also trigger timetable creation directly here if needed
                }}
                variant="contained"
              >
                Save Configuration
              </Button>
            </DialogActions>
          </Dialog>
        </>
      ) : (
        <>
          <Typography variant="h4" gutterBottom>
            Create New Timetable
          </Typography>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          
          <Paper sx={{ p: 3, mb: 3 }}>
            {getStepContent(activeStep)}
          </Paper>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button 
              disabled={activeStep === 0} 
              onClick={handleBack}
            >
              Back
            </Button>
            <Button 
              variant="contained" 
              onClick={handleNext}
            >
              {activeStep === steps.length - 1 ? 'Create Timetable' : 'Next'}
            </Button>
          </Box>
        </>
      )}
    </Box>
  );
};

export default HomeScreen; 