'use client';
import {useState} from 'react';
import {Menu,X} from 'lucide-react';
export function WorkspaceMenu({children}:{children:React.ReactNode}){const [open,setOpen]=useState(false);return <div className="sidebar-navigation" data-open={open}><button className="nav-toggle" aria-label="Menu" aria-expanded={open} aria-controls="workspace-navigation" onClick={()=>setOpen(!open)}>{open?<X size={20} aria-hidden="true"/>:<Menu size={20} aria-hidden="true"/>}<span>Menu</span></button><nav id="workspace-navigation" aria-label="Navigation principale" onClick={()=>setOpen(false)}>{children}</nav></div>}
