'use server';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { TENANT_COOKIE, TENANTS } from '@/lib/tenants';
import { decide, answerQuestion } from '@/lib/approve';

// 시연 화면에서 누르는 승인·답변 — 실제 DB에 기록된다
export async function decideAction(form: FormData) {
  decide(String(form.get('id')), form.get('decision') === 'approved' ? 'approved' : 'rejected', String(form.get('by') ?? '박도현(대표)'));
  revalidatePath('/', 'layout');
}
export async function answerAction(form: FormData) {
  answerQuestion(String(form.get('id')), String(form.get('answer')), String(form.get('by') ?? '동행 담당자'));
  revalidatePath('/', 'layout');
}
export async function setTenantAction(id: string) {
  if (!TENANTS.some((t) => t.id === id)) return;
  (await cookies()).set(TENANT_COOKIE, id, { path: '/', maxAge: 31536000, sameSite: 'lax' });
}
