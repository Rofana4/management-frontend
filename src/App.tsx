import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout     from './components/Layout';
import Dashboard  from './pages/Dashboard';
import Departments from './pages/Departments';
import Employees  from './pages/Employees';
import Projects   from './pages/Projects';
import Tasks      from './pages/Tasks';
import Assignments from './pages/Assignments';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a2236',
            color: '#F0F4FF',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '12px',
            fontSize: '14px',
            fontFamily: '"DM Sans", sans-serif',
          },
          success: { iconTheme: { primary: '#10B981', secondary: '#1a2236' } },
          error:   { iconTheme: { primary: '#EF4444', secondary: '#1a2236' } },
        }}
      />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/"            element={<Dashboard />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/employees"   element={<Employees />} />
          <Route path="/projects"    element={<Projects />} />
          <Route path="/tasks"       element={<Tasks />} />
          <Route path="/assignments" element={<Assignments />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
