import React from 'react';
import { useI18n } from '../../i18n/I18nContext';
export function useLabels() {
  const { lang } = useI18n();
  return (en: string, zh: string, ms: string) => lang === 'zh-CN' ? zh : lang === 'ms' ? ms : en;
}
export function useStatusLabel() {
  const text=useLabels();
  return (status:string) => ({PAID:text('Paid','已付款','Dibayar'),PENDING:text('Pending','待付款','Belum dibayar'),ISSUED:text('Pending','待付款','Belum dibayar'),OVERDUE:text('Overdue','逾期','Tertunggak'),DRAFT:text('Draft','草稿','Draf'),CANCELLED:text('Cancelled','已取消','Dibatalkan'),Active:text('Active','在读','Aktif'),Inactive:text('Inactive','停读','Tidak aktif'),Graduated:text('Graduated','已毕业','Tamat belajar')}[status]||status);
}
export function useLevelLabel() {
  const text=useLabels();
  return (level:string) => { const number=level.split('_')[1];return level.startsWith('PRIMARY_')?text(`Primary ${number}`,`小学${number}年级`,`Darjah ${number}`):level.startsWith('FORM_')?text(`Form ${number}`,`中学${number}年级`,`Tingkatan ${number}`):level.startsWith('TADIKA_')?text(`Kindergarten ${number?.replace('YO','')}`,`幼儿园 ${number?.replace('YO','')}岁`,`Tadika ${number?.replace('YO','')} tahun`):level; };
}
export type Save<T> = (record: T) => void | Promise<void>;
export function Modal({title,onClose,children,busy=false}: {title:string;onClose:()=>void;children:React.ReactNode;busy?:boolean}) {
  const label = useLabels();
  return <div className="modal-backdrop" onKeyDown={event => { if (event.key === 'Escape' && !busy) onClose(); }}><section role="dialog" aria-modal="true" aria-label={title} className="modal" ref={element => {
    if (element && !element.contains(document.activeElement)) element.focus();
  }} tabIndex={-1} onKeyDown={event => {
    if (event.key !== 'Tab') return;
    const items = event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]');
    const first=items[0],last=items[items.length-1];
    if(event.shiftKey && (document.activeElement===first || document.activeElement===event.currentTarget)){event.preventDefault();last?.focus();}
    else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first?.focus();}
  }}><div className="heading"><h2>{title}</h2><button type="button" className="button" disabled={busy} onClick={onClose}>{label('Close','关闭','Tutup')}</button></div>{children}</section></div>;
}
export function Pagination({page,total,size,onPage}: {page:number;total:number;size:number;onPage:(page:number)=>void}) {
  const text=useLabels(), pages=Math.max(1,Math.ceil(total/size));
  return <div className="pagination"><span className="muted">{total === 0 ? '0' : `${(page-1)*size+1}–${Math.min(page*size,total)}`} / {total}</span><div className="flex items-center gap-3"><button className="button" disabled={page<=1} onClick={()=>onPage(page-1)}>{text('Previous','上一页','Sebelum')}</button><span>{page} / {pages}</span><button className="button" disabled={page>=pages} onClick={()=>onPage(page+1)}>{text('Next','下一页','Seterusnya')}</button></div></div>;
}
