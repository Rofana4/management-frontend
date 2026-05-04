import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, FolderKanban, LayoutGrid, List, Search } from 'lucide-react';
import { projectApi } from '../api';
import {
  Btn, Modal, Input, Select, Confirm,
  PageHeader, Loading, Empty, Badge, IconBtn,
} from '../components/UI';
import { useApi, useAction } from '../hooks/useApi';
import {
  projectStatusColor, projectStatusAccent, PROJECT_STATUSES, today,
} from '../utils';
import toast from 'react-hot-toast';
import type { Project, ProjectRequest, ProjectStatus } from '../types';
import styles from './CRUD.module.css';

const EMPTY_FORM: ProjectRequest = {
  name: '', status: 'PLANNED', startDate: '', endDate: null,
};

type ViewMode = 'kanban' | 'list';

const Projects: React.FC = () => {
  const { data: projects, loading, refetch } = useApi(() => projectApi.getAll());
  const { loading: saving, run }             = useAction();

  const [modal,   setModal]   = useState(false);
  const [confirm, setConfirm] = useState<Project | null>(null);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form,    setForm]    = useState<ProjectRequest>(EMPTY_FORM);
  const [view,    setView]    = useState<ViewMode>('kanban');
  const [search,  setSearch]  = useState('');

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit   = (p: Project) => {
    setEditing(p);
    setForm({ name: p.name, status: p.status, startDate: p.startDate, endDate: p.endDate });
    setModal(true);
  };

  const patch = <K extends keyof ProjectRequest>(k: K) =>
    (ev: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: ev.target.value as ProjectRequest[K] }));

  const save = useCallback(async () => {
    if (!form.name.trim())  { toast.error('Project name is required'); return; }
    if (!form.startDate)    { toast.error('Start date is required');   return; }
    if (form.endDate && form.endDate < form.startDate) {
      toast.error('End date must be after start date'); return;
    }
    await run(async () => {
      const payload: ProjectRequest = { ...form, endDate: form.endDate || null };
      if (editing) {
        await projectApi.update(editing.id, payload);
        toast.success('Project updated!');
      } else {
        await projectApi.create(payload);
        toast.success('Project created!');
      }
      setModal(false); refetch();
    }).catch((e: string) => toast.error(e));
  }, [form, editing, run, refetch]);

  const del = useCallback(async () => {
    if (!confirm) return;
    await run(async () => {
      await projectApi.delete(confirm.id);
      toast.success('Project deleted!');
      setConfirm(null); refetch();
    }).catch((e: string) => toast.error(e));
  }, [confirm, run, refetch]);

  const q = search.toLowerCase();
  const filteredProjects = (projects ?? []).filter(
    (p) => p.name.toLowerCase().includes(q)
  );

  const byStatus = (s: ProjectStatus) =>
    filteredProjects.filter((p) => p.status === s);

  if (loading) return <Loading />;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Projects"
        sub={`${(projects ?? []).length} total projects`}
        action={
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div className={styles.viewToggle}>
              <button
                className={`${styles.viewBtn} ${view === 'kanban' ? styles.viewBtnActive : ''}`}
                onClick={() => setView('kanban')} title="Kanban view"
              ><LayoutGrid size={15} /></button>
              <button
                className={`${styles.viewBtn} ${view === 'list' ? styles.viewBtnActive : ''}`}
                onClick={() => setView('list')} title="List view"
              ><List size={15} /></button>
            </div>
            <Btn icon={<Plus size={15} />} onClick={openCreate}>New Project</Btn>
          </div>
        }
      />

      <div className={styles.searchRow}>
        <Search size={15} style={{ color: 'var(--text3)', flexShrink: 0 }} />
        <input
          className={styles.searchInput}
          placeholder="Search projects…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredProjects.length === 0 ? (
        <Empty icon={FolderKanban} title="No projects found"
          sub={search ? 'Try different keywords' : 'Create your first project'} />
      ) : view === 'kanban' ? (
        <div className={styles.kanban}>
          {PROJECT_STATUSES.map((status) => {
            const cards = byStatus(status);
            const color = projectStatusAccent[status];
            return (
              <div key={status} className={styles.kanbanCol}>
                <div className={styles.kanbanHeader}>
                  <span className={styles.kanbanTitle} style={{ color }}>{status}</span>
                  <span className={styles.kanbanCount}>{cards.length}</span>
                </div>
                <div className={styles.kanbanCards}>
                  {cards.map((p, i) => (
                    <motion.div key={p.id} className={styles.kanbanCard}
                      style={{ borderLeft: `3px solid ${color}` }}
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <div className={styles.kanbanCardTop}>
                        <span className={styles.kanbanCardName}>{p.name}</span>
                        <div className={styles.kanbanCardActions}>
                          <IconBtn label="Edit" onClick={() => openEdit(p)}><Pencil size={12} /></IconBtn>
                          <IconBtn label="Delete" danger onClick={() => setConfirm(p)}><Trash2 size={12} /></IconBtn>
                        </div>
                      </div>
                      <div className={styles.kanbanCardSub}>
                        {p.startDate}{p.endDate ? ` → ${p.endDate}` : ''}
                      </div>
                    </motion.div>
                  ))}
                  {cards.length === 0 && (
                    <div className={styles.kanbanEmpty}>No {status.toLowerCase()} projects</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr><th>Name</th><th>Status</th><th>Start</th><th>End</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {(filteredProjects).map((p, i) => (
                <motion.tr key={p.id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.025 }}
                >
                  <td className={styles.bold}>{p.name}</td>
                  <td><Badge color={projectStatusColor[p.status]}>{p.status}</Badge></td>
                  <td className={styles.muted}>{p.startDate}</td>
                  <td className={styles.muted}>{p.endDate ?? '—'}</td>
                  <td>
                    <div className={styles.actions}>
                      <IconBtn label="Edit" onClick={() => openEdit(p)}><Pencil size={13} /></IconBtn>
                      <IconBtn label="Delete" danger onClick={() => setConfirm(p)}><Trash2 size={13} /></IconBtn>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)}
        title={editing ? 'Edit Project' : 'New Project'} width={500}>
        <div className={styles.form}>
          <Input label="Project Name" placeholder="e.g. Website Redesign…"
            value={form.name} onChange={patch('name')} autoFocus />
          <Select label="Status" value={form.status} onChange={patch('status')}>
            {PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </Select>
          <div className={styles.formRow}>
            <Input label="Start Date" type="date" value={form.startDate} onChange={patch('startDate')} min={today()} />
            <Input label="End Date"   type="date" value={form.endDate ?? ''} onChange={patch('endDate')} min={form.startDate || today()} />
          </div>
          <div className={styles.formActions}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={save} loading={saving}>{editing ? 'Save Changes' : 'Create Project'}</Btn>
          </div>
        </div>
      </Modal>

      <Confirm open={!!confirm} onClose={() => setConfirm(null)} onConfirm={del} loading={saving}
        message={`Delete project "${confirm?.name}"?`} />
    </div>
  );
};

export default Projects;