import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, ClipboardList, MessageSquare, ChevronDown, Clock, Pencil } from 'lucide-react';
import { empTaskApi, employeeApi, taskApi, taskUpdateApi } from '../api';
import {
  Btn, Modal, Select, Confirm,
  PageHeader, Loading, Empty, Badge, IconBtn, Textarea,
} from '../components/UI';
import { useApi, useAction } from '../hooks/useApi';
import { empStatusColor, EMP_STATUSES, getInitials, getAvatarColor } from '../utils';
import toast from 'react-hot-toast';
import type { EmpTask, EmpTaskRequest, EmpTaskStatus, TaskUpdateResponse } from '../types';
import styles from './CRUD.module.css';

const EMPTY_ASSIGN: EmpTaskRequest = { employeeId: 0, taskId: 0 };

const Assignments: React.FC = () => {
  const { data: assignments, loading, refetch } = useApi(() => empTaskApi.getAll());
  const { data: emps }                          = useApi(() => employeeApi.getAll());
  const { data: tasks }                         = useApi(() => taskApi.getAll());
  const { loading: saving, run }                = useAction();

  const [modal,        setModal]        = useState(false);
  const [updateModal,  setUpdateModal]  = useState<EmpTask | null>(null);
  const [editModal,    setEditModal]    = useState<EmpTask | null>(null);
  const [editStatus,   setEditStatus]   = useState<EmpTaskStatus>('ASSIGNED');
  const [confirm,      setConfirm]      = useState<EmpTask | null>(null);
  const [form,         setForm]         = useState<EmpTaskRequest>(EMPTY_ASSIGN);
  const [updateText,   setUpdateText]   = useState('');

  const [expandedId,   setExpandedId]   = useState<number | null>(null);
  const [descriptions, setDescriptions] = useState<TaskUpdateResponse[]>([]);
  const [descLoading,  setDescLoading]  = useState(false);

  const patch = <K extends keyof EmpTaskRequest>(k: K) =>
    (ev: React.ChangeEvent<HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: Number(ev.target.value) }));

  const openEdit = (a: EmpTask) => {
    setEditModal(a);
    setEditStatus(a.status);
  };

  const assign = useCallback(async () => {
    if (!form.employeeId || !form.taskId) {
      toast.error('Both employee and task are required'); return;
    }
    await run(async () => {
      await empTaskApi.assign(form);
      toast.success('Employee assigned!');
      setModal(false); setForm(EMPTY_ASSIGN); refetch();
    }).catch((e: string) => toast.error(e));
  }, [form, run, refetch]);

  const saveStatus = useCallback(async () => {
    if (!editModal) return;
    await run(async () => {
      await empTaskApi.updateStatus(editModal.id, editStatus);
      toast.success('Status updated!');
      setEditModal(null); refetch();
    }).catch((e: string) => toast.error(e));
  }, [editModal, editStatus, run, refetch]);

  const submitUpdate = useCallback(async () => {
    if (!updateText.trim() || !updateModal) { toast.error('Description required'); return; }
    await run(async () => {
      await taskUpdateApi.create({ empTaskId: updateModal.id, description: updateText });
      toast.success('Update added!');
      setUpdateModal(null); setUpdateText('');
      if (expandedId === updateModal.id) {
        const res = await taskUpdateApi.getByEmpTask(updateModal.id);
        if (res.data) setDescriptions(res.data);
      }
    }).catch((e: string) => toast.error(e));
  }, [updateText, updateModal, run, expandedId]);

  const del = useCallback(async () => {
    if (!confirm) return;
    await run(async () => {
      await empTaskApi.delete(confirm.id);
      toast.success('Assignment removed!');
      setConfirm(null); refetch();
      if (expandedId === confirm.id) setExpandedId(null);
    }).catch((e: string) => toast.error(e));
  }, [confirm, run, refetch, expandedId]);

  const toggleDescriptions = useCallback(async (a: EmpTask) => {
    if (expandedId === a.id) { setExpandedId(null); return; }
    setExpandedId(a.id);
    setDescLoading(true);
    try {
      const res = await taskUpdateApi.getByEmpTask(a.id);
      setDescriptions(res.data ?? []);
    } catch {
      toast.error('Failed to load updates');
    } finally {
      setDescLoading(false);
    }
  }, [expandedId]);

  const activeTasks = (tasks ?? []).filter((t) => t.status !== 'DONE');

  if (loading) return <Loading />;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Assignments"
        sub={`${(assignments ?? []).length} active assignments`}
        action={<Btn icon={<Plus size={15} />} onClick={() => setModal(true)}>Assign Employee</Btn>}
      />

      {(assignments ?? []).length === 0 ? (
        <Empty icon={ClipboardList} title="No assignments yet"
          sub="Assign employees to tasks to track progress" />
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Employee</th><th>Task</th><th>Project</th>
                <th>Assigned</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {(assignments ?? []).map((a, i) => (
                <React.Fragment key={a.id}>
                  <motion.tr
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.025 }}
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className={styles.avatar}
                          style={{ background: getAvatarColor(a.employeeName), color: '#fff' }}>
                          {getInitials(a.employeeName)}
                        </div>
                        <span className={styles.bold}>{a.employeeName}</span>
                      </div>
                    </td>
                    <td className={styles.bold}>{a.taskName}</td>
                    <td><Badge color="gray">{a.projectName}</Badge></td>
                    <td className={styles.muted}>{a.assignedDate}</td>
                    <td><Badge color={empStatusColor[a.status]}>{a.status}</Badge></td>
                    <td>
                      <div className={styles.actions}>
                        <IconBtn
                          label="View updates"
                          onClick={() => toggleDescriptions(a)}
                          style={{ color: expandedId === a.id ? 'var(--accent)' : 'var(--text3)' }}
                        >
                          <ChevronDown size={13} style={{
                            transform: expandedId === a.id ? 'rotate(180deg)' : 'rotate(0)',
                            transition: 'transform 0.2s',
                          }} />
                        </IconBtn>
                        <IconBtn label="Edit status" onClick={() => openEdit(a)}>
                          <Pencil size={13} />
                        </IconBtn>
                        <IconBtn label="Add update"
                          onClick={() => { setUpdateModal(a); setUpdateText(''); }}
                          style={{ color: 'var(--accent3)' }}
                        >
                          <MessageSquare size={13} />
                        </IconBtn>
                        <IconBtn label="Remove" danger onClick={() => setConfirm(a)}>
                          <Trash2 size={13} />
                        </IconBtn>
                      </div>
                    </td>
                  </motion.tr>

                  <AnimatePresence>
                    {expandedId === a.id && (
                      <motion.tr
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <td colSpan={6} style={{ padding: 0, border: 'none' }}>
                          <div style={{
                            background: 'var(--surface)',
                            borderBottom: '1px solid var(--border)',
                            padding: '12px 20px 16px',
                          }}>
                            {descLoading ? (
                              <div style={{ color: 'var(--text3)', fontSize: 13, padding: '8px 0' }}>
                                Loading updates…
                              </div>
                            ) : descriptions.length === 0 ? (
                              <div style={{ color: 'var(--text3)', fontSize: 13, padding: '8px 0' }}>
                                No updates yet — click the message icon to add one.
                              </div>
                            ) : (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {descriptions.map((d) => (
                                  <div key={d.id} style={{
                                    background: 'var(--bg)',
                                    border: '1px solid var(--border)',
                                    borderRadius: 10, padding: '10px 14px',
                                    display: 'flex', gap: 12, alignItems: 'flex-start',
                                  }}>
                                    <div style={{
                                      width: 28, height: 28, borderRadius: '50%',
                                      background: getAvatarColor(d.employeeName),
                                      color: '#fff', fontSize: 11, fontWeight: 600,
                                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                                      flexShrink: 0,
                                    }}>
                                      {getInitials(d.employeeName)}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                      <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.5 }}>
                                        {d.description}
                                      </div>
                                      <div style={{
                                        fontSize: 11, color: 'var(--text3)',
                                        marginTop: 4, display: 'flex', alignItems: 'center', gap: 4,
                                      }}>
                                        <Clock size={10} />
                                        {new Date(d.createdAt).toLocaleString()}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    )}
                  </AnimatePresence>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Assign Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Assign Employee to Task" width={460}>
        <div className={styles.form}>
          <Select label="Employee" value={form.employeeId || ''} onChange={patch('employeeId')}>
            <option value="">Select employee…</option>
            {(emps ?? []).map((e) => (
              <option key={e.id} value={e.id}>{e.name} — {e.departmentName}</option>
            ))}
          </Select>
          <Select label="Task" value={form.taskId || ''} onChange={patch('taskId')}>
            <option value="">Select task…</option>
            {activeTasks.map((t) => (
              <option key={t.id} value={t.id}>{t.name} ({t.projectName})</option>
            ))}
          </Select>
          <div className={styles.formActions}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={assign} loading={saving}>Assign</Btn>
          </div>
        </div>
      </Modal>

      {/* Edit Status Modal */}
      <Modal open={!!editModal} onClose={() => setEditModal(null)} title="Update Status" width={400}>
        <div className={styles.form}>
          {editModal && (
            <div style={{
              background: 'var(--bg)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '10px 14px', fontSize: 13, color: 'var(--text2)',
            }}>
              <strong style={{ color: 'var(--text)' }}>{editModal.employeeName}</strong>
              {' → '}{editModal.taskName}
            </div>
          )}
          <Select label="Status" value={editStatus} onChange={(e) => setEditStatus(e.target.value as EmpTaskStatus)}>
            {EMP_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </Select>
          <div className={styles.formActions}>
            <Btn variant="ghost" onClick={() => setEditModal(null)}>Cancel</Btn>
            <Btn onClick={saveStatus} loading={saving}>Save</Btn>
          </div>
        </div>
      </Modal>

      {/* Add Update Modal */}
      <Modal open={!!updateModal} onClose={() => setUpdateModal(null)} title="Add Task Update" width={440}>
        <div className={styles.form}>
          {updateModal && (
            <div style={{
              background: 'var(--bg)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '10px 14px', fontSize: 13, color: 'var(--text2)',
            }}>
              <strong style={{ color: 'var(--text)' }}>{updateModal.employeeName}</strong>
              {' → '}{updateModal.taskName}
            </div>
          )}
          <Textarea
            label="Update Description"
            placeholder="Describe progress, blockers, or notes…"
            value={updateText}
            onChange={(e) => setUpdateText(e.target.value)}
            rows={4}
          />
          <div className={styles.formActions}>
            <Btn variant="ghost" onClick={() => setUpdateModal(null)}>Cancel</Btn>
            <Btn onClick={submitUpdate} loading={saving}
              icon={<MessageSquare size={14} />}>Add Update</Btn>
          </div>
        </div>
      </Modal>

      <Confirm open={!!confirm} onClose={() => setConfirm(null)} onConfirm={del} loading={saving}
        message={`Remove assignment of "${confirm?.employeeName}" from task "${confirm?.taskName}"?`} />
    </div>
  );
};

export default Assignments;