import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Trash2, 
  Edit2,
  Save,
  X,
  Download,
  Loader2
} from 'lucide-react';
import { DashboardLayout } from '../components/Navbar';
import { Card, CardContent, CardHeader, Button, Badge, Input } from '../components';
import { resumeApi } from '../lib/api';
import { formatDate, cn } from '../lib/utils';
import type { Resume } from '../types';

const mockResume: Resume = {
  id: '1',
  profileId: '1',
  fileName: 'john_doe_resume.pdf',
  fileUrl: '/uploads/resume.pdf',
  fileSize: 245000,
  mimeType: 'application/pdf',
  isPrimary: true,
  version: 1,
  createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  parsedData: {
    name: 'John Doe',
    email: 'john.doe@email.com',
    phone: '+1 (555) 123-4567',
    linkedin: 'linkedin.com/in/johndoe',
    skills: ['React', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'AWS'],
    experience: [
      'Senior Developer at Tech Corp (2020 - Present)',
      'Full Stack Developer at Startup Inc (2018 - 2020)',
    ],
    education: [
      'BS Computer Science, MIT (2014 - 2018)',
    ],
  },
};

export function ResumePage() {
  const [resume, setResume] = useState<Resume | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const [editedData, setEditedData] = useState<Resume['parsedData'] | null>(null);

  useEffect(() => {
    const fetchResume = async () => {
      setIsLoading(true);
      try {
        const response = await resumeApi.get();
        if (response.success && response.data) {
          setResume(response.data);
          setEditedData(response.data.parsedData);
        } else {
          setResume(mockResume);
          setEditedData(mockResume.parsedData);
        }
      } catch {
        setResume(mockResume);
        setEditedData(mockResume.parsedData);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResume();
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setError('');

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      await handleUpload(files[0]);
    }
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      await handleUpload(files[0]);
    }
  };

  const handleUpload = async (file: File) => {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/rtf', 'text/plain'];
    const maxSize = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      setError('Please upload a PDF, DOCX, RTF, or TXT file');
      return;
    }

    if (file.size > maxSize) {
      setError('File size must be less than 5MB');
      return;
    }

    setIsUploading(true);
    setError('');

    try {
      const response = await resumeApi.upload(file);
      if (response.success && response.data) {
        setResume(response.data);
        setEditedData(response.data.parsedData);
      }
    } catch (err) {
      setError('Failed to upload resume. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    if (!editedData) return;
    
    try {
      const response = await resumeApi.update(editedData);
      if (response.success && response.data) {
        setResume({ ...resume!, parsedData: editedData });
        setIsEditing(false);
      }
    } catch (err) {
      setError('Failed to save changes. Please try again.');
    }
  };

  const handleCancel = () => {
    setEditedData(resume?.parsedData);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this resume?')) return;
    
    try {
      await resumeApi.delete();
      setResume(null);
      setEditedData(null);
    } catch (err) {
      setError('Failed to delete resume. Please try again.');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl text-text-primary mb-1">
            Resume
          </h1>
          <p className="text-text-secondary">
            Upload and manage your resume for job applications
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-sm text-red-400">{error}</p>
          </motion.div>
        )}

        {isLoading ? (
          <Card>
            <CardContent className="p-12">
              <div className="flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
              </div>
            </CardContent>
          </Card>
        ) : !resume ? (
          <Card
            className={cn(
              'border-2 border-dashed transition-all',
              dragActive ? 'border-amber-500 bg-amber-500/5' : 'border-border'
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-500/20 to-amber-600/10 flex items-center justify-center mx-auto mb-6">
                <Upload className="w-10 h-10 text-amber-400" />
              </div>
              <h3 className="text-xl font-semibold text-text-primary mb-2">
                Upload Your Resume
              </h3>
              <p className="text-text-secondary mb-6 max-w-md mx-auto">
                Drag and drop your resume here, or click to browse. 
                We accept PDF, DOCX, RTF, and TXT files up to 5MB.
              </p>
              <label className="inline-block cursor-pointer">
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.docx,.doc,.rtf,.txt"
                  onChange={handleFileChange}
                  disabled={isUploading}
                />
                <span className="inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all hover:scale-[1.02] active:scale-[0.98] px-4 py-2.5 text-sm bg-gradient-to-r from-amber-500 to-amber-600 text-black shadow-lg shadow-amber-500/20">
                  {isUploading ? 'Uploading...' : 'Choose File'}
                </span>
              </label>
            </CardContent>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-amber-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-text-primary">{resume.fileName}</h3>
                      <p className="text-sm text-text-secondary">
                        {resume.parsedData?.name || 'No name detected'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {resume.isPrimary && (
                      <Badge variant="success">Primary</Badge>
                    )}
                    {isEditing ? (
                      <>
                        <Button size="sm" onClick={handleSave}>
                          <Save className="w-4 h-4" />
                          Save
                        </Button>
                        <Button size="sm" variant="ghost" onClick={handleCancel}>
                          <X className="w-4 h-4" />
                        </Button>
                      </>
                    ) : (
                      <Button size="sm" variant="ghost" onClick={() => setIsEditing(true)}>
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {isEditing && editedData ? (
                    <div className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <Input
                          label="Name"
                          value={editedData.name || ''}
                          onChange={(e) => setEditedData({ ...editedData, name: e.target.value })}
                        />
                        <Input
                          label="Email"
                          value={editedData.email || ''}
                          onChange={(e) => setEditedData({ ...editedData, email: e.target.value })}
                        />
                        <Input
                          label="Phone"
                          value={editedData.phone || ''}
                          onChange={(e) => setEditedData({ ...editedData, phone: e.target.value })}
                        />
                        <Input
                          label="LinkedIn"
                          value={editedData.linkedin || ''}
                          onChange={(e) => setEditedData({ ...editedData, linkedin: e.target.value })}
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm text-text-secondary mb-2 block">Skills</label>
                        <div className="flex flex-wrap gap-2">
                          {(editedData.skills || []).map((skill, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-bg-secondary text-sm text-text-secondary"
                            >
                              {skill}
                              <button
                                onClick={() => {
                                  const newSkills = [...(editedData.skills || [])];
                                  newSkills.splice(i, 1);
                                  setEditedData({ ...editedData, skills: newSkills });
                                }}
                                className="hover:text-red-400"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                          <input
                            type="text"
                            placeholder="Add skill..."
                            className="px-3 py-1 rounded-full bg-bg-secondary text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const value = (e.target as HTMLInputElement).value.trim();
                                if (value) {
                                  setEditedData({
                                    ...editedData,
                                    skills: [...(editedData.skills || []), value],
                                  });
                                  (e.target as HTMLInputElement).value = '';
                                }
                              }
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-sm text-text-secondary mb-2 block">Experience</label>
                        <div className="space-y-2">
                          {(editedData.experience || []).map((exp, i) => (
                            <div
                              key={i}
                              className="flex items-center gap-2 p-3 rounded-lg bg-bg-secondary"
                            >
                              <span className="text-sm text-text-secondary flex-1">{exp}</span>
                              <button
                                onClick={() => {
                                  const newExp = [...(editedData.experience || [])];
                                  newExp.splice(i, 1);
                                  setEditedData({ ...editedData, experience: newExp });
                                }}
                                className="text-text-muted hover:text-red-400"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm text-text-secondary mb-1 block">Email</label>
                          <p className="text-text-primary">{resume.parsedData?.email || 'Not detected'}</p>
                        </div>
                        <div>
                          <label className="text-sm text-text-secondary mb-1 block">Phone</label>
                          <p className="text-text-primary">{resume.parsedData?.phone || 'Not detected'}</p>
                        </div>
                        <div>
                          <label className="text-sm text-text-secondary mb-1 block">LinkedIn</label>
                          <p className="text-text-primary">{resume.parsedData?.linkedin || 'Not detected'}</p>
                        </div>
                        <div>
                          <label className="text-sm text-text-secondary mb-1 block">Uploaded</label>
                          <p className="text-text-primary">{formatDate(resume.createdAt)}</p>
                        </div>
                      </div>

                      {resume.parsedData?.skills && resume.parsedData.skills.length > 0 && (
                        <div>
                          <label className="text-sm text-text-secondary mb-2 block">Skills</label>
                          <div className="flex flex-wrap gap-2">
                            {resume.parsedData.skills.map((skill, i) => (
                              <span
                                key={i}
                                className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-sm"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {resume.parsedData?.experience && resume.parsedData.experience.length > 0 && (
                        <div>
                          <label className="text-sm text-text-secondary mb-2 block">Experience</label>
                          <div className="space-y-2">
                            {resume.parsedData.experience.map((exp, i) => (
                              <div
                                key={i}
                                className="p-3 rounded-lg bg-bg-secondary"
                              >
                                <p className="text-sm text-text-primary">{exp}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {resume.parsedData?.education && resume.parsedData.education.length > 0 && (
                        <div>
                          <label className="text-sm text-text-secondary mb-2 block">Education</label>
                          <div className="space-y-2">
                            {resume.parsedData.education.map((edu, i) => (
                              <div
                                key={i}
                                className="p-3 rounded-lg bg-bg-secondary"
                              >
                                <p className="text-sm text-text-primary">{edu}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-medium text-text-primary mb-4">Actions</h3>
                  <div className="space-y-3">
                    <Button variant="secondary" className="w-full justify-start">
                      <Download className="w-4 h-4" />
                      Download Resume
                    </Button>
                    <Button variant="secondary" className="w-full justify-start">
                      <Upload className="w-4 h-4" />
                      Upload New Version
                    </Button>
                    <Button 
                      variant="danger" 
                      className="w-full justify-start"
                      onClick={handleDelete}
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Resume
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border-amber-500/20">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <CheckCircle2 className="w-5 h-5 text-amber-400" />
                    <h3 className="font-medium text-text-primary">AI Parsed</h3>
                  </div>
                  <p className="text-sm text-text-secondary">
                    Your resume has been automatically parsed by AI. You can edit the extracted information above to ensure accuracy.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
