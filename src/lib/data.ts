import { identity } from './auth';
import type { Row, Employee } from './types';

export async function loadData(section?: string, view?: string) {
  const { client, employee, user } = await identity();
  const rh = employee.role === 'RH_ADMIN';
  const manager = employee.role === 'MANAGER';
  const tables = [
    'employees', 'absences', 'balance_movements', 'pay_periods', 'pay_variables',
    'courses', 'sessions', 'enrollments', 'qualifications', 'employee_qualifications',
    'jobs', 'candidates', 'applications', 'application_events', 'interviews',
    'onboarding', 'documents', 'settings',
  ] as const;

  const tableReads = tables.map(async table => {
    const rows: Row[] = [];
    const pageSize = 500;
    for (let offset = 0; ; offset += pageSize) {
      const query = table === 'employees' ? client.rpc('workspace_employees') : client.from(table).select('*');
      const { data, error } = await query.order('id', { ascending: true }).range(offset, offset + pageSize - 1);
      if (error) throw new Error('Lecture ' + table + ' : ' + error.message);
      rows.push(...(data ?? []));
      if (!data || data.length < pageSize) break;
    }
    return [table, rows] as const;
  });
  const shouldReadHealth = (section === 'sante' && view === 'mes-visites' && !rh && !manager)
    || ((section === 'administration' || section === 'tableau-de-bord') && rh)
    || (section === 'collaborateur' && !manager);
  const [results, labels, medical] = await Promise.all([
    Promise.all(tableReads),
    client.rpc('manager_labels'),
    shouldReadHealth ? client.rpc('audited_health_visits') : Promise.resolve({ data: [], error: null }),
  ]);
  if (labels.error) throw new Error(labels.error.message);
  if (medical.error) throw new Error(medical.error.message);
  const managerNames = new Map<number, string>((labels.data ?? []).map((row: { employee_id: number; manager_name: string }) => [row.employee_id, row.manager_name]));
  const data = Object.fromEntries(results) as Record<typeof tables[number], Row[]>;
  const employees = data.employees as Employee[];
  const by = new Map(employees.map(item => [item.id, item]));
  const balance = (id: number, kind: string) => Number(by.get(id)?.[kind === 'CP' ? 'cp_initial' : 'rtt_initial'] ?? 0)
    + data.balance_movements.filter(movement => movement.employee_id === id && movement.kind === kind)
      .reduce((sum, movement) => sum + Number(movement.amount), 0);
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' });
  const current = data.settings[0]?.demo_date || today;
  return { ...data, medical_visits: (medical.data ?? []) as Row[], managerNames, employees, employee, user, by, balance, today, current, rh, manager };
}

export type Data = Awaited<ReturnType<typeof loadData>>;
