import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, CheckSquare, Filter, Search } from 'lucide-react';
import { taskApi, projectApi } from '../api';
import {
  Btn, Modal, Input, Select, Confirm,
  PageHeader, Loading, Empty, Badge, IconBtn,
} from '../components/UI';
import { useApi, useAction } from '../hooks/useApi';
import { taskStatusColor, taskStatusAccent, TASK_STATUSES, today } from '../utils';
import toast from 'react-hot-toast';
import type { Task, TaskRequest, TaskStatus } from '../types';
import styles from './CRUD.module.css';

const EMPTY_FORM: TaskRequest = {
  name: '', projectId: 0, status: 'TODO', startDate: null, endDate: null,
};

const Tasks: React.FC = () => {
  const { data: tasks,    loading, refetch } = useApi(() => taskApi.getAll());
  const { data: projects }                   = useApi(() => projectApi.getAll());
  const { loading: saving, run }             = useAction();

  const [modal,        setModal]        = useState(false);
  const [confirm,      setConfirm]      = useState<Task | null>(null);
  const [editing,      setEditing]      = useState<Task | null>(null);
  const [form,         setForm]         = useState<TaskRequest>(EMPTY_FORM);
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'ALL'>('ALL');
  const [search,       setSearch]       = useState('');

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit   = (t: Task) => {
    setEditing(t);
    setForm({
      name: t.name, projectId: t.projectId,
      status: t.status, startDate: t.startDate, endDate: t.endDate,
    });
    setModal(true);
  };

  const patchStr = <K extends keyof TaskRequest>(k: K) =>
    (ev: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: ev.target.value as TaskRequest[K] }));

  const save = useCallback(async () => {
    if (!form.name.trim())  { toast.error('Task name is required');  return; }
    if (!form.projectId)    { toast.error('Project is required');    return; }
    await run(async () => {
      const payload: TaskRequest = {
        ...form,
        projectId: Number(form.projectId),
        startDate: form.startDate || null,
        endDate:   form.endDate   || null,
      };
      if (editing) {
        await taskApi.update(editing.id, payload);
        toast.success('Task updated!');
      } else {
        await taskApi.create(payload);
        toast.success('Task created!');
      }
      setModal(false); refetch();
    }).catch((e: string) => toast.error(e));
  }, [form, editing, run, refetch]);

  const del = useCallback(async () => {
    if (!confirm) return;
    await run(async () => {
      await taskApi.delete(confirm.id);
      toast.success('Task deleted!');
      setConfirm(null); refetch();
    }).catch((e: string) => toast.error(e));
  }, [confirm, run, refetch]);

  const q = search.toLowerCase();
  const filtered = (tasks ?? [])
    .filter((t) => filterStatus === 'ALL' || t.status === filterStatus)
    .filter((t) => t.name.toLowerCase().includes(q));

  if (loading) return <Loading />;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Tasks"
        sub={`${(tasks ?? []).length} total tasks`}
        action={<Btn icon={<Plus size={15} />} onClick={openCreate}>New Task</Btn>}
      />

      {/* Search */}
      <div className={styles.searchRow}>
        <Search size={15} style={{ color: 'var(--text3)', flexShrink: 0 }} />
        <input
          className={styles.searchInput}
          placeholder="Search tasks…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Filter */}
      <div className={styles.filters}>
        <Filter size={13} style={{ color: 'var(--text3)' }} />
        {(['ALL', ...TASK_STATUSES] as const).map((s) => (
          <button
            key={s}
            className={styles.filterBtn}
            onClick={() => setFilterStatus(s)}
            style={filterStatus === s ? {
              background: `${taskStatusAccent[s as TaskStatus] ?? 'var(--accent)'}18`,
              borderColor:  taskStatusAccent[s as TaskStatus] ?? 'var(--accent)',
              color:        taskStatusAccent[s as TaskStatus] ?? 'var(--accent)',
            } : {}}
          >{s}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Empty icon={CheckSquare} title="No tasks found" />
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr><th>Task</th><th>Project</th><th>Status</th><th>Start</th><th>End</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((t, i) => (
                <motion.tr key={t.id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.025 }}
                >
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <span style={{
                        width: 9, height: 9, borderRadius: 2, flexShrink: 0,
                        background: taskStatusAccent[t.status],
                      }} />
                      <span className={styles.bold}>{t.name}</span>
                    </div>
                  </td>
                  <td><Badge color="gray">{t.projectName}</Badge></td>
                  <td><Badge color={taskStatusColor[t.status]}>{t.status}</Badge></td>
                  <td className={styles.muted}>{t.startDate ?? '—'}</td>
                  <td className={styles.muted}>{t.endDate   ?? '—'}</td>
                  <td>
                    <div className={styles.actions}>
                      <IconBtn label="Edit" onClick={() => openEdit(t)}><Pencil size={13} /></IconBtn>
                      <IconBtn label="Delete" danger onClick={() => setConfirm(t)}><Trash2 size={13} /></IconBtn>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)}
        title={editing ? 'Edit Task' : 'New Task'} width={500}>
        <div className={styles.form}>
          <Input label="Task Name" placeholder="e.g. Design homepage mockup…"
            value={form.name} onChange={patchStr('name')} autoFocus />
          <Select label="Project" value={form.projectId || ''} onChange={patchStr('projectId')}>
            <option value="">Select project…</option>
            {(projects ?? []).map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </Select>
          <Select label="Status" value={form.status} onChange={patchStr('status')}>
            {TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </Select>
          <div className={styles.formRow}>
            <Input label="Start Date" type="date" value={form.startDate ?? ''} onChange={patchStr('startDate')} min={today()} />
            <Input label="End Date"   type="date" value={form.endDate   ?? ''} onChange={patchStr('endDate')} min={form.startDate || today()} />
          </div>
          <div className={styles.formActions}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={save} loading={saving}>{editing ? 'Save Changes' : 'Create Task'}</Btn>
          </div>
        </div>
      </Modal>

      <Confirm open={!!confirm} onClose={() => setConfirm(null)} onConfirm={del} loading={saving}
        message={`Delete task "${confirm?.name}"?`} />
    </div>
  );
};

export default Tasks;