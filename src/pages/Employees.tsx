import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Users, Search } from 'lucide-react';
import { employeeApi, departmentApi } from '../api';
import {
  Btn, Modal, Input, Select, Confirm,
  PageHeader, Loading, Empty, Badge, IconBtn,
} from '../components/UI';
import { useApi, useAction } from '../hooks/useApi';
import { roleColor, genderColor, ROLES, GENDERS, getInitials, getAvatarColor } from '../utils';
import toast from 'react-hot-toast';
import type { Employee, EmployeeRequest } from '../types';
import styles from './CRUD.module.css';

const EMPTY_FORM: EmployeeRequest = {
  name: '', email: '', role: 'DEVELOPER', gender: 'MALE', departmentId: '',
};

const Employees: React.FC = () => {
  const { data: emps,  loading, refetch } = useApi(() => employeeApi.getAll());
  const { data: depts }                   = useApi(() => departmentApi.getAll());
  const { loading: saving, run }          = useAction();

  const [modal,   setModal]   = useState(false);
  const [confirm, setConfirm] = useState<Employee | null>(null);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form,    setForm]    = useState<EmployeeRequest>(EMPTY_FORM);
  const [search,  setSearch]  = useState('');

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit   = (e: Employee) => {
    setEditing(e);
    setForm({ name: e.name, email: e.email, role: e.role, gender: e.gender, departmentId: e.departmentId });
    setModal(true);
  };

  const patch = <K extends keyof EmployeeRequest>(k: K) =>
    (ev: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: ev.target.value }));

  const save = useCallback(async () => {
    if (!form.name.trim())    { toast.error('Name is required');       return; }
    if (!form.email.trim())   { toast.error('Email is required');      return; }
    if (!form.departmentId)   { toast.error('Department is required'); return; }
    await run(async () => {
      const payload = { ...form, departmentId: Number(form.departmentId) };
      if (editing) {
        await employeeApi.update(editing.id, payload);
        toast.success('Employee updated!');
      } else {
        await employeeApi.create(payload);
        toast.success('Employee created!');
      }
      setModal(false); refetch();
    }).catch((e: string) => toast.error(e));
  }, [form, editing, run, refetch]);

  const del = useCallback(async () => {
    if (!confirm) return;
    await run(async () => {
      await employeeApi.delete(confirm.id);
      toast.success('Employee deleted!');
      setConfirm(null); refetch();
    }).catch((e: string) => toast.error(e));
  }, [confirm, run, refetch]);

  const q = search.toLowerCase();
  const filtered = (emps ?? []).filter(
    (e) =>
      e.name?.toLowerCase().includes(q) ||
      e.email?.toLowerCase().includes(q) ||
      e.departmentName?.toLowerCase().includes(q)
  );

  if (loading) return <Loading />;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Employees"
        sub={`${(emps ?? []).length} employees across ${(depts ?? []).length} departments`}
        action={<Btn icon={<Plus size={15} />} onClick={openCreate}>New Employee</Btn>}
      />

      {/* Search */}
      <div className={styles.searchRow}>
        <Search size={15} style={{ color: 'var(--text3)', flexShrink: 0 }} />
        <input
          className={styles.searchInput}
          placeholder="Search by name, email or department…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <Empty icon={Users} title="No employees found"
          sub={search ? 'Try different keywords' : 'Add your first employee'} />
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr><th>Employee</th><th>Role</th><th>Gender</th><th>Department</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((emp, i) => (
                <motion.tr key={emp.id}
                  initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.025 }}
                >
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className={styles.avatar}
                        style={{ background: getAvatarColor(emp.name), color: '#fff' }}>
                        {getInitials(emp.name)}
                      </div>
                      <div>
                        <div className={styles.bold}>{emp.name}</div>
                        <div className={styles.muted}>{emp.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><Badge color={roleColor[emp.role]}>{emp.role}</Badge></td>
                  <td><Badge color={genderColor[emp.gender]}>{emp.gender}</Badge></td>
                  <td className={styles.bold}>{emp.departmentName}</td>
                  <td>
                    <div className={styles.actions}>
                      <IconBtn label="Edit" onClick={() => openEdit(emp)}><Pencil size={13} /></IconBtn>
                      <IconBtn label="Delete" danger onClick={() => setConfirm(emp)}><Trash2 size={13} /></IconBtn>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)}
        title={editing ? 'Edit Employee' : 'New Employee'} width={520}>
        <div className={styles.form}>
          <div className={styles.formRow}>
            <Input label="Full Name" placeholder="John Doe" value={form.name} onChange={patch('name')} autoFocus />
            <Input label="Email" type="email" placeholder="john@company.com" value={form.email} onChange={patch('email')} />
          </div>
          <div className={styles.formRow}>
            <Select label="Role" value={form.role} onChange={patch('role')}>
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </Select>
            <Select label="Gender" value={form.gender} onChange={patch('gender')}>
              {GENDERS.map((g) => <option key={g}>{g}</option>)}
            </Select>
          </div>
          <Select label="Department" value={form.departmentId} onChange={patch('departmentId')}>
            <option value="">Select department…</option>
            {(depts ?? []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <div className={styles.formActions}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={save} loading={saving}>{editing ? 'Save Changes' : 'Create Employee'}</Btn>
          </div>
        </div>
      </Modal>

      <Confirm open={!!confirm} onClose={() => setConfirm(null)} onConfirm={del} loading={saving}
        message={`Delete employee "${confirm?.name}"?`} />
    </div>
  );
};

export default Employees;
