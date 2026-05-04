import React from 'react';
import { motion } from 'framer-motion';
import {
  Building2, Users, FolderKanban,
  CheckSquare, ClipboardList, Activity,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer,
  PieChart, Pie, Cell, Tooltip,
} from 'recharts';
import { departmentApi, employeeApi, projectApi, taskApi, empTaskApi } from '../api';
import { StatCard, Loading, Badge } from '../components/UI';
import { pieColors, projectStatusColor } from '../utils';
import type { Department, Employee, Project, Task, EmpTask } from '../types';
import styles from './Dashboard.module.css';

interface DashData {
  depts:       Department[];
  emps:        Employee[];
  projects:    Project[];
  tasks:       Task[];
  assignments: EmpTask[];
}

interface PieDatum { name: string; value: number; }

const buildPie = <T extends { status: string }>(items: T[]): PieDatum[] =>
  Object.entries(
    items.reduce<Record<string, number>>((acc, i) => {
      acc[i.status] = (acc[i.status] ?? 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

const ChartTooltip: React.FC<{ active?: boolean; payload?: { value: number; payload: PieDatum }[] }> = ({
  active, payload,
}) =>
  active && payload?.length ? (
    <div className={styles.tooltip}>
      {payload[0].payload.name}: <strong>{payload[0].value}</strong>
    </div>
  ) : null;

const Dashboard: React.FC = () => {
  const [data, setData] = React.useState<DashData | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    Promise.all([
      departmentApi.getAll(),
      employeeApi.getAll(),
      projectApi.getAll(),
      taskApi.getAll(),
      empTaskApi.getAll(),
    ])
      .then(([d, e, p, t, a]) =>
        setData({
          depts:       d.data ?? [],
          emps:        e.data ?? [],
          projects:    p.data ?? [],
          tasks:       t.data ?? [],
          assignments: a.data ?? [],
        })
      )
      .catch(() =>
        setData({ depts: [], emps: [], projects: [], tasks: [], assignments: [] })
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) return <Loading />;

  const { depts, emps, projects, tasks, assignments } = data;

  const deptChart = depts.map((d) => ({
    name: d.name.length > 9 ? d.name.slice(0, 9) + '…' : d.name,
    employees: emps.filter((e) => e.departmentId === d.id).length,
  }));

  const projectPie = buildPie(projects);
  const taskPie    = buildPie(tasks);

  const stats = [
    { label: 'Departments',     value: depts.length,                                  icon: Building2,     color: '#06B6D4', delay: 0 },
    { label: 'Employees',       value: emps.length,                                   icon: Users,         color: '#10B981', delay: 0.05 },
    { label: 'Projects',        value: projects.length,                               icon: FolderKanban,  color: '#F59E0B', delay: 0.1 },
    { label: 'Tasks',           value: tasks.length,                                  icon: CheckSquare,   color: '#EC4899', delay: 0.15 },
    { label: 'Assignments',     value: assignments.length,                            icon: ClipboardList, color: '#7C3AED', delay: 0.2 },
    { label: 'Active Projects', value: projects.filter((p) => p.status === 'ACTIVE').length, icon: Activity, color: '#4F7FFF', delay: 0.25 },
  ] as const;

  return (
    <div className={styles.page}>
      {/* Header */}
      <motion.div className={styles.header} initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div>
          <h1 className={styles.title}><span>👋</span> Welcome back</h1>
          <p className={styles.sub}>Here's an overview of your organization today.</p>
        </div>
        <div className={styles.liveBadge}>
          <span className={styles.liveDot} />
          Live Overview
        </div>
      </motion.div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Charts */}
      <div className={styles.chartsRow}>
        {/* Area */}
        <motion.div className={styles.chartCard} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <div className={styles.chartHeader}><FolderKanban size={15} color="#4F7FFF" /><span>Employees per Department</span></div>
          <ResponsiveContainer width="100%" height={170}>
            <AreaChart data={deptChart} margin={{ top: 8, right: 8, left: -28, bottom: 0 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#4F7FFF" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#4F7FFF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tick={{ fill: '#4A5568', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#4A5568', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="employees" stroke="#4F7FFF" strokeWidth={2} fill="url(#areaGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Project pie */}
        <motion.div className={styles.chartCard} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
          <div className={styles.chartHeader}><FolderKanban size={15} color="#F59E0B" /><span>Projects by Status</span></div>
          <div className={styles.pieRow}>
            <ResponsiveContainer width="100%" height={140}>
              <PieChart>
                <Pie data={projectPie} cx="50%" cy="50%" innerRadius={42} outerRadius={60} paddingAngle={3} dataKey="value">
                  {projectPie.map((e) => <Cell key={e.name} fill={pieColors[e.name] ?? '#8B95B0'} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className={styles.legend}>
              {projectPie.map((s) => (
                <div key={s.name} className={styles.legendRow}>
                  <span className={styles.legendDot} style={{ background: pieColors[s.name] }} />
                  <span className={styles.legendName}>{s.name}</span>
                  <span className={styles.legendVal}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Task pie */}
        <motion.div className={styles.chartCard} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <div className={styles.chartHeader}><CheckSquare size={15} color="#EC4899" /><span>Tasks by Status</span></div>
          <div className={styles.pieRow}>
            <ResponsiveContainer width="100%" height={140}>
              <PieChart>
                <Pie data={taskPie} cx="50%" cy="50%" innerRadius={42} outerRadius={60} paddingAngle={3} dataKey="value">
                  {taskPie.map((e) => <Cell key={e.name} fill={pieColors[e.name] ?? '#8B95B0'} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className={styles.legend}>
              {taskPie.map((s) => (
                <div key={s.name} className={styles.legendRow}>
                  <span className={styles.legendDot} style={{ background: pieColors[s.name] }} />
                  <span className={styles.legendName}>{s.name}</span>
                  <span className={styles.legendVal}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Recent projects table */}
      <motion.div className={styles.tableCard} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
        <div className={styles.chartHeader}><FolderKanban size={15} color="#7C3AED" /><span>Recent Projects</span></div>
        <table className={styles.table}>
          <thead>
            <tr><th>Name</th><th>Status</th><th>Start</th><th>End</th></tr>
          </thead>
          <tbody>
            {projects.slice(0, 7).map((p) => (
              <tr key={p.id}>
                <td className={styles.bold}>{p.name}</td>
                <td><Badge color={projectStatusColor[p.status]}>{p.status}</Badge></td>
                <td className={styles.muted}>{p.startDate}</td>
                <td className={styles.muted}>{p.endDate ?? '—'}</td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr><td colSpan={4} className={styles.empty}>No projects yet</td></tr>
            )}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
};

export default Dashboard;
