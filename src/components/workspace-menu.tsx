'use client';
import {LButton,LNav} from '@/components/i18n';

import {T} from '@/components/i18n';

import {useState} from 'react';
import {Menu,X} from 'lucide-react';
export function WorkspaceMenu({children}:{children:React.ReactNode}){const [open,setOpen]=useState(false);return <div className="sidebar-navigation" data-open={open}><LButton className="nav-toggle" aria-label="Menu" aria-expanded={open} aria-controls="workspace-navigation" onClick={()=>setOpen(!open)}>{open?<X size={20} aria-hidden="true"/>:<Menu size={20} aria-hidden="true"/>}<span><T k={"Menu"}/></span></LButton><LNav id="workspace-navigation" aria-label="Navigation principale" onClick={()=>setOpen(false)}>{children}</LNav></div>}
