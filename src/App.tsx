import React, { useState, useEffect, createContext, useContext } from 'react';
import { 
  AlertCircle, CheckCircle2, LayoutDashboard, BookPlus, Library, Menu, X, 
  Search, BookOpen, Plus, Trash2, Edit, Users, ShieldAlert, Clock, Info, Check, LogOut
} from 'lucide-react';

// ==========================================
// GLOBAL CONTEXTS & DATA
// ==========================================
const AuthContext = createContext<any>({});
const ToastContext = createContext<any>({});

const DUMMY_COURSES = [
  { id: '1', code: 'CSC101', title: 'Introduction to Computer Science', credits: 3, department: 'Computer Science', level: 100 },
  { id: '2', code: 'CSC201', title: 'Data Structures & Algorithms', credits: 3, department: 'Computer Science', level: 200 },
  { id: '3', code: 'CSC301', title: 'Database Management Systems', credits: 3, department: 'Computer Science', level: 300 },
  { id: '4', code: 'MTH101', title: 'Calculus I', credits: 3, department: 'Mathematics', level: 100 },
  { id: '5', code: 'MTH102', title: 'Calculus II', credits: 3, department: 'Mathematics', level: 100 },
  { id: '6', code: 'PHY101', title: 'Physics I', credits: 4, department: 'Physics', level: 100 },
];

const DUMMY_STUDENTS = [
  { id: 's1', matric: 'U12/3456', name: 'John Doe', department: 'Computer Science' },
  { id: 's2', matric: 'U12/7890', name: 'Jane Smith', department: 'Mathematics' },
  { id: 's3', matric: 'U12/1111', name: 'Alice Johnson', department: 'Physics' },
];

const DUMMY_REGISTRATIONS = [
  { id: 'r1', studentId: 's1', courseId: '1' },
  { id: 'r2', studentId: 's1', courseId: '4' },
  { id: 'r3', studentId: 's2', courseId: '2' },
];

// ==========================================
// TOAST NOTIFICATION SYSTEM
// ==========================================
const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<any[]>([]);

  const addToast = (message: string, type = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
        {toasts.map((toast) => (
          <div key={toast.id} className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.05)] text-sm font-medium animate-in slide-in-from-right-8 duration-300 ${
            toast.type === 'error' ? 'bg-red-100 text-red-800 border border-red-200' : 
            toast.type === 'success' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 
            'bg-slate-800 text-white'
          }`}>
            {toast.type === 'error' && <AlertCircle className="w-5 h-5" />}
            {toast.type === 'success' && <CheckCircle2 className="w-5 h-5" />}
            {toast.type === 'info' && <Info className="w-5 h-5" />}
            {toast.message}
            <button onClick={() => removeToast(toast.id)} className="ml-2 opacity-70 hover:opacity-100 transition-opacity"><X className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);

// ==========================================
// MAIN APP COMPONENT
// ==========================================
export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}

function AppContent() {
  const [user, setUser] = useState({ id: 's1', matric: 'U12/3456', name: 'John Doe', role: 'student' });
  const [currentRoute, setCurrentRoute] = useState('/dashboard');
  const [courses, setCourses] = useState(DUMMY_COURSES);
  const [registrations, setRegistrations] = useState(DUMMY_REGISTRATIONS);
  const [students] = useState(DUMMY_STUDENTS);
  const { addToast } = useToast();

  const toggleRole = () => {
    if (user.role === 'student') {
      setUser({ id: 'admin', matric: 'ADMIN', name: 'System Admin', role: 'admin' });
      setCurrentRoute('/admin/courses');
      addToast('Switched to Admin View', 'success');
    } else {
      setUser({ id: 's1', matric: 'U12/3456', name: 'John Doe', role: 'student' });
      setCurrentRoute('/dashboard');
      addToast('Switched to Student View', 'success');
    }
  };

  return (
    <AuthContext.Provider value={{ user, toggleRole, currentRoute, setCurrentRoute, courses, setCourses, registrations, setRegistrations, students }}>
      <div className="font-sans text-slate-900 selection:bg-sky-100 min-h-screen">
        <ProtectedLayout />
      </div>
    </AuthContext.Provider>
  );
}

// ==========================================
// SHARED UI & SKELETONS
// ==========================================
const SkeletonTable = ({ rows = 5 }) => (
  <div className="bg-white rounded-lg border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden animate-pulse">
    <div className="h-12 bg-slate-100 border-b border-slate-200"></div>
    <div className="divide-y divide-slate-100">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="p-4 flex justify-between">
          <div className="flex gap-4">
            <div className="h-4 w-24 bg-slate-200 rounded"></div>
            <div className="h-4 w-48 bg-slate-200 rounded hidden sm:block"></div>
          </div>
          <div className="h-4 w-16 bg-slate-200 rounded"></div>
        </div>
      ))}
    </div>
  </div>
);

const SkeletonCard = () => (
  <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] animate-pulse h-32 flex flex-col justify-between">
    <div className="h-3 w-24 bg-slate-200 rounded"></div>
    <div className="h-8 w-16 bg-slate-200 rounded"></div>
  </div>
);

const Input = ({ label, icon: Icon, error, ...props }: any) => (
  <div className="mb-4 w-full">
    {label && <label className="block text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] mb-1.5">{label}</label>}
    <div className="relative">
      {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />}
      <input className={`w-full ${Icon ? 'pl-9' : 'px-3'} pr-3 py-2 bg-white border rounded-md text-[0.875rem] transition-all outline-none ${error ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200/50 bg-red-50' : 'border-slate-300 focus:border-sky-400 focus:ring-2 focus:ring-sky-100'} text-slate-900 placeholder-slate-400`} {...props} />
    </div>
    {error && <div className="flex items-center mt-1.5 text-red-500 text-xs font-medium animate-in fade-in"><AlertCircle className="w-3.5 h-3.5 mr-1" />{error}</div>}
  </div>
);

const Button = ({ children, variant = 'primary', icon: Icon, className = '', isLoading, ...props }: any) => {
  const baseStyle = "flex items-center justify-center py-1.5 px-4 rounded-md text-[0.875rem] font-medium transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";
  const variants: any = {
    primary: "bg-slate-900 hover:bg-slate-800 text-white shadow-[0_1px_3px_rgba(0,0,0,0.05)] focus:ring-2 focus:ring-slate-200",
    secondary: "bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm",
    danger: "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
  };
  return (
    <button className={`w-full ${baseStyle} ${variants[variant]} ${className}`} disabled={isLoading || props.disabled} {...props}>
      {isLoading ? <svg className="animate-spin h-4 w-4 mr-2 text-current" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg> : (Icon && <Icon className="w-4 h-4 mr-2" />)}
      {children}
    </button>
  );
};

// ==========================================
// STUDENT DASHBOARD
// ==========================================
const StudentDashboard = () => {
  const { user, courses, registrations } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [registeredCourses, setRegisteredCourses] = useState<any[]>([]);
  
  const MAX_CREDITS = 24;

  useEffect(() => {
    const fetchRegistrations = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      const userRegs = registrations.filter((r: any) => r.studentId === user.id);
      const myCourses = userRegs.map((r: any) => courses.find((c: any) => c.id === r.courseId)).filter(Boolean);
      setRegisteredCourses(myCourses);
      setLoading(false);
    };
    if (user) fetchRegistrations();
  }, [user, courses, registrations]);

  const totalCredits = registeredCourses.reduce((sum, course) => sum + course.credits, 0);
  const remainingCredits = MAX_CREDITS - totalCredits;

  let statusText = "Not Started";
  let statusClasses = "bg-red-50 border border-red-200 text-red-800";
  let StatusIcon = AlertCircle;
  let trendClass = "text-red-700";

  if (totalCredits > 0 && totalCredits < MAX_CREDITS) {
    statusText = "Incomplete";
    statusClasses = "bg-white border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] text-slate-900";
    StatusIcon = Clock;
    trendClass = "text-yellow-600";
  } else if (totalCredits === MAX_CREDITS) {
    statusText = "Registration Complete";
    statusClasses = "bg-emerald-50 border border-emerald-200 text-emerald-800";
    StatusIcon = CheckCircle2;
    trendClass = "text-emerald-700";
  }

  return (
    <div className="max-w-6xl space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-[1.8rem] font-bold text-slate-900 mb-1">Welcome back, {user?.name}!</h1>
        <p className="text-[0.875rem] text-slate-500">Here is an overview of your course registration progress.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
        {loading ? <SkeletonCard /> : (
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col justify-center">
            <h2 className="text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] mb-4">Credit Summary</h2>
            <div className="flex items-end justify-between">
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="text-[1.8rem] font-bold text-slate-900 leading-none">{totalCredits}</span>
                  <span className="text-[0.875rem] font-medium text-slate-500">/ {MAX_CREDITS}</span>
                </div>
                <p className="text-[0.75rem] text-slate-500 mt-2 uppercase tracking-[0.05em] font-semibold">Registered Credits</p>
              </div>
              <div className="text-right">
                <span className="text-[1.2rem] font-bold text-slate-900">{remainingCredits}</span>
                <p className="text-[0.75rem] text-slate-500 mt-1 uppercase tracking-[0.05em] font-semibold">Remaining</p>
              </div>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-5 overflow-hidden">
              <div className={`h-1.5 rounded-full transition-all duration-1000 ease-out ${totalCredits === MAX_CREDITS ? 'bg-emerald-500' : 'bg-sky-500'}`} style={{ width: `${Math.min((totalCredits / MAX_CREDITS) * 100, 100)}%` }}></div>
            </div>
          </div>
        )}

        {loading ? <SkeletonCard /> : (
          <div className={`p-5 rounded-lg flex flex-col justify-center ${statusClasses}`}>
            <h2 className="text-[0.75rem] font-semibold uppercase tracking-[0.05em] mb-4 opacity-80">Current Status</h2>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white/50 flex items-center justify-center backdrop-blur-sm border border-black/5">
                <StatusIcon className={`w-6 h-6 ${trendClass}`} />
              </div>
              <div>
                <p className="text-[1.4rem] font-bold leading-tight">{statusText}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {loading ? <SkeletonTable rows={3} /> : (
        <div className="bg-white rounded-lg border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden w-full">
          <div className="px-5 py-4 border-b border-slate-200 bg-white flex justify-between items-center">
            <h2 className="font-semibold text-slate-900 flex items-center text-[0.875rem]">Registered Courses</h2>
            <span className="bg-slate-100 text-slate-700 py-1 px-2.5 rounded-full text-[0.7rem] font-semibold uppercase tracking-wide">{registeredCourses.length} Courses</span>
          </div>

          {registeredCourses.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <BookPlus className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-[0.875rem] font-medium text-slate-900 mb-1">No courses registered yet</p>
              <p className="text-[0.75rem] text-slate-500 mb-6">Head over to the Registration page to browse.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr>
                    <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Course Code</th>
                    <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Course Title</th>
                    <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Department</th>
                    <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200 text-center">Credits</th>
                  </tr>
                </thead>
                <tbody>
                  {registeredCourses.map((course) => (
                    <tr key={course.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5 border-b border-slate-100">
                         <span className="font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[0.8rem]">{course.code}</span>
                      </td>
                      <td className="px-5 py-3.5 text-[0.875rem] border-b border-slate-100 font-medium text-slate-900">{course.title}</td>
                      <td className="px-5 py-3.5 text-[0.875rem] border-b border-slate-100 text-slate-600">{course.department}</td>
                      <td className="px-5 py-3.5 border-b border-slate-100 text-center">
                         <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-[0.7rem] font-semibold uppercase tracking-wide">{course.credits} Units</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ==========================================
// COURSE CATALOG & REGISTRATION
// ==========================================
const CatalogView = () => { 
  const { courses } = useContext(AuthContext);
  const [search, setSearch] = useState('');

  const filteredCourses = courses.filter((c: any) => 
    c.title.toLowerCase().includes(search.toLowerCase()) || 
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    c.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h1 className="text-[1.8rem] font-bold text-slate-900 mb-1">Course Catalog</h1>
           <p className="text-[0.875rem] text-slate-500">Browse all available courses across departments.</p>
        </div>
        <div className="w-full sm:w-72">
          <Input 
            icon={Search} 
            placeholder="Search courses..." 
            value={search}
            onChange={(e: any) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Course Code</th>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Course Title</th>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Department</th>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Level</th>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200 text-center">Credits</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses.length === 0 ? (
                <tr>
                   <td colSpan={5} className="px-5 py-8 text-center text-[0.875rem] text-slate-500">No courses match your search.</td>
                </tr>
              ) : (
                filteredCourses.map((course: any) => (
                  <tr key={course.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5 border-b border-slate-100">
                       <span className="font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[0.8rem]">{course.code}</span>
                    </td>
                    <td className="px-5 py-3.5 text-[0.875rem] border-b border-slate-100 font-medium text-slate-900">{course.title}</td>
                    <td className="px-5 py-3.5 text-[0.875rem] border-b border-slate-100 text-slate-600">{course.department}</td>
                    <td className="px-5 py-3.5 text-[0.875rem] border-b border-slate-100 text-slate-600">{course.level}</td>
                    <td className="px-5 py-3.5 border-b border-slate-100 text-center">
                       <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-[0.7rem] font-semibold uppercase tracking-wide">{course.credits}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  ); 
};

const RegistrationView = () => { 
  const { user, courses, registrations, setRegistrations } = useContext(AuthContext);
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 500);
  }, []);

  const registeredCourseIds = new Set(registrations.filter((r: any) => r.studentId === user.id).map((r: any) => r.courseId));
  const MAX_CREDITS = 24;
  const currentCredits = courses.filter((c: any) => registeredCourseIds.has(c.id)).reduce((sum: number, c: any) => sum + c.credits, 0);

  const handleRegister = (course: any) => {
    if (currentCredits + course.credits > MAX_CREDITS) {
      addToast(`Cannot register for ${course.code}. Limit exceeded.`, 'error');
      return;
    }
    setRegistrations([...registrations, { id: Date.now().toString(), studentId: user.id, courseId: course.id }]);
    addToast(`Successfully registered for ${course.code}`, 'success');
  };

  const handleDrop = (course: any) => {
    setRegistrations(registrations.filter((r: any) => !(r.studentId === user.id && r.courseId === course.id)));
    addToast(`Dropped course ${course.code}`, 'info');
  };

  if (loading) return <SkeletonTable rows={5} />;

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h1 className="text-[1.8rem] font-bold text-slate-900 mb-1">Course Registration</h1>
           <p className="text-[0.875rem] text-slate-500">Add or drop courses for the current semester.</p>
        </div>
        <div className={`px-4 py-2 rounded-md border text-[0.75rem] font-bold uppercase tracking-wide flex items-center shadow-sm ${
          currentCredits >= MAX_CREDITS ? 'bg-yellow-50 text-yellow-800 border-yellow-200' : 'bg-white text-slate-700 border-slate-200'
        }`}>
          Credit Load: {currentCredits} / {MAX_CREDITS}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Course details</th>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200 text-center">Status</th>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course: any) => {
                const isRegistered = registeredCourseIds.has(course.id);
                return (
                  <tr key={course.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5 border-b border-slate-100">
                       <div className="flex flex-col gap-1">
                         <div className="flex items-center gap-2">
                           <span className="font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[0.8rem]">{course.code}</span>
                           <span className="font-medium text-[0.875rem] text-slate-900">{course.title}</span>
                         </div>
                         <span className="text-[0.75rem] text-slate-500">{course.department} &bull; {course.level} Level &bull; {course.credits} Units</span>
                       </div>
                    </td>
                    <td className="px-5 py-3.5 border-b border-slate-100 text-center">
                       {isRegistered ? (
                         <span className="inline-flex items-center bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full text-[0.7rem] font-bold uppercase tracking-wide">
                           <Check className="w-3 h-3 mr-1" /> Active
                         </span>
                       ) : (
                         <span className="inline-flex items-center bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full text-[0.7rem] font-bold uppercase tracking-wide">
                           Pending
                         </span>
                       )}
                    </td>
                    <td className="px-5 py-3.5 border-b border-slate-100 flex justify-end">
                      {isRegistered ? (
                        <Button variant="danger" className="w-24 text-[0.75rem] uppercase tracking-wide py-1.5" onClick={() => handleDrop(course)}>Drop</Button>
                      ) : (
                        <Button variant="secondary" className="w-24 text-[0.75rem] uppercase tracking-wide py-1.5" onClick={() => handleRegister(course)}>Add</Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  ); 
};

// ==========================================
// ADMIN PAGES
// ==========================================
const AdminCourseManager = () => {
  const { courses, setCourses } = useContext(AuthContext);
  const { addToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any>(null);
  const [formData, setFormData] = useState({ code: '', title: '', credits: '', department: '', level: '' });
  const [isProcessing, setIsProcessing] = useState(false);

  const openModal = (course: any = null) => {
    if (course) {
      setEditingCourse(course);
      setFormData({ ...course });
    } else {
      setEditingCourse(null);
      setFormData({ code: '', title: '', credits: '', department: '', level: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: any) => {
    e.preventDefault();
    setIsProcessing(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 600));
      if (editingCourse) {
        setCourses(courses.map((c: any) => c.id === editingCourse.id ? { ...formData, id: c.id, credits: parseInt(formData.credits) } : c));
        addToast('Course updated successfully', 'success');
      } else {
        setCourses([...courses, { ...formData, id: Date.now().toString(), credits: parseInt(formData.credits) }]);
        addToast('New course added', 'success');
      }
      setIsModalOpen(false);
    } catch(err) {
      addToast('Failed to save course', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this course?")) {
      try {
         setCourses(courses.filter((c: any) => c.id !== id));
         addToast('Course deleted permanently', 'info');
      } catch (err) {
         addToast('Could not delete course', 'error');
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-[1.8rem] font-bold text-slate-900 mb-1">Manage Courses</h1>
          <p className="text-[0.875rem] text-slate-500">Add, update, or remove courses from the catalog.</p>
        </div>
        <Button onClick={() => openModal()} icon={Plus} className="sm:w-auto px-5 w-auto text-[0.875rem]">New Course</Button>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Code</th>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Title</th>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200 text-center">Credits</th>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-500 text-[0.875rem]">No courses found.</td></tr>
              ) : (
                courses.map((course: any) => (
                  <tr key={course.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5 border-b border-slate-100 font-medium text-slate-900">
                      <span className="font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[0.8rem]">{course.code}</span>
                    </td>
                    <td className="px-5 py-3.5 border-b border-slate-100 text-[0.875rem] text-slate-700">{course.title}</td>
                    <td className="px-5 py-3.5 border-b border-slate-100 text-center">
                      <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-[0.7rem] font-semibold uppercase tracking-wide">{course.credits}</span>
                    </td>
                    <td className="px-5 py-3.5 border-b border-slate-100 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openModal(course)} className="p-1.5 text-slate-400 hover:text-sky-600 bg-white border border-transparent hover:border-slate-200 rounded transition-colors"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(course.id)} className="p-1.5 text-slate-400 hover:text-red-600 bg-white border border-transparent hover:border-slate-200 rounded transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-lg shadow-[0_10px_25px_rgba(0,0,0,0.1)] border border-slate-200 animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-lg">
              <h3 className="font-semibold text-slate-900">{editingCourse ? 'Edit Course' : 'Add New Course'}</h3>
              <button onClick={() => setIsModalOpen(false)} disabled={isProcessing} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-2">
              <div className="grid grid-cols-2 gap-5">
                <Input label="Course Code" placeholder="e.g. CSC101" value={formData.code} onChange={(e: any) => setFormData({...formData, code: e.target.value})} required />
                <Input label="Credit Units" type="number" placeholder="e.g. 3" value={formData.credits} onChange={(e: any) => setFormData({...formData, credits: e.target.value})} required min="1" max="6"/>
              </div>
              <Input label="Course Title" placeholder="e.g. Intro to Programming" value={formData.title} onChange={(e: any) => setFormData({...formData, title: e.target.value})} required />
              <div className="grid grid-cols-2 gap-5">
                <Input label="Department" placeholder="e.g. Computer Science" value={formData.department} onChange={(e: any) => setFormData({...formData, department: e.target.value})} required />
                <Input label="Level" type="number" placeholder="e.g. 100" value={formData.level} onChange={(e: any) => setFormData({...formData, level: e.target.value})} required step="100"/>
              </div>
              <div className="pt-5 flex gap-3">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isProcessing}>Cancel</Button>
                <Button type="submit" isLoading={isProcessing}>{editingCourse ? 'Save Changes' : 'Create Course'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const AdminStudentMonitor = () => { 
  const { students, registrations, courses } = useContext(AuthContext);
  
  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-[1.8rem] font-bold text-slate-900 mb-1">Student Monitor</h1>
          <p className="text-[0.875rem] text-slate-500">Overview of registered students and their credit load.</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Student Name</th>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Matric No.</th>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200">Department</th>
                <th className="bg-slate-100 px-5 py-3 text-[0.75rem] font-semibold text-slate-500 uppercase tracking-[0.05em] border-b border-slate-200 text-center">Credit Load</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student: any) => {
                const studentRegs = registrations.filter((r: any) => r.studentId === student.id);
                const studentCredits = studentRegs.reduce((sum: number, r: any) => {
                  const course = courses.find((c: any) => c.id === r.courseId);
                  return sum + (course ? course.credits : 0);
                }, 0);

                return (
                  <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5 border-b border-slate-100 font-medium text-slate-900 flex items-center text-[0.875rem]">
                      <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 border border-slate-300 flex items-center justify-center font-bold text-[0.65rem] mr-3">
                         {student.name.charAt(0)}
                      </div>
                      {student.name}
                    </td>
                    <td className="px-5 py-3.5 border-b border-slate-100 text-slate-600 font-mono text-[0.85rem]">{student.matric}</td>
                    <td className="px-5 py-3.5 border-b border-slate-100 text-[0.875rem] text-slate-700">{student.department}</td>
                    <td className="px-5 py-3.5 border-b border-slate-100 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-[0.7rem] font-semibold uppercase tracking-wide inline-flex items-center justify-center ${
                        studentCredits > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {studentCredits} Units
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  ); 
};


// ==========================================
// PROTECTED LAYOUT
// ==========================================
const ProtectedLayout = () => {
  const { currentRoute, setCurrentRoute, user, toggleRole } = useContext(AuthContext);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const studentNav = [
    { id: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: '/catalog', label: 'Course Catalog', icon: Library },
    { id: '/register', label: 'Registration', icon: BookPlus },
  ];

  const adminNav = [
    { id: '/admin/courses', label: 'Manage Courses', icon: Library },
    { id: '/admin/students', label: 'Student Monitor', icon: Users },
  ];

  const navItems = user?.role === 'admin' ? adminNav : studentNav;

  const navigateTo = (routeId: string) => { setCurrentRoute(routeId); setIsMobileMenuOpen(false); };

  const renderContent = () => {
    if (user?.role === 'admin') {
      if (currentRoute === '/admin/courses') return <AdminCourseManager />;
      if (currentRoute === '/admin/students') return <AdminStudentMonitor />;
    } else {
      if (currentRoute === '/dashboard') return <StudentDashboard />;
      if (currentRoute === '/catalog') return <CatalogView />;
      if (currentRoute === '/register') return <RegistrationView />;
    }
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] overflow-hidden">
      {/* Sidebar */}
      {isMobileMenuOpen && <div className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden" onClick={() => setIsMobileMenuOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-[240px] bg-[#0f172a] text-[#f8fafc] transform transition-transform duration-300 lg:relative lg:translate-x-0 flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center h-16 px-6 border-b border-[#1e293b]">
          <span className="text-[1.2rem] font-bold flex items-center gap-2">
            {user?.role === 'admin' ? <><ShieldAlert className="w-5 h-5"/> Admin Hub</> : <><BookOpen className="w-5 h-5"/> Edu Hub</>}
          </span>
        </div>
        <nav className="flex-1 py-4">
          {navItems.map((item) => (
            <div key={item.id} onClick={() => navigateTo(item.id)} className={`px-6 py-3 text-[0.9rem] flex items-center gap-3 cursor-pointer transition-colors ${currentRoute === item.id ? 'bg-[#1e293b] text-[#38bdf8] border-r-[3px] border-[#38bdf8]' : 'text-[#94a3b8] hover:bg-[#1e293b] hover:text-[#f8fafc]'}`}>
              <item.icon className="w-4 h-4" />
              {item.label}
            </div>
          ))}
        </nav>
        <div className="p-6 border-t border-[#1e293b]">
          <button onClick={toggleRole} className="w-full flex items-center gap-3 text-[0.8rem] font-medium text-[#94a3b8] hover:text-[#f8fafc] transition-colors text-left bg-transparent border-none p-0 cursor-pointer">
            <ShieldAlert className="w-4 h-4" /> Switch to {user?.role === 'admin' ? 'Student' : 'Admin'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="flex-shrink-0 flex items-center justify-between h-16 px-8 bg-white border-b border-[#e2e8f0]">
          <div className="flex items-center gap-2">
            <button className="lg:hidden text-slate-500 mr-2" onClick={() => setIsMobileMenuOpen(true)}><Menu className="w-6 h-6" /></button>
            <span className="font-semibold text-[1.1rem] text-slate-900 hidden sm:block">Global Overview</span>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
                <div className="text-[0.85rem] font-semibold text-slate-900">{user?.name}</div>
                <div className="text-[0.7rem] text-slate-500">{user?.role === 'admin' ? 'System Administrator' : 'Computer Science'}</div>
             </div>
             <div className="w-9 h-9 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center font-bold text-[0.8rem] text-slate-700">
               {user?.role === 'admin' ? 'A' : 'S'}
             </div>
          </div>
        </header>
        <main className="flex-1 p-8 overflow-y-auto w-full">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};
