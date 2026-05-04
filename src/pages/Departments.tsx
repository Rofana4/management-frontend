import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Building2, Users, Search } from 'lucide-react';
import { departmentApi, employeeApi } from '../api';
import {
  Btn, Modal, Input, Confirm, PageHeader, Loading, Empty, Badge, IconBtn,
} from '../components/UI';
import { useApi, useAction } from '../hooks/useApi';
import toast from 'react-hot-toast';
import type { Department, DepartmentRequest } from '../types';
import styles from './CRUD.module.css';

const EMPTY_FORM: DepartmentRequest = { name: '' };

const Departments: React.FC = () => {
  const { data: depts, loading, refetch } = useApi(() => departmentApi.getAll());
  const { data: emps }                    = useApi(() => employeeApi.getAll());
  const { loading: saving, run }          = useAction();

  const [modal,   setModal]   = useState(false);
  const [confirm, setConfirm] = useState<Department | null>(null);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form,    setForm]    = useState<DepartmentRequest>(EMPTY_FORM);
  const [search,  setSearch]  = useState('');

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit   = (d: Department) => { setEditing(d); setForm({ name: d.name }); setModal(true); };

  const save = useCallback(async () => {
    if (!form.name.trim()) { toast.error('Department name is required'); return; }
    await run(async () => {
      if (editing) {
        await departmentApi.update(editing.id, form);
        toast.success('Department updated!');
      } else {
        await departmentApi.create(form);
        toast.success('Department created!');
      }
      setModal(false);
      refetch();
    }).catch((e: string) => toast.error(e));
  }, [form, editing, run, refetch]);

  const del = useCallback(async () => {
    if (!confirm) return;
    await run(async () => {
      await departmentApi.delete(confirm.id);
      toast.success('Department deleted!');
      setConfirm(null);
      refetch();
    }).catch((e: string) => toast.error(e));
  }, [confirm, run, refetch]);

  const empCount = (deptId: number) =>
    (emps ?? []).filter((e) => e.departmentId === deptId).length;

  if (loading) return <Loading />;

  const q = search.toLowerCase();
  const filteredDepts = (depts ?? []).filter((d) => d.name.toLowerCase().includes(q));

  return (
    <div className={styles.page}>
      <PageHeader
        title="Departments"
        sub={`${(depts ?? []).length} department${(depts ?? []).length !== 1 ? 's' : ''}`}
        action={<Btn icon={<Plus size={15} />} onClick={openCreate}>New Department</Btn>}
      />

      <div className={styles.searchRow}>
        <Search size={15} style={{ color: 'var(--text3)', flexShrink: 0 }} />
        <input
          className={styles.searchInput}
          placeholder="Search departments…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredDepts.length === 0 ? (
        <Empty icon={Building2} title={search ? 'No departments found' : 'No departments yet'}
          sub={search ? 'Try different keywords' : 'Create your first department to get started'} />
      ) : (
        <div className={styles.cardGrid}>
          {filteredDepts.map((d, i) => {
            const count = empCount(d.id);
            return (
              <motion.div
                key={d.id}
                className={styles.deptCard}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4, transition: { duration: 0.15 } }}
              >
                <div className={styles.deptTop}>
                  <div className={styles.deptIconWrap}>
                    <Building2 size={20} strokeWidth={1.5} />
                  </div>
                  <div className={styles.deptCardActions}>
                    <IconBtn label="Edit" onClick={() => openEdit(d)}><Pencil size={13} /></IconBtn>
                    <IconBtn label="Delete" danger onClick={() => setConfirm(d)}><Trash2 size={13} /></IconBtn>
                  </div>
                </div>
                <h3 className={styles.deptName}>{d.name}</h3>
                <div className={styles.deptMeta}>
                  <Users size={13} /><span>{count} employee{count !== 1 ? 's' : ''}</span>
                </div>
                <Badge color="gray">ID: {d.id}</Badge>
              </motion.div>
            );
          })}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Department' : 'New Department'}>
        <div className={styles.form}>
          <Input
            label="Department Name"
            placeholder="e.g. Engineering, Marketing…"
            value={form.name}
            onChange={(e) => setForm({ name: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && save()}
            autoFocus
          />
          <div className={styles.formActions}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={save} loading={saving}>{editing ? 'Save Changes' : 'Create'}</Btn>
          </div>
        </div>
      </Modal>

      <Confirm
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={del}
        loading={saving}
        message={`Delete "${confirm?.name}"? Employees in this department will be unlinked.`}
      />
    </div>
  );
};

export default Departments;